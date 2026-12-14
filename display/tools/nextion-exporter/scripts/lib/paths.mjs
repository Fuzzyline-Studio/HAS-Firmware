// Filesystem roots shared across the exporter pipeline.
//
// Computed relative to this file (scripts/lib/paths.mjs) so imports are
// safe from any CWD.

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);

// tools/nextion-exporter/
export const ROOT = path.resolve(path.dirname(__filename), '..', '..');
// repository root (HAS2-Nextion)
export const REPO_ROOT = path.resolve(ROOT, '..', '..');

export const DESIGNS = path.join(REPO_ROOT, 'designs');
export const DIST = path.join(REPO_ROOT, 'exports');
export const TMP = path.join(ROOT, '.nx-tmp');
export const FONT_SOURCES = path.join(REPO_ROOT, 'assets', 'fonts', 'sources');
