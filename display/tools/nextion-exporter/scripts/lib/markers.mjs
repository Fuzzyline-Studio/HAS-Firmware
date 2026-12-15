// Overlay markers — 배경 bake (jpg/anim) 시, 내부에 별도로 export 되는
// 자식 요소 (number/anim/gif) 위치를 점선 테두리 + 라벨로 표시.
// Nextion Editor 에서 Picture 위젯을 어디에 올릴지 가늠용.
// 어차피 MCU 가 Picture 로 덮는 영역이라 마커가 베이크된 채로 남아도
// 런타임엔 안 보임.

export const MARKER_STYLE = {
  number:        { border: '#ff4080', fill: 'rgba(255, 64, 128, 0.28)' },
  'number-static': { border: '#ff4080', fill: 'rgba(255, 64, 128, 0.28)' },
  anim:          { border: '#40c0ff', fill: 'rgba(64, 192, 255, 0.28)' },
  gif:           { border: '#ffa040', fill: 'rgba(255, 160, 64, 0.28)' },
};

// parentMeta 안에 rect 가 들어있는 자식 타겟들만 추려서 마커 대상으로.
export function findChildOverlays(allTargets, parentMeta) {
  if (!parentMeta.rect) return [];
  const p = parentMeta.rect;
  return allTargets
    .filter(t => t !== parentMeta && t.rect)
    .filter(t => MARKER_STYLE[t.type] !== undefined)
    .filter(t => {
      const r = t.rect;
      return (
        r.x >= p.x && r.y >= p.y &&
        r.x + r.w <= p.x + p.w &&
        r.y + r.h <= p.y + p.h
      );
    })
    .map(t => ({
      type: t.type,
      name: t.name,
      selector: t.selector,
      neon_pad: t.number?.neon_pad ?? null,
    }));
}

export async function injectOverlayMarkers(page, children) {
  if (!children || children.length === 0) return 0;
  return await page.evaluate(({ children, styleMap }) => {
    const prev = document.getElementById('__nx-marker-container');
    if (prev) prev.remove();
    const container = document.createElement('div');
    container.id = '__nx-marker-container';
    container.style.cssText = [
      'position:absolute',
      'left:0', 'top:0',
      'width:0', 'height:0',
      'pointer-events:none',
      'z-index:2147483647',
    ].join(';');
    document.body.appendChild(container);

    let n = 0;
    for (const child of children) {
      const el = document.querySelector(child.selector);
      if (!el) continue;

      // 원본 요소는 숨기고 마커가 대신 보이게 한다.
      el.dataset.nxHideOrig = el.style.visibility || '';
      el.style.visibility = 'hidden';

      const r = el.getBoundingClientRect();
      const sx = window.scrollX || 0;
      const sy = window.scrollY || 0;
      const np = child.neon_pad;
      const padT = np?.top    || 0;
      const padR = np?.right  || 0;
      const padB = np?.bottom || 0;
      const padL = np?.left   || 0;
      const w = Math.round(r.width)  + padL + padR;
      const h = Math.round(r.height) + padT + padB;
      const style = styleMap[child.type] || styleMap.number;

      const marker = document.createElement('div');
      marker.className = '__nx-marker';
      marker.style.cssText = [
        'position:absolute',
        `left:${Math.round(r.left + sx) - padL}px`,
        `top:${Math.round(r.top + sy) - padT}px`,
        `width:${w}px`,
        `height:${h}px`,
        `border:2px dashed ${style.border}`,
        `background:${style.fill}`,
        'box-sizing:border-box',
        'display:flex',
        'flex-direction:column',
        'align-items:center',
        'justify-content:center',
        'font-family:ui-monospace,Menlo,Consolas,monospace',
        'font-weight:600',
        'color:#fff',
        'text-shadow:0 0 3px rgba(0,0,0,0.95), 0 0 1px rgba(0,0,0,1)',
        'pointer-events:none',
        'overflow:hidden',
        'line-height:1.15',
        'padding:2px 4px',
        'text-align:center',
      ].join(';');

      // 너무 작은 영역에선 라벨이 노이즈가 되므로 생략
      const showLabel = w >= 40 && h >= 20;
      if (showLabel) {
        const typeLine = document.createElement('span');
        typeLine.textContent = child.type;
        typeLine.style.cssText = `font-size:${Math.min(12, Math.max(9, Math.floor(h / 6)))}px;letter-spacing:1px;text-transform:uppercase;opacity:0.9`;
        const nameLine = document.createElement('span');
        nameLine.textContent = child.name;
        nameLine.style.cssText = `font-size:${Math.min(13, Math.max(10, Math.floor(h / 5)))}px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis`;
        marker.appendChild(typeLine);
        if (h >= 30) marker.appendChild(nameLine);
      }
      container.appendChild(marker);
      n++;
    }
    return n;
  }, { children, styleMap: MARKER_STYLE });
}

export async function removeOverlayMarkers(page, children) {
  if (!children || children.length === 0) return;
  await page.evaluate(children => {
    const container = document.getElementById('__nx-marker-container');
    if (container) container.remove();
    for (const c of children) {
      const el = document.querySelector(c.selector);
      if (!el) continue;
      if ('nxHideOrig' in el.dataset) {
        el.style.visibility = el.dataset.nxHideOrig;
        delete el.dataset.nxHideOrig;
      }
    }
  }, children);
}
