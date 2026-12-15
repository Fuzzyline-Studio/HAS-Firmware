#!/usr/bin/env node
/**
 * designs/vN/_design-src/<project>/ 의 JSX 를 bundle.js 로 precompile.
 *
 * 브라우저에서 Babel standalone 으로 컴파일하면 비동기/CORS 이슈로
 * exporter 의 Playwright 가 React 마운트를 놓칠 때가 있다.
 * 여기서 미리 JSX → JS 로 변환해두면 HTML 은 <script src="bundle.js">
 * 한 줄로 동기 로드만 하면 된다.
 */
import { build } from 'esbuild';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { validateProject } from './lib/fsm-validate.mjs';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..');
const REPO_ROOT = path.resolve(ROOT, '..', '..');
// designs/v*/_design-src/ 디렉토리를 모두 찾아서 처리.
// 버전 폴더(v1, v2, ...)별로 _design-src 안의 project 단위로 bundle 생성.
const DESIGNS_ROOT = path.join(REPO_ROOT, 'designs');

// 파일 로드 순서 (window.X 할당 의존성: CyberFrame → Screen → 나머지).
// 각 디자인 폴더(_design-src/has3 등)에 일부 파일이 없으면 skip.
const ORDER = [
  'CyberFrame.jsx',
  'Screen.jsx',
  'NumSlot.jsx',
  'Altar.jsx',
  'Generator.jsx',
  'ItemBox.jsx',
  'SubAltar.jsx',
  'Glove.jsx',
];

async function buildProject(projectDir) {
  const name = path.basename(projectDir);
  const outFile = path.join(projectDir, 'bundle.js');

  const sources = [];
  const loaded = [];
  for (const f of ORDER) {
    const p = path.join(projectDir, f);
    try {
      const src = await fs.readFile(p, 'utf8');
      sources.push(`// ===== ${f} =====\n` + src);
      loaded.push({ file: f, path: p, src });
    } catch {
      // optional 파일은 skip
    }
  }
  if (sources.length === 0) return null;

  const combined = sources.join('\n\n');
  const tmpIn = path.join(projectDir, '.bundle.in.jsx');
  await fs.writeFile(tmpIn, combined);

  await build({
    entryPoints: [tmpIn],
    outfile: outFile,
    bundle: false,          // concat 만
    loader: { '.jsx': 'jsx' },
    jsx: 'transform',
    jsxFactory: 'React.createElement',
    jsxFragment: 'React.Fragment',
    format: 'iife',
    target: 'es2019',
    minify: false,
    sourcemap: false,
  });

  await fs.unlink(tmpIn);
  const stat = await fs.stat(outFile);
  console.log(`   ✓ ${name}/bundle.js  (${(stat.size/1024).toFixed(1)}KB)`);

  // Tagging lint — 휴리스틱으로 누락 후보 경고. 실패는 아님.
  const tagWarnings = lintTags(loaded);
  if (tagWarnings.length > 0) {
    console.log(`   ⚠ LINT  ${name}/ — data-nx-* 누락 후보 ${tagWarnings.length}건:`);
    for (const w of tagWarnings) {
      console.log(`      · ${w.file}:${w.line} — ${w.msg}`);
    }
  }

  // FSM 일관성 lint — fsm.js 가 있는 JSX 에 대해서만. 에러 시 빌드 실패.
  // SKIP_FSM=1 또는 --skip-fsm 으로 우회 가능 (다른 디바이스 정합성 문제로 막혔을 때).
  const skipFsm = process.env.SKIP_FSM === '1' || process.argv.includes('--skip-fsm');
  try {
    const { errors: fsmErrors, warnings: fsmWarnings } = await validateProject({
      projectDir,
      loaded,
    });
    if (fsmWarnings.length > 0) {
      console.log(`   ⚠ FSM   ${name}/ — ${fsmWarnings.length}개 경고:`);
      for (const w of fsmWarnings) console.log(`      · ${w.file}: ${w.msg}`);
    }
    if (fsmErrors.length > 0) {
      const label = skipFsm ? '⚠ FSM' : '✗ FSM';
      const tail = skipFsm ? ' (SKIP_FSM 으로 통과)' : ' (빌드 중단)';
      console.error(`   ${label}   ${name}/ — ${fsmErrors.length}개 에러${tail}:`);
      for (const e of fsmErrors) console.error(`      · ${e.file}: ${e.msg}`);
      if (!skipFsm) process.exit(1);
    }
  } catch (err) {
    console.warn(`   ⚠ FSM lint 실행 실패: ${err.message}`);
  }

  return outFile;
}

/**
 * JSX 소스를 regex 로 훑어서 흔한 누락을 찾는다. AST 파서 없이 line 기반.
 *
 * 현재 체크:
 *   1) <NumSlot ... /> 호출 주변 ±20 줄에 `data-nx-number-` 속성이 없으면 경고
 *   2) JSX 텍스트 `{xxxCount}` / `{xxxScore}` / `{xxxLevel}` / `{xxxHP}` 노드 중
 *      같은 줄 혹은 상위 8 줄 JSX 오프닝 태그에 `data-nx-number-` 가 없으면 경고
 *
 * 둘 다 false-positive 가능성 있음 — 문자열 템플릿이나 prop 값 등. 그래서
 * "경고만" 하고 사용자가 판단한다. CLAUDE.md 의 규칙을 지키는지 확인용.
 */
function lintTags(loaded) {
  const out = [];
  const NUMERIC_SUFFIX = /(Count|Score|Level|HP|Num|Value|Total|Remaining)$/;
  const LOOKBACK_LINES = 40;  // JSX 요소 opening tag 가 길 수 있음 (style 블록 등)

  // 다국어 템플릿, prop 값, JSX comment 등 진짜 숫자 slot 이 아닌 맥락에서는 skip.
  const SKIP_CONTEXT_RE = /`|\?|:|=|,|\/\/|\/\*/;

  function hasNumberTagNearby(lines, idx, lookback) {
    const lo = Math.max(0, idx - lookback);
    for (let k = lo; k < idx; k++) {
      if (/data-nx-number-(min|max)\b/.test(lines[k])) return true;
      if (/data-nx-skip\b/.test(lines[k])) return true;
      if (/data-nx-export="(jpg|anim|font|button)"/.test(lines[k])) return true;
    }
    return false;
  }

  for (const { file, src } of loaded) {
    // NumSlot.jsx 는 컴포넌트 정의/구현 파일이라 내부 `<NumSlot>` 사용(NumCounter)은
    // 실제 렌더링이 아닌 래퍼 호출 — 스킵.
    if (file === 'NumSlot.jsx') continue;

    const lines = src.split('\n');

    // (1) <NumSlot> 사용 — 감싸는 JSX 요소에 태그 있는지
    for (let i = 0; i < lines.length; i++) {
      if (!/<NumSlot\b/.test(lines[i])) continue;
      if (!hasNumberTagNearby(lines, i, LOOKBACK_LINES)) {
        out.push({
          file,
          line: i + 1,
          msg: '<NumSlot> 주변에 data-nx-number-min/max 없음 — 숫자 슬롯이면 wrapper 에 태그 추가 (CLAUDE.md 참고)',
        });
      }
    }

    // (2) `{xxxCount}` 류 변수가 JSX 텍스트로 단독 렌더링될 때
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (SKIP_CONTEXT_RE.test(line)) continue;
      const trimmed = line.trim();
      const m = /^\{\s*([a-zA-Z_$][\w$]*)\s*\}$/.exec(trimmed);
      if (!m) continue;
      const varName = m[1];
      if (!NUMERIC_SUFFIX.test(varName)) continue;

      if (!hasNumberTagNearby(lines, i, LOOKBACK_LINES)) {
        out.push({
          file,
          line: i + 1,
          msg: `{${varName}} 가 홀로 렌더되지만 감싸는 요소에 data-nx-number-min/max 없음`,
        });
      }
    }
  }
  return out;
}

async function main() {
  console.log(`🔨 designs/v*/\_design-src/ JSX → bundle.js\n`);
  let versionDirs;
  try {
    versionDirs = await fs.readdir(DESIGNS_ROOT, { withFileTypes: true });
  } catch {
    console.log(`ℹ️  ${path.relative(REPO_ROOT, DESIGNS_ROOT)} 없음 — skip`);
    return;
  }
  for (const v of versionDirs) {
    if (!v.isDirectory()) continue;
    const designSrc = path.join(DESIGNS_ROOT, v.name, '_design-src');
    let entries;
    try {
      entries = await fs.readdir(designSrc, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      if (!e.isDirectory()) continue;
      await buildProject(path.join(designSrc, e.name));
    }
  }
  console.log('');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
