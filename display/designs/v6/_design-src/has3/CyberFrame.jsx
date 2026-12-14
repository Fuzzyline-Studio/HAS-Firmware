// CyberFrame — cyberpunk HUD overlay frame.
// Renders: outer rect, corner brackets, center top/bottom notches,
// side chevron arrows, background circuit lines, side tick marks.
// Designed as a full-bleed SVG overlay on an 800×480 (or any w×h) Screen.
//
// Variant prop drives color (amber / crimson / violet / green / white).
// Intensity: "light" (just corners + notches), "full" (all decoration).
//
// Also exports CrashLayer — occasional RGB split flicker for the
// subtle "digital crash" design element.

const FRAME_COLORS = {
  amber: {
    main: "#FFC300",
    dim: "rgba(255,195,0,.28)",
    ink: "rgba(255,195,0,.55)",
  },
  crimson: {
    main: "#A80606",
    dim: "rgba(168,6,6,.32)",
    ink: "rgba(255,60,60,.55)",
  },
  violet: {
    main: "#A53BFF",
    dim: "rgba(165,59,255,.30)",
    ink: "rgba(165,59,255,.55)",
  },
  green: {
    main: "#3BFF72",
    dim: "rgba(59,255,114,.28)",
    ink: "rgba(59,255,114,.55)",
  },
  white: {
    main: "#FFFFFF",
    dim: "rgba(255,255,255,.30)",
    ink: "rgba(255,255,255,.55)",
  },
  red: {
    main: "#FF0044",
    dim: "rgba(255,0,68,.32)",
    ink: "rgba(255,0,68,.55)",
  },
  cyan: {
    main: "#3BD8FF",
    dim: "rgba(59,216,255,.30)",
    ink: "rgba(59,216,255,.55)",
  },
};

function CyberFrame({
  w = 800,
  h = 480,
  variant = "white",
  intensity = "full",
}) {
  const c = FRAME_COLORS[variant] || FRAME_COLORS.white;
  const full = intensity !== "light";
  const S = 1; // base stroke

  // corner bracket path length
  const CB = 56; // bracket leg length
  const NS = 120; // notch width (center top/bottom)
  const NH = 18; // notch drop height
  const CW = 34; // chevron width
  const CS = 12; // chevron spacing

  // precompute notch points
  const cx = w / 2;
  const topNotch = `M ${cx - NS} 0 L ${cx - NS / 2} 0 L ${cx - NS / 3} ${NH} L ${cx + NS / 3} ${NH} L ${cx + NS / 2} 0 L ${cx + NS} 0`;
  const botNotch = `M ${cx - NS} ${h} L ${cx - NS / 2} ${h} L ${cx - NS / 3} ${h - NH} L ${cx + NS / 3} ${h - NH} L ${cx + NS / 2} ${h} L ${cx + NS} ${h}`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={w}
      height={h}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 30,
      }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter
          id={`glow-${variant}`}
          x="-10%"
          y="-10%"
          width="120%"
          height="120%"
        >
          <feGaussianBlur stdDeviation="1.6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g
        stroke={c.main}
        fill="none"
        strokeLinecap="square"
        strokeLinejoin="miter"
        filter={`url(#glow-${variant})`}
      >
        {/* Outer rectangle */}
        <rect
          x={S}
          y={S}
          width={w - 2 * S}
          height={h - 2 * S}
          strokeWidth={2}
        />

        {/* Corner brackets — double stroke */}
        {/* TL */}
        <path d={`M 0 ${CB} L 0 14 L 14 0 L ${CB} 0`} strokeWidth={3} />
        <path
          d={`M 8 ${CB - 8} L 8 18 L 18 8 L ${CB - 8} 8`}
          strokeWidth={1}
          opacity=".7"
        />
        {/* TR */}
        <path
          d={`M ${w - CB} 0 L ${w - 14} 0 L ${w} 14 L ${w} ${CB}`}
          strokeWidth={3}
        />
        <path
          d={`M ${w - CB + 8} 8 L ${w - 18} 8 L ${w - 8} 18 L ${w - 8} ${CB - 8}`}
          strokeWidth={1}
          opacity=".7"
        />
        {/* BL */}
        <path
          d={`M 0 ${h - CB} L 0 ${h - 14} L 14 ${h} L ${CB} ${h}`}
          strokeWidth={3}
        />
        <path
          d={`M 8 ${h - CB + 8} L 8 ${h - 18} L 18 ${h - 8} L ${CB - 8} ${h - 8}`}
          strokeWidth={1}
          opacity=".7"
        />
        {/* BR */}
        <path
          d={`M ${w - CB} ${h} L ${w - 14} ${h} L ${w} ${h - 14} L ${w} ${h - CB}`}
          strokeWidth={3}
        />
        <path
          d={`M ${w - CB + 8} ${h - 8} L ${w - 18} ${h - 8} L ${w - 8} ${h - 18} L ${w - 8} ${h - CB + 8}`}
          strokeWidth={1}
          opacity=".7"
        />

        {/* Center top/bottom notches */}
        <path d={topNotch} strokeWidth={2} />
        <path d={botNotch} strokeWidth={2} />

        {full && (
          <>
            {/* Chevrons at top-center (pointing down) */}
            <g opacity=".9">
              {[0, 1, 2].map((i) => (
                <path
                  key={`ct${i}`}
                  d={`M ${cx - CW} ${NH + 14 + i * CS} L ${cx} ${NH + 14 + i * CS + 10} L ${cx + CW} ${NH + 14 + i * CS}`}
                  strokeWidth={2}
                  opacity={1 - i * 0.28}
                />
              ))}
            </g>
            {/* Chevrons at bottom-center (pointing up) */}
            <g opacity=".85">
              {[0, 1, 2].map((i) => (
                <path
                  key={`cb${i}`}
                  d={`M ${cx - CW} ${h - NH - 14 - i * CS} L ${cx} ${h - NH - 14 - i * CS - 10} L ${cx + CW} ${h - NH - 14 - i * CS}`}
                  strokeWidth={2}
                  opacity={1 - i * 0.28}
                />
              ))}
            </g>

            {/* Left chevron cluster (pointing right) */}
            <g
              opacity=".55"
              transform={`translate(${w * 0.16}, ${h / 2 - 16})`}
            >
              {[0, 1, 2].map((i) => (
                <path
                  key={`lc${i}`}
                  d={`M ${-10 - i * 8} -14 L ${0 - i * 8} 0 L ${-10 - i * 8} 14`}
                  strokeWidth={2}
                  opacity={1 - i * 0.3}
                />
              ))}
            </g>
            {/* Right chevron cluster (pointing left) */}
            <g
              opacity=".55"
              transform={`translate(${w * 0.84}, ${h / 2 - 16})`}
            >
              {[0, 1, 2].map((i) => (
                <path
                  key={`rc${i}`}
                  d={`M ${10 + i * 8} -14 L ${0 + i * 8} 0 L ${10 + i * 8} 14`}
                  strokeWidth={2}
                  opacity={1 - i * 0.3}
                />
              ))}
            </g>

            {/* Angular circuit lines top-left quadrant */}
            <g strokeWidth={1.2} opacity=".45" stroke={c.ink}>
              <path
                d={`M 0 ${h * 0.28} L ${w * 0.12} ${h * 0.28} L ${w * 0.18} ${h * 0.22} L ${w * 0.28} ${h * 0.22}`}
              />
              <path d={`M ${w * 0.06} ${h * 0.38} L ${w * 0.14} ${h * 0.38}`} />
              <path
                d={`M ${w * 0.04} ${h * 0.46} L ${w * 0.16} ${h * 0.46} L ${w * 0.22} ${h * 0.4}`}
              />
            </g>
            {/* Angular circuit lines bottom-right quadrant */}
            <g strokeWidth={1.2} opacity=".45" stroke={c.ink}>
              <path
                d={`M ${w} ${h * 0.72} L ${w * 0.88} ${h * 0.72} L ${w * 0.82} ${h * 0.78} L ${w * 0.72} ${h * 0.78}`}
              />
              <path d={`M ${w * 0.94} ${h * 0.62} L ${w * 0.86} ${h * 0.62}`} />
              <path
                d={`M ${w * 0.96} ${h * 0.54} L ${w * 0.84} ${h * 0.54} L ${w * 0.78} ${h * 0.6}`}
              />
            </g>
            {/* Diagonal accent line top-right */}
            <path
              d={`M ${w * 0.62} ${NH + 4} L ${w * 0.72} ${h * 0.18} L ${w - CB - 8} ${h * 0.18}`}
              strokeWidth={1.4}
              opacity=".55"
            />
            {/* Diagonal accent bottom-left */}
            <path
              d={`M ${w * 0.38} ${h - NH - 4} L ${w * 0.28} ${h * 0.82} L ${CB + 8} ${h * 0.82}`}
              strokeWidth={1.4}
              opacity=".55"
            />

            {/* Side tick marks (right side, mid-height) */}
            <g opacity=".65" strokeWidth={1.2}>
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <line
                  key={`tr${i}`}
                  x1={w - 4}
                  y1={h * 0.3 + i * 16}
                  x2={w - (i % 3 === 0 ? 14 : 8)}
                  y2={h * 0.3 + i * 16}
                />
              ))}
            </g>
            <text
              x={w - 48}
              y={h * 0.46}
              fill={c.main}
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 10,
                letterSpacing: ".15em",
              }}
              opacity=".85"
            >
              148
            </text>

            {/* Tiny corner data blips */}
            <g opacity=".6" fill={c.main} stroke="none">
              <rect x={22} y={h - 22} width={6} height={6} />
              <rect x={32} y={h - 22} width={3} height={6} />
              <rect x={w - 28} y={22} width={6} height={6} />
              <rect x={w - 36} y={22} width={3} height={6} />
            </g>
          </>
        )}
      </g>
    </svg>
  );
}
window.CyberFrame = CyberFrame;

// CrashLayer — subtle digital-crash decoration layer.
// Occasional RGB-split flicker bars without a background stripe overlay.
function CrashLayer() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 40,
        overflow: "hidden",
        mixBlendMode: "screen",
      }}
    >
      {/* flicker bar — CSS animation */}
      <div
        className="crash-flicker"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          height: 2,
          background: "rgba(255,255,255,.35)",
          mixBlendMode: "overlay",
        }}
      />
      {/* rgb split strip */}
      <div
        className="crash-tear"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          height: 10,
          background:
            "linear-gradient(90deg, rgba(255,0,68,.18), transparent 30%, transparent 70%, rgba(0,229,255,.18))",
        }}
      />
    </div>
  );
}
window.CrashLayer = CrashLayer;

// GlitchText — tiny RGB-split on important words.
function GlitchText({
  children,
  color = "#fff",
  size = 32,
  weight = 700,
  family = "'Chakra Petch',sans-serif",
  letterSpacing = ".02em",
  split = 1.5,
  style = {},
}) {
  const base = {
    position: "relative",
    display: "inline-block",
    fontFamily: family,
    fontWeight: weight,
    fontSize: size,
    letterSpacing,
    color,
    ...style,
  };
  const layer = {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    mixBlendMode: "screen",
  };
  return (
    <span style={base}>
      <span
        style={{
          ...layer,
          color: "#FF0044",
          transform: `translate(-${split}px, 0)`,
          opacity: 0.75,
        }}
      >
        {children}
      </span>
      <span
        style={{
          ...layer,
          color: "#00E5FF",
          transform: `translate(${split}px, 0)`,
          opacity: 0.75,
        }}
      >
        {children}
      </span>
      <span style={{ position: "relative", left: 0, top: 0 }}>{children}</span>
    </span>
  );
}
window.GlitchText = GlitchText;

// DeviceLabel — dedicated nameplate that sits in the TOP-LEFT area,
// clear of the center-top notch/chevrons. Has its own bracketed frame.
// Mirror version (side="right") is available too.
function DeviceLabel({
  en,
  ko,
  id,
  variant = "white",
  side = "left",
  w = 800,
  lang = "ko",
}) {
  const EN = lang === "en";
  const c = FRAME_COLORS[variant] || FRAME_COLORS.white;
  const width = 260;
  const height = 58;
  const x = side === "left" ? 72 : w - 72 - width;
  return (
    <div
      style={{
        position: "absolute",
        top: 46,
        left: x,
        width,
        height,
        zIndex: 36,
        background: "rgba(0,0,0,.72)",
        border: `1px solid ${c.main}`,
        boxShadow: `0 0 14px ${c.dim}, inset 0 0 8px ${c.dim}`,
        display: "flex",
        alignItems: "center",
        padding: "0 14px",
        fontFamily: "'Chakra Petch',sans-serif",
      }}
    >
      {/* notch corner cuts */}
      <span
        style={{
          position: "absolute",
          top: -1,
          left: -1,
          width: 8,
          height: 8,
          borderTop: `2px solid ${c.main}`,
          borderLeft: `2px solid ${c.main}`,
        }}
      />
      <span
        style={{
          position: "absolute",
          top: -1,
          right: -1,
          width: 8,
          height: 8,
          borderTop: `2px solid ${c.main}`,
          borderRight: `2px solid ${c.main}`,
        }}
      />
      <span
        style={{
          position: "absolute",
          bottom: -1,
          left: -1,
          width: 8,
          height: 8,
          borderBottom: `2px solid ${c.main}`,
          borderLeft: `2px solid ${c.main}`,
        }}
      />
      <span
        style={{
          position: "absolute",
          bottom: -1,
          right: -1,
          width: 8,
          height: 8,
          borderBottom: `2px solid ${c.main}`,
          borderRight: `2px solid ${c.main}`,
        }}
      />
      {/* signal dot */}
      <span
        style={{
          width: 8,
          height: 8,
          background: c.main,
          boxShadow: `0 0 8px ${c.main}`,
          marginRight: 10,
          animation: "pulse-dot 1.4s steps(4,end) infinite",
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          lineHeight: 1.05,
          flex: 1,
        }}
      >
        <span
          style={{
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: 9,
            color: c.main,
            letterSpacing: ".35em",
            textTransform: "uppercase",
          }}
        >
          {EN ? "EN · " + id : en}
        </span>
        <span
          style={{
            fontFamily: "'Chakra Petch','Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: 22,
            color: "#fff",
            letterSpacing: ".04em",
            marginTop: 4,
          }}
        >
          {EN ? en : ko}
        </span>
      </div>
    </div>
  );
}
window.DeviceLabel = DeviceLabel;

// BottomHint — framed instruction pill that sits above the bottom notch/chevrons.
// Clears the bottom-center notch (120px wide) and corner brackets (56px).
function BottomHint({
  children,
  variant = "white",
  w = 800,
  label = "INFO",
  bottom = 64,
  height = 68,
}) {
  const c = FRAME_COLORS[variant] || FRAME_COLORS.white;
  const narrow = w <= 520;
  // sit off to the side of the bottom notch — use full width minus brackets,
  // with a cut in the middle for the notch
  return (
    <div
      style={{
        position: "absolute",
        left: narrow ? 40 : 72,
        right: narrow ? 40 : 72,
        bottom,
        height,
        zIndex: 36,
        background: "rgba(0,0,0,.82)",
        border: `1px solid ${c.main}`,
        boxShadow: `0 0 12px ${c.dim}, inset 0 0 8px ${c.dim}`,
        display: "flex",
        alignItems: "center",
        padding: narrow ? "0 10px" : "0 16px",
      }}
    >
      {/* corner cuts */}
      <span
        style={{
          position: "absolute",
          top: -1,
          left: -1,
          width: 8,
          height: 8,
          borderTop: `2px solid ${c.main}`,
          borderLeft: `2px solid ${c.main}`,
        }}
      />
      <span
        style={{
          position: "absolute",
          top: -1,
          right: -1,
          width: 8,
          height: 8,
          borderTop: `2px solid ${c.main}`,
          borderRight: `2px solid ${c.main}`,
        }}
      />
      <span
        style={{
          position: "absolute",
          bottom: -1,
          left: -1,
          width: 8,
          height: 8,
          borderBottom: `2px solid ${c.main}`,
          borderLeft: `2px solid ${c.main}`,
        }}
      />
      <span
        style={{
          position: "absolute",
          bottom: -1,
          right: -1,
          width: 8,
          height: 8,
          borderBottom: `2px solid ${c.main}`,
          borderRight: `2px solid ${c.main}`,
        }}
      />
      {/* left label tag removed */}
      {/* message */}
      <div
        style={{
          flex: 1,
          textAlign: "center",
          fontFamily: "'Noto Sans KR',sans-serif",
          fontWeight: 700,
          fontSize: 32,
          color: "#fff",
          letterSpacing: ".02em",
          whiteSpace: "nowrap",
          overflow: "visible",
        }}
      >
        {children}
      </div>
    </div>
  );
}
window.BottomHint = BottomHint;
