/**
 * 추출된 자산들을 원본 좌표에 그대로 깔아서 "Nextion 이 표시할 화면" 을 근사하는
 * 합성 HTML 을 생성한다. 이 합성 결과를 원본 HTML 과 스크린샷 비교하면
 * Nextion 으로는 재현 못 하는 부분 (text-shadow, gradient, filter 등) 이 시각화된다.
 *
 * 합성 규칙:
 *   - jpg / button(normal) / gif / anim(first frame) / number(first value)  → <img> 절대 위치
 *   - font                                                                   → <div> 에 텍스트만, text-shadow/filter 제거
 *                                                                              (.zi 폰트의 단색 비트맵 한계를 시뮬레이션)
 */

import { promises as fs } from 'fs';
import path from 'path';

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function relFromHtmlDir(htmlDir, absPath) {
  const rel = path.relative(htmlDir, absPath);
  return rel.split(path.sep).join('/');
}

/**
 * @param params {
 *   targets: meta[] — collect-browser 결과 (rect 포함)
 *   outDir: string — 자산들이 저장된 dist 내 절대경로
 *   canvas: { w, h }
 *   bg: string — 원본 body 배경색
 *   fontFaceCss: string — 원본이 쓴 @font-face CSS 블록 (font 후보 재현용)
 *   htmlPath: string — 합성 HTML 이 저장될 절대경로 (상대경로 계산용)
 *   assetPathResolver: (meta) => absolute asset path
 * }
 */
export function buildReassembledHtml(params) {
  const { targets, canvas, bg, fontFaceCss, htmlPath, assetPathResolver } = params;
  const htmlDir = path.dirname(htmlPath);

  const parts = [];
  for (const meta of targets) {
    if (!meta.rect) continue;
    // number 타입은 neon 외곽 padding 을 포함한 이미지가 저장되므로
    // reassemble 시에도 output_rect (padded) 로 올려야 좌표가 맞는다.
    const placeRect = (meta.type === 'number' && meta.output_rect) ? meta.output_rect : meta.rect;
    const { x, y, w, h } = placeRect;
    const style = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;`;

    if (meta.type === 'jpg' || meta.type === 'gif' || meta.type === 'anim' || meta.type === 'button' || meta.type === 'number') {
      const assetAbs = assetPathResolver(meta);
      if (!assetAbs) continue;
      const src = relFromHtmlDir(htmlDir, assetAbs);
      parts.push(`<img src="${escapeHtml(src)}" style="${style}display:block;">`);

    } else if (meta.type === 'font' && meta.font) {
      const f = meta.font;
      // .zi 한계 시뮬레이션: 단색, 안티앨리어싱 ON, 그림자·필터 없음
      const textStyle = [
        style,
        `display:flex;align-items:center;justify-content:${'center'};`,
        `font-family:'${f.family}', sans-serif;`,
        `font-weight:${f.weight};`,
        `font-style:${f.style || 'normal'};`,
        `font-size:${f.size_px}px;`,
        `color:${f.color};`,
        `background:${f.background || 'transparent'};`,
        `line-height:1;`,
        `text-shadow:none;filter:none;`,
        `-webkit-text-fill-color:initial;-webkit-background-clip:initial;background-clip:initial;`,
      ].join('');
      parts.push(`<div style="${textStyle}">${escapeHtml(f.text_sample)}</div>`);
    }
  }

  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<title>Reassembled (Nextion simulation)</title>
<style>
* { margin:0; padding:0; box-sizing:border-box; }
html, body {
  width: ${canvas.w}px;
  height: ${canvas.h}px;
  background: ${bg || '#000'};
  overflow: hidden;
  position: relative;
}
${fontFaceCss || ''}
</style>
</head>
<body>
${parts.join('\n')}
</body>
</html>`;
}

export async function writeReassembledHtml(htmlPath, html) {
  await fs.mkdir(path.dirname(htmlPath), { recursive: true });
  await fs.writeFile(htmlPath, html, 'utf8');
}
