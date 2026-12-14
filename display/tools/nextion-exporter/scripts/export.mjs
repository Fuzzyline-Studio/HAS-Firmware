#!/usr/bin/env node
/**
 * Nextion Asset Exporter — thin orchestrator.
 *
 * 전체 흐름만 여기에 둔다. 실제 로직은 scripts/lib/* 로 분리:
 *   - cli-args.mjs       CLI 플래그 파싱
 *   - paths.mjs          ROOT / REPO_ROOT / DESIGNS / DIST / TMP / FONT_SOURCES
 *   - util.mjs           parseSize / ensureDir / findGifski / metaExtras /
 *                        exceedsPanel / createWarn
 *   - markers.mjs        overlay 마커 주입/제거
 *   - capture.mjs        shootElement / writeJpg / walkAnimation / exportGif /
 *                        exportAnim / waitForReady
 *   - target-handlers.mjs  jpg / button / number / gif / anim / font 별
 *                          캡처 + report append + UI emit (dispatchTarget)
 *
 * HTML 디자인 파일에서 요소들을 자동으로 분류해 JPG / GIF 로 추출하고,
 * 텍스트 전용 요소는 "폰트 후보" 로 리포트한다. 페이지가 쓰는 웹폰트 TTF/OTF/WOFF 는
 * 레포의 assets/fonts/sources/ 로 자동 수집한다.
 *
 * 하이브리드 모드 (기본):
 *   - data-nx-export 가 있으면 그 값을 그대로 존중 (legacy 호환)
 *   - 없는 요소는 CSS animation / nx-state-* / 텍스트 구조로 자동 분류
 *
 * 옵션 속성:
 *   data-nx-export    "jpg" | "gif" | "button" | "font"   (auto 우회)
 *   data-nx-skip      자동 스캔에서 제외
 *   data-nx-auto-root 자동 스캔 루트를 <body> 대신 이 요소의 자식으로 한정
 *   data-nx-name      출력 파일명 (없으면 id → class → tag_hash)
 *   data-nx-size      "800x480" 등 (없으면 실제 렌더링 사이즈)
 *   data-nx-quality   JPG 품질 1~100 (기본 92)
 *   data-nx-states    버튼 상태들 (기본 "normal,pressed")
 *   data-nx-duration  GIF 애니 길이 ms (기본 2000)
 *   data-nx-fps       GIF 프레임레이트 (기본 24)
 *   data-nx-loop      "infinite" | 숫자 (기본 infinite)
 *   data-nx-chars     font 후보용 char_set 오버라이드 (예: "0123456789:")
 *
 * 사용:
 *   npm run export
 *   npm run export -- --watch
 *   npm run export -- --only=screen_main
 *   npm run export -- --path=v3        # designs/v3/** 파일만 (target name 무관)
 *   npm run export -- --no-auto        # legacy (data-nx-export 있는 것만)
 *   npm run export -- --compare        # 원본 vs 재조립 스크린샷 diff 생성
 *   npm run export -- --no-markers     # jpg/anim 배경에 overlay 위치 마커 그리지 않음
 *   npm run export -- --langs=ko,en    # lang-aware 페이지를 각 언어로 반복 추출
 *
 * Multi-language export:
 *   HTML 페이지가 `window.__NX_LANG_AWARE__ = true` 와 `window.__NX_LANGS__ = ['ko','en']`
 *   를 노출하면 exporter 가 `?lang=<lang>` 쿼리로 각 언어를 다시 마운트해서 추출한다.
 *   결과 파일명에 `_<lang>` 접미사가 붙고 (예: `03_altar_01_ready_en_800x480.jpg`),
 *   compare 산출물은 `exports/compare/.../<stem>/<lang>/{original,reassembled,diff}.png`
 *   로 분리 저장된다. `--langs=ko` 처럼 지정하면 특정 언어만 추출.
 */

import { chromium } from 'playwright';
import fg from 'fast-glob';
import chokidar from 'chokidar';
import { promises as fs } from 'fs';
import path from 'path';
import { spawn } from 'child_process';

import { parseCliArgs } from './lib/cli-args.mjs';
import { ROOT, REPO_ROOT, DESIGNS, DIST, TMP, FONT_SOURCES } from './lib/paths.mjs';
import {
  ensureDir, findGifski, createWarn, NOOP_EMIT,
} from './lib/util.mjs';
import { waitForReady } from './lib/capture.mjs';
import { dispatchTarget } from './lib/target-handlers.mjs';

import { collectTargets, collectFontFaces, collectPageMeta } from './lib/collect-browser.mjs';
import { downloadFontFaces } from './lib/font-download.mjs';
import {
  createReport, addSource, addExport, addFontCopied, addComparison,
  writeReport, summarize,
} from './lib/report.mjs';
import { buildReassembledHtml, writeReassembledHtml } from './lib/reassemble.mjs';
import { diffPngFiles } from './lib/diff.mjs';
import { createUiServer } from './lib/ui-server.mjs';
import { writeSetupDocs } from './lib/setup-doc.mjs';
import { writeFsmDocs } from './lib/fsm-doc.mjs';

const CLI = parseCliArgs(process.argv.slice(2));
const PATHS = { REPO_ROOT, ROOT };

// ------- Per-file processing -------

async function processFile(browser, htmlPath, gifskiBin, report, emit = NOOP_EMIT) {
  const relSource = path.relative(REPO_ROOT, htmlPath);
  const urlBase = 'file://' + htmlPath;
  const ctx = await browser.newContext({ deviceScaleFactor: 1 });
  const page = await ctx.newPage();

  try {
    // Probe: 페이지가 lang-aware 인지 확인 (window.__NX_LANG_AWARE__ / __NX_LANGS__).
    // 이 값을 기준으로 추출을 언어별로 몇 번 돌릴지 결정한다.
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(urlBase, { waitUntil: 'networkidle' });
    await waitForReady(page);
    const probe = await page.evaluate(() => ({
      langAware: !!window.__NX_LANG_AWARE__,
      pageLangs: Array.isArray(window.__NX_LANGS__)
        ? window.__NX_LANGS__.filter(l => typeof l === 'string')
        : null,
    }));

    let langs;
    if (!probe.langAware) {
      langs = [null];
    } else if (CLI.langs && CLI.langs.length > 0) {
      langs = CLI.langs;
    } else if (probe.pageLangs && probe.pageLangs.length > 0) {
      langs = probe.pageLangs;
    } else {
      langs = ['ko'];
    }

    addSource(report, relSource);
    emit('file:langs', {
      source_file: relSource,
      langs: langs.filter(Boolean),
      lang_aware: probe.langAware,
    });

    for (const lang of langs) {
      if (probe.langAware) {
        console.log(`   · lang=${lang}`);
      }
      await runPass({
        ctx, page, htmlPath, urlBase, lang,
        gifskiBin, report, emit, relSource,
      });
    }
  } finally {
    await ctx.close();
  }
}

async function runPass(opts) {
  const { ctx, page, htmlPath, urlBase, lang, gifskiBin, report, emit, relSource } = opts;
  const url = lang ? `${urlBase}?lang=${encodeURIComponent(lang)}` : urlBase;
  const langSfx = lang ? `_${lang}` : '';
  const langField = lang ? { lang } : {};
  const warn = createWarn(emit, report);

  // 1) 임시 viewport 로 (재)로드 → 실제 문서 사이즈 파악.
  //    lang 이 바뀌면 React 컴포넌트가 다시 마운트되므로 매 pass 마다 전체 재탐색.
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(url, { waitUntil: 'networkidle' });
  await waitForReady(page);

  const pageMeta = await page.evaluate(collectPageMeta);
  const canvas = {
    w: Math.max(pageMeta.scrollWidth, 320),
    h: Math.max(pageMeta.scrollHeight, 240),
  };
  emit('file:canvas', { source_file: relSource, lang, canvas });
  // 2) rect 수집용 안정 viewport = 문서 전체 사이즈
  await page.setViewportSize({ width: canvas.w, height: canvas.h });

  const targets = await page.evaluate(collectTargets, { autoMode: !CLI.noAuto });
  const fontFaces = await page.evaluate(collectFontFaces);

  emit('file:targets', {
    source_file: relSource, lang,
    targets: targets.map(t => ({
      name: t.name, type: t.type, size: t.size, auto: t.auto, selector: t.selector,
    })),
  });

  const relDir = path.relative(DESIGNS, path.dirname(htmlPath));
  const outDir = path.join(DIST, relDir);
  const sourceStem = path.basename(htmlPath, path.extname(htmlPath));
  const compareDir = lang
    ? path.join(DIST, 'compare', relDir, sourceStem, lang)
    : path.join(DIST, 'compare', relDir, sourceStem);
  await ensureDir(outDir);

  // 3) COMPARE: 원본 fullPage 스크린샷을 export 처리 전에 먼저 캡처
  //    (이후 shootElement 가 viewport 를 바꿔버리므로 순서 중요)
  let originalPngPath = null;
  if (CLI.compare) {
    await ensureDir(compareDir);
    originalPngPath = path.join(compareDir, 'original.png');
    await page.screenshot({ path: originalPngPath, fullPage: true, type: 'png' });
    emit('file:originalCaptured', {
      source_file: relSource, lang,
      path: path.relative(REPO_ROOT, originalPngPath),
    });
  }

  // 폰트 소스 다운로드 (언어와 무관하게 동일한 webfont 사용 가정 — 중복 호출은
  // font-download 내부 hash skip 으로 idempotent).
  if (fontFaces.length > 0) {
    for (const f of fontFaces) {
      emit('font:downloading', { family: f.family, weight: f.weight, style: f.style, src: f.src, lang });
    }
    const copied = await downloadFontFaces(fontFaces, FONT_SOURCES);
    for (const c of copied) {
      if (c.ok) {
        const dstRel = path.relative(REPO_ROOT, c.dst);
        addFontCopied(report, {
          family: c.family, weight: c.weight, style: c.style,
          src: c.src,
          dst: dstRel,
          skipped: c.skipped || false,
          warn: c.warn,
        });
        emit('font:downloaded', {
          family: c.family, weight: c.weight, style: c.style,
          src: c.src, dst: dstRel,
          skipped: !!c.skipped, warn: c.warn, lang,
        });
        if (c.warn) warn({ scope: 'font', family: c.family, msg: c.warn });
      } else {
        warn({ scope: 'font', family: c.family, src: c.src, msg: `copy failed: ${c.error}` });
      }
    }
  }

  const handlerCtx = {
    page, targets, outDir, langSfx, langField, lang,
    report, emit, warn, relSource,
    gifskiBin,
    flags: { noMarkers: CLI.noMarkers },
    paths: PATHS,
  };

  for (const meta of targets) {
    if (CLI.only && !meta.name.includes(CLI.only)) continue;
    await dispatchTarget(handlerCtx, meta);
  }

  // 4) COMPARE: 합성 HTML 재조립 → 스크린샷 → diff
  if (CLI.compare && originalPngPath) {
    try {
      const reassembledHtmlPath = path.join(compareDir, 'reassembled.html');
      const reassembledPngPath = path.join(compareDir, 'reassembled.png');
      const diffPngPath = path.join(compareDir, 'diff.png');

      const html = buildReassembledHtml({
        targets,
        canvas,
        bg: pageMeta.bodyBg,
        fontFaceCss: pageMeta.fontFaceCss,
        htmlPath: reassembledHtmlPath,
        assetPathResolver: (m) => m.outAbs || null,
      });
      await writeReassembledHtml(reassembledHtmlPath, html);

      const page2 = await ctx.newPage();
      await page2.setViewportSize({ width: canvas.w, height: canvas.h });
      await page2.goto('file://' + reassembledHtmlPath, { waitUntil: 'networkidle' });
      await page2.evaluate(() => document.fonts?.ready);
      await page2.waitForTimeout(200);
      await page2.screenshot({ path: reassembledPngPath, fullPage: true, type: 'png' });
      await page2.close();

      const stats = await diffPngFiles(originalPngPath, reassembledPngPath, diffPngPath);
      const paths = {
        original: path.relative(REPO_ROOT, originalPngPath),
        reassembled: path.relative(REPO_ROOT, reassembledPngPath),
        diff: path.relative(REPO_ROOT, diffPngPath),
      };
      addComparison(report, {
        source_file: relSource,
        canvas: `${canvas.w}x${canvas.h}`,
        diff_pixels: stats.diff_pixels,
        total_pixels: stats.total_pixels,
        diff_ratio: stats.diff_ratio,
        paths,
        ...langField,
      });
      emit('file:compare', {
        source_file: relSource, lang,
        canvas: `${canvas.w}x${canvas.h}`,
        diff_pixels: stats.diff_pixels,
        total_pixels: stats.total_pixels,
        diff_ratio: stats.diff_ratio,
        paths,
      });
      console.log(`   Δ ${path.relative(ROOT, diffPngPath)} — ${(stats.diff_ratio * 100).toFixed(2)}% 픽셀 차이`);
    } catch (e) {
      warn({ scope: 'compare', source_file: relSource, msg: e.message });
      console.log(`   ✗ compare 실패: ${e.message}`);
    }
  }
}

// ------- Main -------

async function buildAll(emit = NOOP_EMIT) {
  const startedAt = Date.now();
  const gifskiBin = await findGifski().catch(err => {
    console.warn(`⚠️  ${err.message}`);
    console.warn('   GIF export 는 스킵됩니다.');
    return null;
  });

  await ensureDir(TMP);
  await ensureDir(DIST);
  let files = await fg(['**/*.html'], {
    cwd: DESIGNS,
    absolute: true,
    ignore: ['**/_design-src/**'],
  });
  if (CLI.only) {
    // 파일 basename 또는 designs/ 기준 상대 경로 (폴더명 포함) 어느 쪽이든 매칭.
    // 모든 디자인이 같은 파일명을 쓸 때도 폴더명으로 필터 가능.
    files = files.filter(f => {
      const rel = path.relative(DESIGNS, f);
      return path.basename(f, path.extname(f)).includes(CLI.only) || rel.includes(CLI.only);
    });
  }
  if (CLI.pathFilter) {
    // 파일 경로만 필터 (target name 검사 안 함). 버전/폴더 단위 추출용.
    files = files.filter(f => path.relative(DESIGNS, f).includes(CLI.pathFilter));
  }
  if (files.length === 0) {
    const filterDesc = CLI.only ? `"${CLI.only}" 매칭 ` : CLI.pathFilter ? `"${CLI.pathFilter}" 경로 매칭 ` : '';
    console.log(`ℹ️  designs/ 에 ${filterDesc}HTML 파일이 없습니다.`);
    emit('pipeline:done', { summary: 'no files', durationMs: 0 });
    return;
  }

  const relFiles = files.map(f => path.relative(REPO_ROOT, f));
  emit('pipeline:start', {
    files: relFiles,
    args: {
      watch: CLI.watch, noAuto: CLI.noAuto, compare: CLI.compare,
      only: CLI.only || null,
      pathFilter: CLI.pathFilter || null,
      langs: CLI.langs || null,
    },
  });

  const report = createReport();
  const warn = createWarn(emit, report);
  // --allow-file-access-from-files: file:// 로 로드된 디자인 HTML 이
  // Babel standalone 등으로 같은 디렉토리의 .jsx 를 XHR fetch 할 때
  // CORS 로 막히는 문제를 회피한다 (has3/* 처럼 inline-babel 구조일 때 필수).
  // --disable-web-security 는 쓰지 않는다 (필요 이상으로 sandbox 해제).
  const browser = await chromium.launch({
    args: ['--allow-file-access-from-files'],
  });
  console.log(`\n🎨 ${files.length}개 디자인 파일 처리${CLI.noAuto ? '' : ' (auto 모드 ON)'}\n`);

  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    const rel = path.relative(DESIGNS, f);
    const relSource = path.relative(REPO_ROOT, f);
    console.log(`📄 ${rel}`);
    emit('file:start', { source_file: relSource, index: i, total: files.length });
    try {
      await processFile(browser, f, gifskiBin, report, emit);
      emit('file:end', { source_file: relSource });
    } catch (e) {
      console.log(`   ✗ ${rel}: ${e.message}`);
      warn({ scope: 'file', source_file: relSource, msg: e.message });
      emit('file:end', { source_file: relSource });
    }
  }

  await browser.close();
  await fs.rm(TMP, { recursive: true, force: true });

  const reportPath = path.join(DIST, 'export-report.json');
  await writeReport(report, reportPath);

  // Nextion 프로그래머용 설정 가이드 Markdown 생성 — 디자인별 1장 + 인덱스 1장.
  // 리포트에 rect/parent_rel/number_range/output_rect 가 포함돼 있으므로 좌표/위젯
  // 지시사항을 그대로 만들어낼 수 있다.
  let setup = null;
  try {
    setup = await writeSetupDocs({ report, exportsDir: DIST, repoRoot: REPO_ROOT });
    console.log(`   설정 가이드: ${path.relative(ROOT, setup.indexPath)} (+ ${setup.docs.length}장)`);
  } catch (e) {
    console.warn(`   ⚠ 설정 가이드 생성 실패: ${e.message}`);
  }

  try {
    const { promises: fsNode } = await import('fs');
    const fsmDocs = await writeFsmDocs({ report, exportsDir: DIST, repoRoot: REPO_ROOT });
    if (fsmDocs.length > 0) {
      console.log(`   FSM 문서: ${fsmDocs.map(d => path.relative(ROOT, d.mdPath)).join(', ')}`);
      for (const doc of fsmDocs) {
        try {
          const fsmJson = JSON.parse(await fsNode.readFile(doc.jsonPath, 'utf8'));
          emit('fsm:written', {
            source_file: doc.sourceFile,
            md_path: path.relative(REPO_ROOT, doc.mdPath),
            json_path: path.relative(REPO_ROOT, doc.jsonPath),
            fsm: fsmJson,
          });
        } catch { /* skip */ }
      }
    }
  } catch (e) {
    console.warn(`   ⚠ FSM 문서 생성 실패: ${e.message}`);
  }

  const summary = summarize(report);
  console.log(`\n✅ ${summary}`);
  console.log(`   리포트: ${path.relative(ROOT, reportPath)}\n`);

  emit('report:written', { path: path.relative(REPO_ROOT, reportPath), summary });
  if (setup) {
    emit('setup:written', {
      index: path.relative(REPO_ROOT, setup.indexPath),
      docs: setup.docs.map(d => ({
        source_file: d.sourceFile,
        path: path.relative(REPO_ROOT, d.mdPath),
        counts: d.counts,
      })),
    });
  }
  emit('pipeline:done', { summary, durationMs: Date.now() - startedAt });
}

// ---------- UI: 브라우저 자동 오픈 (best-effort, 실패해도 파이프라인 안 죽임) ----------
function tryOpen(url) {
  const candidates = [];
  if (process.env.BROWSER) candidates.push([process.env.BROWSER, [url]]);
  // WSL2 우선순위: wslview → explorer.exe → xdg-open → open (macOS) → start (win32)
  candidates.push(['wslview', [url]]);
  candidates.push(['explorer.exe', [url]]);
  candidates.push(['xdg-open', [url]]);
  if (process.platform === 'darwin') candidates.push(['open', [url]]);

  for (const [cmd, args] of candidates) {
    try {
      const child = spawn(cmd, args, { stdio: 'ignore', detached: true });
      child.on('error', () => { /* try next */ });
      child.unref();
      return true;
    } catch {
      /* try next */
    }
  }
  return false;
}

async function main() {
  let ui = null;

  if (CLI.ui) {
    ui = await createUiServer({ repoRoot: REPO_ROOT, toolRoot: ROOT, port: CLI.port });
    console.log(`\n\x1b[36m▶ Live UI:\x1b[0m \x1b[1m${ui.url}\x1b[0m`);
    if (!CLI.noOpen) {
      tryOpen(ui.url);
    }

    const onSignal = async () => {
      console.log('\n\x1b[2m서버 종료 중...\x1b[0m');
      try { await ui.close(); } catch {}
      process.exit(0);
    };
    process.on('SIGINT', onSignal);
    process.on('SIGTERM', onSignal);
  }

  const emit = ui ? ui.emit : NOOP_EMIT;

  if (CLI.watch) {
    console.log('👀 watch 모드: designs/ 변경 감지 중...\n');
    let busy = false;
    let pending = false;
    const run = async () => {
      if (busy) { pending = true; return; }
      busy = true;
      try {
        if (ui) ui.resetRun();
        await buildAll(emit);
      } catch (e) {
        console.error(e);
      }
      busy = false;
      if (pending) { pending = false; run(); }
    };
    chokidar.watch(DESIGNS, { ignoreInitial: false })
      .on('add', run)
      .on('change', run)
      .on('unlink', run);
  } else {
    await buildAll(emit);
    if (ui) {
      console.log(`\x1b[2m· 서버 유지 중: ${ui.url}\x1b[0m`);
      console.log(`\x1b[2m· 종료: Ctrl+C\x1b[0m\n`);
      // keep process alive for SSE clients
    }
  }
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
