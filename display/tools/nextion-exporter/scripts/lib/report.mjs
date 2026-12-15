/**
 * 빌드 리포트 집계 + 디스크 기록.
 * exports/export-report.json 포맷은 README 와 플랜 문서의 스키마 참조.
 */

import { promises as fs } from 'fs';
import path from 'path';

export function createReport() {
  return {
    generated_at: new Date().toISOString(),
    source_files: [],
    exports: [],
    font_candidates: [],
    fonts_copied: [],
    comparisons: [],
    warnings: [],
  };
}

export function addSource(report, relPath) {
  if (!report.source_files.includes(relPath)) {
    report.source_files.push(relPath);
  }
}

export function addExport(report, entry) {
  report.exports.push(entry);
}

export function addFontCandidate(report, entry) {
  report.font_candidates.push(entry);
}

export function addFontCopied(report, entry) {
  report.fonts_copied.push(entry);
}

export function addComparison(report, entry) {
  report.comparisons.push(entry);
}

export function addWarning(report, entry) {
  report.warnings.push(entry);
}

export async function writeReport(report, outPath) {
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, JSON.stringify(report, null, 2), 'utf8');
}

export function summarize(report) {
  const byType = report.exports.reduce((acc, e) => {
    acc[e.type] = (acc[e.type] || 0) + 1;
    return acc;
  }, {});
  const parts = [];
  for (const [t, n] of Object.entries(byType)) parts.push(`${n} ${t}`);
  if (report.font_candidates.length) parts.push(`${report.font_candidates.length} font 후보`);
  if (report.fonts_copied.length) parts.push(`${report.fonts_copied.length} TTF 수집`);
  if (report.comparisons.length) {
    const worst = report.comparisons.reduce((a, b) => a.diff_ratio > b.diff_ratio ? a : b, { diff_ratio: 0 });
    parts.push(`${report.comparisons.length} diff (최대 ${(worst.diff_ratio * 100).toFixed(1)}%)`);
  }
  if (report.warnings.length) parts.push(`${report.warnings.length} 경고`);
  return parts.join(', ');
}
