#!/usr/bin/env node
/**
 * Tagging inspector — designs/**.html 을 브라우저로 띄워서 `data-nx-*` 태깅
 * 상태를 시각적으로 리뷰한다.
 *
 * 사용법:
 *   npm run inspect                    # 5178 포트로 기동
 *   npm run inspect -- --port=5179
 *
 * - readonly. 편집 기능 없음. 수정은 JSX 에서.
 * - 각 디자인 HTML 을 iframe 으로 띄우고 overlay.js 를 주입해서
 *   태깅된 요소에 타입별 색상 outline + 라벨을 그린다.
 * - 사이드바에 모든 태그 목록 + 린트 경고 (태그 누락 후보).
 */
import http from 'http';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..');
const REPO_ROOT = path.resolve(ROOT, '..', '..');
const DESIGNS_ROOT = path.join(REPO_ROOT, 'designs');
const EXPORTS_ROOT = path.join(REPO_ROOT, 'exports');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
};

function mimeFor(p) {
  return MIME[path.extname(p).toLowerCase()] || 'application/octet-stream';
}

// CLI
const args = process.argv.slice(2);
let port = 5178;
for (const a of args) {
  const m = /^--port=(\d+)$/.exec(a);
  if (m) port = +m[1];
}

async function findHosts() {
  const out = [];
  let versions;
  try {
    versions = await fs.readdir(DESIGNS_ROOT, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const v of versions) {
    if (!v.isDirectory()) continue;
    const vRoot = path.join(DESIGNS_ROOT, v.name);
    let devices;
    try {
      devices = await fs.readdir(vRoot, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const d of devices) {
      if (!d.isDirectory()) continue;
      if (d.name.startsWith('_')) continue; // _design-src, _shared
      const dRoot = path.join(vRoot, d.name);
      const files = await fs.readdir(dRoot);
      for (const f of files) {
        if (!f.endsWith('.html')) continue;
        const abs = path.join(dRoot, f);
        const rel = path.relative(DESIGNS_ROOT, abs);
        out.push({
          version: v.name,
          device: d.name,
          file: f,
          rel: rel.split(path.sep).join('/'),
          abs,
        });
      }
    }
  }
  return out;
}

function renderIndex(hosts) {
  const rows = hosts.map(h => `
    <li>
      <a href="/design/${h.rel}" target="design">
        <span class="v">${h.version}</span>
        <span class="d">${h.device}</span>
        <span class="f">${h.file}</span>
      </a>
    </li>`).join('');
  const playgroundRow = `
    <li>
      <a href="/play" target="design" style="background:#0f1a0c;border-color:#1d2a16;color:#9bff66">
        <span class="v">▶</span>
        <span class="d">Playground</span>
        <span class="f">상태/숫자/태그 인터랙티브</span>
      </a>
    </li>`;
  return `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<title>Nextion Inspector</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{height:100%;background:#0a0a0a;color:#ddd;font:13px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
  .app{display:flex;height:100vh;width:100vw;overflow:hidden}
  .sidebar{flex:0 0 280px;background:#111;border-right:1px solid #222;padding:16px;overflow-y:auto;overflow-x:hidden}
  .app.sb-collapsed .sidebar{display:none}
  .sb-toggle{position:fixed;top:8px;left:252px;z-index:100;width:24px;height:24px;background:#161616;border:1px solid #2a2a2a;border-radius:4px;color:#bbb;cursor:pointer;font:13px monospace;line-height:1;padding:0;display:flex;align-items:center;justify-content:center}
  .sb-toggle:hover{color:#fff;border-color:#444;background:#1a1a1a}
  .app.sb-collapsed .sb-toggle{left:8px}
  .sidebar h1{font-size:14px;font-weight:700;letter-spacing:.08em;margin-bottom:12px;color:#fff}
  .sidebar h2{font-size:11px;font-weight:600;letter-spacing:.15em;text-transform:uppercase;color:#666;margin:16px 0 8px}
  .sidebar ul{list-style:none}
  .sidebar li{margin:2px 0}
  .sidebar a{display:block;padding:6px 10px;border-radius:4px;color:#bbb;text-decoration:none;border:1px solid transparent}
  .sidebar a:hover{background:#1a1a1a;color:#fff;border-color:#222}
  .sidebar .v{display:inline-block;min-width:24px;color:#888;font-family:monospace;font-size:11px}
  .sidebar .d{color:#fff;margin-right:6px}
  .sidebar .f{color:#666;font-size:11px}
  .sidebar .hint{color:#555;font-size:11px;line-height:1.6;margin-top:12px;padding:10px;background:#0f0f0f;border-radius:4px;border:1px solid #1a1a1a}
  .sidebar kbd{background:#222;border:1px solid #333;border-radius:3px;padding:1px 5px;font-family:monospace;font-size:10px;color:#ccc}
  .main{flex:1 1 auto;min-width:0;background:#0a0a0a;position:relative;overflow:hidden}
  .main iframe{width:100%;height:100%;border:0;background:#000}
  .empty{display:flex;align-items:center;justify-content:center;height:100%;color:#444;font-size:14px}
  .legend{position:absolute;top:8px;right:8px;background:#000a;backdrop-filter:blur(4px);padding:8px 12px;border-radius:6px;border:1px solid #222;font-size:11px;line-height:1.8;z-index:10}
  .legend .dot{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px;vertical-align:middle}
</style></head>
<body>
<div class="app" id="app">
  <button class="sb-toggle" id="sb-toggle" title="좌측 패널 접기/펼치기 (단축키 [)" aria-label="toggle sidebar">❮</button>
  <aside class="sidebar">
    <h1>NEXTION INSPECTOR</h1>
    <h2>플레이그라운드</h2>
    <ul>${playgroundRow}</ul>
    <h2>디자인 (호스트 전체)</h2>
    <ul>${rows || '<li style="color:#555;padding:10px">designs/ 비어있음</li>'}</ul>
    <div class="hint">
      이 툴은 <b>readonly</b>. 태그 편집은 JSX 에서.<br><br>
      왼쪽 목록 클릭 → 디자인 iframe 로드.<br>
      오버레이는 자동으로 나타남.<br><br>
      단축키<br>
      <kbd>O</kbd> 오버레이 on/off<br>
      <kbd>L</kbd> 라벨 on/off<br>
      <kbd>W</kbd> 경고만 표시
    </div>
  </aside>
  <main class="main">
    <iframe name="design" src="/play"></iframe>
  </main>
</div>
<script>
  (function(){
    var KEY = 'nx-inspector-sb-collapsed-v1';
    var app = document.getElementById('app');
    var btn = document.getElementById('sb-toggle');
    function apply(c){
      app.classList.toggle('sb-collapsed', !!c);
      btn.textContent = c ? '❯' : '❮';
    }
    var saved = false;
    try { saved = localStorage.getItem(KEY) === '1'; } catch(e){}
    apply(saved);
    btn.onclick = function(){
      var next = !app.classList.contains('sb-collapsed');
      apply(next);
      try { localStorage.setItem(KEY, next ? '1' : '0'); } catch(e){}
    };
    window.addEventListener('keydown', function(e){
      if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
      if (e.key === '[') { btn.click(); }
    });
  })();
</script>
</body></html>`;
}

/**
 * HTML 호스트에 inspector overlay 를 주입한다.
 * `</body>` 직전에 `<script src="/_inspector/overlay.js"></script>` 삽입.
 */
function injectOverlay(html) {
  const tag = '<script src="/_inspector/overlay.js"></script>\n';
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, tag + '</body>');
  }
  return html + tag;
}

/**
 * 브라우저에서 돌 overlay 스크립트. iframe 안에서 실행됨.
 * window.__nxReady 가 true 가 될 때까지 기다린 뒤 DOM 을 스캔.
 */
const OVERLAY_JS = `(function () {
  'use strict';
  const TYPE_COLORS = {
    number: '#ff4080',
    anim: '#40c0ff',
    gif: '#ffa040',
    jpg: '#40ff40',
    font: '#4080ff',
    button: '#c040ff',
    skip: '#606060',
  };
  const MISSING_COLOR = '#ff4040';

  let overlayOn = true;
  let labelsOn = true;
  let warningsOnly = false;

  function waitReady() {
    return new Promise(res => {
      if (window.__nxReady) return res();
      const iv = setInterval(() => {
        if (window.__nxReady) { clearInterval(iv); res(); }
      }, 50);
      setTimeout(() => { clearInterval(iv); res(); }, 8000);
    });
  }

  function isDigitOnly(text) {
    const t = (text || '').trim();
    if (!t) return false;
    if (t.length > 8) return false;
    return /^-?\\d+([.,]\\d+)?%?$/.test(t);
  }

  function hasAncestorNumberTag(el) {
    let cur = el;
    while (cur && cur !== document.body) {
      if (cur.dataset && (
        cur.dataset.nxExport === 'number' ||
        'nxNumberMin' in cur.dataset ||
        'nxNumberMax' in cur.dataset ||
        'nxSkip' in cur.dataset
      )) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function isSystemFont(family) {
    const n = (family || '').toLowerCase().replace(/['"\\s]/g, '');
    return ['serif','sans-serif','monospace','system-ui','-apple-system','blinkmacsystemfont'].some(s => n === s);
  }
  function hasWebFont(cs) {
    const parts = (cs.fontFamily || '').split(',').map(s => s.trim().replace(/^['"]|['"]$/g, ''));
    return parts.some(f => f && !isSystemFont(f));
  }
  function isInSvg(el) {
    let cur = el;
    while (cur) {
      if (cur.namespaceURI === 'http://www.w3.org/2000/svg') return true;
      cur = cur.parentElement;
    }
    return false;
  }
  function isInAriaHidden(el) {
    let cur = el;
    while (cur) {
      if (cur.getAttribute && cur.getAttribute('aria-hidden') === 'true') return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function findMissingNumberCandidates() {
    const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (!isDigitOnly(n.textContent)) return NodeFilter.FILTER_REJECT;
        const p = n.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        // 부모가 자식 1개 (이 텍스트 노드) 만 있어야 한다 — 복합 텍스트 레이블 제외
        if (p.childNodes.length !== 1) return NodeFilter.FILTER_REJECT;
        const cs = getComputedStyle(p);
        if (cs.display === 'none' || cs.visibility === 'hidden') return NodeFilter.FILTER_REJECT;
        // SVG 안의 <text> 나 장식 요소는 Nextion 리소스화 대상이 아님
        if (isInSvg(p)) return NodeFilter.FILTER_REJECT;
        if (isInAriaHidden(p)) return NodeFilter.FILTER_REJECT;
        // 웹폰트가 적용됐는지 — Chakra Petch, JetBrains Mono 등. 시스템 폰트면 장식 텍스트일 확률 높음
        if (!hasWebFont(cs)) return NodeFilter.FILTER_REJECT;
        // 폰트 사이즈가 너무 작으면 (< 18px) label/id 일 확률 높음 — 실제 카운터는 대개 큼
        if (parseFloat(cs.fontSize) < 18) return NodeFilter.FILTER_REJECT;
        if (hasAncestorNumberTag(p)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    let node;
    while ((node = walker.nextNode())) {
      out.push({ el: node.parentElement, text: node.textContent.trim() });
    }
    return out;
  }

  function buildOverlay() {
    const prev = document.getElementById('__nx_inspector_root__');
    if (prev) prev.remove();

    const root = document.createElement('div');
    root.id = '__nx_inspector_root__';
    Object.assign(root.style, {
      position: 'absolute', top: '0', left: '0', width: '0', height: '0',
      zIndex: 2147483647, pointerEvents: 'none',
    });
    document.body.appendChild(root);

    const tagged = document.querySelectorAll('[data-nx-export]');
    const items = [];

    tagged.forEach((el, i) => {
      if (warningsOnly) return;
      const type = el.dataset.nxExport || 'jpg';
      const color = TYPE_COLORS[type] || '#888';
      const name = el.dataset.nxName || '(no-name)';
      const rect = el.getBoundingClientRect();
      const scrollY = window.scrollY || 0;
      const scrollX = window.scrollX || 0;

      const box = document.createElement('div');
      Object.assign(box.style, {
        position: 'absolute',
        left: (rect.left + scrollX) + 'px',
        top: (rect.top + scrollY) + 'px',
        width: rect.width + 'px',
        height: rect.height + 'px',
        outline: '2px dashed ' + color,
        outlineOffset: '-1px',
        pointerEvents: 'none',
        boxSizing: 'border-box',
      });
      root.appendChild(box);

      if (labelsOn) {
        const label = document.createElement('div');
        const meta = [];
        if (type === 'number') {
          const min = el.dataset.nxNumberMin;
          const max = el.dataset.nxNumberMax;
          meta.push('[' + (min ?? '?') + '..' + (max ?? '?') + ']');
        }
        if (type === 'anim') {
          const dur = el.dataset.nxDuration;
          const fps = el.dataset.nxFps;
          if (dur) meta.push(dur + 'ms');
          if (fps) meta.push(fps + 'fps');
        }
        label.textContent = type.toUpperCase() + ' · ' + name + (meta.length ? ' ' + meta.join(' ') : '');
        Object.assign(label.style, {
          position: 'absolute',
          left: (rect.left + scrollX) + 'px',
          top: (rect.top + scrollY - 16) + 'px',
          background: color,
          color: '#000',
          padding: '1px 6px',
          borderRadius: '2px',
          fontFamily: 'monospace',
          fontSize: '10px',
          fontWeight: '700',
          whiteSpace: 'nowrap',
          pointerEvents: 'auto',
          cursor: 'default',
        });
        root.appendChild(label);
      }

      items.push({ type, name, rect });
    });

    const missing = findMissingNumberCandidates();
    missing.forEach(m => {
      const rect = m.el.getBoundingClientRect();
      const scrollY = window.scrollY || 0;
      const scrollX = window.scrollX || 0;

      const box = document.createElement('div');
      Object.assign(box.style, {
        position: 'absolute',
        left: (rect.left + scrollX) + 'px',
        top: (rect.top + scrollY) + 'px',
        width: rect.width + 'px',
        height: rect.height + 'px',
        outline: '2px dashed ' + MISSING_COLOR,
        outlineOffset: '-1px',
        pointerEvents: 'none',
        boxSizing: 'border-box',
      });
      root.appendChild(box);

      if (labelsOn) {
        const label = document.createElement('div');
        label.textContent = '⚠ MISSING number? "' + m.text + '"';
        Object.assign(label.style, {
          position: 'absolute',
          left: (rect.left + scrollX) + 'px',
          top: (rect.top + scrollY - 16) + 'px',
          background: MISSING_COLOR,
          color: '#000',
          padding: '1px 6px',
          borderRadius: '2px',
          fontFamily: 'monospace',
          fontSize: '10px',
          fontWeight: '700',
          whiteSpace: 'nowrap',
        });
        root.appendChild(label);
      }
    });

    return { taggedCount: items.length, missingCount: missing.length };
  }

  function renderSummary(stats) {
    const prev = document.getElementById('__nx_inspector_summary__');
    if (prev) prev.remove();

    const bar = document.createElement('div');
    bar.id = '__nx_inspector_summary__';
    Object.assign(bar.style, {
      position: 'fixed',
      left: '8px',
      bottom: '8px',
      zIndex: 2147483647,
      background: '#000c',
      color: '#fff',
      padding: '6px 10px',
      fontFamily: 'monospace',
      fontSize: '11px',
      borderRadius: '4px',
      border: '1px solid #333',
      pointerEvents: 'none',
      backdropFilter: 'blur(4px)',
    });
    bar.innerHTML =
      '<span style="color:#40ff40">' + stats.taggedCount + ' tagged</span>' +
      ' · <span style="color:' + (stats.missingCount > 0 ? MISSING_COLOR : '#888') + '">' +
        stats.missingCount + ' missing' +
      '</span>' +
      ' · <span style="color:#666">[O]verlay [L]abels [W]arnings-only</span>';
    document.body.appendChild(bar);
  }

  function rebuild() {
    if (!overlayOn) {
      const prev = document.getElementById('__nx_inspector_root__');
      if (prev) prev.remove();
      return;
    }
    const stats = buildOverlay();
    renderSummary(stats);
  }

  async function main() {
    await waitReady();
    rebuild();

    window.addEventListener('keydown', (e) => {
      if (e.target && /input|textarea/i.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === 'o') { overlayOn = !overlayOn; rebuild(); }
      else if (k === 'l') { labelsOn = !labelsOn; rebuild(); }
      else if (k === 'w') { warningsOnly = !warningsOnly; rebuild(); }
    });

    let rAF;
    window.addEventListener('resize', () => {
      cancelAnimationFrame(rAF);
      rAF = requestAnimationFrame(rebuild);
    });
  }
  main();
})();
`;

// design 자산은 편집기/플레이그라운드에서 자주 갱신되므로 캐시 비활성.
const NO_CACHE = 'no-cache, no-store, must-revalidate';

async function serveFile(res, absPath) {
  try {
    const data = await fs.readFile(absPath);
    res.writeHead(200, { 'Content-Type': mimeFor(absPath), 'Cache-Control': NO_CACHE });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404');
  }
}

async function serveHtmlWithInjection(res, absPath) {
  try {
    const raw = await fs.readFile(absPath, 'utf8');
    const injected = injectOverlay(raw);
    res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': NO_CACHE });
    res.end(injected);
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('err ' + e.message);
  }
}

// ============================================================================
// JSX surgical patcher — 정규식 + brace-balance 로 data-nx-name 매칭 후
// 같은 오프닝 태그 내 style={{...}} 의 numeric prop 또는 단일 텍스트 노드 갱신.
// 기존 deps 추가 없이 동작하도록 의도적으로 단순화.
// ============================================================================

const PLACEHOLDER_TOKEN = ' __P__ ';

// 런타임 nxName 값 (예: "02_altar_03_activated_score_max10") 로부터 JSX 의
// 리터럴/템플릿 attribute 값에 매치되는 정규식 빌드.
// - 리터럴: 정확 일치
// - 템플릿: ${...} 또는 {literal} placeholder 부분을 .+? 로 치환
function nameToLiteralRe(name) {
  return new RegExp('data-nx-name=["\']' + escapeRe(name) + '["\']');
}

function escapeRe(s) {
  return s.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&');
}

function templateValueToRe(tmplBody) {
  // tmplBody 는 backticks 사이 본문. ${...} 부분을 SENTINEL 로 치환 후 escape, 그 후 SENTINEL → .+?
  const masked = tmplBody.replace(/\$\{[^}]*\}/g, PLACEHOLDER_TOKEN);
  const escaped = escapeRe(masked);
  const pattern = escaped.split(escapeRe(PLACEHOLDER_TOKEN)).join('.+?');
  return new RegExp('^' + pattern + '$');
}

// 파일 src 에서 nxName 매칭되는 data-nx-name 어노테이션의 시작 인덱스를 반환 (없으면 -1).
function findNameAttrIndex(src, name) {
  // 1) 리터럴
  const litRe = nameToLiteralRe(name);
  const litM = litRe.exec(src);
  if (litM) return litM.index;
  // 2) 템플릿 — 모든 data-nx-name={`...`} 후보 순회
  const tmplGlobal = /data-nx-name=\{`([^`]*)`\}/g;
  let m;
  while ((m = tmplGlobal.exec(src))) {
    try {
      const re = templateValueToRe(m[1]);
      if (re.test(name)) return m.index;
    } catch {}
  }
  return -1;
}

// 주어진 위치(`<` 가 아니라 attribute 위치)에서 enclosing JSX opening tag 의
// `<Tag` 시작 인덱스를 backwards walk 로 찾음. JSX 안 attribute 값에는 `<` 가
// 거의 안 들어가므로 단순 backward 스캔.
function findOpeningTagStart(src, attrPos) {
  for (let i = attrPos; i >= 0; i--) {
    if (src[i] === '<' && /[A-Za-z_]/.test(src[i + 1] || '')) return i;
  }
  return -1;
}

// 오프닝 태그의 종료 `>` 위치를 forward walk 로 찾음 (brace/string 인지).
function findOpeningTagEnd(src, openStart) {
  let i = openStart + 1;
  let braceDepth = 0;
  let inStr = null;
  while (i < src.length) {
    const ch = src[i];
    if (inStr) {
      if (ch === '\\') { i += 2; continue; }
      if (ch === inStr) inStr = null;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inStr = ch;
      i++;
      continue;
    }
    if (ch === '{') braceDepth++;
    else if (ch === '}') braceDepth--;
    else if (braceDepth === 0 && ch === '>') return i;
    i++;
  }
  return -1;
}

// 오프닝 태그 영역에서 style={{ <body> }} 의 inner body 범위 반환.
function findStyleBodyRange(src, openStart, openEnd) {
  const region = src.slice(openStart, openEnd + 1);
  const m = /style\s*=\s*\{\s*\{/.exec(region);
  if (!m) return null;
  const bodyStart = openStart + m.index + m[0].length;
  let i = bodyStart;
  let depth = 1;
  let inStr = null;
  while (i < src.length) {
    const ch = src[i];
    if (inStr) {
      if (ch === '\\') { i += 2; continue; }
      if (ch === inStr) inStr = null;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inStr = ch;
      i++;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return { bodyStart, bodyEnd: i };
    }
    i++;
  }
  return null;
}

// style body 텍스트 안 prop 갱신. set: {top:80, left:100, ...}
// 반환: { body, warnings }
function patchStyleBody(body, set) {
  const warnings = [];
  let out = body;
  for (const [key, value] of Object.entries(set)) {
    const numRe = new RegExp(`(\\b${key}\\s*:\\s*)(-?\\d+(?:\\.\\d+)?)(\\s*[,}\\n])`);
    const strRe = new RegExp(`(\\b${key}\\s*:\\s*["'])(-?\\d+(?:\\.\\d+)?)(px|%)?(["'])`);
    const propRe = new RegExp(`\\b${key}\\s*:`);
    if (numRe.test(out)) {
      out = out.replace(numRe, (m, a, _n, c) => a + value + c);
    } else if (strRe.test(out)) {
      out = out.replace(strRe, (m, a, _n, suffix, q) => a + value + (suffix || '') + q);
    } else if (propRe.test(out)) {
      warnings.push(`${key}: non-literal value (expression/computed); skipped — edit in source`);
    } else {
      // prop 부재 — 끝에 삽입. 멀티라인이면 마지막 prop 줄의 들여쓰기 흉내, 단일라인이면 inline.
      const m = out.match(/^([\s\S]*?)(\s*)$/);
      const core = m ? m[1] : out;
      const trail = m ? m[2] : '';
      const sep = (core === '' || /,\s*$/.test(core)) ? '' : ',';
      const isMultiline = out.includes('\n');
      if (isMultiline) {
        // 마지막 non-empty 라인의 leading whitespace 를 들여쓰기로 복제
        const lines = core.split('\n');
        let indent = '';
        for (let i = lines.length - 1; i >= 0; i--) {
          if (lines[i].trim()) { indent = (lines[i].match(/^\s*/) || [''])[0]; break; }
        }
        out = core + sep + '\n' + indent + key + ': ' + value + trail;
      } else {
        out = core + sep + (core ? ' ' : '') + key + ': ' + value + trail;
      }
    }
  }
  return { body: out, warnings };
}

// 오프닝 태그 영역에서 attribute 값 갱신 / 삽입.
// - `name="value"` (또는 ' / `): 따옴표 안 값 치환
// - `name={123}` (순수 숫자 리터럴): 값 치환
// - `name={...expression...}` (식): warning, 변경 없음
// - 미존재: `>` 직전에 `name="value"` 삽입
// 빈 문자열 value 가 들어오면 attribute 자체를 제거.
function patchAttrInOpeningTag(src, openStart, openEnd, attrName, newValue) {
  const attrEsc = escapeRe(attrName);
  // 오프닝 태그의 절대 위치를 알기 위해 region 안에서 찾고 글로벌 인덱스로 환산.
  // 따옴표 리터럴: name="..."  /  name='...'
  const litRe = new RegExp(attrEsc + '\\s*=\\s*(["\'])([^"\'`]*)\\1', 'g');
  // 중괄호 식: name={...}
  const brRe = new RegExp(attrEsc + '\\s*=\\s*\\{', 'g');

  const region = src.slice(openStart, openEnd + 1);

  litRe.lastIndex = 0;
  const litM = litRe.exec(region);
  if (litM) {
    const matchStart = openStart + litM.index;
    const matchEnd = matchStart + litM[0].length;
    if (newValue === '') {
      // attribute 제거 — 앞쪽 공백 한 칸 같이 정리
      let removeStart = matchStart;
      while (removeStart > openStart && /\s/.test(src[removeStart - 1])) removeStart--;
      return { src: src.slice(0, removeStart) + src.slice(matchEnd), warnings: [] };
    }
    const newAttr = `${attrName}="${String(newValue).replace(/"/g, '&quot;')}"`;
    return { src: src.slice(0, matchStart) + newAttr + src.slice(matchEnd), warnings: [] };
  }

  brRe.lastIndex = 0;
  const brM = brRe.exec(region);
  if (brM) {
    const braceStart = openStart + brM.index + brM[0].length - 1; // '{' 위치
    let i = braceStart + 1, depth = 1, inStr = null;
    while (i < src.length) {
      const ch = src[i];
      if (inStr) {
        if (ch === '\\') { i += 2; continue; }
        if (ch === inStr) inStr = null;
        i++; continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') { inStr = ch; i++; continue; }
      if (ch === '{') depth++;
      else if (ch === '}') { depth--; if (depth === 0) break; }
      i++;
    }
    if (depth !== 0) return { src, warnings: [`${attrName}: brace 매칭 실패`] };
    const inner = src.slice(braceStart + 1, i).trim();
    // 순수 숫자 리터럴이면 in-place 치환. 그 외(식/템플릿)는 변경 안 함.
    if (/^-?\d+(?:\.\d+)?$/.test(inner)) {
      if (newValue === '') {
        // 제거: name={123} 통째로 제거
        const matchStart = openStart + brM.index;
        const matchEnd = i + 1;
        let removeStart = matchStart;
        while (removeStart > openStart && /\s/.test(src[removeStart - 1])) removeStart--;
        return { src: src.slice(0, removeStart) + src.slice(matchEnd), warnings: [] };
      }
      return {
        src: src.slice(0, braceStart) + '{' + newValue + '}' + src.slice(i + 1),
        warnings: [],
      };
    }
    return { src, warnings: [`${attrName}: expression value (식 — 직접 수정 필요)`] };
  }

  // 부재 → 삽입 (빈 값이면 무시)
  if (newValue === '') return { src, warnings: [] };
  let insertAt = openEnd;
  if (src[insertAt - 1] === '/') insertAt -= 1;
  while (insertAt > openStart && /\s/.test(src[insertAt - 1])) insertAt--;
  const insertion = ` ${attrName}="${String(newValue).replace(/"/g, '&quot;')}"`;
  return { src: src.slice(0, insertAt) + insertion + src.slice(insertAt), warnings: [] };
}

// 텍스트 컨텐츠 갱신: <Tag ...>OLD</Tag> 형태에서 OLD 부분을 NEW 로.
// 단, 컨텐츠 안에 `<` `{` `}` 가 없는 단순 JSXText 에 한해서.
// openEnd 는 오프닝 태그의 `>` 인덱스. tagName 은 src.slice(openStart+1) 의
// 식별자 (단순 영숫자/_).
function patchSingleTextContent(src, openStart, openEnd, newText) {
  // 닫는 태그 찾기 — 같은 컴포넌트 깊이로 매칭. 단순 케이스만 지원.
  const tagNameMatch = /^<([A-Za-z_][A-Za-z0-9_]*)/.exec(src.slice(openStart, openEnd + 1));
  if (!tagNameMatch) return { src, warnings: ['cannot identify tag name'] };
  const tagName = tagNameMatch[1];

  // 오프닝 태그가 self-closing 이면 텍스트 없음.
  if (src[openEnd - 1] === '/') return { src, warnings: ['self-closing tag — no text node'] };

  const contentStart = openEnd + 1;
  // 같은 이름의 중첩된 태그를 깊이 추적하며 매칭되는 닫는 태그를 찾는다.
  const openRe = new RegExp(`<${tagName}(?=[\\s/>])`, 'g');
  const closeRe = new RegExp(`</${tagName}\\s*>`, 'g');
  let depth = 1;
  let pos = contentStart;
  let closePos = -1;
  while (pos < src.length && depth > 0) {
    openRe.lastIndex = pos;
    closeRe.lastIndex = pos;
    const o = openRe.exec(src);
    const c = closeRe.exec(src);
    if (!c) break;
    if (o && o.index < c.index) {
      depth++;
      pos = o.index + o[0].length;
    } else {
      depth--;
      if (depth === 0) { closePos = c.index; break; }
      pos = c.index + c[0].length;
    }
  }
  if (closePos < 0) return { src, warnings: ['no matching closing tag'] };

  const content = src.slice(contentStart, closePos);
  if (/[<{}]/.test(content)) {
    return { src, warnings: ['mixed/expression children — text edit not supported'] };
  }
  // 앞뒤 공백 보존 + 가운데 텍스트만 교체.
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(content);
  const newContent = (m ? m[1] : '') + newText + (m ? m[3] : '');
  const newSrc = src.slice(0, contentStart) + newContent + src.slice(closePos);
  return { src: newSrc, warnings: [] };
}

// guiId 형식: "<urlOrRelPath>:<line>:<col>" (line/col 은 Babel JSXOpeningElement loc.start)
function parseGuiId(id) {
  if (!id || typeof id !== 'string') return null;
  const m = /^(.+):(\d+):(\d+)$/.exec(id);
  if (!m) return null;
  return { rawPath: m[1], line: +m[2], col: +m[3] };
}

function lineColToIndex(content, line, col) {
  let idx = 0;
  let curLine = 1;
  while (curLine < line) {
    const nl = content.indexOf('\n', idx);
    if (nl < 0) return -1;
    idx = nl + 1;
    curLine++;
  }
  return idx + col;
}

// guiId 의 line/col 위치에서 enclosing JSXOpeningElement 의 `<` 위치를 찾음.
// JSX 가 편집되어 위치가 약간 어긋났을 수 있으므로 해당 라인의 첫 `<` 도 fallback.
function findOpeningTagStartByGuiId(src, guiId) {
  const p = parseGuiId(guiId);
  if (!p) return -1;
  const at = lineColToIndex(src, p.line, p.col);
  if (at < 0) return -1;
  if (src[at] === '<' && /[A-Za-z_]/.test(src[at + 1] || '')) return at;
  // 라인 범위 안에서 첫 `<Tag` 찾기 (편집으로 컬럼이 살짝 밀린 경우)
  const lineStart = src.lastIndexOf('\n', at) + 1;
  const lineEnd = src.indexOf('\n', at);
  const search = src.slice(lineStart, lineEnd === -1 ? src.length : lineEnd);
  const m = /<[A-Za-z_]/.exec(search);
  if (m) return lineStart + m.index;
  return -1;
}

// ============================================================================
// FSM 편집 — Altar.fsm.js / Generator.fsm.js / ... 의 states · transitions · initial
// 을 정규식 + brace-balance 로 surgical 갱신. 코멘트/포맷팅 보존.
// ============================================================================

function balanceBraces(src, openBracePos) {
  if (src[openBracePos] !== '{') return -1;
  let depth = 1;
  let inStr = null;
  let i = openBracePos + 1;
  while (i < src.length) {
    const ch = src[i];
    if (inStr) {
      if (ch === '\\') { i += 2; continue; }
      if (ch === inStr) inStr = null;
      i++; continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') { inStr = ch; i++; continue; }
    if (ch === '{') depth++;
    else if (ch === '}') { depth--; if (depth === 0) return i; }
    i++;
  }
  return -1;
}

// 스코프 내에서 `<key>: {` (bareword 또는 quoted) 를 찾아 그 value 의
// `{`/`}` 위치 + key 시작 인덱스 반환.
function findKeyBlock(src, scopeStart, scopeEnd, key) {
  const slice = src.slice(scopeStart, scopeEnd);
  const re = new RegExp('(?:^|[\\s,{(])(?:["\']?)' + escapeRe(key) + '(?:["\']?)\\s*:\\s*\\{', 'm');
  const m = re.exec(slice);
  if (!m) return null;
  const open = scopeStart + m.index + m[0].length - 1;
  const close = balanceBraces(src, open);
  if (close < 0) return null;
  const keyOffsetInSlice = slice.indexOf(key, m.index);
  const keyStart = scopeStart + keyOffsetInSlice;
  return { keyStart, open, close };
}

function findStatesBody(src) {
  const m = /\bstates\s*:\s*\{/.exec(src);
  if (!m) return null;
  const open = m.index + m[0].length - 1;
  const close = balanceBraces(src, open);
  if (close < 0) return null;
  return { open, close };
}

function findStateOnBlock(src, stateName) {
  const states = findStatesBody(src);
  if (!states) return { error: 'states: not found' };
  const stateBlock = findKeyBlock(src, states.open + 1, states.close, stateName);
  if (!stateBlock) return { error: `state not found: ${stateName}` };
  const onBlock = findKeyBlock(src, stateBlock.open + 1, stateBlock.close, 'on');
  return { states, stateBlock, onBlock: onBlock || null };
}

// FSM 작업: initial 변경
function setFsmInitial(src, stateName) {
  const re = /(\binitial\s*:\s*)(["'`])([^"'`]*)(\2)/;
  if (!re.test(src)) return { src, warnings: ['initial: not found'] };
  return { src: src.replace(re, (_m, a, q, _v, q2) => a + q + stateName + q2), warnings: [] };
}

// 새 state 추가 — `states: {}` 끝에 `<name>: { on: {} },` 삽입
function addFsmState(src, stateName) {
  if (!/^[\w-]+$/.test(stateName)) return { src, warnings: [`invalid state name: ${stateName}`] };
  const states = findStatesBody(src);
  if (!states) return { src, warnings: ['states: not found'] };
  const exists = findKeyBlock(src, states.open + 1, states.close, stateName);
  if (exists) return { src, warnings: [`state already exists: ${stateName}`] };
  const lineStart = src.lastIndexOf('\n', states.close) + 1;
  const closeIndent = src.slice(lineStart, states.close).match(/^\s*/)[0];
  const stateIndent = closeIndent + '  ';
  // 하이픈 등 들어간 이름은 따옴표 필요
  const keyLit = /^[A-Za-z_][\w]*$/.test(stateName) ? stateName : '"' + stateName + '"';
  const insertion = stateIndent + keyLit + ': { on: {} },\n';
  return { src: src.slice(0, lineStart) + insertion + src.slice(lineStart), warnings: [] };
}

// state 삭제 — 라인 통째로 제거
function deleteFsmState(src, stateName) {
  const states = findStatesBody(src);
  if (!states) return { src, warnings: ['states: not found'] };
  const block = findKeyBlock(src, states.open + 1, states.close, stateName);
  if (!block) return { src, warnings: [`state not found: ${stateName}`] };
  // 해당 state 의 라인 시작 ~ 닫는 brace 다음의 trailing 공백/콤마/개행 까지 제거
  let removeStart = src.lastIndexOf('\n', block.keyStart) + 1;
  let removeEnd = block.close + 1;
  while (removeEnd < src.length && (src[removeEnd] === ' ' || src[removeEnd] === '\t')) removeEnd++;
  if (src[removeEnd] === ',') removeEnd++;
  if (src[removeEnd] === '\n') removeEnd++;
  // 참조 검사 — `"<state>"` 가 (transition target / initial / 등) 남아있으면 warning
  const newSrc = src.slice(0, removeStart) + src.slice(removeEnd);
  const refs = countMatches(newSrc, '["\']' + escapeRe(stateName) + '["\']');
  const warnings = [];
  if (refs > 0) warnings.push(`state "${stateName}" 가 ${refs}곳에서 여전히 참조됨 (initial 또는 transition target). 직접 정리 필요`);
  return { src: newSrc, warnings };
}

function countMatches(src, pattern) {
  const re = new RegExp(pattern, 'g');
  let n = 0;
  while (re.exec(src)) n++;
  return n;
}

// state 의 on 블록이 없으면 생성
function ensureOnBlock(src, stateName) {
  const r = findStateOnBlock(src, stateName);
  if (r.error) return { src, error: r.error };
  if (r.onBlock) return { src, onBlock: r.onBlock };
  // state body 시작에 `on: {},` 삽입
  const stateBlock = r.stateBlock;
  const bodyStart = stateBlock.open + 1;
  const lineStart = src.lastIndexOf('\n', stateBlock.close) + 1;
  const closeIndent = src.slice(lineStart, stateBlock.close).match(/^\s*/)[0];
  const itemIndent = closeIndent + '  ';
  const insertion = '\n' + itemIndent + 'on: {},';
  const newSrc = src.slice(0, bodyStart) + insertion + src.slice(bodyStart);
  // re-find
  const r2 = findStateOnBlock(newSrc, stateName);
  return { src: newSrc, onBlock: r2.onBlock };
}

function addFsmTransition(src, stateName, event, target) {
  if (!/^[\w-]+$/.test(event)) return { src, warnings: [`invalid event name: ${event}`] };
  const r = ensureOnBlock(src, stateName);
  if (r.error) return { src, warnings: [r.error] };
  src = r.src;
  const onBlock = r.onBlock;
  const onBody = src.slice(onBlock.open + 1, onBlock.close);
  if (new RegExp('\\b' + escapeRe(event) + '\\s*:').test(onBody)) {
    return { src, warnings: [`transition already exists: ${event}`] };
  }
  const isMultiline = onBody.includes('\n');
  const keyLit = /^[A-Za-z_][\w]*$/.test(event) ? event : '"' + event + '"';
  if (onBody.trim() === '') {
    // 빈 {} → inline
    const newSrc = src.slice(0, onBlock.open + 1) + ' ' + keyLit + ': "' + target + '" ' + src.slice(onBlock.close);
    return { src: newSrc, warnings: [] };
  }
  if (isMultiline) {
    const lineStart = src.lastIndexOf('\n', onBlock.close) + 1;
    const closeIndent = src.slice(lineStart, onBlock.close).match(/^\s*/)[0];
    const im = onBody.match(/\n(\s+)\S/);
    const indent = im ? im[1] : (closeIndent + '  ');
    // 마지막 항목이 trailing comma 가 없으면 추가
    let newSrc = src;
    const beforeClose = src.slice(0, onBlock.close).replace(/\s+$/, '');
    if (!/,$/.test(beforeClose)) {
      // insert comma before close
      const trailEnd = onBlock.close;
      const trailStart = beforeClose.length;
      newSrc = src.slice(0, trailStart) + ',' + src.slice(trailStart);
    }
    // After comma fixup, recompute close position
    const newClose = onBlock.close + (newSrc.length - src.length);
    const newLineStart = newSrc.lastIndexOf('\n', newClose) + 1;
    const insertion = indent + keyLit + ': "' + target + '",\n';
    return { src: newSrc.slice(0, newLineStart) + insertion + newSrc.slice(newLineStart), warnings: [] };
  }
  // 단일 라인 non-empty: 마지막 non-ws 문자 뒤에 ", EVENT: "target"" 삽입 (원본 spacing 유지)
  // 단, 마지막 non-ws 가 이미 콤마면 (= dangling trailing comma) 콤마 중복 방지.
  let lastNonWs = onBlock.close - 1;
  while (lastNonWs > onBlock.open && /\s/.test(src[lastNonWs])) lastNonWs--;
  const alreadyHasTrailingComma = src[lastNonWs] === ',';
  const insertion = (alreadyHasTrailingComma ? ' ' : ', ') + keyLit + ': "' + target + '"';
  return { src: src.slice(0, lastNonWs + 1) + insertion + src.slice(lastNonWs + 1), warnings: [] };
}

function deleteFsmTransition(src, stateName, event) {
  const r = findStateOnBlock(src, stateName);
  if (r.error) return { src, warnings: [r.error] };
  if (!r.onBlock) return { src, warnings: ['no on: block'] };
  const onBody = src.slice(r.onBlock.open + 1, r.onBlock.close);
  // `EVENT: "target"` (with optional preceding/trailing comma + whitespace)
  // 두 패턴 시도: 1) "EVENT: ...,\n" 2) ", EVENT: ..." (single-line)
  const re1 = new RegExp('(\\n\\s*)?(?:["\']?)' + escapeRe(event) + '(?:["\']?)\\s*:\\s*(["\'`])[^"\'`]*\\2(\\s*,)?');
  if (!re1.test(onBody)) return { src, warnings: [`transition not found: ${event}`] };
  let newOnBody = onBody.replace(re1, '');
  // 정리: 인접 콤마(`,,` 또는 `, ,`) 와 블록 시작 직후 dangling 콤마 제거.
  newOnBody = newOnBody.replace(/,\s*,/g, ',').replace(/^(\s*),/, '$1');
  return { src: src.slice(0, r.onBlock.open + 1) + newOnBody + src.slice(r.onBlock.close), warnings: [] };
}

function renameFsmEvent(src, stateName, oldEvent, newEvent) {
  if (!/^[\w-]+$/.test(newEvent)) return { src, warnings: [`invalid event name: ${newEvent}`] };
  const r = findStateOnBlock(src, stateName);
  if (r.error || !r.onBlock) return { src, warnings: [r.error || 'no on: block'] };
  const onBody = src.slice(r.onBlock.open + 1, r.onBlock.close);
  // bare 또는 quoted: EVENT: / "EVENT": / 'EVENT':
  const re = new RegExp('(["\']?)' + escapeRe(oldEvent) + '\\1(\\s*:)');
  if (!re.test(onBody)) return { src, warnings: [`event not found: ${oldEvent}`] };
  const newKey = /^[A-Za-z_][\w]*$/.test(newEvent) ? newEvent : '"' + newEvent + '"';
  const newOnBody = onBody.replace(re, (m, q, c) => newKey + c);
  return { src: src.slice(0, r.onBlock.open + 1) + newOnBody + src.slice(r.onBlock.close), warnings: [] };
}

function setFsmTransitionTarget(src, stateName, event, target) {
  const r = findStateOnBlock(src, stateName);
  if (r.error || !r.onBlock) return { src, warnings: [r.error || 'no on: block'] };
  const onBody = src.slice(r.onBlock.open + 1, r.onBlock.close);
  const re = new RegExp('((?:["\']?)' + escapeRe(event) + '(?:["\']?)\\s*:\\s*)(["\'`])([^"\'`]*)(\\2)');
  if (!re.test(onBody)) return { src, warnings: [`event not found: ${event}`] };
  const newOnBody = onBody.replace(re, (m, a, q, _v, q2) => a + q + target + q2);
  return { src: src.slice(0, r.onBlock.open + 1) + newOnBody + src.slice(r.onBlock.close), warnings: [] };
}

// 한 edit 적용. 실패 시 src 유지 + warnings 누적.
function applyOneEdit(src, edit) {
  // FSM ops
  if (edit.kind === 'fsm-set-initial') return setFsmInitial(src, edit.state);
  if (edit.kind === 'fsm-add-state') return addFsmState(src, edit.state);
  if (edit.kind === 'fsm-delete-state') return deleteFsmState(src, edit.state);
  if (edit.kind === 'fsm-add-transition') return addFsmTransition(src, edit.state, edit.event, edit.target);
  if (edit.kind === 'fsm-delete-transition') return deleteFsmTransition(src, edit.state, edit.event);
  if (edit.kind === 'fsm-rename-event') return renameFsmEvent(src, edit.state, edit.oldEvent, edit.newEvent);
  if (edit.kind === 'fsm-set-transition-target') return setFsmTransitionTarget(src, edit.state, edit.event, edit.target);

  // JSX style/text ops
  let openStart = -1;
  let label = '';
  const sel = edit?.selector || {};
  if (sel.nxName) {
    label = `nxName=${sel.nxName}`;
    const attrPos = findNameAttrIndex(src, sel.nxName);
    if (attrPos < 0) return { src, warnings: [`name not found: ${sel.nxName}`] };
    openStart = findOpeningTagStart(src, attrPos);
  } else if (sel.guiId) {
    label = `guiId=${sel.guiId}`;
    openStart = findOpeningTagStartByGuiId(src, sel.guiId);
  } else {
    return { src, warnings: ['edit needs selector.nxName or selector.guiId'] };
  }
  if (openStart < 0) return { src, warnings: [`opening tag start not found for ${label}`] };
  const openEnd = findOpeningTagEnd(src, openStart);
  if (openEnd < 0) return { src, warnings: [`opening tag end not found for ${label}`] };

  if (edit.kind === 'style') {
    const range = findStyleBodyRange(src, openStart, openEnd);
    if (!range) return { src, warnings: [`${name}: no inline style attribute (inline 좌표 없음 — 편집 불가)`] };
    const body = src.slice(range.bodyStart, range.bodyEnd);
    const { body: newBody, warnings } = patchStyleBody(body, edit.set || {});
    const newSrc = src.slice(0, range.bodyStart) + newBody + src.slice(range.bodyEnd);
    return { src: newSrc, warnings };
  }
  if (edit.kind === 'text') {
    return patchSingleTextContent(src, openStart, openEnd, edit.text || '');
  }
  if (edit.kind === 'attr') {
    if (!edit.name || typeof edit.name !== 'string') {
      return { src, warnings: ['attr edit needs name'] };
    }
    return patchAttrInOpeningTag(src, openStart, openEnd, edit.name, edit.value ?? '');
  }
  return { src, warnings: [`unknown edit kind: ${edit.kind}`] };
}

// 여러 edit 순차 적용. 각 edit 마다 src 변경.
function applyEdits(src, edits) {
  let cur = src;
  const warnings = [];
  for (const e of edits) {
    const r = applyOneEdit(cur, e);
    cur = r.src;
    warnings.push(...r.warnings);
  }
  return { src: cur, warnings };
}

async function main() {
  const hosts = await findHosts();
  console.log(`\n🔍 Nextion Inspector`);
  console.log(`   발견된 디자인 HTML: ${hosts.length}개`);
  for (const h of hosts) {
    console.log(`   · ${h.rel}`);
  }
  if (hosts.length === 0) {
    console.log(`\n  ⚠ designs/ 아래에 HTML 호스트 없음.`);
  }

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      const p = url.pathname;

      if (p === '/') {
        const fresh = await findHosts();
        res.writeHead(200, { 'Content-Type': MIME['.html'] });
        res.end(renderIndex(fresh));
        return;
      }

      if (p === '/_inspector/overlay.js') {
        res.writeHead(200, { 'Content-Type': MIME['.js'] });
        res.end(OVERLAY_JS);
        return;
      }

      // Interactive playground — pick state/lang/numeric props live.
      if (p === '/play') {
        const playPath = path.resolve(path.dirname(__filename), 'inspect-playground.html');
        await serveFile(res, playPath);
        return;
      }

      // ---- File editor API ----
      // 화이트리스트 확장자만 read/write 허용. 경로는 반드시 DESIGNS_ROOT 안.
      const EDITABLE_EXT = new Set(['.jsx', '.js', '.css', '.html', '.mjs']);

      const resolveEditable = (relRaw) => {
        if (!relRaw || typeof relRaw !== 'string') return null;
        const rel = decodeURIComponent(relRaw).replace(/^\/+/, '');
        const abs = path.resolve(DESIGNS_ROOT, rel);
        if (!abs.startsWith(DESIGNS_ROOT + path.sep)) return null;
        const ext = path.extname(abs).toLowerCase();
        if (!EDITABLE_EXT.has(ext)) return null;
        return abs;
      };

      // GET /files/list — designs/ 안 모든 편집가능 파일 목록.
      if (p === '/files/list') {
        const out = [];
        const walk = async (dir) => {
          let entries;
          try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return; }
          for (const e of entries) {
            const full = path.join(dir, e.name);
            if (e.isDirectory()) {
              if (e.name === 'assets' || e.name === 'node_modules') continue;
              await walk(full);
            } else if (e.isFile()) {
              const ext = path.extname(e.name).toLowerCase();
              if (!EDITABLE_EXT.has(ext)) continue;
              const rel = path.relative(DESIGNS_ROOT, full).split(path.sep).join('/');
              const stat = await fs.stat(full);
              out.push({ path: rel, size: stat.size, ext });
            }
          }
        };
        await walk(DESIGNS_ROOT);
        out.sort((a, b) => a.path.localeCompare(b.path));
        res.writeHead(200, { 'Content-Type': MIME['.json'] });
        res.end(JSON.stringify({ files: out }));
        return;
      }

      // GET /files/read?path=...
      if (p === '/files/read') {
        const abs = resolveEditable(url.searchParams.get('path'));
        if (!abs) { res.writeHead(403); res.end('forbidden'); return; }
        try {
          const content = await fs.readFile(abs, 'utf8');
          const stat = await fs.stat(abs);
          res.writeHead(200, { 'Content-Type': MIME['.json'] });
          res.end(JSON.stringify({ path: url.searchParams.get('path'), content, mtimeMs: stat.mtimeMs, size: stat.size }));
        } catch (e) {
          res.writeHead(404, { 'Content-Type': 'text/plain' });
          res.end('not found: ' + e.message);
        }
        return;
      }

      // GET /files/find-tag?name=<encoded>
      // designs/ 모든 jsx 파일에서 data-nx-name 매칭 라인을 검색.
      if (p === '/files/find-tag') {
        const name = url.searchParams.get('name');
        if (!name) {
          res.writeHead(400, { 'Content-Type': MIME['.json'] });
          res.end(JSON.stringify({ error: 'missing name' }));
          return;
        }
        const matches = [];
        const walk = async (dir) => {
          let entries;
          try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return; }
          for (const e of entries) {
            const full = path.join(dir, e.name);
            if (e.isDirectory()) {
              if (e.name === 'assets' || e.name === 'node_modules') continue;
              await walk(full);
            } else if (e.isFile()) {
              const ext = path.extname(e.name).toLowerCase();
              if (ext !== '.jsx' && ext !== '.js' && ext !== '.mjs') continue;
              try {
                const content = await fs.readFile(full, 'utf8');
                const idx = findNameAttrIndex(content, name);
                if (idx >= 0) {
                  // line/col 계산
                  const before = content.slice(0, idx);
                  const line = before.split('\n').length;
                  const col = idx - (before.lastIndexOf('\n') + 1) + 1;
                  const lineStart = before.lastIndexOf('\n') + 1;
                  const lineEnd = content.indexOf('\n', idx);
                  const raw = content.slice(lineStart, lineEnd === -1 ? content.length : lineEnd);
                  const rel = path.relative(DESIGNS_ROOT, full).split(path.sep).join('/');
                  matches.push({ path: rel, line, col, raw });
                }
              } catch {}
            }
          }
        };
        await walk(DESIGNS_ROOT);
        res.writeHead(200, { 'Content-Type': MIME['.json'] });
        res.end(JSON.stringify({ matches }));
        return;
      }

      // POST /files/patch  body={path, edits:[...]}
      // 패치 결과를 응답에 반환만 하고 파일은 안 씀 — 클라이언트가 PUT /files/write 로 저장.
      if (p === '/files/patch' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk; if (body.length > 1_000_000) req.destroy(); });
        req.on('end', async () => {
          let parsed;
          try { parsed = JSON.parse(body); } catch {
            res.writeHead(400, { 'Content-Type': MIME['.json'] });
            res.end(JSON.stringify({ error: 'bad json' })); return;
          }
          const abs = resolveEditable(parsed.path);
          if (!abs) {
            res.writeHead(403, { 'Content-Type': MIME['.json'] });
            res.end(JSON.stringify({ error: 'forbidden path' })); return;
          }
          if (!Array.isArray(parsed.edits)) {
            res.writeHead(400, { 'Content-Type': MIME['.json'] });
            res.end(JSON.stringify({ error: 'edits must be array' })); return;
          }
          try {
            const original = await fs.readFile(abs, 'utf8');
            const { src: patched, warnings } = applyEdits(original, parsed.edits);
            res.writeHead(200, { 'Content-Type': MIME['.json'] });
            res.end(JSON.stringify({
              ok: true,
              path: parsed.path,
              content: patched,
              changed: patched !== original,
              warnings,
            }));
          } catch (e) {
            res.writeHead(500, { 'Content-Type': MIME['.json'] });
            res.end(JSON.stringify({ error: e.message }));
          }
        });
        return;
      }

      // PUT /files/write  body={path, content}
      if (p === '/files/write' && req.method === 'PUT') {
        let body = '';
        req.on('data', chunk => { body += chunk; if (body.length > 5_000_000) req.destroy(); });
        req.on('end', async () => {
          let parsed;
          try { parsed = JSON.parse(body); } catch {
            res.writeHead(400, { 'Content-Type': MIME['.json'] });
            res.end(JSON.stringify({ error: 'bad json' })); return;
          }
          const abs = resolveEditable(parsed.path);
          if (!abs) {
            res.writeHead(403, { 'Content-Type': MIME['.json'] });
            res.end(JSON.stringify({ error: 'forbidden path' })); return;
          }
          if (typeof parsed.content !== 'string') {
            res.writeHead(400, { 'Content-Type': MIME['.json'] });
            res.end(JSON.stringify({ error: 'content must be string' })); return;
          }
          try {
            await fs.writeFile(abs, parsed.content, 'utf8');
            const stat = await fs.stat(abs);
            res.writeHead(200, { 'Content-Type': MIME['.json'] });
            res.end(JSON.stringify({ ok: true, path: parsed.path, mtimeMs: stat.mtimeMs, size: stat.size }));
          } catch (e) {
            res.writeHead(500, { 'Content-Type': MIME['.json'] });
            res.end(JSON.stringify({ error: e.message }));
          }
        });
        return;
      }

      // /design/<rel> — HTML 호스트는 overlay 주입, 그 외 상대경로 자산(bundle.js, css 등)은
      // 원본 그대로 mime 맞춰서 서빙. iframe 안 `<base href="../_design-src/...">` 가
      // /design/v2/_design-src/.../bundle.js 식으로 요청하기 때문에 같은 prefix 에서 분기 필요.
      if (p.startsWith('/design/')) {
        const rel = decodeURIComponent(p.slice('/design/'.length));
        const abs = path.resolve(DESIGNS_ROOT, rel);
        if (!abs.startsWith(DESIGNS_ROOT + path.sep)) {
          res.writeHead(403); res.end('forbidden'); return;
        }
        if (abs.toLowerCase().endsWith('.html')) {
          await serveHtmlWithInjection(res, abs);
        } else {
          await serveFile(res, abs);
        }
        return;
      }

      // 디자인 HTML 안에서 참조하는 상대 경로 자산 (bundle.js, css, fonts …)
      // <base href="../_design-src/<project>/"> 때문에
      // 브라우저가 /designs/vN/_design-src/<project>/bundle.js 식으로 요청함.
      // 편의상 /designs/* 와 /_design-src/* 등 designs/ 하위 전부 서빙.
      if (p.startsWith('/designs/') || p.startsWith('/_design-src/')) {
        const rel = decodeURIComponent(p.startsWith('/designs/')
          ? p.slice('/designs/'.length)
          : p.slice(1));  // /_design-src/... → _design-src/...
        const abs = p.startsWith('/designs/')
          ? path.resolve(DESIGNS_ROOT, rel)
          : path.resolve(DESIGNS_ROOT, rel);
        if (!abs.startsWith(DESIGNS_ROOT + path.sep)) {
          res.writeHead(403); res.end('forbidden'); return;
        }
        await serveFile(res, abs);
        return;
      }

      // GET /exports/number-frames?name=<nxName>
      // exports/ 전체를 탐색해 해당 name 의 숫자 프레임 이미지 목록 반환.
      if (p === '/exports/number-frames') {
        const name = url.searchParams.get('name');
        if (!name) { res.writeHead(400, { 'Content-Type': MIME['.json'] }); res.end(JSON.stringify({ error: 'missing name' })); return; }
        const frames = [];
        const walk = async (dir, relDir) => {
          let entries;
          try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return; }
          for (const e of entries) {
            if (e.isDirectory()) { await walk(path.join(dir, e.name), relDir + '/' + e.name); continue; }
            if (!e.isFile()) continue;
            const ext = path.extname(e.name).toLowerCase();
            if (ext !== '.jpg' && ext !== '.jpeg' && ext !== '.png') continue;
            if (!e.name.startsWith(name + '_')) continue;
            // rest after "<name>_": must match "<digits>_<WxH>.<ext>" to avoid prefix collisions
            const rest = e.name.slice(name.length + 1);
            const m = /^(\d+)_(\d+x\d+)\.(jpg|jpeg|png)$/i.exec(rest);
            if (!m) continue;
            const relPath = (relDir + '/' + e.name).replace(/^\//, '');
            frames.push({ file: relPath, text: m[1], size: m[2], url: '/exports/img?path=' + encodeURIComponent(relPath) });
          }
        };
        try {
          await walk(EXPORTS_ROOT, '');
          frames.sort((a, b) => parseInt(a.text, 10) - parseInt(b.text, 10));
          res.writeHead(200, { 'Content-Type': MIME['.json'] });
          res.end(JSON.stringify({ name, frames }));
        } catch (e) {
          res.writeHead(500, { 'Content-Type': MIME['.json'] });
          res.end(JSON.stringify({ error: e.message }));
        }
        return;
      }

      // GET /exports/img?path=<relpath> — exports/ 디렉토리에서 이미지 서빙
      if (p === '/exports/img') {
        const rel = url.searchParams.get('path');
        if (!rel) { res.writeHead(400); res.end('missing path'); return; }
        const abs = path.resolve(EXPORTS_ROOT, rel);
        if (!abs.startsWith(EXPORTS_ROOT + path.sep)) { res.writeHead(403); res.end('forbidden'); return; }
        await serveFile(res, abs);
        return;
      }

      // iframe 안 HTML 에서 <base> 가 `../_design-src/...` 를 가리키면
      // 브라우저는 `/design/v2/_design-src/...` 로 요청함. 위 /design/ 로 간다.
      // 혹시 다른 상대 경로가 있으면 designs 루트 기준으로 한 번 시도.
      const tryAbs = path.resolve(DESIGNS_ROOT, p.slice(1));
      if (tryAbs.startsWith(DESIGNS_ROOT + path.sep)) {
        try {
          await fs.access(tryAbs);
          await serveFile(res, tryAbs);
          return;
        } catch {}
      }

      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404: ' + p);
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('err ' + e.message);
    }
  });

  server.listen(port, '127.0.0.1', () => {
    console.log(`\n▶ Inspector UI: \x1b[1mhttp://127.0.0.1:${port}\x1b[0m`);
    console.log(`  Ctrl+C 로 종료\n`);
  });

  process.on('SIGINT', () => {
    console.log('\n종료');
    server.close(() => process.exit(0));
  });
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
