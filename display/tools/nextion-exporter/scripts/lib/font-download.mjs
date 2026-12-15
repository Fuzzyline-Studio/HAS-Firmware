/**
 * 웹폰트 소스 파일(TTF/OTF/WOFF/WOFF2)을 로컬로 복사/다운로드.
 * Nextion Editor 의 Font Generator 는 TTF/OTF 만 받으므로, WOFF2 만 있을 경우
 * 경고를 리포트에 남기고 사용자가 수동 변환하도록 안내한다.
 */

import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const FONT_EXT_RE = /\.(ttf|otf|woff2?|eot)(\?.*)?$/i;

function extFromUrl(url) {
  const m = FONT_EXT_RE.exec(url);
  return m ? m[1].toLowerCase() : 'ttf';
}

function sanitizeFamily(family) {
  return String(family || 'unknown')
    .replace(/['"]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^A-Za-z0-9_\-]/g, '');
}

async function sha1File(p) {
  const buf = await fs.readFile(p);
  return crypto.createHash('sha1').update(buf).digest('hex');
}

async function sha1Buffer(buf) {
  return crypto.createHash('sha1').update(buf).digest('hex');
}

async function exists(p) {
  try { await fs.access(p); return true; } catch { return false; }
}

/**
 * 단일 FontFace 항목을 다운로드/복사.
 * @param face { family, weight, style, src } — src 는 url() 내부의 URL 한 개
 * @param destDir 절대 경로
 * @returns { ok, family, weight, style, src, dst, warn?, skipped? }
 */
export async function downloadFontFace(face, destDir) {
  const { family, weight = 400, style = 'normal', src } = face;
  if (!src) return { ok: false, family, weight, style, src, error: 'no src' };

  const ext = extFromUrl(src);
  const filename = `${sanitizeFamily(family)}-${weight}-${style}.${ext}`;
  const dst = path.join(destDir, filename);

  await fs.mkdir(destDir, { recursive: true });

  let buf;
  try {
    if (src.startsWith('file://')) {
      const srcPath = fileURLToPath(src);
      buf = await fs.readFile(srcPath);
    } else if (/^https?:\/\//.test(src)) {
      const res = await fetch(src);
      if (!res.ok) {
        return { ok: false, family, weight, style, src, error: `HTTP ${res.status}` };
      }
      buf = Buffer.from(await res.arrayBuffer());
    } else {
      return { ok: false, family, weight, style, src, error: `unsupported scheme: ${src}` };
    }
  } catch (e) {
    return { ok: false, family, weight, style, src, error: e.message };
  }

  // 이미 같은 내용이면 skip
  if (await exists(dst)) {
    const existingSha = await sha1File(dst);
    const newSha = await sha1Buffer(buf);
    if (existingSha === newSha) {
      return { ok: true, family, weight, style, src, dst, skipped: true };
    }
  }

  await fs.writeFile(dst, buf);

  const result = { ok: true, family, weight, style, src, dst };
  if (ext === 'woff2' || ext === 'woff') {
    result.warn = 'Nextion Font Generator 는 TTF/OTF 만 받음 → 수동 변환 필요 (예: fonttools pyftsubset, transfonter.org)';
  }
  return result;
}

/**
 * FontFace 여러 개를 직렬 다운로드 (CDN 과 충돌 피하려고 병렬 안 함).
 */
export async function downloadFontFaces(faces, destDir) {
  const results = [];
  for (const f of faces) {
    results.push(await downloadFontFace(f, destDir));
  }
  return results;
}
