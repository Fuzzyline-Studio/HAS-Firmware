// CLI argument parsing for the Nextion exporter.
//
// Pass process.argv.slice(2) to parseCliArgs(argv) — returns a plain
// config object consumed by export.mjs and downstream lib modules.

export function parseCliArgs(argv) {
  const has = (flag) => argv.includes(flag);
  const arg = (prefix) => {
    const hit = argv.find(a => a.startsWith(prefix));
    return hit ? hit.slice(prefix.length) : undefined;
  };

  const langsRaw = arg('--langs=');
  const langs = langsRaw
    ? langsRaw.split(',').map(s => s.trim()).filter(Boolean)
    : null;

  const portRaw = arg('--port=');
  const port = portRaw !== undefined ? +portRaw : 5175;

  return {
    watch: has('--watch'),
    noAuto: has('--no-auto'),
    compare: has('--compare'),
    ui: has('--ui'),
    noOpen: has('--no-open'),
    noMarkers: has('--no-markers'),
    only: arg('--only='),
    pathFilter: arg('--path='),
    port,
    langs,
  };
}
