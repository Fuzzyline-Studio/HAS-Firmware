// Capture primitives — Playwright element screenshot + JPG write +
// CSS animation frame walker + gif/anim frame export.
//
// Kept browser-agnostic at the signature level: callers pass `page`
// and `meta` from runPass.

import sharp from 'sharp';
import path from 'path';
import { promises as fs } from 'fs';
import { execFile } from 'child_process';
import { promisify } from 'util';

import { TMP } from './paths.mjs';
import { ensureDir, parseSize } from './util.mjs';

const execFileP = promisify(execFile);

export async function shootElement(page, selector, size) {
  await page.setViewportSize({ width: size.w, height: size.h });
  const el = await page.$(selector);
  if (!el) throw new Error(`Selector not found: ${selector}`);
  return await el.screenshot({ type: 'png', omitBackground: false });
}

export async function writeJpg(pngBuffer, outPath, quality) {
  await sharp(pngBuffer)
    .flatten({ background: '#000000' })
    .jpeg({
      quality,
      progressive: false,
      chromaSubsampling: '4:4:4',
      mozjpeg: true,
    })
    .toFile(outPath);
}

export async function waitForReady(page) {
  await page.evaluate(() => document.fonts?.ready);
  // React/Babel 등 비동기 마운트 대응: window.__nxReady 가 false 이면
  // true 될 때까지 대기. 설정 안 된 페이지는 즉시 통과.
  await page.waitForFunction(() => window.__nxReady !== false, null, { timeout: 15000 })
    .catch(() => console.warn('   ⚠ __nxReady timeout — 렌더 덜 끝난 상태로 진행'));
}

/**
 * CSS animation 을 deterministic 하게 걷는다. 각 프레임의 PNG buffer 를
 * onFrame 콜백으로 넘김. onFrame 은 async 가능 (await 됨) — 파일 쓰기/JPG 변환
 * 등을 그 안에서 처리. 진행률은 100ms throttle + 첫/마지막 프레임은 반드시 emit.
 *
 * includeFinalFrame=true 이면 t=duration 프레임을 추가로 캡처 (animation-fill-mode:
 * forwards 의 최종 정지 상태를 잡기 위해 anim 타입에서 사용).
 *
 * @returns { size: {w,h}, frameCount }
 */
export async function walkAnimation(page, meta, frameCount, onFrame, onProgress, { includeFinalFrame = false } = {}) {
  const size = parseSize(meta.size);
  await page.setViewportSize({ width: size.w, height: size.h });

  // CSS 로 animation-play-state: paused 를 강제하는 컨테이너 클래스
  // (예: body.anims-paused) 가 걸려있으면 프레임 워크 동안 잠시 해제.
  // WAAPI currentTime 만으로 대부분 통과하지만 CSS 쪽 강제가 currentTime
  // 변경 후 재계산을 방해할 수 있어 안전장치로 둠.
  await page.evaluate(() => {
    window.__nxPauseRestore = [];
    document.querySelectorAll('.anims-paused').forEach(el => {
      window.__nxPauseRestore.push(el);
      el.classList.remove('anims-paused');
    });
  });

  // includeFinalFrame: i=0..frameCount (inclusive) → 마지막 i=frameCount 가 t=duration
  // 기본: i=0..frameCount-1 → 마지막 i=frameCount-1 가 t=(frameCount-1)/frameCount*duration
  const maxI = includeFinalFrame ? frameCount : frameCount - 1;
  const totalFrames = includeFinalFrame ? frameCount + 1 : frameCount;

  try {
    await page.evaluate((sel) => {
      const root = document.querySelector(sel);
      const all = [...(root?.getAnimations({ subtree: true }) ?? [])];
      all.forEach(a => a.pause());
      window.__nxAnims = all;
    }, meta.selector);

    let lastProgressEmit = 0;
    for (let i = 0; i <= maxI; i++) {
      const t = (i / frameCount) * meta.duration;
      await page.evaluate((time) => {
        window.__nxAnims.forEach(a => { a.currentTime = time; });
      }, t);
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      const buf = await shootElement(page, meta.selector, size);
      await onFrame(i, buf);
      if (onProgress) {
        const now = Date.now();
        if (i === 0 || i === maxI || now - lastProgressEmit >= 100) {
          onProgress(i + 1, totalFrames);
          lastProgressEmit = now;
        }
      }
    }
  } finally {
    await page.evaluate(() => {
      (window.__nxPauseRestore || []).forEach(el => el.classList.add('anims-paused'));
      delete window.__nxPauseRestore;
      delete window.__nxAnims;
    });
  }
  return { size, frameCount: totalFrames };
}

export async function exportGif(page, meta, outPath, gifskiBin, onProgress) {
  const frameCount = Math.max(2, Math.round((meta.duration / 1000) * meta.fps));
  const frameDir = path.join(TMP, `gif_${meta.name}_${Date.now()}`);
  await ensureDir(frameDir);

  const frames = [];
  await walkAnimation(page, meta, frameCount, async (i, buf) => {
    const framePath = path.join(frameDir, `frame_${String(i).padStart(4, '0')}.png`);
    await fs.writeFile(framePath, buf);
    frames.push(framePath);
  }, onProgress);

  const loopArg = meta.loop === 'infinite' ? ['--repeat', '0'] : ['--repeat', String(meta.loop)];
  await execFileP(gifskiBin, [
    '--quality', '100',
    '--fps', String(meta.fps),
    ...loopArg,
    '--output', outPath,
    ...frames,
  ]);

  await fs.rm(frameDir, { recursive: true, force: true });
}

/**
 * CSS animation 을 JPG 프레임 시퀀스로 추출. Nextion Picture 컴포넌트를
 * MCU 에서 스왑하면 애니메이션 재생 가능 (GIF 컴포넌트보다 용량/타이밍
 * 제어 유연). 모든 프레임은 동일 dimension.
 *
 * 파일명 규칙: `<name>_frame_<idx>_<WxH>.jpg` — idx 는 frameCount 기준 zero-pad.
 */
export async function exportAnim(page, meta, outDir, onProgress, langSfx = '') {
  const frameCount = meta.anim?.frame_count
    ?? Math.max(2, Math.round((meta.duration / 1000) * meta.fps));
  // t=duration 의 최종 정지 프레임을 포함 → 총 frameCount+1 장
  const totalFrames = frameCount + 1;

  // frame_range 가 지정되면 1-indexed inclusive 범위만 emit, 출력은 1부터 재번호.
  // 미지정 시 [1, totalFrames] = 전체.
  const range = meta.anim?.frame_range;
  const rangeStart = Math.max(1, range?.start ?? 1);
  const rangeEnd = Math.min(totalFrames, range?.end ?? totalFrames);
  const emitCount = Math.max(0, rangeEnd - rangeStart + 1);
  const pad = Math.max(3, String(emitCount).length);
  const framePaths = [];

  const { size } = await walkAnimation(page, meta, frameCount, async (i, buf) => {
    const srcIdx = i + 1; // 1-indexed
    if (srcIdx < rangeStart || srcIdx > rangeEnd) return;
    const outIdx = srcIdx - rangeStart + 1;
    const idx = String(outIdx).padStart(pad, '0');
    const sz = parseSize(meta.size);
    const out = path.join(outDir, `${meta.name}${langSfx}_frame_${idx}_${sz.w}x${sz.h}.jpg`);
    await writeJpg(buf, out, meta.quality);
    framePaths.push(out);
  }, onProgress, { includeFinalFrame: true });

  return { framePaths, size, frameCount: framePaths.length };
}
