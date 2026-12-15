/**
 * 브라우저 컨텍스트에서 실행되는 collector 함수들.
 * Playwright `page.evaluate(fn, arg)` 로 통째로 직렬화돼서 주입되므로
 * 이 파일의 함수들은 **closure 외부 참조 금지** (모든 헬퍼는 함수 내부에 중첩).
 */

/**
 * data-nx-export 명시 요소 + 자동 분류 대상을 한 번에 수집.
 * DOM 을 한 번만 훑고 각 대상에 고유한 data-nx-name 을 보장한다.
 */
export const collectTargets = ({ autoMode }) => {
  function isSystemFont(family) {
    const n = family.toLowerCase().replace(/['"\s]/g, '');
    const sys = [
      'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy',
      'system-ui', '-apple-system', 'blinkmacsystemfont',
      'inherit', 'initial', 'unset',
      'ui-sans-serif', 'ui-serif', 'ui-monospace', 'ui-rounded',
      'arial', 'helvetica', 'times', 'courier', 'georgia', 'verdana', 'tahoma',
    ];
    return sys.some(s => n === s.toLowerCase());
  }

  function firstWebFont(familyStr) {
    const parts = (familyStr || '').split(',').map(s => s.trim().replace(/^['"]|['"]$/g, ''));
    return parts.find(f => f && !isSystemFont(f)) || null;
  }

  function hasOnlyTextChildren(el) {
    if (!el.childNodes.length) return false;
    for (const n of el.childNodes) {
      if (n.nodeType !== Node.TEXT_NODE) return false;
    }
    return el.textContent.trim().length > 0;
  }

  function hasComplexBackground(cs) {
    if (cs.backgroundImage && cs.backgroundImage !== 'none') return true;
    if (cs.boxShadow && cs.boxShadow !== 'none' && !/rgba\(0,\s*0,\s*0,\s*0\)/.test(cs.boxShadow)) return true;
    return false;
  }

  function shortHash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    }
    return (h >>> 0).toString(36).slice(0, 8);
  }

  function proposeName(el) {
    if (el.dataset.nxName) return el.dataset.nxName;
    if (el.id) return el.id;
    const firstClass = [...el.classList].find(c => !c.startsWith('nx-state-'));
    if (firstClass) return firstClass;
    return `${el.tagName.toLowerCase()}_${shortHash(el.outerHTML)}`;
  }

  const INVISIBLE_TAGS = new Set([
    'br', 'hr', 'script', 'style', 'link', 'meta', 'noscript', 'template', 'title', 'head',
  ]);

  function isInvisible(el) {
    if (INVISIBLE_TAGS.has(el.tagName.toLowerCase())) return true;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return true;
    const rect = el.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return true;
    return false;
  }

  function classifyAuto(el) {
    if (el.dataset.nxSkip !== undefined) return 'skip';
    if (isInvisible(el)) return 'skip';

    // number: data-nx-number-min/max 가 있으면 숫자 슬롯으로 범위 추출
    if (el.dataset.nxNumberMin !== undefined || el.dataset.nxNumberMax !== undefined) {
      return 'number';
    }

    // button: nx-state-* 상태가 2개 이상
    const states = new Set();
    for (const c of el.classList) {
      const m = /^nx-state-(.+)$/.exec(c);
      if (m) states.add(m[1]);
    }
    el.querySelectorAll('[class]').forEach(d => {
      for (const c of d.classList) {
        const m = /^nx-state-(.+)$/.exec(c);
        if (m) states.add(m[1]);
      }
    });
    if (states.size >= 2) return 'button';

    // anim: CSS animation 은 currentTime 으로 deterministic frame capture 가능 → JPG 시퀀스
    // gif: <video>/<canvas>/<img *.gif> 는 timeline 제어 어려워서 GIF 로 유지
    const anims = el.getAnimations({ subtree: true });
    if (anims.length > 0) return 'anim';
    if (el.querySelector('video, canvas')) return 'gif';
    for (const img of el.querySelectorAll('img')) {
      if (/\.gif(\?|$)/i.test(img.src || '')) return 'gif';
    }

    // font 후보: 직계 자식이 text only + 복잡 배경 없음 + 웹폰트
    if (hasOnlyTextChildren(el)) {
      const cs = getComputedStyle(el);
      if (!hasComplexBackground(cs)) {
        const wf = firstWebFont(cs.fontFamily);
        if (wf) return 'font';
      }
    }

    return 'jpg';
  }

  function hasNeonEffect(cs) {
    const flags = [];
    if (cs.textShadow && cs.textShadow !== 'none') flags.push('text-shadow');
    if (cs.filter && cs.filter !== 'none') flags.push(`filter(${cs.filter})`);
    if (cs.webkitTextFillColor && cs.webkitTextFillColor === 'transparent') flags.push('gradient-text');
    if (cs.backgroundClip === 'text' || cs.webkitBackgroundClip === 'text') flags.push('bg-clip-text');
    return flags;
  }

  // ──────── Neon / shadow 외곽 padding 계산 ────────
  // text-shadow / filter:drop-shadow / filter:blur / box-shadow(outset) 이 만들어내는
  // 시각적 외곽 범위를 per-side px 로 환산한다. 숫자 슬롯을 캡처할 때
  // 이만큼 crop 영역을 확장해야 glow 가 잘리지 않는다.
  //
  // Gaussian blur 는 이론상 무한으로 번지지만 실제 시각적 컷오프는 ~2r (2σ, ≈4%).
  // 색이 강한 neon 은 더 멀리까지 보여서 SHADOW_MARGIN=2 로 둬도 살짝 부족할 수 있지만
  // 파일 크기와의 타협. 필요 시 data-nx-neon-pad 로 강제 override 가능.
  const SHADOW_MARGIN = 2;

  function splitTopLevelComma(s) {
    const out = [];
    let depth = 0, cur = '';
    for (const ch of s) {
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  function mergePad(a, b) {
    return {
      top: Math.max(a.top, b.top),
      right: Math.max(a.right, b.right),
      bottom: Math.max(a.bottom, b.bottom),
      left: Math.max(a.left, b.left),
    };
  }

  // "color? x y blur spread? color?" 한 덩어리에서 외곽 범위 추출.
  // shadow 는 per-side 비대칭: offset 방향으로는 (offset + blur + spread), 반대 방향으로는 max(0, -offset + blur + spread).
  function padFromSingleShadow(part, { supportSpread = false } = {}) {
    const nums = [...part.matchAll(/(-?\d+(?:\.\d+)?)px/g)].map(m => parseFloat(m[1]));
    if (nums.length < 2) return { top: 0, right: 0, bottom: 0, left: 0 };
    const x = nums[0];
    const y = nums[1];
    const blur = nums[2] || 0;
    const spread = supportSpread ? (nums[3] || 0) : 0;
    const halo = Math.ceil(blur * SHADOW_MARGIN) + spread;
    return {
      left: Math.max(0, -x + halo),
      right: Math.max(0, x + halo),
      top: Math.max(0, -y + halo),
      bottom: Math.max(0, y + halo),
    };
  }

  function padFromTextShadow(str) {
    let pad = { top: 0, right: 0, bottom: 0, left: 0 };
    if (!str || str === 'none') return pad;
    for (const part of splitTopLevelComma(str)) {
      pad = mergePad(pad, padFromSingleShadow(part));
    }
    return pad;
  }

  function padFromBoxShadow(str) {
    let pad = { top: 0, right: 0, bottom: 0, left: 0 };
    if (!str || str === 'none') return pad;
    for (const part of splitTopLevelComma(str)) {
      if (/\binset\b/.test(part)) continue; // inset 은 외곽으로 안 나감
      pad = mergePad(pad, padFromSingleShadow(part, { supportSpread: true }));
    }
    return pad;
  }

  function padFromFilter(filter) {
    let pad = { top: 0, right: 0, bottom: 0, left: 0 };
    if (!filter || filter === 'none') return pad;

    // drop-shadow(...)
    const dsRe = /drop-shadow\(([^)]*)\)/g;
    let m;
    while ((m = dsRe.exec(filter)) !== null) {
      pad = mergePad(pad, padFromSingleShadow(m[1]));
    }

    // blur(Npx) — 전방위 균등
    const blurRe = /\bblur\(\s*(\d+(?:\.\d+)?)(?:px)?\s*\)/g;
    while ((m = blurRe.exec(filter)) !== null) {
      const r = Math.ceil(parseFloat(m[1]) * SHADOW_MARGIN);
      pad = mergePad(pad, { top: r, right: r, bottom: r, left: r });
    }
    return pad;
  }

  // 요소 자신 + 내부 자손을 전부 스캔해서 최대 glow 외곽 범위 산출.
  // 숫자 슬롯 안에 <span> 등 별도 glow 가 걸린 자식이 있을 수 있으므로 서브트리 포함.
  // data-nx-neon-pad="N" 또는 "T R B L" 로 수동 override 가능.
  function computeNeonPad(el) {
    const override = el.dataset.nxNeonPad;
    if (override !== undefined) {
      const nums = override.split(/\s+/).map(n => parseInt(n, 10)).filter(n => Number.isFinite(n));
      if (nums.length === 1) {
        const v = Math.max(0, nums[0]);
        return { top: v, right: v, bottom: v, left: v };
      }
      if (nums.length === 4) {
        return {
          top: Math.max(0, nums[0]),
          right: Math.max(0, nums[1]),
          bottom: Math.max(0, nums[2]),
          left: Math.max(0, nums[3]),
        };
      }
    }

    let pad = { top: 0, right: 0, bottom: 0, left: 0 };
    const elems = [el, ...el.querySelectorAll('*')];
    for (const e of elems) {
      const cs = getComputedStyle(e);
      pad = mergePad(pad, padFromTextShadow(cs.textShadow));
      pad = mergePad(pad, padFromBoxShadow(cs.boxShadow));
      pad = mergePad(pad, padFromFilter(cs.filter));
    }
    return {
      top: Math.ceil(pad.top),
      right: Math.ceil(pad.right),
      bottom: Math.ceil(pad.bottom),
      left: Math.ceil(pad.left),
    };
  }

  // ──────── Slot attrs (SETUP.md 용 메타) ────────
  // exporter 가 직접 소비하는 속성은 제외하고, 나머지 data-nx-* 는 전부
  // slot_attrs 로 forward → setup-doc 이 Page/상태 설명에 활용.
  const RESERVED_NX_ATTRS = new Set([
    'export', 'skip', 'auto-root', 'anim-detect',
    'name', 'size', 'quality',
    'states',
    'duration', 'fps', 'loop', 'frames',
    'chars',
    'number-min', 'number-max', 'number-step', 'number-pad',
    'neon-pad',
  ]);
  function collectSlotAttrs(el) {
    const out = {};
    for (const attr of el.attributes) {
      if (!attr.name.startsWith('data-nx-')) continue;
      const key = attr.name.slice('data-nx-'.length);
      if (RESERVED_NX_ATTRS.has(key)) continue;
      out[key] = attr.value;
    }
    return out;
  }

  // 가장 가까운 [data-nx-export] 조상 — setup-doc 에서 "이 overlay 는 어느 배경 위에" 를 표현.
  function findExportParent(el) {
    let cur = el.parentElement;
    while (cur) {
      if (cur.hasAttribute('data-nx-export') && cur !== el) return cur;
      cur = cur.parentElement;
    }
    return null;
  }

  function metaFromEl(el, typ, fromAuto, registerName) {
    const rect = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    const scrollX = window.scrollX || 0;
    const scrollY = window.scrollY || 0;

    const { name, dupe } = registerName(el, proposeName(el));
    const size = el.dataset.nxSize || `${width}x${height}`;
    const instanceId = el.dataset.nxInstance;

    // Parent (배경) 정보 — overlay 의 상대 좌표를 setup-doc 에서 계산할 수 있게 함
    const parentEl = findExportParent(el);
    const parentName = parentEl ? (parentEl.dataset.nxName || null) : null;
    let parentSize = null;
    let parentRel = null;
    if (parentEl) {
      const pr = parentEl.getBoundingClientRect();
      parentSize = parentEl.dataset.nxSize || `${Math.round(pr.width)}x${Math.round(pr.height)}`;
      parentRel = {
        x: Math.round(rect.left - pr.left),
        y: Math.round(rect.top - pr.top),
        w: width,
        h: height,
      };
    }

    const slotAttrs = collectSlotAttrs(el);

    // anim (JPG 시퀀스) 은 MCU 가 프레임 간격을 제어하므로 fps 를 GIF 보다 낮게 기본값 설정 — 12fps.
    const defaultFps = typ === 'anim' ? 12 : 24;
    const meta = {
      type: typ,
      name,
      size,
      quality: el.dataset.nxQuality ? +el.dataset.nxQuality : 92,
      states: (el.dataset.nxStates || 'normal,pressed').split(',').map(s => s.trim()),
      duration: el.dataset.nxDuration ? +el.dataset.nxDuration : 2000,
      fps: el.dataset.nxFps ? +el.dataset.nxFps : defaultFps,
      loop: el.dataset.nxLoop || 'infinite',
      chars: el.dataset.nxChars || null,
      selector: `[data-nx-instance="${instanceId}"]`,
      shared_dupe: dupe || undefined,
      auto: fromAuto,
      rendered_size: { w: width, h: height },
      rect: {
        x: Math.round(rect.left + scrollX),
        y: Math.round(rect.top + scrollY),
        w: width,
        h: height,
      },
      slot_attrs: slotAttrs,
      state: slotAttrs.state || null,
      parent_name: parentName,
      parent_size: parentSize,
      parent_rel: parentRel,
    };

    if (typ === 'anim') {
      const framesOverride = el.dataset.nxFrames ? parseInt(el.dataset.nxFrames, 10) : null;
      const frame_count = framesOverride && framesOverride > 0
        ? framesOverride
        : Math.max(2, Math.round((meta.duration / 1000) * meta.fps));
      // data-nx-frame-range="12-22" — 1-indexed inclusive. 지정된 구간만
      // 추출하고 1번부터 재번호 (Nextion Picture ID 가 연속이라 그래야 편함).
      let frame_range = null;
      const rangeRaw = el.dataset.nxFrameRange;
      if (rangeRaw) {
        const m = String(rangeRaw).match(/^\s*(\d+)\s*-\s*(\d+)\s*$/);
        if (m) {
          const start = parseInt(m[1], 10);
          const end = parseInt(m[2], 10);
          if (start >= 1 && end >= start) frame_range = { start, end };
        }
      }
      meta.anim = {
        duration: meta.duration,
        fps: meta.fps,
        frame_count,
        ...(frame_range ? { frame_range } : {}),
      };
    }

    if (typ === 'font') {
      const text = el.textContent.trim();
      meta.font = {
        family: firstWebFont(cs.fontFamily) || cs.fontFamily.split(',')[0].trim(),
        weight: cs.fontWeight,
        style: cs.fontStyle,
        size_px: Math.round(parseFloat(cs.fontSize)),
        color: cs.color,
        background: cs.backgroundColor,
        text_sample: text.slice(0, 60),
        char_set: el.dataset.nxChars || [...new Set(text)].sort().join(''),
        lost_effects: hasNeonEffect(cs),
      };
    }

    // ──────── Gauge (progress bar) ────────
    // jpg slot 안에 [data-nx-gauge] / [data-nx-gauge-fill] 페어가 있으면
    // exporter 가 base 를 0% 로 캡처하고, fill rect 만 100% sprite 로 따로 잘라
    // 저장한다 (Nextion xpic 동적 크롭용).
    if (typ === 'jpg') {
      const gaugeContainer = el.querySelector('[data-nx-gauge]');
      const gaugeFill = el.querySelector('[data-nx-gauge-fill]');
      if (gaugeContainer && gaugeFill) {
        // 100% 측정을 위해 임시로 강제 → rect 측정 → 복원.
        // page.evaluate 안에서 동기로 실행되므로 React 가 중간에 끼어들 일 없음.
        const origWidth = gaugeFill.style.width;
        gaugeFill.style.width = '100%';
        const fr = gaugeFill.getBoundingClientRect();
        gaugeFill.style.width = origWidth;
        meta.gauge = {
          name: gaugeContainer.dataset.nxGauge || 'gauge',
          fill_rect: {
            x: Math.round(fr.left - rect.left),
            y: Math.round(fr.top - rect.top),
            w: Math.round(fr.width),
            h: Math.round(fr.height),
          },
        };
      }
    }

    if (typ === 'number' || typ === 'number-static') {
      const text = el.textContent.trim();
      const rawMin = el.dataset.nxNumberMin;
      const rawMax = el.dataset.nxNumberMax;
      const min = rawMin !== undefined ? parseInt(rawMin, 10) : 0;
      const max = rawMax !== undefined ? parseInt(rawMax, 10) : NaN;
      const step = el.dataset.nxNumberStep ? parseInt(el.dataset.nxNumberStep, 10) : 1;
      const padDefault = Number.isFinite(max)
        ? String(Math.max(Math.abs(max), Math.abs(min))).length
        : 1;
      const pad = el.dataset.nxNumberPad !== undefined
        ? parseInt(el.dataset.nxNumberPad, 10)
        : padDefault;
      // neon / glow 외곽 padding — exporter 가 이 만큼 crop 영역을 넓혀야 graphic 이 잘리지 않는다.
      const neonPad = computeNeonPad(el);
      meta.number = {
        min,
        max,
        step,
        pad,
        family: firstWebFont(cs.fontFamily) || cs.fontFamily.split(',')[0].trim(),
        weight: cs.fontWeight,
        style: cs.fontStyle,
        size_px: Math.round(parseFloat(cs.fontSize)),
        color: cs.color,
        background: cs.backgroundColor,
        text_sample: text.slice(0, 60),
        lost_effects: hasNeonEffect(cs),
        neon_pad: neonPad,
      };
    }

    return meta;
  }

  // 네이밍 dedup —
  //   기본: 같은 name 이 나오면 __1, __2 suffix (각 인스턴스가 별도 export 산출).
  //   data-nx-shared 속성이 있으면: 같은 name 을 그대로 공유 (1번만 export, 마커는 모든 인스턴스에).
  // 모든 element 에 unique instance-id 를 부여해 selector 유일성 보장.
  const nameCount = {};
  let instanceCounter = 0;
  function registerName(el, proposed) {
    const shared = el.dataset && 'nxShared' in el.dataset;
    let name = proposed;
    let dupe = false;
    if (nameCount[proposed] !== undefined) {
      if (shared) {
        dupe = true;
      } else {
        nameCount[proposed]++;
        name = `${proposed}__${nameCount[proposed]}`;
      }
    } else {
      nameCount[proposed] = 0;
    }
    el.dataset.nxName = name;
    el.dataset.nxInstance = String(++instanceCounter);
    return { name, dupe };
  }

  // 자동 스캔 범위
  const autoRoots = document.querySelectorAll('[data-nx-auto-root]');
  const autoScope = autoRoots.length > 0
    ? [...autoRoots].flatMap(r => [...r.children])
    : [...document.body.children];

  // data-nx-anim-detect: 본인 또는 조상 중 하나라도 이 속성을 가지면 true.
  // (auto-root 에 걸어두면 그 안의 모든 explicit 요소에 자동 적용)
  function animDetectEnabled(el) {
    let cur = el;
    while (cur) {
      if (cur.dataset && 'nxAnimDetect' in cur.dataset) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function countAnimations(el) {
    try {
      const all = el.getAnimations({ subtree: true });
      // 자식 중 explicit anim 타겟이 있으면 그 자손의 애니메이션은 제외.
      // (그 영역은 별도 anim 으로 캡처되며, 부모 JPG 캡처 시 마커로 대체되므로
      //  부모를 anim 으로 승격할 이유가 없음.)
      const animSubtrees = el.querySelectorAll('[data-nx-export="anim"]');
      if (animSubtrees.length === 0) return all.length;
      const excluded = new Set();
      for (const sub of animSubtrees) {
        if (sub === el) continue;
        for (const a of sub.getAnimations({ subtree: true })) excluded.add(a);
      }
      return all.filter(a => !excluded.has(a)).length;
    } catch {
      return 0;
    }
  }

  const explicitEls = Array.from(document.querySelectorAll('[data-nx-export]'));
  const out = [];
  const seen = new Set();

  // 1) 명시 요소 먼저 (이름 우선권).
  //    jpg 로 마킹됐는데 data-nx-anim-detect 가 걸려있고 내부 CSS animation 이 있으면
  //    anim 으로 자동 승격. 그 외에는 원래 값 유지하되 anim_count 만 기록.
  for (const el of explicitEls) {
    seen.add(el);
    const animCount = countAnimations(el);
    let typ = el.dataset.nxExport;
    let promoted = false;
    if (typ === 'jpg' && animCount > 0 && animDetectEnabled(el)) {
      typ = 'anim';
      promoted = true;
    }
    const meta = metaFromEl(el, typ, false, registerName);
    meta.anim_count = animCount;
    if (promoted) meta.promoted_from = 'jpg';
    out.push(meta);
  }

  // 2) 자동 요소
  if (autoMode) {
    for (const el of autoScope) {
      if (seen.has(el)) continue;
      // explicit 의 자식이면 스킵 (중복 방지)
      if (explicitEls.some(ex => ex.contains(el))) continue;

      const t = classifyAuto(el);
      if (t === 'skip') continue;
      const meta = metaFromEl(el, t, true, registerName);
      meta.anim_count = countAnimations(el);
      out.push(meta);
    }
  }

  return out;
};

/**
 * 페이지 레벨 메타: body 배경색, 전체 스크롤 사이즈, @font-face cssText 블록.
 * reassemble 단계에서 원본 배경/폰트 선언을 그대로 쓰기 위함.
 */
export const collectPageMeta = () => {
  const bodyBg = getComputedStyle(document.body).backgroundColor || '#000';
  const scrollWidth = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
  const scrollHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);

  const fontFaceCss = [];
  for (const sheet of document.styleSheets) {
    let rules;
    try { rules = sheet.cssRules || sheet.rules; } catch { continue; }
    if (!rules) continue;
    for (const rule of rules) {
      const isFF = rule.type === 5 || (rule.constructor && rule.constructor.name === 'CSSFontFaceRule');
      if (isFF) fontFaceCss.push(rule.cssText);
    }
  }
  return { bodyBg, scrollWidth, scrollHeight, fontFaceCss: fontFaceCss.join('\n') };
};

/**
 * CSSOM 에서 @font-face 규칙을 긁어서 각 face 의 (family, weight, style, src URL) 수집.
 * CORS 로 sheet.cssRules 접근 불가한 경우는 조용히 건너뜀.
 */
export const collectFontFaces = () => {
  const out = [];
  for (const sheet of document.styleSheets) {
    let rules;
    try { rules = sheet.cssRules || sheet.rules; } catch { continue; }
    if (!rules) continue;
    for (const rule of rules) {
      const isFontFace =
        rule.type === /* FONT_FACE_RULE */ 5 ||
        (rule.constructor && rule.constructor.name === 'CSSFontFaceRule');
      if (!isFontFace) continue;

      const style = rule.style;
      const family = (style.getPropertyValue('font-family') || '').replace(/['"]/g, '').trim();
      const weight = (style.getPropertyValue('font-weight') || '400').trim();
      const fstyle = (style.getPropertyValue('font-style') || 'normal').trim();
      const srcProp = style.getPropertyValue('src') || '';

      // src: url() 를 전부 추출 (format 별로 여러 개일 수 있음)
      const urlRe = /url\(\s*['"]?([^'")]+)['"]?\s*\)/g;
      let m;
      while ((m = urlRe.exec(srcProp)) !== null) {
        let url;
        try {
          url = new URL(m[1], sheet.href || location.href).href;
        } catch {
          continue;
        }
        out.push({ family, weight: /^\d+$/.test(weight) ? +weight : weight, style: fstyle, src: url });
      }
    }
  }
  return out;
};
