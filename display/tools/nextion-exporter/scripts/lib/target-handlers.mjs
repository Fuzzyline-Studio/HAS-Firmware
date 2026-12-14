// Per-type target handlers — jpg, button, number, gif, anim, font.
//
// Each handler takes a shared `ctx` object carrying per-file state
// (page, outDir, langSfx, langField, targets, report, emit, warn,
// relSource, flags, paths) and the target `meta` returned from
// collectTargets. They perform the capture + report append + UI emit.
//
// Dispatching happens in dispatchTarget() at the bottom.

import path from 'path';
import sharp from 'sharp';
import { promises as fs } from 'fs';

import { addExport, addFontCandidate } from './report.mjs';
import {
  findChildOverlays, injectOverlayMarkers, removeOverlayMarkers,
} from './markers.mjs';
import {
  shootElement, writeJpg, exportGif, exportAnim,
} from './capture.mjs';
import { parseSize, exceedsPanel, metaExtras } from './util.mjs';

// ------- font -------

async function handleFont(ctx, meta) {
  const { emit, report, relSource: sourceRef, langField, lang } = ctx;
  const lost = meta.font.lost_effects || [];
  let suggestion = `Nextion Editor Font Generator 에서 ${meta.font.family} (weight ${meta.font.weight}) 를 size ${meta.font.size_px} 로 로드하고 char set "${meta.font.char_set}" 로 .zi 생성`;
  if (lost.length > 0) {
    suggestion += `\n⚠ 원본이 ${lost.join(', ')} 을 사용 — .zi 는 단색 비트맵이라 재현 불가. 정적 텍스트면 data-nx-export="jpg" 로 구워 넣거나, 동적이면 효과를 포기해야 함.`;
  }
  addFontCandidate(report, {
    name: meta.name,
    ...meta.font,
    panel_size: meta.size,
    source_file: sourceRef,
    auto: meta.auto,
    suggestion,
    ...langField,
    ...metaExtras(meta),
  });
  emit('font:candidate', {
    source_file: sourceRef, lang, name: meta.name, font: meta.font, suggestion,
  });
  emit('target:done', {
    source_file: sourceRef, lang, name: meta.name, type: 'font',
    size: meta.size, auto: meta.auto,
  });
}

// ------- jpg -------

// gauge 강제 모드 — 'empty' = fill 숨김, 'full' = 100% 강제, null = 해제.
// page-level <style id="__nx_gauge_style"> 태그를 토글해서
// React 인라인 스타일을 !important 로 덮어쓴다.
async function setGaugeMode(page, mode) {
  await page.evaluate(({ mode }) => {
    let tag = document.getElementById('__nx_gauge_style');
    if (!tag) {
      tag = document.createElement('style');
      tag.id = '__nx_gauge_style';
      document.head.appendChild(tag);
    }
    if (mode === 'empty') {
      // box-shadow 가 width=0 에서도 잔상으로 보일 수 있어 display:none 으로 완전 숨김.
      tag.textContent = '[data-nx-gauge-fill] { display: none !important; }';
    } else if (mode === 'full') {
      tag.textContent = '[data-nx-gauge-fill] { width: 100% !important; display: block !important; }';
    } else {
      tag.textContent = '';
    }
  }, { mode });
}

async function handleJpg(ctx, meta, size) {
  const {
    page, targets, outDir, langSfx, langField, lang,
    report, emit, relSource: sourceRef, flags, paths,
  } = ctx;
  const out = path.join(outDir, `${meta.name}${langSfx}_${size.w}x${size.h}.jpg`);

  // 배경으로 구울 때 내부의 number / anim / gif 슬롯은 마커로 대체.
  // Nextion 에서 Picture 위젯을 올릴 위치를 시각적으로 표시해 조립을 돕는다.
  // --no-markers 면 기존처럼 그냥 숨김만 처리.
  const overlays = findChildOverlays(targets, meta);
  const markerCount = flags.noMarkers ? 0 : await injectOverlayMarkers(page, overlays);
  const hiddenOnly = flags.noMarkers ? await page.evaluate(sel => {
    const root = document.querySelector(sel);
    if (!root) return 0;
    const ts = root.querySelectorAll('[data-nx-number-min], [data-nx-number-max]');
    ts.forEach(n => {
      n.dataset.nxHideOrig = n.style.visibility || '';
      n.style.visibility = 'hidden';
    });
    return ts.length;
  }, meta.selector) : 0;

  // gauge: base 캡처 직전에 fill 을 0% (display:none) 으로 강제.
  if (meta.gauge) {
    await setGaugeMode(page, 'empty');
  }

  try {
    const png = await shootElement(page, meta.selector, size);
    await writeJpg(png, out, meta.quality);
  } finally {
    if (markerCount > 0) {
      await removeOverlayMarkers(page, overlays);
    }
    if (hiddenOnly > 0) {
      await page.evaluate(sel => {
        document.querySelectorAll(`${sel} [data-nx-number-min], ${sel} [data-nx-number-max]`).forEach(n => {
          if ('nxHideOrig' in n.dataset) {
            n.style.visibility = n.dataset.nxHideOrig;
            delete n.dataset.nxHideOrig;
          }
        });
      }, meta.selector);
    }
  }

  meta.outAbs = out;
  const relOut = path.relative(paths.REPO_ROOT, out);
  const stat = await fs.stat(out);
  addExport(report, {
    name: meta.name, type: 'jpg', auto: meta.auto,
    out: relOut,
    size: meta.size, source_file: sourceRef,
    ...langField,
    ...metaExtras(meta),
    overlay_markers: markerCount || undefined,
    hidden_number_slots: hiddenOnly || undefined,
    gauge: meta.gauge || undefined,
  });
  emit('target:done', {
    source_file: sourceRef, lang, name: meta.name, type: 'jpg',
    out: relOut, size: meta.size, bytes: stat.size, auto: meta.auto,
    overlay_markers: markerCount || 0,
  });
  const markerNote = markerCount ? ` [마커: ${markerCount}]` : (hiddenOnly ? ` [숨긴 number: ${hiddenOnly}]` : '');
  const gaugeNote = meta.gauge ? ` [gauge: ${meta.gauge.name} base@0]` : '';
  console.log(`   ✓ ${path.relative(paths.ROOT, out)}${meta.auto ? ' (auto)' : ''}${markerNote}${gaugeNote}`);

  // gauge full sprite — base 직후 fill 을 100% 로 강제하고 fill_rect 만 잘라 별도 저장.
  if (meta.gauge) {
    try {
      await setGaugeMode(page, 'full');
      const fr = meta.gauge.fill_rect;
      const slotPng = await shootElement(page, meta.selector, size);
      const cropped = await sharp(slotPng).extract({
        left: fr.x, top: fr.y, width: fr.w, height: fr.h,
      }).png().toBuffer();
      const gName = `${meta.name}_gauge_full`;
      const gOut = path.join(outDir, `${gName}${langSfx}_${fr.w}x${fr.h}.jpg`);
      await writeJpg(cropped, gOut, meta.quality);
      const gRel = path.relative(paths.REPO_ROOT, gOut);
      const gStat = await fs.stat(gOut);
      addExport(report, {
        name: gName, type: 'gauge', auto: meta.auto,
        out: gRel,
        size: `${fr.w}x${fr.h}`,
        parent_name: meta.name,
        parent_size: meta.size,
        parent_rel: fr,
        gauge_kind: meta.gauge.name,
        source_file: sourceRef,
        bytes: gStat.size,
        ...langField,
      });
      emit('target:done', {
        source_file: sourceRef, lang, name: gName, type: 'gauge',
        out: gRel, size: `${fr.w}x${fr.h}`, bytes: gStat.size, auto: meta.auto,
      });
      console.log(`   ✓ ${path.relative(paths.ROOT, gOut)} [gauge full ${fr.w}×${fr.h}]`);
    } finally {
      await setGaugeMode(page, null);
    }
  }
}

// ------- button -------

async function handleButton(ctx, meta, size) {
  const {
    page, outDir, langSfx, langField, lang,
    report, emit, relSource: sourceRef, paths,
  } = ctx;

  let firstOut = null;
  let firstRel = null;
  let totalBytes = 0;
  for (const state of meta.states) {
    await page.evaluate(({ sel, states, active }) => {
      const el = document.querySelector(sel);
      if (!el) return;
      states.forEach(s => el.classList.remove(`nx-state-${s}`));
      el.classList.add(`nx-state-${active}`);
    }, { sel: meta.selector, states: meta.states, active: state });
    await page.waitForTimeout(50);

    const out = path.join(outDir, `${meta.name}${langSfx}_${state}_${size.w}x${size.h}.jpg`);
    const png = await shootElement(page, meta.selector, size);
    await writeJpg(png, out, meta.quality);
    const relOut = path.relative(paths.REPO_ROOT, out);
    // reassemble 은 첫 번째 상태 (기본 "normal") 이미지를 사용
    if (!meta.outAbs) { meta.outAbs = out; firstOut = out; firstRel = relOut; }
    const stat = await fs.stat(out);
    totalBytes += stat.size;
    addExport(report, {
      name: meta.name, type: 'button', state, auto: meta.auto,
      out: relOut,
      size: meta.size, source_file: sourceRef,
      ...langField,
      ...metaExtras(meta),
    });
    console.log(`   ✓ ${path.relative(paths.ROOT, out)}${meta.auto ? ' (auto)' : ''}`);
  }
  emit('target:done', {
    source_file: sourceRef, lang, name: meta.name, type: 'button',
    out: firstRel, size: meta.size, bytes: totalBytes, auto: meta.auto,
  });
}

// ------- number -------

async function handleNumber(ctx, meta, size) {
  const {
    page, outDir, langSfx, langField, lang,
    report, emit, warn, relSource: sourceRef, paths,
  } = ctx;

  const num = meta.number;
  if (!num || !Number.isFinite(num.min) || !Number.isFinite(num.max)) {
    warn({
      scope: 'number', name: meta.name, source_file: sourceRef,
      msg: 'number 타입은 data-nx-number-min / data-nx-number-max 필수',
    });
    emit('target:error', { source_file: sourceRef, lang, name: meta.name, msg: 'number 범위 누락' });
    return;
  }
  if (num.step <= 0 || num.max < num.min) {
    warn({
      scope: 'number', name: meta.name, source_file: sourceRef,
      msg: `잘못된 범위: min=${num.min} max=${num.max} step=${num.step}`,
    });
    emit('target:error', { source_file: sourceRef, lang, name: meta.name, msg: '잘못된 범위' });
    return;
  }

  const count = Math.floor((num.max - num.min) / num.step) + 1;
  if (count > 2000) {
    warn({
      scope: 'number', name: meta.name, source_file: sourceRef,
      msg: `${count}장은 너무 많음 — Nextion Flash 용량 주의 (pad/step 재검토)`,
    });
  }

  // 값 교체 시 reflow 되지 않도록 요소 박스 크기를 출력 사이즈로 고정.
  // 이렇게 하면 0..9999 각 값의 JPG 가 픽셀 단위로 같은 dimension 을 가진다
  // (Nextion 의 Picture 슬롯 스왑 요건).
  //
  // overflow: visible — text-shadow / filter 가 요소 밖까지 번지는 네온 효과를
  // 그대로 포착하기 위함. 아래에서 crop 영역을 neon_pad 만큼 확장해 추출한다.
  await page.evaluate(({ sel, w, h }) => {
    const el = document.querySelector(sel);
    if (!el) return;
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.style.overflow = 'visible';
    el.style.boxSizing = 'border-box';
  }, { sel: meta.selector, w: size.w, h: size.h });

  // 네온 / glow 외곽 padding — collect-browser.mjs 에서 text-shadow, filter,
  // box-shadow 를 스캔해 per-side px 로 산출. 모든 0..N 프레임이 동일 사이즈여야
  // 하므로 4 방향 max 를 골라 대칭 padding 으로 변환한다.
  const neonPadSides = num.neon_pad || { top: 0, right: 0, bottom: 0, left: 0 };
  const padT = neonPadSides.top || 0;
  const padR = neonPadSides.right || 0;
  const padB = neonPadSides.bottom || 0;
  const padL = neonPadSides.left || 0;
  const neonPad = Math.max(padT, padR, padB, padL); // 보고/이름용 (legacy)
  const outW = size.w + padL + padR;
  const outH = size.h + padT + padB;

  // 배경 합성 crop 을 위해 가장 가까운 [data-nx-export] 조상을 찾는다.
  // 있으면: 부모 slot 스크린샷 → 숫자 rect 로 잘라서 배경+숫자 합성 이미지 생성.
  // 없으면: 기존 behavior (요소만 단독 캡처).
  const parentInfo = await page.evaluate(sel => {
    const el = document.querySelector(sel);
    if (!el) return null;
    let cur = el.parentElement;
    while (cur) {
      if (cur.hasAttribute('data-nx-export') && cur !== el) {
        const sz = cur.dataset.nxSize;
        const m = /^(\d+)x(\d+)$/.exec(sz || '');
        const rect = cur.getBoundingClientRect();
        return {
          selector: `[data-nx-name="${cur.dataset.nxName}"]`,
          w: m ? +m[1] : Math.round(rect.width),
          h: m ? +m[2] : Math.round(rect.height),
        };
      }
      cur = cur.parentElement;
    }
    return null;
  }, meta.selector);

  // neon_pad 가 parent 또는 page 경계를 넘으면 extract 가능한 영역이 줄어든다.
  // 그 경우 부족분을 투명 canvas 로 채워 항상 outW × outH 를 유지.
  async function padToOutput(buf, extractW, extractH, offsetLeft, offsetTop) {
    if (extractW === outW && extractH === outH && offsetLeft === 0 && offsetTop === 0) {
      return buf;
    }
    return await sharp({
      create: {
        width: outW,
        height: outH,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    }).composite([{ input: buf, left: offsetLeft, top: offsetTop }]).png().toBuffer();
  }

  let firstOut = null;
  let firstRel = null;
  let idx = 0;
  let lastProgressEmit = 0;
  // 출력 파일 사이즈 (neon 포함). 파일명 접미사 + report 에 기록.
  const outSizeStr = `${outW}x${outH}`;
  let firstOutputRect = null;

  for (let v = num.min; v <= num.max; v += num.step) {
    idx++;
    const text = num.pad > 0 ? String(v).padStart(num.pad, '0') : String(v);
    if (meta.type === 'number-static') {
      await page.evaluate(() => { window.__nx_count_ready = false; });
    }
    await page.evaluate(({ sel, text }) => {
      const el = document.querySelector(sel);
      if (el) el.textContent = text;
    }, { sel: meta.selector, text });
    await page.evaluate(() => document.fonts?.ready);
    if (meta.type === 'number-static') {
      await page.waitForFunction(() => window.__nx_count_ready === true, { timeout: 2000 })
        .catch(() => {});
    }

    const out = path.join(outDir, `${meta.name}${langSfx}_${text}_${outSizeStr}.jpg`);

    let pngBuffer;
    if (parentInfo) {
      // 합성 모드: 부모 slot 캡처 → 숫자 rect (+ neon pad) 으로 crop.
      // Nextion 에서 Picture 위젯으로 올렸을 때 숫자 경계선(anti-alias) 이
      // 주변 배경과 자연스럽게 섞이도록 배경을 함께 구워낸다.
      const rect = await page.evaluate(({ sel, parentSel }) => {
        const el = document.querySelector(sel);
        const par = document.querySelector(parentSel);
        const er = el.getBoundingClientRect();
        const pr = par.getBoundingClientRect();
        return {
          x: Math.round(er.left - pr.left),
          y: Math.round(er.top - pr.top),
          w: Math.round(er.width),
          h: Math.round(er.height),
        };
      }, { sel: meta.selector, parentSel: parentInfo.selector });

      if (!firstOutputRect) {
        firstOutputRect = {
          parent_rel: { x: rect.x - padL, y: rect.y - padT, w: outW, h: outH },
          rect,
        };
      }

      const parentPng = await shootElement(page, parentInfo.selector, { w: parentInfo.w, h: parentInfo.h });

      // per-side neon pad 만큼 넓힌 후 부모 bounds 로 clamp — 경계 밖은 투명으로 채움.
      const wantLeft = rect.x - padL;
      const wantTop = rect.y - padT;
      const extractLeft = Math.max(0, wantLeft);
      const extractTop = Math.max(0, wantTop);
      const extractRight = Math.min(parentInfo.w, rect.x + rect.w + padR);
      const extractBottom = Math.min(parentInfo.h, rect.y + rect.h + padB);
      const extractW = Math.max(0, extractRight - extractLeft);
      const extractH = Math.max(0, extractBottom - extractTop);
      const offsetLeft = extractLeft - wantLeft;
      const offsetTop = extractTop - wantTop;

      const cropped = await sharp(parentPng).extract({
        left: extractLeft,
        top: extractTop,
        width: extractW,
        height: extractH,
      }).png().toBuffer();
      pngBuffer = await padToOutput(cropped, extractW, extractH, offsetLeft, offsetTop);
    } else {
      // 단독 캡처 모드: viewport 에 여유를 두고 page.screenshot 으로 clip 확장.
      const absRect = await page.evaluate(sel => {
        const el = document.querySelector(sel);
        const r = el.getBoundingClientRect();
        return {
          x: Math.round(r.left + (window.scrollX || 0)),
          y: Math.round(r.top + (window.scrollY || 0)),
          w: Math.round(r.width),
          h: Math.round(r.height),
        };
      }, meta.selector);

      const pageSize = await page.evaluate(() => ({
        w: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
        h: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight),
      }));

      if (!firstOutputRect) {
        firstOutputRect = {
          abs: { x: absRect.x - padL, y: absRect.y - padT, w: outW, h: outH },
          rect: absRect,
        };
      }

      // viewport 를 outW × outH 이상으로 두고 clip 으로 정확한 영역만 캡처.
      await page.setViewportSize({
        width: Math.max(outW, pageSize.w, 1),
        height: Math.max(outH, pageSize.h, 1),
      });

      const wantLeft = absRect.x - padL;
      const wantTop = absRect.y - padT;
      const clipLeft = Math.max(0, wantLeft);
      const clipTop = Math.max(0, wantTop);
      const clipRight = Math.min(pageSize.w, absRect.x + absRect.w + padR);
      const clipBottom = Math.min(pageSize.h, absRect.y + absRect.h + padB);
      const clipW = Math.max(1, clipRight - clipLeft);
      const clipH = Math.max(1, clipBottom - clipTop);
      const offsetLeft = clipLeft - wantLeft;
      const offsetTop = clipTop - wantTop;

      const rawPng = await page.screenshot({
        type: 'png',
        clip: { x: clipLeft, y: clipTop, width: clipW, height: clipH },
      });
      pngBuffer = await padToOutput(rawPng, clipW, clipH, offsetLeft, offsetTop);
    }
    await writeJpg(pngBuffer, out, meta.quality);
    const relOut = path.relative(paths.REPO_ROOT, out);
    if (!firstOut) { firstOut = out; firstRel = relOut; }

    addExport(report, {
      name: meta.name, type: meta.type === 'number-static' ? 'jpg' : 'number', value: v, text, auto: meta.auto,
      out: relOut,
      size: outSizeStr,
      rendered_size: meta.size,
      neon_pad: neonPad > 0 ? neonPadSides : undefined,
      source_file: sourceRef,
      ...langField,
      ...metaExtras(meta),
      // number 는 neon pad 만큼 rect 가 확장되므로 별도 output_rect 도 기록.
      output_rect: firstOutputRect
        ? { x: meta.rect.x - neonPad, y: meta.rect.y - neonPad, w: outW, h: outH }
        : undefined,
      number_range: { min: num.min, max: num.max, step: num.step, pad: num.pad, count },
    });

    const now = Date.now();
    if (idx === 1 || idx === count || now - lastProgressEmit >= 100) {
      emit('number:progress', {
        source_file: sourceRef, lang, name: meta.name,
        current: idx, total: count, value: v,
      });
      lastProgressEmit = now;
    }
  }

  // reassemble 시 번진 glow 까지 포함한 이미지를 원본 자리에 정확히 올려놓기
  // 위해 output_rect 를 meta 에 기록 (왼쪽/위로 neonPad 만큼 shift,
  // 사이즈 = outW×outH).
  if (firstOutputRect) {
    meta.output_rect = {
      x: meta.rect.x - neonPad,
      y: meta.rect.y - neonPad,
      w: outW,
      h: outH,
    };
    meta.neon_pad = neonPad > 0 ? neonPadSides : undefined;
  }

  meta.outAbs = firstOut;
  emit('target:done', {
    source_file: sourceRef, lang, name: meta.name, type: meta.type === 'number-static' ? 'jpg' : 'number',
    out: firstRel, size: outSizeStr, auto: meta.auto,
    neon_pad: neonPad > 0 ? neonPad : undefined,
  });
  const neonNote = neonPad > 0 ? ` [+neon ${neonPad}px → ${outW}×${outH}]` : '';
  console.log(`   ✓ ${meta.name}${langSfx}_[${num.min}..${num.max}] ×${count}${meta.auto ? ' (auto)' : ''}${neonNote}`);
}

// ------- gif -------

async function handleGif(ctx, meta, size) {
  const {
    page, outDir, langSfx, langField, lang,
    report, emit, warn, relSource: sourceRef, gifskiBin, paths,
  } = ctx;

  const out = path.join(outDir, `${meta.name}${langSfx}_${size.w}x${size.h}.gif`);
  if (!gifskiBin) {
    warn({ scope: 'gif', name: meta.name, source_file: sourceRef, msg: 'gifski 미설치 → 스킵' });
    emit('target:error', { source_file: sourceRef, lang, name: meta.name, msg: 'gifski 미설치' });
    return;
  }
  await exportGif(page, meta, out, gifskiBin, (current, total) => {
    emit('gif:frame', { source_file: sourceRef, lang, name: meta.name, current, total });
  });
  const stat = await fs.stat(out);
  meta.outAbs = out;
  const relOut = path.relative(paths.REPO_ROOT, out);
  addExport(report, {
    name: meta.name, type: 'gif', auto: meta.auto,
    out: relOut,
    size: meta.size, bytes: stat.size, source_file: sourceRef,
    ...langField,
    ...metaExtras(meta),
    duration: meta.duration,
    fps: meta.fps,
    loop: meta.loop,
  });
  emit('target:done', {
    source_file: sourceRef, lang, name: meta.name, type: 'gif',
    out: relOut, size: meta.size, bytes: stat.size, auto: meta.auto,
  });
  console.log(`   ✓ ${path.relative(paths.ROOT, out)} (${(stat.size/1024).toFixed(1)}KB)${meta.auto ? ' (auto)' : ''}`);
}

// ------- anim -------

async function handleAnim(ctx, meta) {
  const {
    page, targets, outDir, langSfx, langField, lang,
    report, emit, warn, relSource: sourceRef, flags, paths,
  } = ctx;

  // anim 도 배경 역할이므로 내부 overlay 타겟들에 마커를 얹은 상태로 프레임 캡처.
  const animOverlays = findChildOverlays(targets, meta);
  const animMarkerCount = flags.noMarkers ? 0 : await injectOverlayMarkers(page, animOverlays);
  let framePaths, frameCount;
  try {
    ({ framePaths, frameCount } = await exportAnim(page, meta, outDir, (current, total) => {
      emit('anim:frame', { source_file: sourceRef, lang, name: meta.name, current, total });
    }, langSfx));
  } finally {
    if (animMarkerCount > 0) await removeOverlayMarkers(page, animOverlays);
  }
  if (framePaths.length === 0) {
    warn({ scope: 'anim', name: meta.name, source_file: sourceRef, msg: '프레임 0장 — duration/fps 확인' });
    emit('target:error', { source_file: sourceRef, lang, name: meta.name, msg: '프레임 0장' });
    return;
  }
  meta.outAbs = framePaths[0];
  const relFrames = framePaths.map(p => path.relative(paths.REPO_ROOT, p));
  let totalBytes = 0;
  for (const fp of framePaths) {
    try { totalBytes += (await fs.stat(fp)).size; } catch {}
  }
  addExport(report, {
    name: meta.name, type: 'anim', auto: meta.auto,
    out: relFrames[0],
    frames: relFrames,
    frame_count: frameCount,
    duration: meta.duration,
    fps: meta.fps,
    size: meta.size,
    bytes: totalBytes,
    source_file: sourceRef,
    ...langField,
    ...metaExtras(meta),
    ...(meta.promoted_from ? { promoted_from: meta.promoted_from } : {}),
    ...(meta.anim_count ? { anim_count: meta.anim_count } : {}),
    ...(meta.anim?.frame_range ? { frame_range: meta.anim.frame_range } : {}),
    overlay_markers: animMarkerCount || undefined,
  });
  emit('target:done', {
    source_file: sourceRef, lang, name: meta.name, type: 'anim',
    out: relFrames[0], frames: relFrames, frame_count: frameCount,
    duration: meta.duration, fps: meta.fps,
    size: meta.size, bytes: totalBytes, auto: meta.auto,
    promoted_from: meta.promoted_from || null,
    overlay_markers: animMarkerCount || 0,
  });
  const animMarkerNote = animMarkerCount ? ` [마커: ${animMarkerCount}]` : '';
  console.log(`   ✓ ${meta.name}${langSfx}_frame_[1..${frameCount}] ×${frameCount} @${meta.fps}fps (${(totalBytes/1024).toFixed(1)}KB)${meta.auto ? ' (auto)' : ''}${animMarkerNote}`);
}

// ------- dispatch -------

// runPass 에서 타겟 하나씩 받아 처리. 경고/에러/진행 이벤트는 handler 안에서
// emit. classify 미분류/런타임 예외만 여기서 warn + target:error.
export async function dispatchTarget(ctx, meta) {
  const { emit, warn, relSource: sourceRef, lang } = ctx;

  // data-nx-shared 로 dedup 된 인스턴스는 마커 발견용으로만 targets 에 남고
  // 실제 파일 export 는 스킵.
  if (meta.shared_dupe) {
    emit('target:skip', { source_file: sourceRef, lang, name: meta.name, type: meta.type, reason: 'shared-dupe' });
    return;
  }

  emit('target:start', { source_file: sourceRef, lang, name: meta.name, type: meta.type });

  // 정적 타입인데 내부에 CSS animation 이 감지되면 힌트로 알림.
  // (type==='anim' | 'gif' 는 이미 프레임/GIF 로 처리 중이라 무시)
  if (
    meta.anim_count > 0 &&
    meta.type !== 'anim' && meta.type !== 'gif' && meta.type !== 'font'
  ) {
    warn({
      scope: 'anim-hint',
      name: meta.name,
      source_file: sourceRef,
      msg: `내부에 CSS animation ${meta.anim_count}개 감지 — 프레임 시퀀스가 필요하면 data-nx-export="anim" 또는 부모에 data-nx-anim-detect 추가`,
    });
  }

  try {
    if (meta.type === 'font') {
      await handleFont(ctx, meta);
      return;
    }

    const size = parseSize(meta.size);
    if (exceedsPanel(size.w, size.h)) {
      warn({
        scope: 'size', name: meta.name, source_file: sourceRef,
        msg: `${size.w}x${size.h} exceeds known Nextion panels (800x480, 480x800) — data-nx-size 명시 또는 레이아웃 확인 필요`,
      });
    }

    switch (meta.type) {
      case 'jpg':    await handleJpg(ctx, meta, size); break;
      case 'button': await handleButton(ctx, meta, size); break;
      case 'number':
      case 'number-static': await handleNumber(ctx, meta, size); break;
      case 'gif':    await handleGif(ctx, meta, size); break;
      case 'anim':   await handleAnim(ctx, meta); break;
      default:
        warn({ scope: 'classify', name: meta.name, source_file: sourceRef, msg: `unknown type: ${meta.type}` });
        emit('target:error', { source_file: sourceRef, lang, name: meta.name, msg: `unknown type: ${meta.type}` });
    }
  } catch (e) {
    console.log(`   ✗ ${meta.name}: ${e.message}`);
    warn({ scope: 'export', name: meta.name, source_file: sourceRef, msg: e.message });
    emit('target:error', { source_file: sourceRef, lang, name: meta.name, msg: e.message });
  }
}
