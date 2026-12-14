/**
 * FSM 스키마 헬퍼 (Node 전용).
 *
 * `<Device>.fsm.js` 는 dual-export 형식의 plain JS — 브라우저는 window 글로벌,
 * Node 는 vm sandbox 로 평가해서 객체 추출. 이 모듈은 평가 + 검증 + 산출물 변환을 담당.
 *
 * 형식 (xstate 호환 서브셋):
 *   {
 *     id: "altar",
 *     initial: "ready",
 *     states: {
 *       ready: { on: { TAG_HUNTER: "waiting" }, slots: ["02_altar_ready_ko", ...] },
 *       ...
 *     },
 *     params: { lang: { values: ["ko","en"] }, maxLives: { values: [10,14,...] } },
 *   }
 */
import { promises as fs } from "node:fs";
import vm from "node:vm";

/** Load and evaluate a `<Device>.fsm.js` file in a sandbox. */
export async function loadFsm(filePath) {
  const src = await fs.readFile(filePath, "utf8");
  const ctx = { window: {}, module: { exports: undefined }, exports: {} };
  vm.createContext(ctx);
  try {
    vm.runInContext(src, ctx, { filename: filePath, timeout: 1000 });
  } catch (err) {
    throw new Error(`fsm load failed for ${filePath}: ${err.message}`);
  }
  const fromModule = ctx.module.exports;
  const fromWindow = pickFsmFromWindow(ctx.window);
  const fsm = fromModule ?? fromWindow;
  if (!fsm || typeof fsm !== "object") {
    throw new Error(
      `fsm load failed for ${filePath}: no exported object (window.<Name>FSM 또는 module.exports 필요)`,
    );
  }
  return fsm;
}

function pickFsmFromWindow(win) {
  for (const key of Object.keys(win)) {
    if (/FSM$/.test(key) && win[key] && typeof win[key] === "object") {
      return win[key];
    }
  }
  return null;
}

/**
 * 스키마 검증. 위반 시 throw — caller 가 catch 해서 graceful degrade 결정.
 *
 * 검사:
 *   - id, initial, states 존재
 *   - initial 이 states 안에 있음
 *   - 각 state.on 의 모든 target 이 states 안에 있음
 *   - state 키 이름은 kebab-case 또는 alphanumeric 만 (HTML data-* 호환)
 */
export function validate(fsm) {
  const errors = [];
  if (!fsm.id || typeof fsm.id !== "string") errors.push("id 누락");
  if (!fsm.initial || typeof fsm.initial !== "string") errors.push("initial 누락");
  if (!fsm.states || typeof fsm.states !== "object") errors.push("states 누락");
  if (errors.length > 0) throw new Error(`fsm 검증 실패: ${errors.join(", ")}`);

  const stateKeys = Object.keys(fsm.states);
  if (!stateKeys.includes(fsm.initial)) {
    errors.push(`initial='${fsm.initial}' 가 states 안에 없음`);
  }
  for (const [name, def] of Object.entries(fsm.states)) {
    if (!/^[a-z0-9-]+$/.test(name)) {
      errors.push(`state '${name}' — kebab-case + 숫자만 허용`);
    }
    const on = def?.on ?? {};
    for (const [event, target] of Object.entries(on)) {
      if (!/^[A-Z][A-Z0-9_]*$/.test(event)) {
        errors.push(`state '${name}' event '${event}' — UPPER_SNAKE 형식 권장`);
      }
      if (!stateKeys.includes(target)) {
        errors.push(`state '${name}' event '${event}' → target '${target}' 미정의`);
      }
    }
  }
  if (errors.length > 0) throw new Error(`fsm 검증 실패:\n  - ${errors.join("\n  - ")}`);
}

/**
 * params 에서 파라미터 값 배열을 가져온다.
 * `{ values: [...] }` 와 `{ min, max }` 두 형식 모두 지원.
 */
export function paramValues(fsm, paramName) {
  const p = fsm.params?.[paramName];
  if (!p) return [];
  if (Array.isArray(p.values)) return p.values;
  if (p.min != null && p.max != null) {
    return Array.from({ length: p.max - p.min + 1 }, (_, i) => p.min + i);
  }
  return [];
}

/**
 * 모든 슬롯 이름을 평탄화.
 * - `slots` 배열: 정적 슬롯 (그대로)
 * - `slotPattern`: `{maxLives}` / `{lang}` 플레이스홀더를 params 로 전개
 * - `dynamic` 배열: number slot (placeholder 그대로)
 */
export function listSlots(fsm) {
  const out = [];
  const langs = paramValues(fsm, "lang");

  for (const [stateName, def] of Object.entries(fsm.states)) {
    for (const slot of def.slots ?? []) {
      out.push({ state: stateName, name: slot, kind: "static" });
    }

    if (def.slotPattern) {
      const pattern = def.slotPattern;
      // 패턴 안에 어떤 param 이름이 쓰였는지 추출
      const usedParams = [...pattern.matchAll(/\{(\w+)\}/g)].map(m => m[1]);
      const expanded = expandPattern(pattern, usedParams, fsm);
      for (const name of expanded) {
        out.push({ state: stateName, name, kind: "static", fromPattern: true });
      }
    }

    for (const dyn of def.dynamic ?? []) {
      out.push({ state: stateName, name: dyn.name, kind: dyn.kind ?? "number", ...dyn });
    }
  }
  return out;
}

/** 패턴에서 사용된 params 의 값 조합으로 전개. */
function expandPattern(pattern, paramNames, fsm) {
  let results = [pattern];
  for (const pName of paramNames) {
    const vals = paramValues(fsm, pName);
    if (vals.length === 0) continue;
    const next = [];
    for (const r of results) {
      for (const v of vals) {
        next.push(r.replaceAll(`{${pName}}`, String(v)));
      }
    }
    results = next;
  }
  return results;
}

/** 정의된 모든 이벤트 이름 (중복 제거, 정렬). */
export function listEvents(fsm) {
  const set = new Set();
  for (const def of Object.values(fsm.states)) {
    for (const event of Object.keys(def.on ?? {})) set.add(event);
  }
  return [...set].sort();
}

/** 모든 전이 평탄화. */
export function listTransitions(fsm) {
  const out = [];
  for (const [from, def] of Object.entries(fsm.states)) {
    for (const [event, to] of Object.entries(def.on ?? {})) {
      out.push({ from, event, to });
    }
  }
  return out;
}

/** initial 에서 BFS 도달 가능한 상태들. */
export function reachableStates(fsm) {
  const seen = new Set([fsm.initial]);
  const queue = [fsm.initial];
  while (queue.length > 0) {
    const cur = queue.shift();
    const def = fsm.states[cur];
    for (const target of Object.values(def?.on ?? {})) {
      if (!seen.has(target)) {
        seen.add(target);
        queue.push(target);
      }
    }
  }
  return seen;
}

/** initial 에서 도달 불가능한 상태들. */
export function unreachableStates(fsm) {
  const reachable = reachableStates(fsm);
  return Object.keys(fsm.states).filter((s) => !reachable.has(s));
}

/** 시뮬레이터 / HTML host 가 쓸 state 목록 (정의 순서 유지). */
export function stateNames(fsm) {
  return Object.keys(fsm.states);
}
