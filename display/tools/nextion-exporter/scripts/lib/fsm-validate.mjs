/**
 * FSM ↔ JSX 일관성 lint.
 *
 * build-designs.mjs 에서 호출 — 위반 시 에러 목록 반환 (throw 아님).
 * 빌드를 중단할지 여부는 caller 가 결정.
 *
 * 검사 항목:
 *   1) JSX 안의 `state === "X"` 패턴에서 추출한 state 이름이 fsm.states 에 존재
 *   2) fsm.states 의 모든 target 이 정의된 상태
 *   3) fsm.initial 이 states 안에 존재
 *   4) initial 에서 BFS 도달 불가 상태 경고 (에러 아님)
 */

import { loadFsm, validate, stateNames, unreachableStates } from
  '../../../../designs/v2/_design-src/has3/fsm-schema.mjs';
import { promises as fs } from 'node:fs';
import path from 'node:path';

/**
 * JSX 소스에서 `state === "xxx"` / `state !== "xxx"` 패턴으로 사용된 상태 이름 추출.
 * AST 없이 regex — false positive 가능하지만 충분히 정확.
 */
function extractStateRefs(src) {
  const found = new Set();
  // state === "xxx", state !== "xxx", state === 'xxx'
  for (const m of src.matchAll(/\bstate\s*[!=]==\s*["']([a-z0-9-]+)["']/g)) {
    found.add(m[1]);
  }
  return found;
}

/**
 * @param {{ fsmFile: string, jsxFiles: Array<{file, path, src}> }}
 * @returns {Promise<{ errors: string[], warnings: string[] }>}
 */
export async function validateFsmVsJsx({ fsmFile, jsxFiles }) {
  const errors = [];
  const warnings = [];

  let fsm;
  try {
    fsm = await loadFsm(fsmFile);
    validate(fsm);
  } catch (err) {
    errors.push(`[fsm] 로드/검증 실패: ${err.message}`);
    return { errors, warnings };
  }

  const defined = new Set(stateNames(fsm));

  // JSX 파일에서 상태 참조 추출
  const allRefs = new Set();
  for (const { file, src } of jsxFiles) {
    const refs = extractStateRefs(src);
    for (const ref of refs) {
      allRefs.add(ref);
      if (!defined.has(ref)) {
        errors.push(`[jsx:${file}] state === "${ref}" — fsm.states 에 없음`);
      }
    }
  }

  // fsm 에 정의된 상태가 JSX 에서 단 한 번도 참조되지 않으면 경고
  for (const name of defined) {
    if (name === fsm.initial) continue;  // initial 은 참조 없어도 OK
    if (!allRefs.has(name)) {
      warnings.push(`[fsm] state '${name}' 가 JSX 에서 참조되지 않음`);
    }
  }

  // 도달 불가 상태 경고
  const unreachable = unreachableStates(fsm);
  for (const s of unreachable) {
    warnings.push(`[fsm] state '${s}' — initial '${fsm.initial}' 에서 도달 불가`);
  }

  return { errors, warnings };
}

/**
 * 프로젝트 디렉토리에서 FSM 파일과 JSX 파일을 짝지어 검증.
 *
 * @param {{ projectDir: string, loaded: Array<{file, path, src}> }}
 * @returns {Promise<{ errors, warnings }>}
 */
export async function validateProject({ projectDir, loaded }) {
  const allErrors = [];
  const allWarnings = [];

  // Pascal-case device name → fsm 파일 이름: Altar.jsx → Altar.fsm.js
  for (const { file, path: p, src } of loaded) {
    const base = path.basename(file, '.jsx');
    const fsmFile = path.join(projectDir, `${base}.fsm.js`);
    try {
      await fs.access(fsmFile);
    } catch {
      continue;  // fsm.js 없으면 skip (점진적 마이그레이션)
    }

    const { errors, warnings } = await validateFsmVsJsx({
      fsmFile,
      jsxFiles: [{ file, path: p, src }],
    });
    allErrors.push(...errors.map(e => ({ file, msg: e })));
    allWarnings.push(...warnings.map(w => ({ file, msg: w })));
  }

  return { errors: allErrors, warnings: allWarnings };
}
