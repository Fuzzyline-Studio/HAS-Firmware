/**
 * 두 PNG 를 pixelmatch 로 비교하고 diff 이미지 저장.
 */

import { promises as fs } from 'fs';
import path from 'path';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

async function readPng(p) {
  const buf = await fs.readFile(p);
  return PNG.sync.read(buf);
}

async function writePng(png, p) {
  await fs.mkdir(path.dirname(p), { recursive: true });
  await fs.writeFile(p, PNG.sync.write(png));
}

/**
 * 두 PNG 파일 비교 → diff 이미지 저장 + 통계 반환.
 * 크기가 다르면 큰 쪽에 맞춰 작은 쪽을 0 패딩.
 *
 * @returns { diff_pixels, total_pixels, diff_ratio, canvas: {w,h} }
 */
export async function diffPngFiles(origPath, reassembledPath, diffOutPath, {
  threshold = 0.1,
  includeAA = false,
} = {}) {
  const a = await readPng(origPath);
  const b = await readPng(reassembledPath);

  const w = Math.max(a.width, b.width);
  const h = Math.max(a.height, b.height);

  const padded = (src) => {
    if (src.width === w && src.height === h) return src;
    const out = new PNG({ width: w, height: h });
    out.data.fill(0);
    PNG.bitblt(src, out, 0, 0, src.width, src.height, 0, 0);
    return out;
  };

  const aa = padded(a);
  const bb = padded(b);
  const diff = new PNG({ width: w, height: h });

  const diffPixels = pixelmatch(aa.data, bb.data, diff.data, w, h, {
    threshold,
    includeAA,
    alpha: 0.3,
  });

  await writePng(diff, diffOutPath);

  return {
    diff_pixels: diffPixels,
    total_pixels: w * h,
    diff_ratio: diffPixels / (w * h),
    canvas: { w, h },
  };
}
