// Misc shared helpers for the Nextion exporter.

import { promises as fs } from 'fs';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { addWarning } from './report.mjs';

const execFileP = promisify(execFile);

export function parseSize(str) {
  const m = /^(\d+)x(\d+)$/.exec(str || '');
  if (!m) throw new Error(`Invalid size: ${str}`);
  return { w: +m[1], h: +m[2] };
}

// report entry 에 공통으로 싣는 Nextion setup-doc 용 메타.
// undefined 는 JSON.stringify 가 알아서 제거 → 의미 없는 필드는 비우고 내보냄.
export function metaExtras(meta) {
  const hasAttrs = meta.slot_attrs && Object.keys(meta.slot_attrs).length > 0;
  return {
    rect: meta.rect,
    parent_name: meta.parent_name || undefined,
    parent_size: meta.parent_size || undefined,
    parent_rel: meta.parent_rel || undefined,
    // data-nx-state (슬롯 역할 — 배경의 "ready/waiting/active" 등). button 의
    // normal/pressed 와 이름 충돌 방지 위해 slot_state 로 보존.
    slot_state: meta.state || undefined,
    slot_attrs: hasAttrs ? meta.slot_attrs : undefined,
  };
}

export async function ensureDir(p) {
  await fs.mkdir(p, { recursive: true });
}

export async function findGifski() {
  try {
    await execFileP('gifski', ['--version']);
    return 'gifski';
  } catch {
    throw new Error(
      'gifski가 설치되지 않았습니다.\n' +
      '  macOS : brew install gifski\n' +
      '  Linux : cargo install gifski  또는 https://gif.ski/ 에서 바이너리 다운로드'
    );
  }
}

// 패널 사이즈 경고: 800x480 / 480x800 (portrait) 에서 크게 벗어나면 플래그
export const KNOWN_PANELS = [[800, 480], [480, 800]];
export function exceedsPanel(w, h) {
  return !KNOWN_PANELS.some(([pw, ph]) => w <= pw && h <= ph);
}

// Warning scopes that surface to the UI as ERRORS.
// (console 로그 / report.json 은 기존대로 warnings 배열에 누적 — 호환성 유지)
const ERROR_SCOPES = new Set(['export', 'compare', 'file']);

// Make a `warn(entry)` closure bound to (emit, report). Accumulates into
// report.warnings and also pushes a UI event — severity depends on scope.
export function createWarn(emit, report) {
  return function warn(entry) {
    addWarning(report, entry);
    emit(ERROR_SCOPES.has(entry.scope) ? 'error' : 'warning', entry);
  };
}

export const NOOP_EMIT = () => {};
