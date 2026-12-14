/**
 * FSM 명세 문서 생성기.
 *
 * 각 소스 HTML(`designs/vN/<device>/default_*.html`) 에 대응하는
 * `designs/vN/_design-src/<project>/<Device>.fsm.js` 를 찾아서
 * `exports/vN/<device>/<stem>_FSM.md` + `<stem>_FSM.json` 을 생성한다.
 *
 * 생성물:
 *   _FSM.md  — Mermaid 다이어그램 + 상태/전이표 + Nextion 이벤트 의사코드
 *   _FSM.json — 전체 FSM 객체 (외부 도구 소비용)
 *
 * setupDocs 와 같은 호출 형식:
 *   await writeFsmDocs({ report, exportsDir, repoRoot });
 */

import { promises as fs } from 'node:fs';
import path from 'node:path';
// fsm-schema.mjs 경로: 레포 루트에서 찾는다 (버전 경로는 load 시 동적으로 결정).
// import.meta.url 기준 상대 경로.
import {
  loadFsm,
  validate,
  listTransitions,
  listEvents,
  listSlots,
  stateNames,
  unreachableStates,
} from '../../../../designs/v6/_design-src/has3/fsm-schema.mjs';

const FSM_NAMES = { subaltar: 'SubAltar', itembox: 'ItemBox' };

/**
 * 소스 HTML 경로에서 짝이 되는 fsm.js 파일을 추론.
 * `designs/v6/altar/default_800x480.html`
 *   → `designs/v6/_design-src/has3/<Device>.fsm.js` 중 존재하는 것
 *
 * 장치 이름은 HTML 의 부모 디렉토리명 (altar, generator, ...).
 * fsm.js 는 파스칼케이스 `Altar.fsm.js` 형식.
 */
async function findFsmFile(htmlPath, repoRoot) {
  const htmlAbs = path.resolve(repoRoot, htmlPath);
  const deviceDir = path.dirname(htmlAbs);           // designs/v6/altar
  const vDir = path.dirname(deviceDir);               // designs/v6
  const device = path.basename(deviceDir);            // altar

  const designSrcBase = path.join(vDir, '_design-src');
  let candidates = [];
  try {
    const projects = await fs.readdir(designSrcBase, { withFileTypes: true });
    for (const p of projects) {
      if (!p.isDirectory()) continue;
      // 폴더 이름 → FSM 파일 이름. 폴더는 펌웨어 이름(subaltar, itembox)이라 대소문자를 표로 맞춘다.
      const pascal = FSM_NAMES[device] ?? device.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
      candidates.push(path.join(designSrcBase, p.name, `${pascal}.fsm.js`));
    }
  } catch {
    /* _design-src 없음 — skip */
  }

  for (const c of candidates) {
    try {
      await fs.access(c);
      return c;
    } catch {
      /* not found */
    }
  }
  return null;
}

function mermaidDiagram(fsm) {
  const lines = ['stateDiagram-v2', `  [*] --> ${fsm.initial}`];
  for (const { from, event, to } of listTransitions(fsm)) {
    lines.push(`  ${from} --> ${to} : ${event}`);
  }
  return lines.join('\n');
}

function stateTable(fsm) {
  const rows = [
    '| 상태 | 슬롯(static) | 애니 |',
    '|---|---|---|',
  ];
  for (const name of stateNames(fsm)) {
    const def = fsm.states[name];
    const slots = (def.slots ?? []).join(', ') || '—';
    const anim = def.anim ?? '—';
    rows.push(`| \`${name}\` | ${slots} | ${anim} |`);
  }
  return rows.join('\n');
}

function transitionTable(fsm) {
  const rows = [
    '| from | event | to |',
    '|---|---|---|',
  ];
  for (const { from, event, to } of listTransitions(fsm)) {
    rows.push(`| \`${from}\` | \`${event}\` | \`${to}\` |`);
  }
  return rows.join('\n');
}

function nextionPseudoCode(fsm) {
  const iface = fsm.interface ?? {};
  const events = iface.events ?? {};
  const lines = [
    `// ─── MCU → HMI ───────────────────────────────────────────`,
    `// ${iface.mcuToHci ?? iface.mcuToHmi ?? 'see fsm interface.mcuToHmi'}`,
    '',
    `// ─── HMI → MCU (Touch Release 예시) ─────────────────────`,
    `// ${iface.hmiToMcu ?? 'see fsm interface.hmiToMcu'}`,
    '',
    '// 각 Nextion 페이지 Touch Release 이벤트 코드:',
  ];

  for (const ev of listEvents(fsm)) {
    const desc = events[ev] ?? '';
    lines.push(`//   event: ${ev}${desc ? '  ← ' + desc : ''}`);
    lines.push(`//     printh "${ev}\\xff\\xff\\xff"`);
  }
  return lines.join('\n');
}

function renderFsmMd({ fsm, sourceFile, generatedAt }) {
  const displayId = fsm.id ?? sourceFile;
  const warn = unreachableStates(fsm);
  const warnSection = warn.length
    ? `> ⚠️ 도달 불가 상태: ${warn.map(s => `\`${s}\``).join(', ')}\n\n`
    : '';

  return `# FSM: ${displayId}

> **Source:** \`${sourceFile}\`
> **Generated:** ${generatedAt ?? new Date().toISOString()}

${warnSection}## 상태 다이어그램

\`\`\`mermaid
${mermaidDiagram(fsm)}
\`\`\`

## 상태 목록

${stateTable(fsm)}

## 전이 목록

${transitionTable(fsm)}

## Nextion / MCU 이벤트 의사코드

\`\`\`js
${nextionPseudoCode(fsm)}
\`\`\`

## 동적 슬롯

${dynamicSlotTable(fsm)}

## JSON 명세

→ \`${path.basename(sourceFile, '.html')}_FSM.json\` 참조 (동일 디렉토리)
`;
}

function dynamicSlotTable(fsm) {
  const dynSlots = listSlots(fsm).filter(s => s.kind === 'number');
  if (dynSlots.length === 0) return '_동적 슬롯 없음_';

  const rows = [
    '| 상태 | 슬롯명 패턴 | min | max | 파라미터 |',
    '|---|---|---|---|---|',
  ];
  for (const s of dynSlots) {
    rows.push(
      `| \`${s.state}\` | \`${s.name}\` | ${s.min ?? '—'} | ${s.max ?? '—'} | ${s.param ?? '—'} |`,
    );
  }
  return rows.join('\n');
}

/**
 * @param {{ report, exportsDir, repoRoot }} opts
 * @returns {Promise<Array<{ sourceFile, mdPath, jsonPath }>>}
 */
export async function writeFsmDocs({ report, exportsDir, repoRoot }) {
  const sourceFiles = [
    ...new Set((report.exports ?? []).map(e => e.source_file).filter(Boolean)),
  ];

  const results = [];
  for (const sourceFile of sourceFiles) {
    const fsmFile = await findFsmFile(sourceFile, repoRoot);
    if (!fsmFile) continue;  // fsm.js 없으면 skip — 점진적 마이그레이션 허용

    let fsm;
    try {
      fsm = await loadFsm(fsmFile);
      validate(fsm);
    } catch (err) {
      console.warn(`   ⚠ FSM 로드 실패 (${path.basename(fsmFile)}): ${err.message}`);
      continue;
    }

    const htmlAbs = path.resolve(repoRoot, sourceFile);
    const relFromDesigns = path.relative(path.join(repoRoot, 'designs'), htmlAbs);
    const stem = path.basename(relFromDesigns, path.extname(relFromDesigns));
    const mdDir = path.join(exportsDir, path.dirname(relFromDesigns));

    await fs.mkdir(mdDir, { recursive: true });

    const mdPath = path.join(mdDir, `${stem}_FSM.md`);
    const jsonPath = path.join(mdDir, `${stem}_FSM.json`);

    const md = renderFsmMd({
      fsm,
      sourceFile,
      generatedAt: report.generated_at,
    });
    await fs.writeFile(mdPath, md, 'utf8');
    await fs.writeFile(jsonPath, JSON.stringify(fsm, null, 2), 'utf8');

    results.push({ sourceFile, mdPath, jsonPath });
  }

  return results;
}
