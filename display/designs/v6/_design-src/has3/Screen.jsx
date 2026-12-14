// Screen — fixed-size device display shell with cyber-frame + crash layer.
function Screen({
  w = 800,
  h = 480,
  variant = "white",
  intensity = "full",
  crash = "subtle",
  bg = "#000",
  decor = "auto",
  children,
  style = {},
}) {
  return (
    <div
      style={{
        position: "relative",
        width: w,
        height: h,
        background: bg,
        overflow: "hidden",
        fontFamily: "'Noto Sans KR', sans-serif",
        color: "#fff",
        ...style,
      }}
    >
      {/* Content layer */}
      <div style={{ position: "absolute", inset: 0, zIndex: 10 }}>
        {children}
      </div>
      {/* Frame overlay */}
      <CyberFrame w={w} h={h} variant={variant} intensity={intensity} />
      {/* Broken-text decorative strings (behind frame, above content) */}
      {decor !== "off" && (
        <BrokenDecor
          w={w}
          h={h}
          variant={variant}
          seed={`${w}-${h}-${variant}`}
        />
      )}
      {/* Subtle crash layer */}
      {crash !== "off" && <CrashLayer intensity={crash} />}
    </div>
  );
}
window.Screen = Screen;

// BrokenDecor — scatter of half-broken monospace strings in corners/edges.
// Sits between content and crash layer. Variant-colored, very low opacity.
(function () {
  const PALETTE = {
    amber: "rgba(255,195,0,VAR)",
    crimson: "rgba(168,6,6,VAR)",
    violet: "rgba(165,59,255,VAR)",
    green: "rgba(59,255,114,VAR)",
    white: "rgba(255,255,255,VAR)",
    red: "rgba(255,0,68,VAR)",
  };
  // canonical "broken" string bank — hex dumps, FS paths, error codes,
  // partial hangul/latin with invalid glyph markers, memory addrs.
  const BANK = [
    "0xDEAD·BEEF··FAULT",
    "SEG#04··PAGE·MISS",
    "MEM://rite.core/0x7F",
    "ERR_NULL_OFFERING",
    "SYS.KR··코어·결손",
    "TRACE··▍▌▍··LOST",
    "CHK▞87A1··▞█░·OK",
    "NODE//■■■▌··DRIFT",
    "LINK··89%···▚▚",
    "HEAP·0xC0FFEE··FREE",
    "RITE.LOG··EOF",
    "GRID··▀▄··SYNC",
    "UID··7F-03-█-??",
    "회로·미정의·0x1F",
    "버퍼·손상··RECOV",
    "WATCHDOG··KICK·3",
    "STACK··▌OVERFLOW",
    "CIPHER··░░░··SOLVE",
    "CELL·EMPTY··□□□□",
    "SOUL//0x00·PASS",
    "SIGIL·█·MATCHED",
    "PKT·DROP··12/400",
    "FS://altar/■/read",
    "IRQ·7··MASKED",
    "NIL·REF··EXPECT",
    "PHASE·LOCK··OK",
    "▞▞▞·NO SIGNAL·▞▞▞",
  ];

  // tiny deterministic PRNG so decor doesn't reshuffle on re-render
  function mulberry32(a) {
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function seedFrom(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function BrokenDecor({ w, h, variant = "white", seed = "0" }) {
    // Pick all decorative strings deterministically from the seed and freeze
    // them per (w,h,variant,seed). Without this, prop-driven re-renders
    // (slider tweaks, state changes) keep advancing the shared PRNG state
    // and the corner deco texts shuffle on every render.
    const picks = React.useMemo(() => {
      const rand = mulberry32(seedFrom(seed));
      const out = [];
      for (let i = 0; i < 6; i++) {
        out.push(BANK[Math.floor(rand() * BANK.length)]);
      }
      return out;
    }, [seed]);
    const color = PALETTE[variant] || PALETTE.white;
    const portrait = h > w;

    // Four corner clusters + a couple of edge strings.
    // Coords are inset a bit past the corner brackets (56px).
    // Font size scales slightly with the shorter screen dimension.
    const S = Math.min(w, h);
    const fs = Math.max(8, Math.round(S * 0.022)); // main
    const fs2 = Math.max(7, fs - 2); // small
    const fs3 = Math.max(7, fs - 1); // tear

    const base = {
      position: "absolute",
      fontFamily: "'JetBrains Mono', monospace",
      letterSpacing: ".28em",
      textTransform: "uppercase",
      whiteSpace: "nowrap",
      color: color.replace("VAR", "0.55"),
      textShadow: `0 0 6px ${color.replace("VAR", "0.35")}`,
      pointerEvents: "none",
      mixBlendMode: "screen",
    };

    // Opacity css-vars — the keyframes respect --brk-op as their peak.
    const opA = portrait ? 0.24 : 0.22;
    const opB = portrait ? 0.18 : 0.17;

    // Top corners + side vertical strings only. No bottom decor inside the
    // frame — that competes with hints/content. Bottom-right decor is
    // rendered OUTSIDE the frame by Stage.
    const items = portrait
      ? [
          // PORTRAIT (e.g. 480×800)
          {
            cls: "brk",
            style: {
              ...base,
              top: 74,
              left: 18,
              fontSize: fs,
              "--brk-op": opA,
            },
          },
          {
            cls: "brk-b",
            style: {
              ...base,
              top: 96,
              left: 18,
              fontSize: fs2,
              "--brk-op": opB,
              letterSpacing: ".22em",
            },
          },
          {
            cls: "brk-tear",
            style: {
              ...base,
              top: 118,
              right: 18,
              fontSize: fs3,
              "--brk-op": opA,
              textAlign: "right",
            },
          },
          {
            cls: "brk-b",
            style: {
              ...base,
              top: h / 2 - 8,
              left: 14,
              fontSize: fs2,
              "--brk-op": opB,
              writingMode: "vertical-rl",
              letterSpacing: ".18em",
            },
          },
          {
            cls: "brk",
            style: {
              ...base,
              top: h / 2 + 60,
              right: 14,
              fontSize: fs2,
              "--brk-op": opA,
              writingMode: "vertical-rl",
              letterSpacing: ".18em",
            },
          },
        ]
      : [
          // LANDSCAPE (e.g. 800×480)
          {
            cls: "brk",
            style: {
              ...base,
              top: 84,
              left: 20,
              fontSize: fs,
              "--brk-op": opA,
            },
          },
          {
            cls: "brk-b",
            style: {
              ...base,
              top: 104,
              left: 20,
              fontSize: fs2,
              "--brk-op": opB,
              letterSpacing: ".22em",
            },
          },
          {
            cls: "brk-tear",
            style: {
              ...base,
              top: 92,
              right: 20,
              fontSize: fs3,
              "--brk-op": opA,
              textAlign: "right",
            },
          },
          {
            cls: "brk-b",
            style: {
              ...base,
              top: h / 2 - 8,
              left: 10,
              fontSize: fs2,
              "--brk-op": opB * 0.85,
              writingMode: "vertical-rl",
              letterSpacing: ".18em",
            },
          },
          {
            cls: "brk",
            style: {
              ...base,
              top: h / 2 - 20,
              right: 10,
              fontSize: fs2,
              "--brk-op": opA * 0.8,
              writingMode: "vertical-rl",
              letterSpacing: ".18em",
            },
          },
        ];

    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 34,
          pointerEvents: "none",
        }}
      >
        {items.map((it, i) => (
          <div key={i} className={it.cls} style={it.style}>
            {picks[i]}
          </div>
        ))}
      </div>
    );
  }
  window.BrokenDecor = BrokenDecor;
})();
