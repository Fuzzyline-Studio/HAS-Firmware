/**
 * exports/export-report.json 을 읽어 Nextion 프로그래머용 설정 가이드 Markdown 을 만든다.
 *
 * 생성물:
 *   exports/NEXTION_SETUP.md                         — 모든 디자인 인덱스 + 공통 주의사항
 *   exports/<relDir>/<stem>_SETUP.md                 — 디자인 한 장당 상세 설정 (페이지/위젯/
 *                                                      number 스왑표/anim 타이머/버튼 mapping)
 *
 * 포맷은 Nextion Editor 작업자가 이 문서 한 장만 보고 HMI 프로젝트를 조립할 수 있도록
 * 설계 — 좌표/사이즈/파일명 패턴/MCU 의사코드 예시가 모두 포함됨.
 *
 * 이 파일은 **Node 컨텍스트** 에서 실행 (브라우저 아님). fs/path 자유 사용 가능.
 */

import { promises as fs } from 'fs';
import path from 'path';

const LANG_LABEL = { ko: '한국어', en: 'English' };

function byteLabel(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function basename(relPath) {
  return relPath.split(/[/\\]/).pop();
}

// 파일명 패턴 예시:
//   "03_altar_06_score_ko_03_388x328.jpg" + slotName="03_altar_06_score"
//   → "03_altar_06_score_<lang>_<NN>_388x328.jpg"
// slotName 이 전달되면 그 길이만큼은 prefix 로 고정 유지 — name 안의 "_<N>" suffix 가
// value 치환에 말려들어가는 것 방지 (예: "count__1" 의 "_1" 이 value 로 잡히면 안 됨).
function placeholderize(relOut, slotName, lang, numberText) {
  if (!relOut) return '—';
  const base = basename(relOut);
  const prefix = slotName && base.startsWith(slotName) ? slotName : '';
  let tail = prefix ? base.slice(prefix.length) : base;
  if (lang) tail = tail.replace(`_${lang}_`, '_<lang>_').replace(`_${lang}.`, '_<lang>.');
  if (numberText !== undefined && numberText !== null) {
    const token = `_${numberText}_`;
    if (tail.includes(token)) tail = tail.replace(token, '_<value>_');
  }
  return prefix + tail;
}

// Source 단위 그룹화.
function groupExportsBySource(report) {
  const bySource = new Map();
  for (const e of report.exports || []) {
    const key = e.source_file || '(unknown)';
    if (!bySource.has(key)) bySource.set(key, []);
    bySource.get(key).push(e);
  }
  for (const e of report.font_candidates || []) {
    const key = e.source_file || '(unknown)';
    if (!bySource.has(key)) bySource.set(key, []);
    bySource.get(key).push({ ...e, type: 'font' });
  }
  return bySource;
}

// number 엔트리들을 (name × lang) 으로 묶어 한 줄로 축약.
function collapseNumbers(entries) {
  const map = new Map();
  for (const e of entries) {
    if (e.type !== 'number') continue;
    const key = `${e.name}::${e.lang || ''}`;
    if (!map.has(key)) {
      map.set(key, {
        name: e.name,
        lang: e.lang || null,
        rect: e.rect,
        output_rect: e.output_rect,
        parent_name: e.parent_name,
        parent_rel: e.parent_rel,
        parent_size: e.parent_size,
        rendered_size: e.rendered_size,
        size: e.size,
        range: e.number_range,
        neon_pad: e.neon_pad,
        values: [],
        sample_out: e.out,
        sample_text: e.text,
      });
    }
    map.get(key).values.push({ value: e.value, text: e.text, out: e.out });
  }
  return [...map.values()];
}

// 버튼은 name 기준 normal/pressed 페어로 묶기.
function collapseButtons(entries) {
  const map = new Map();
  for (const e of entries) {
    if (e.type !== 'button') continue;
    const key = `${e.name}::${e.lang || ''}`;
    if (!map.has(key)) {
      map.set(key, {
        name: e.name,
        lang: e.lang || null,
        size: e.size,
        rect: e.rect,
        parent_name: e.parent_name,
        parent_rel: e.parent_rel,
        states: [],
      });
    }
    map.get(key).states.push({ state: e.state, out: e.out });
  }
  return [...map.values()];
}

// JPG 배경 전체를 (name × lang) 으로 묶기.
function collapseJpgs(entries) {
  return entries.filter(e => e.type === 'jpg').map(e => ({
    name: e.name,
    lang: e.lang || null,
    size: e.size,
    slot_state: e.slot_state,
    slot_attrs: e.slot_attrs,
    rect: e.rect,
    out: e.out,
  }));
}

function collapseAnims(entries) {
  return entries.filter(e => e.type === 'anim').map(e => ({
    name: e.name,
    lang: e.lang || null,
    size: e.size,
    rect: e.rect,
    parent_name: e.parent_name,
    parent_rel: e.parent_rel,
    frame_count: e.frame_count,
    fps: e.fps,
    duration: e.duration,
    promoted_from: e.promoted_from,
    slot_state: e.slot_state,
    out: e.out,
    frames_sample: e.out,
  }));
}

function collapseGifs(entries) {
  return entries.filter(e => e.type === 'gif').map(e => ({
    name: e.name,
    lang: e.lang || null,
    size: e.size,
    rect: e.rect,
    parent_name: e.parent_name,
    parent_rel: e.parent_rel,
    duration: e.duration,
    fps: e.fps,
    loop: e.loop,
    out: e.out,
  }));
}

function collapseGauges(entries) {
  return entries.filter(e => e.type === 'gauge').map(e => ({
    name: e.name,
    lang: e.lang || null,
    size: e.size,
    parent_name: e.parent_name,
    parent_rel: e.parent_rel,
    parent_size: e.parent_size,
    gauge_kind: e.gauge_kind,
    out: e.out,
  }));
}

function collapseFonts(entries) {
  return entries.filter(e => e.type === 'font').map(e => ({
    name: e.name,
    family: e.family,
    weight: e.weight,
    style: e.style,
    size_px: e.size_px,
    color: e.color,
    char_set: e.char_set,
    lost_effects: e.lost_effects,
    panel_size: e.panel_size,
    lang: e.lang || null,
  }));
}

function formatRect(r) {
  if (!r) return null;
  return `(${r.x}, ${r.y})  ${r.w}×${r.h}`;
}

function formatRel(r) {
  if (!r) return null;
  return `x=${r.x} y=${r.y} w=${r.w} h=${r.h}`;
}

function locLabel(rel, rect) {
  return formatRel(rel) || formatRect(rect) || '—';
}

function uniqueLangs(entries) {
  const s = new Set();
  for (const e of entries) if (e.lang) s.add(e.lang);
  return [...s];
}

/**
 * 한 HTML source 에 대한 설정 가이드 한 장.
 */
function renderSourceDoc({ sourceFile, entries, comparisons, generatedAt }) {
  const jpgs = collapseJpgs(entries);
  const numbers = collapseNumbers(entries);
  const anims = collapseAnims(entries);
  const gifs = collapseGifs(entries);
  const buttons = collapseButtons(entries);
  const fonts = collapseFonts(entries);
  const gauges = collapseGauges(entries);

  // 대표 패널 해상도 — 첫 jpg 또는 anim 기준 (없으면 auto_test 등은 multi).
  const primaryCanvas = jpgs[0]?.size || anims[0]?.size || '—';
  const langs = uniqueLangs(entries);

  const out = [];
  out.push(`# Nextion 설정 가이드 — ${basename(sourceFile)}`);
  out.push('');
  out.push(`> 이 문서는 exporter 가 자동 생성합니다. 디자인 수정 후 \`npm run export\` 다시 돌리면 갱신됩니다.`);
  out.push('');
  out.push(`- **소스**: \`${sourceFile}\``);
  out.push(`- **패널 해상도**: ${primaryCanvas}`);
  out.push(`- **지원 언어**: ${langs.length > 0 ? langs.map(l => `${l} (${LANG_LABEL[l] || l})`).join(', ') : '단일 (언어 분기 없음)'}`);
  out.push(`- **생성 시각**: ${generatedAt}`);
  out.push('');

  // Section 번호는 실제로 들어간 섹션 순서대로 1, 2, 3 … 으로 부여.
  let secNo = 0;
  const nextSec = () => ++secNo;

  // ── 프로젝트 세팅 ────────────────────────────────────────────
  out.push(`## ${nextSec()}. Nextion Editor 프로젝트 설정`);
  out.push('');
  out.push('1. `File → New` 에서 대상 패널 모델을 선택합니다 (Enhanced 시리즈 권장).');
  out.push(`2. 해상도를 **${primaryCanvas}** 으로 설정합니다. Editor 에서 리사이즈하면 품질이 떨어지므로 정확히 맞춥니다.`);
  out.push('3. 배경색은 이미지에 구워져 있으므로 까만색(#000) 그대로 둬도 무방합니다.');
  out.push('');

  // ── 폰트 (.zi) ─────────────────────────────────────────────
  if (fonts.length > 0) {
    out.push(`## ${nextSec()}. 폰트 (.zi) 설정`);
    out.push('');
    out.push('`Tools → Font Generator` 에서 아래 폰트를 각각 생성. 원본 TTF/OTF 는 `assets/fonts/sources/` 에 자동 수집됨 (WOFF/WOFF2 는 수동 TTF 변환 필요).');
    out.push('');
    out.push('| 슬롯 이름 | Font Family | Weight | Size (px) | 색상 | 글자셋 (char_set) |');
    out.push('|---|---|---|---|---|---|');
    for (const f of fonts) {
      const cs = (f.char_set || '').replace(/\|/g, '\\|');
      out.push(`| \`${f.name}\` | ${f.family} | ${f.weight} | ${f.size_px} | \`${f.color}\` | \`${cs}\` |`);
    }
    out.push('');
    const lossy = fonts.filter(f => f.lost_effects && f.lost_effects.length > 0);
    if (lossy.length > 0) {
      out.push('> **주의 — `.zi` 에서 표현 못 하는 효과가 있는 슬롯:**');
      for (const f of lossy) {
        out.push(`> - \`${f.name}\` — ${f.lost_effects.join(', ')} → 정적 텍스트면 JPG 로 구워 배경에 포함, 동적이면 효과 포기.`);
      }
      out.push('');
    }
  }

  // ── 배경 Picture (상태별) ─────────────────────────────────────
  if (jpgs.length > 0) {
    out.push(`## ${nextSec()}. 배경 페이지 / Picture (상태 스왑)`);
    out.push('');
    out.push('화면 전체 배경은 Page 당 **Picture 위젯 하나**로 충분합니다. 상태 전환 시 MCU 가 `pic` ID 만 교체합니다.');
    out.push('');
    out.push('### 배경 이미지 목록');
    out.push('');
    out.push('| # | 슬롯 이름 | 상태 | 언어 | 크기 | 파일 | Picture pic ID |');
    out.push('|---|---|---|---|---|---|---|');
    jpgs.forEach((j, i) => {
      const lang = j.lang || '—';
      const state = j.slot_state || '—';
      const extra = j.slot_attrs
        ? Object.entries(j.slot_attrs).filter(([k]) => k !== 'state').map(([k, v]) => `${k}=${v}`).join(' ')
        : '';
      const stateLabel = extra ? `${state} (${extra})` : state;
      out.push(`| ${i + 1} | \`${j.name}\` | ${stateLabel} | ${lang} | ${j.size} | \`${basename(j.out)}\` | \`___\` |`);
    });
    out.push('');
    out.push('> `Picture pic ID` 란은 Editor 에서 Picture 를 드래그 앤 드롭으로 추가한 뒤 실제 할당된 ID (0, 1, 2, …) 를 적어 MCU 코드와 매칭시키세요.');
    out.push('');
    out.push('**MCU 의사코드:**');
    out.push('');
    out.push('```c');
    out.push('// 상태 변경 시');
    out.push('page0.bg.pic = pic_id_for_current_state;');
    out.push('```');
    out.push('');
    if (langs.length > 1) {
      out.push('> **다국어 — Flash 두 벌 배치.** MCU 가 `lang` 전역 변수에 따라 `pic_id_ko_base + offset` ↔ `pic_id_en_base + offset` 로 스왑합니다.');
      out.push('');
    }
  }

  // ── Overlay 위젯 (number / anim / gif / button / gauge) ────────────
  const hasOverlays = numbers.length + anims.length + gifs.length + buttons.length + gauges.length > 0;
  let overlaySec = null;
  if (hasOverlays) {
    overlaySec = nextSec();
    out.push(`## ${overlaySec}. Overlay 위젯 배치`);
    out.push('');
    out.push('배경 JPG 에는 점선 마커로 overlay 위젯 자리가 표시돼 있습니다 (`--no-markers` 로 끌 수 있음).');
    out.push('마커 위치에 맞춰 Nextion Editor 에서 Picture / Gif / Button 위젯을 얹으면 됩니다.');
    out.push('**좌표는 전부 배경 이미지 기준 (픽셀, 좌상단 원점)** 입니다.');
    out.push('');
  }

  // ── 4a. Number (값별 프리렌더) ─────────────────────────────
  if (numbers.length > 0) {
    out.push(`### ${overlaySec}-A. Number 슬롯 (값별 Picture 스왑)`);
    out.push('');
    out.push('각 값마다 동일한 사이즈의 JPG 가 1장씩 준비돼 있습니다. Picture 의 `pic` ID 만 바꾸면 값 표시가 됩니다.');
    out.push('');
    for (const n of numbers) {
      const rect = n.parent_rel || n.output_rect || n.rect;
      const padW = n.output_rect ? n.output_rect.w : null;
      const padH = n.output_rect ? n.output_rect.h : null;
      const sizeLabel = padW ? `${padW}×${padH}` : n.size;
      const renderedLabel = n.rendered_size ? ` (내용 ${n.rendered_size}, neon pad 포함 ${sizeLabel})` : ` (${sizeLabel})`;
      const range = n.range || {};
      const langTag = n.lang ? ` [${n.lang}]` : '';
      out.push(`#### \`${n.name}\`${langTag}`);
      out.push('');
      out.push(`- **배경 위 위치** (\`${n.parent_name || '—'}\` 기준): ${formatRel(n.parent_rel)}${padW ? `  →  neon pad 포함 출력: ${sizeLabel}` : ''}`);
      out.push(`- **출력 사이즈**${renderedLabel}`);
      out.push(`- **범위**: \`${range.min}\` … \`${range.max}\` (step ${range.step || 1}, 총 **${range.count || n.values.length}장**)${range.pad ? `, zero-pad ${range.pad}자리` : ''}`);
      out.push(`- **파일명 패턴**: \`${placeholderize(n.sample_out, n.name, n.lang, n.sample_text)}\``);
      out.push('');
      out.push('**Nextion Editor 에서:**');
      out.push('');
      out.push(`1. Picture 위젯을 x=${rect?.x ?? '?'}, y=${rect?.y ?? '?'} 에 배치 (크기 ${sizeLabel}).`);
      out.push(`2. Picture 라이브러리에 \`${n.name}_*\` 파일 **${range.count || n.values.length}장을 순서대로** (값 ${range.min}→${range.max}) 추가. 연속된 ID 로 들어가도록 한 번에 드래그.`);
      out.push(`3. 첫 장의 pic ID 를 \`${n.name}_base\` (예: 예약번호) 로 기억.`);
      out.push('');
      out.push('**MCU 의사코드:**');
      out.push('');
      out.push('```c');
      out.push(`// Nextion 측 위젯 이름은 Editor 에서 영문+숫자 (첫 글자 영문) 로 따로 지정.`);
      out.push(`// 아래 "widget" 은 그 이름 자리 placeholder.`);
      out.push(`uint16_t base = /* ${n.name}_base 에 해당하는 pic ID */;`);
      if (range.step && range.step !== 1) {
        out.push(`// step=${range.step} — 값은 min + k*step 형태. offset = (value - ${range.min}) / ${range.step}`);
        out.push(`uint16_t offset = (value - ${range.min}) / ${range.step};`);
      } else {
        out.push(`uint16_t offset = value - ${range.min};`);
      }
      out.push(`widget.pic = base + offset;`);
      out.push('```');
      out.push('');
    }
  }

  // ── 4b. Anim (프레임 시퀀스) ───────────────────────────────
  if (anims.length > 0) {
    out.push(`### ${overlaySec}-B. 애니메이션 (Picture 프레임 스왑)`);
    out.push('');
    out.push('Nextion `Gif` 위젯보다 Picture + 타이머가 용량·타이밍 제어 면에서 유리합니다.');
    out.push('');
    for (const a of anims) {
      const frameMs = a.fps ? Math.round(1000 / a.fps) : '—';
      const rect = a.parent_rel || a.rect;
      const langTag = a.lang ? ` [${a.lang}]` : '';
      out.push(`#### \`${a.name}\`${langTag}`);
      out.push('');
      out.push(`- **위치** (${a.parent_name ? `\`${a.parent_name}\` 기준` : '페이지 전체'}): ${locLabel(a.parent_rel, a.rect)}`);
      out.push(`- **사이즈**: ${a.size}`);
      out.push(`- **프레임**: ${a.frame_count} 장 @ ${a.fps} fps (총 ${a.duration} ms, 프레임당 ~${frameMs} ms)`);
      if (a.promoted_from) {
        out.push(`- _jpg 에서 자동 승격 (\`data-nx-anim-detect\` 덕분)_`);
      }
      out.push(`- **파일명**: \`${basename(a.out).replace(/_frame_\d+_/, '_frame_<NNN>_')}\``);
      out.push('');
      out.push('**Nextion Editor 에서:**');
      out.push('');
      out.push(`1. Picture 위젯을 위치에 배치 (크기 ${a.size}).`);
      out.push(`2. Picture 라이브러리에 \`${a.name}_frame_*.jpg\` **${a.frame_count}장을 순서대로** 추가.`);
      out.push('');
      out.push('**MCU 타이머 의사코드:**');
      out.push('');
      out.push('```c');
      out.push(`// ${frameMs}ms 주기의 Timer 이벤트로 호출`);
      out.push(`static uint8_t f = 0;`);
      out.push(`f = (f + 1) % ${a.frame_count};`);
      out.push(`widget.pic = anim_base + f;  // anim_base = ${a.name}_frame_001 의 pic ID`);
      out.push('```');
      out.push('');
    }
  }

  // ── 4c. GIF ──────────────────────────────────────────────
  if (gifs.length > 0) {
    out.push(`### ${overlaySec}-C. GIF 위젯`);
    out.push('');
    out.push('Nextion `Gif` 컴포넌트 전용. Flash 용량 주의.');
    out.push('');
    out.push('| 슬롯 | 언어 | 위치 | 크기 | Duration / FPS / Loop | 파일 |');
    out.push('|---|---|---|---|---|---|');
    for (const g of gifs) {
      out.push(`| \`${g.name}\` | ${g.lang || '—'} | ${locLabel(g.parent_rel, g.rect)} | ${g.size} | ${g.duration}ms / ${g.fps}fps / ${g.loop} | \`${basename(g.out)}\` |`);
    }
    out.push('');
  }

  // ── 4d. Button ───────────────────────────────────────────
  if (buttons.length > 0) {
    out.push(`### ${overlaySec}-D. 버튼 (2-state Picture 스왑)`);
    out.push('');
    for (const b of buttons) {
      const rect = b.parent_rel || b.rect;
      const langTag = b.lang ? ` [${b.lang}]` : '';
      out.push(`#### \`${b.name}\`${langTag}`);
      out.push('');
      out.push(`- **위치**: ${locLabel(b.parent_rel, b.rect)}`);
      out.push(`- **사이즈**: ${b.size}`);
      out.push('- **상태별 이미지**:');
      for (const s of b.states) {
        out.push(`  - \`${s.state}\` — \`${basename(s.out)}\``);
      }
      out.push('');
      out.push('**MCU:** Touch press/release 이벤트에 해당 state 의 pic ID 로 `btn.pic` 교체.');
      out.push('');
    }
  }

  // ── 4e. Gauge (xpic 동적 크롭) ────────────────────────────
  if (gauges.length > 0) {
    out.push(`### ${overlaySec}-E. Progress Gauge (xpic 동적 크롭)`);
    out.push('');
    out.push('진행률 게이지는 **base JPG 가 게이지 0% (빈 상태)** 로 구워져 있고,');
    out.push('**full sprite (100% 채움)** 을 `xpic` 으로 가로 슬라이스만 잘라 위에 덮어 그립니다.');
    out.push('이렇게 하면 0..100 어떤 진행률도 sprite 한 장으로 표현 가능 (number 슬롯처럼 N장 굽지 않음).');
    out.push('');
    for (const g of gauges) {
      const fr = g.parent_rel || {};
      const langTag = g.lang ? ` [${g.lang}]` : '';
      out.push(`#### \`${g.name}\`${langTag}`);
      out.push('');
      out.push(`- **base 위 위치** (\`${g.parent_name || '—'}\` 기준): ${formatRel(fr)}`);
      out.push(`- **Full sprite 사이즈**: ${g.size}`);
      out.push(`- **파일명**: \`${basename(g.out)}\``);
      out.push('');
      out.push('**Nextion HMI 의사코드:**');
      out.push('');
      out.push('```nextion');
      out.push('// progress: 0..100');
      out.push(`xpic <full_pic_id>, 0, 0, (${fr.w}*progress/100), ${fr.h}, <base_x>+${fr.x}, <base_y>+${fr.y}`);
      out.push('```');
      out.push('');
      out.push('**MCU 의사코드:**');
      out.push('');
      out.push('```c');
      out.push(`uint16_t fill_w = (${fr.w} * progress) / 100;`);
      out.push(`// Nextion 측 위젯 이름은 Editor 에서 영문+숫자 (첫 글자 영문) 로 따로 지정.`);
      out.push(`sendf("xpic %u,0,0,%u,${fr.h},%u,%u",`);
      out.push(`      FULL_PIC_ID, fill_w, BASE_X + ${fr.x}, BASE_Y + ${fr.y});`);
      out.push('```');
      out.push('');
    }
  }

  // ── Compare 요약 ─────────────────────────────────────────
  if (comparisons && comparisons.length > 0) {
    out.push(`## ${nextSec()}. 원본 vs 재조립 비교 (참고)`);
    out.push('');
    out.push('`--compare` 로 구워진 diff 결과입니다. Nextion 에 올렸을 때 얼마나 원본과 달라지는지 추정.');
    out.push('');
    for (const c of comparisons) {
      const pct = (c.diff_ratio * 100).toFixed(2);
      out.push(`- ${c.lang ? `[${c.lang}] ` : ''}**${pct}%** (${c.diff_pixels.toLocaleString()} / ${c.total_pixels.toLocaleString()} px) — \`${c.paths?.diff || '—'}\``);
    }
    out.push('');
  }

  out.push('---');
  out.push('');
  out.push('_자동 생성됨. 재생성: `npm run export -- --ui`_');
  out.push('');
  return out.join('\n');
}

/**
 * 최상위 인덱스.
 */
function renderIndex({ docs, report }) {
  const out = [];
  out.push('# Nextion 프로그래머 설정 가이드 — 인덱스');
  out.push('');
  out.push(`생성: ${report.generated_at}`);
  out.push('');
  out.push('| 소스 파일 | 가이드 | JPG | Number | Anim | Button | Font | Gauge |');
  out.push('|---|---|---:|---:|---:|---:|---:|---:|');
  for (const d of docs) {
    out.push(`| \`${d.sourceFile}\` | [${basename(d.mdPath)}](${d.mdRel}) | ${d.counts.jpg} | ${d.counts.number} | ${d.counts.anim} | ${d.counts.button} | ${d.counts.font} | ${d.counts.gauge || 0} |`);
  }
  out.push('');

  // 폰트 요약 (중복 제거)
  const fontKey = (f) => `${f.family}::${f.weight}::${f.size_px}`;
  const fontMap = new Map();
  for (const f of report.font_candidates || []) {
    const k = fontKey(f);
    if (!fontMap.has(k)) {
      fontMap.set(k, { family: f.family, weight: f.weight, size_px: f.size_px, chars: new Set() });
    }
    for (const ch of f.char_set || '') fontMap.get(k).chars.add(ch);
  }
  if (fontMap.size > 0) {
    out.push('## 폰트 슬롯 (중복 제거)');
    out.push('');
    out.push('| Family | Weight | Size | 통합 char_set |');
    out.push('|---|---|---|---|');
    for (const f of fontMap.values()) {
      const cs = [...f.chars].sort().join('').replace(/\|/g, '\\|');
      out.push(`| ${f.family} | ${f.weight} | ${f.size_px} | \`${cs}\` |`);
    }
    out.push('');
  }

  // Flash 용량 어림짐작 (가능한 엔트리만)
  let totalBytes = 0;
  for (const e of report.exports || []) {
    if (typeof e.bytes === 'number') totalBytes += e.bytes;
  }
  if (totalBytes > 0) {
    out.push('## 예상 Flash 용량');
    out.push('');
    out.push(`- 현재 알려진 산출물 합계: **${byteLabel(totalBytes)}**`);
    out.push('- number 슬롯 개별 JPG 는 bytes 집계가 빠질 수 있으므로 실제는 더 크게 잡을 것.');
    out.push('');
  }

  out.push('## 공통 주의사항');
  out.push('');
  out.push('- **해상도**: Editor 에서 리사이즈 금지. 원본 해상도 그대로.');
  out.push('- **투명도**: Enhanced 시리즈는 알파블렌딩 거의 없음. 겹침이 필요하면 overlay Picture 의 배경도 구워져 있어야 경계가 자연스럽다 (exporter 가 number 슬롯은 자동 처리).');
  out.push('- **Picture 위젯**: 연속된 pic ID 로 로드해야 `base + offset` 산식이 깔끔. 한 번에 드래그 앤 드롭하면 순서대로 들어감.');
  out.push('- **Gif 위젯**: Flash 소비 큼. 가능하면 Picture + 타이머로 대체.');
  out.push('- **다국어**: `_ko_` / `_en_` 두 벌이 Flash 에 들어감. `lang` 전역 + 각 언어의 base pic ID 로 스왑.');
  out.push('');
  return out.join('\n');
}

/**
 * @param {object} opts
 * @param {object} opts.report        parsed export-report.json
 * @param {string} opts.exportsDir    절대경로 (리포트가 저장된 루트)
 * @param {string} opts.repoRoot      레포 루트 (source_file 해석용)
 * @returns {Promise<{ indexPath, docs: Array<{sourceFile, mdPath, mdRel, counts}>}>}
 */
export async function writeSetupDocs({ report, exportsDir, repoRoot }) {
  const bySource = groupExportsBySource(report);

  // comparisons 도 source 별로 묶기
  const cmpBySource = new Map();
  for (const c of report.comparisons || []) {
    const key = c.source_file || '(unknown)';
    if (!cmpBySource.has(key)) cmpBySource.set(key, []);
    cmpBySource.get(key).push(c);
  }

  const docs = [];
  for (const [sourceFile, entries] of bySource) {
    const counts = {
      jpg: entries.filter(e => e.type === 'jpg').length,
      number: new Set(entries.filter(e => e.type === 'number').map(e => `${e.name}::${e.lang || ''}`)).size,
      anim: entries.filter(e => e.type === 'anim').length,
      button: new Set(entries.filter(e => e.type === 'button').map(e => `${e.name}::${e.lang || ''}`)).size,
      font: entries.filter(e => e.type === 'font').length,
      gauge: entries.filter(e => e.type === 'gauge').length,
    };

    // designs/v6/altar/default_800x480.html → exports/v6/altar/default_800x480_SETUP.md
    const srcAbs = path.resolve(repoRoot, sourceFile);
    const relFromDesigns = path.relative(path.join(repoRoot, 'designs'), srcAbs);
    const stem = path.basename(relFromDesigns, path.extname(relFromDesigns));
    const mdDir = path.join(exportsDir, path.dirname(relFromDesigns));
    const mdPath = path.join(mdDir, `${stem}_SETUP.md`);
    const mdRel = path.relative(exportsDir, mdPath).split(path.sep).join('/');

    const md = renderSourceDoc({
      sourceFile,
      entries,
      comparisons: cmpBySource.get(sourceFile) || [],
      generatedAt: report.generated_at,
    });

    await fs.mkdir(mdDir, { recursive: true });
    await fs.writeFile(mdPath, md, 'utf8');
    docs.push({ sourceFile, mdPath, mdRel, counts });
  }

  // 인덱스
  const indexPath = path.join(exportsDir, 'NEXTION_SETUP.md');
  const indexMd = renderIndex({ docs, report });
  await fs.writeFile(indexPath, indexMd, 'utf8');

  return { indexPath, docs };
}
