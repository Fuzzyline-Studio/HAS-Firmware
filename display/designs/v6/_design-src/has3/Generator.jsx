// Generator (전원공급장치) — 800×480, amber frame.
// Nextion export:
//   - state: ready | waiting-altar | battery-charging | starter-charging
//            | fixed | all-fixed | survivor-victory | survivor-defeat
//   - dynamic number slots:
//       * batteries   (0..4) in `battery-charging`
//       * fixedCount  (0..5) in `fixed`
function Generator({
  state = "battery-charging",
  batteries = 3,
  starterGauge = 65,
  id = "G01",
  fixedCount = 2,
  lang = "ko",
}) {
  const EN = lang === "en";
  const W = 800,
    H = 480;
  return (
    <Screen w={W} h={H} variant="amber">
      {!/^(survivor-victory|survivor-defeat|hunter-victory|hunter-defeat)$/.test(
        state,
      ) && (
        <DeviceLabel
          en="GENERATOR"
          ko="전원공급장치"
          id={id}
          variant="amber"
          side="left"
          w={W}
          lang={lang}
        />
      )}

      {state === "ready" && (
        <div
          key="ready"
          className="anim-slam"
          style={{ position: "absolute", inset: 0 }}
        >
          <div
            className="anim-ready-blink"
            style={{
              position: "absolute",
              top: 120,
              left: 0,
              width: "100%",
              textAlign: "center",
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: "var(--fs-section-label)",
              color: "var(--screen-section-amber)",
              letterSpacing: ".4em",
              textTransform: "uppercase",
            }}
          >
            {EN ? "READY · EXPLORE MAP" : "READY · 맵 탐색"}
          </div>
          <div
            className="ambient-glow-amber"
            style={{
              position: "absolute",
              top: 158,
              left: 0,
              width: "100%",
              textAlign: "center",
            }}
          >
            <GlitchText
              size={50}
              weight={700}
              color="#fff"
              split={2.2}
              style={{
                letterSpacing: ".04em",
                textShadow: "0 0 24px rgba(255,195,0,.6)",
              }}
            >
              {EN ? "GENERATOR" : "전원공급장치"}
            </GlitchText>
          </div>
          <div
            style={{
              position: "absolute",
              top: 240,
              left: 80,
              width: 640,
              textAlign: "center",
              fontFamily: EN
                ? "'Chakra Petch',sans-serif"
                : "'Noto Sans KR',sans-serif",
              fontWeight: 700,
              fontSize: 20,
              color: "#fff",
              lineHeight: 1.5,
            }}
          >
            {EN ? (
              <>
                Install 4 batteries, then pull the starter
                <br />
                to repair this generator and power the exit.
              </>
            ) : (
              <>
                배터리 4개를 충전한 후 스타터를 당겨
                <br />
                전원공급장치를 수리하여 탈출장치를 활성화하세요.
              </>
            )}
          </div>
          <div
            style={{
              position: "absolute",
              top: 340,
              left: 0,
              width: "100%",
              textAlign: "center",
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: "var(--fs-meta)",
              color: "var(--screen-meta)",
              letterSpacing: ".3em",
              textTransform: "uppercase",
            }}
          >
            {EN ? "CELL BAY EMPTY · IGNITION COLD" : "셀 베이 비움 · 점화 휴면"}
            <span
              style={{ color: "var(--screen-section-amber)", margin: "0 10px" }}
            >
              ◆
            </span>
            NODE G-01 · GRID SYNC OK
          </div>
        </div>
      )}

      {state === "waiting-altar" && (
        <div
          key="waiting-altar"
          className="anim-slam waiting-fade"
          style={{
            position: "absolute",
            left: 80,
            top: 180,
            width: 640,
            textAlign: "center",
            fontFamily: EN
              ? "'Chakra Petch',sans-serif"
              : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: 26,
            color: "var(--screen-meta)",
            lineHeight: 1.45,
          }}
        >
          {EN ? (
            <>
              Unavailable until
              <br />
              the altar is activated
            </>
          ) : (
            <>
              제단이 활성화되기 전까지
              <br />
              사용할 수 없습니다
            </>
          )}
        </div>
      )}

      {state === "battery-charging" && (
        <div
          key="battery-charging"
          className="anim-slam"
          style={{ position: "absolute", inset: 0 }}
        >
          <div
            style={{
              position: "absolute",
              top: 120,
              left: 0,
              width: "100%",
              textAlign: "center",
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: "var(--fs-section-label)",
              color: "var(--screen-section-amber)",
              letterSpacing: ".35em",
              textTransform: "uppercase",
            }}
          >
            BATTERY
          </div>
          <div
            style={{
              position: "absolute",
              top: 160,
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              gap: 20,
            }}
          >
            {[0, 1, 2, 3].map((i) => {
              const on = i < batteries;
              return (
                <div
                  key={i}
                  data-nx-export="anim"
                  data-nx-name={`04_generator_03_battery_${i + 1}_anim`}
                  className={on ? "battery-cell-on" : "battery-cell-off"}
                  style={{
                    width: 96,
                    height: 170,
                    position: "relative",
                    animationDelay: on ? `${i * 0.12}s` : "0s",
                  }}
                >
                  {/* terminal */}
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: 34,
                      height: 12,
                      boxSizing: "border-box",
                      background: on ? "#FFC300" : "transparent",
                      border: on ? "none" : "2px solid #555",
                    }}
                  />
                  {/* body frame (always outlined) */}
                  <div
                    className={on ? "battery-body" : ""}
                    style={{
                      position: "absolute",
                      top: 12,
                      left: 0,
                      width: 96,
                      height: 158,
                      boxSizing: "border-box",
                      border: "3px solid " + (on ? "#FFC300" : "#555"),
                      background: "transparent",
                      boxShadow: on ? "0 0 18px rgba(255,195,0,.55)" : "none",
                      overflow: "hidden",
                    }}
                  >
                    {/* stepped fill — 6 stacked segments that reveal bottom-up (Nextion pic-swap).
                        Per-cell offset removed so each cell's anim is self-contained for export. */}
                    {on && (
                      <div
                        className="battery-fill-steps"
                        style={{ position: "absolute", inset: 0 }}
                      >
                        {[0, 1, 2, 3, 4, 5].map((seg) => (
                          <div
                            key={seg}
                            className={`battery-fill-seg battery-fill-seg-${seg}`}
                            style={{
                              position: "absolute",
                              left: 0,
                              right: 0,
                              bottom: `${seg * (100 / 6)}%`,
                              height: `calc(${100 / 6}% + 1px)`,
                              background: "#FFC300",
                              borderTop:
                                seg < 5 ? "1px solid rgba(0,0,0,.25)" : "none",
                              animationDelay: `${seg * 0.18}s`,
                            }}
                          />
                        ))}
                      </div>
                    )}
                    {/* numeral — sits above the fill, switches to black once filled past mid */}
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        zIndex: 2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontFamily: "'Chakra Petch',sans-serif",
                        fontWeight: 700,
                        fontSize: 42,
                        color: on ? "#000" : "#555",
                        mixBlendMode: on ? "difference" : "normal",
                        filter: on ? "invert(1)" : "none",
                      }}
                    >
                      {on ? i + 1 : "—"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <BottomHint variant="amber" label="HINT" w={W}>
            {EN ? "Install batteries" : "배터리를 충전하세요"}
          </BottomHint>
        </div>
      )}

      {state === "starter-charging" && (
        <div
          key="starter-charging"
          className="anim-slam"
          style={{ position: "absolute", inset: 0 }}
        >
          <div
            style={{
              position: "absolute",
              top: 120,
              left: 0,
              width: "100%",
              textAlign: "center",
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: "var(--fs-section-label)",
              color: "var(--screen-section-amber)",
              letterSpacing: ".35em",
              textTransform: "uppercase",
            }}
          >
            STARTER · IGNITION
          </div>

          {/* Pull-starter illustration — shrine chassis (세로 지향, 3/4 뷰) matching ref photo.
              Nextion note: SVG smooth animation emulates a 6-frame sprite cycle for the
              handle/cord/arrow. On-device this maps to a 6-picture sequence swapped
              every ~240ms (timer event), identical timing as the keyTimes below. */}
          <div
            style={{
              position: "absolute",
              top: 140,
              left: "50%",
              transform: "translateX(-50%)",
              width: 240,
              height: 220,
            }}
          >
            <svg
              data-nx-export="anim"
              data-nx-name="04_generator_05_starter_pull_anim"
              viewBox="0 0 360 340"
              width="240"
              height="226"
              preserveAspectRatio="xMidYMid meet"
              style={{ display: "block", overflow: "visible", height: 193 }}
            >
              <defs>
                <filter
                  id="amberGlow"
                  x="-20%"
                  y="-20%"
                  width="140%"
                  height="140%"
                >
                  <feGaussianBlur stdDeviation="0.9" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/*
                Shrine chassis — 3/4 perspective, vertical-leaning.
                Front face at x=30..230, right-side depth to x=268.
                Two chambers stacked: upper (tall, y=55..175), mid-beam (y=175..205),
                lower (shorter, y=205..285), plinth (y=285..315).
                Stepped roof above (y=20..55). Pull-handle on right side at lower chamber.
              */}
              <g
                stroke="#FFC300"
                strokeWidth="1.3"
                fill="none"
                strokeLinejoin="miter"
                strokeLinecap="square"
                filter="url(#amberGlow)"
              >
                {/* =========== STEPPED ROOF =========== */}
                {/* roof front slab */}
                <path d="M 30 50 L 230 50 L 230 62 L 30 62 Z" />
                {/* roof depth (right side) */}
                <path d="M 230 50 L 268 32 L 268 44 L 230 62" />
                <path d="M 268 32 L 68 32 L 30 50" />
                {/* roof step notches (front) */}
                <path d="M 42 50 L 42 42 L 62 42 L 62 50" />
                <path d="M 78 50 L 78 42 L 98 42 L 98 50" />
                <path d="M 114 50 L 114 42 L 134 42 L 134 50" />
                <path d="M 150 50 L 150 42 L 170 42 L 170 50" />
                <path d="M 186 50 L 186 42 L 206 42 L 206 50" />
                {/* roof step notches on top surface */}
                <path d="M 62 42 L 62 28 L 82 28 L 82 42" opacity=".75" />
                <path d="M 130 42 L 130 28 L 150 28 L 150 42" opacity=".75" />
                <path d="M 198 42 L 198 28 L 218 28 L 218 42" opacity=".75" />
                {/* back ridge hint */}
                <path d="M 74 28 L 224 28" opacity=".5" />

                {/* =========== UPPER CORNER BRACKETS (angled in) =========== */}
                {/* front-left bracket */}
                <path d="M 30 62 L 30 88 L 52 88 L 64 76 L 64 62 Z" />
                <path d="M 52 88 L 52 98" />
                {/* front-right bracket */}
                <path d="M 230 62 L 230 88 L 208 88 L 196 76 L 196 62 Z" />
                <path d="M 208 88 L 208 98" />
                {/* back-right bracket (perspective) */}
                <path d="M 230 88 L 268 68 L 268 44" opacity=".75" />

                {/* =========== UPPER CHAMBER (tall, posts + back wall) =========== */}
                {/* left post (front) */}
                <path d="M 30 88 L 52 88 L 52 172 L 30 172 Z" />
                {/* right post (front) */}
                <path d="M 208 88 L 230 88 L 230 172 L 208 172 Z" />
                {/* back wall (perspective depth lines) */}
                <path d="M 52 98 L 72 86 L 188 86 L 208 98" opacity=".55" />
                <path d="M 208 98 L 208 162" opacity=".5" />
                <path d="M 230 88 L 268 68" />
                <path d="M 230 172 L 268 152 L 268 68" />
                {/* inner back banding / shelves */}
                <path d="M 64 108 L 196 108" opacity=".45" />
                <path d="M 64 152 L 196 152" opacity=".45" />
                {/* left-post banding */}
                <path d="M 30 102 L 52 102" />
                <path d="M 30 106 L 52 106" opacity=".7" />
                <path d="M 30 150 L 52 150" />
                <path d="M 30 154 L 52 154" opacity=".7" />
                {/* right-post banding */}
                <path d="M 208 102 L 230 102" />
                <path d="M 208 106 L 230 106" opacity=".7" />
                <path d="M 208 150 L 230 150" />
                <path d="M 208 154 L 230 154" opacity=".7" />

                {/* =========== MID-BEAM (thick horizontal, side protrusions) =========== */}
                {/* beam front face */}
                <path d="M 18 172 L 242 172 L 242 198 L 18 198 Z" />
                {/* beam top (perspective) */}
                <path d="M 18 172 L 40 158 L 280 158 L 242 172" />
                {/* beam right */}
                <path d="M 242 172 L 280 158 L 280 184 L 242 198" />
                {/* beam grooves (decorative) */}
                <path d="M 24 180 L 236 180" opacity=".65" />
                <path d="M 24 188 L 236 188" opacity=".5" />
                {/* angled inset on beam front (matches ref photo's zigzag profile) */}
                <path d="M 70 172 L 78 180 L 78 188 L 86 196" />
                <path d="M 182 172 L 174 180 L 174 188 L 166 196" />
                {/* left side protrusion */}
                <path d="M 18 176 L 6 180 L 6 192 L 18 194 Z" />
                <path d="M 6 186 L 0 186" opacity=".75" />
                {/* right side protrusion */}
                <path d="M 242 176 L 256 180 L 256 192 L 242 194 Z" />

                {/* =========== LOWER CHAMBER =========== */}
                {/* left post */}
                <path d="M 30 198 L 52 198 L 52 282 L 30 282 Z" />
                {/* right post */}
                <path d="M 208 198 L 230 198 L 230 282 L 208 282 Z" />
                {/* back wall hints */}
                <path d="M 52 208 L 72 198 L 188 198 L 208 208" opacity=".5" />
                <path d="M 208 208 L 208 272" opacity=".5" />
                <path d="M 230 198 L 268 178" />
                <path d="M 230 282 L 268 262 L 268 178" />
                {/* inner zigzag detail on back wall floor (matches ref photo lower inset) */}
                <path
                  d="M 64 268 L 88 252 L 110 252 L 118 260 L 142 260 L 150 252 L 172 252 L 196 268"
                  opacity=".7"
                />
                {/* lower post banding */}
                <path d="M 30 216 L 52 216" />
                <path d="M 30 220 L 52 220" opacity=".7" />
                <path d="M 30 252 L 52 252" />
                <path d="M 30 256 L 52 256" opacity=".7" />
                <path d="M 208 216 L 230 216" />
                <path d="M 208 220 L 230 220" opacity=".7" />
                <path d="M 208 252 L 230 252" />
                <path d="M 208 256 L 230 256" opacity=".7" />
                {/* lower side protrusions */}
                <path d="M 18 226 L 6 230 L 6 242 L 18 244 Z" />
                <path d="M 242 226 L 256 230 L 256 242 L 242 244 Z" />

                {/* bolts / indicator dots */}
                <circle cx="42" cy="122" r="1.6" fill="#FFC300" />
                <circle cx="218" cy="122" r="1.6" fill="#FFC300" />
                <circle cx="42" cy="236" r="1.6" fill="#FFC300" />
                <circle cx="218" cy="236" r="1.6" fill="#FFC300" />

                {/* =========== BASE / PLINTH =========== */}
                <path d="M 22 282 L 238 282 L 238 302 L 22 302 Z" />
                <path d="M 22 282 L 44 268 L 260 268 L 238 282" />
                <path d="M 238 282 L 260 268 L 260 288 L 238 302" />
                <path d="M 28 292 L 232 292" opacity=".6" />
                {/* base feet */}
                <path d="M 40 302 L 40 314 L 66 314 L 66 302" />
                <path d="M 194 302 L 194 314 L 220 314 L 220 302" />
                <path d="M 260 288 L 260 300" opacity=".5" />
              </g>

              {/* =========== PULL HANDLE (right side, lower chamber) — 6-frame discrete cycle =========== */}
              {/* Frame cycle (1.68s total, 280ms per frame — matches Nextion timer event):
                   F0 rest   →  F1 pull-25%  →  F2 pull-60%  →  F3 full-pull (hold)
                                                               →  F4 pull-80% (release)
                                                               →  F5 rest (settle)
                 On Nextion this is a 6-picture sequence displayed on a Picture widget.
                 keyTimes end at 1 so the last frame flips back to F0 for seamless loop. */}

              {/* cord — stretches in discrete stops */}
              <g
                stroke="#FFC300"
                strokeWidth="1.3"
                fill="none"
                filter="url(#amberGlow)"
              >
                <path d="M 256 236 C 268 238, 276 240, 282 242">
                  <animate
                    attributeName="d"
                    dur="1.68s"
                    repeatCount="indefinite"
                    calcMode="discrete"
                    keyTimes="0; 0.167; 0.333; 0.5; 0.667; 0.833; 1"
                    values="M 256 236 C 268 238, 276 240, 282 242;
                                   M 256 236 C 270 238, 282 241, 296 243;
                                   M 256 236 C 274 239, 296 243, 318 245;
                                   M 256 236 C 278 240, 310 245, 340 247;
                                   M 256 236 C 276 240, 300 244, 324 246;
                                   M 256 236 C 270 238, 286 242, 300 244;
                                   M 256 236 C 268 238, 276 240, 282 242"
                  />
                </path>
              </g>

              {/* handle group — 6-frame discrete translate (Nextion Picture crop swap) */}
              <g
                stroke="#FFC300"
                strokeWidth="1.25"
                fill="none"
                strokeLinejoin="miter"
                strokeLinecap="square"
                filter="url(#amberGlow)"
              >
                <animateTransform
                  attributeName="transform"
                  attributeType="XML"
                  type="translate"
                  dur="1.68s"
                  repeatCount="indefinite"
                  calcMode="discrete"
                  keyTimes="0; 0.167; 0.333; 0.5; 0.667; 0.833; 1"
                  values="0 0; 14 2; 36 3; 58 4; 42 3; 20 2; 0 0"
                />
                {/* small bar handle (matches ref photo — horizontal bar on right side) */}
                <path d="M 278 234 L 298 234 L 298 248 L 278 248 Z" />
                <path d="M 278 234 L 284 228 L 304 228 L 298 234" />
                <path d="M 298 234 L 304 228 L 304 242 L 298 248" />
                {/* knob at end */}
                <circle cx="302" cy="241" r="2.5" fill="#FFC300" opacity=".9" />
              </g>

              {/* motion arrow — visible only during active pull frames (F1..F3) */}
              <g
                stroke="#FFC300"
                strokeWidth="1.4"
                fill="none"
                strokeLinejoin="round"
                strokeLinecap="round"
                filter="url(#amberGlow)"
              >
                <animate
                  attributeName="opacity"
                  dur="1.68s"
                  repeatCount="indefinite"
                  calcMode="discrete"
                  keyTimes="0; 0.167; 0.333; 0.5; 0.667; 0.833; 1"
                  values="0; 0.5; 0.9; 1; 0.6; 0.2; 0"
                />
                <path d="M 290 220 L 318 210" />
                <path d="M 310 208 L 320 210 L 317 220" />
              </g>

              {/* tiny corner tags — JetBrains feel */}
              <g
                fill="#FFC300"
                fontFamily="'JetBrains Mono', monospace"
                fontSize="7"
                letterSpacing="1.5"
                opacity=".55"
              >
                <text x="12" y="14">
                  G01 · PULL
                </text>
                <text x="332" y="14">
                  →
                </text>
              </g>
            </svg>
          </div>

          <div
            className="starter-pull-march"
            style={{
              position: "absolute",
              top: 370,
              left: 0,
              width: "100%",
              textAlign: "center",
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: "var(--fs-section-label)",
              color: "var(--screen-section-amber)",
              letterSpacing: ".4em",
              textTransform: "uppercase",
            }}
          >
            PULL · PULL · PULL
          </div>

          <BottomHint variant="amber" label="ACTION" w={W}>
            {EN
              ? "Pull the starter to fix the generator"
              : "태그를 유지한 채로 스타터를 당기세요"}
          </BottomHint>
        </div>
      )}

      {state === "fixed" &&
        (() => {
          // Fixed-width absolute layout so the NumSlot x-coordinate never
          // shifts between KO and EN (text-length independent).
          // Left block = 220w (label + digit), divider = 2w, right block = 360w.
          // Total = 220 + 44 + 2 + 44 + 360 = 670; centered in 800w canvas.
          const LW = 220,
            RW = 360,
            GAP = 44,
            DIV = 2;
          const total = LW + GAP + DIV + GAP + RW;
          const leftX = Math.round((800 - total) / 2);
          const divX = leftX + LW + GAP;
          const rightX = divX + DIV + GAP;
          return (
            <div
              key={`fixed-${fixedCount}`}
              className="anim-slam"
              style={{ position: "absolute", inset: 0 }}
            >
              {/* LEFT — label + digit, fixed box, centered content */}
              <div
                style={{
                  position: "absolute",
                  left: leftX,
                  top: 170,
                  width: LW,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: "var(--fs-meta)",
                    color: "var(--screen-meta)",
                    letterSpacing: ".3em",
                    whiteSpace: "nowrap",
                    textAlign: "center",
                  }}
                >
                  {EN ? "GENERATORS FIXED" : "수리한 전원공급장치 수"}
                </div>
                <div
                  className="anim-count-impact"
                  key={fixedCount}
                  style={{
                    marginTop: 8,
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  {/* ★ DYNAMIC NUMBER SLOT — fixedCount (0..5).
                  flat <div>, inline style — exporter overwrites textContent. */}
                  <div
                    data-nx-export="number"
                    data-nx-name="04_generator_06_fixed_count"
                    data-nx-number-min="0"
                    data-nx-number-max="5"
                    data-nx-neon-pad="10, 12, 10, 12"
                    style={{
                      width: 70,
                      height: 96,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: "'Chakra Petch', sans-serif",
                      fontWeight: 700,
                      fontSize: 88,
                      color: "#FFC300",
                      textShadow: "0 0 16px rgba(255,195,0,.6)",
                      fontVariantNumeric: "tabular-nums",
                      lineHeight: 1,
                    }} data-nx-quality="93"
                  >
                    {fixedCount}
                  </div>
                </div>
              </div>
              {/* DIVIDER — fixed x */}
              <div
                style={{
                  position: "absolute",
                  left: divX,
                  top: 170,
                  width: DIV,
                  height: 120,
                  background: "#FFC300",
                  opacity: 0.5,
                }}
              />
              {/* RIGHT — title only, fixed box. Single line: "GENERATOR REPAIRED"
              (the glitch duplication of two stacked lines read as
              "GENERATOR GENERATOR GENERATOR REPAIR COMPLETE", so we
              collapsed to one glitchless phrase). */}
              <div
                style={{
                  position: "absolute",
                  left: rightX,
                  top: 170,
                  width: RW,
                  textAlign: "center",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  height: 120,
                }}
              >
                <div
                  style={{
                    fontFamily: "'Chakra Petch',sans-serif",
                    fontWeight: 700,
                    fontSize: 44,
                    color: "#FFC300",
                    letterSpacing: ".02em",
                    textShadow: "0 0 24px rgba(255,195,0,.55)",
                    lineHeight: 1.05,
                  }}
                >
                  {EN ? "GENERATOR REPAIRED" : "수리완료"}
                </div>
              </div>
              <div
                style={{
                  position: "absolute",
                  top: 340,
                  left: 0,
                  width: "100%",
                  textAlign: "center",
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: "var(--fs-meta)",
                  color: "var(--screen-meta)",
                  letterSpacing: ".35em",
                }}
              >
                FIXED · AWAITING OTHERS
              </div>
            </div>
          );
        })()}

      {state === "all-fixed" && (
        <div
          key="all-fixed"
          className="result-panel-flash"
          style={{
            position: "absolute",
            inset: 0,
            background: "#FFC300",
            color: "#000",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div className="result-slam">
            <GlitchText size={80} color="#000" split={2.5}>
              {EN ? "EXIT ACTIVATED" : "탈출장치 활성화"}
            </GlitchText>
          </div>
          <div
            className="anim-fade-up"
            style={{
              fontFamily: EN
                ? "'Chakra Petch',sans-serif"
                : "'Noto Sans KR',sans-serif",
              fontWeight: 700,
              fontSize: "var(--fs-result-sub)",
              animationDelay: ".3s",
            }}
          >
            {EN
              ? "Gather at the active exit and escape"
              : "활성화된 탈출장치로 모여 탈출하세요"}
          </div>
        </div>
      )}

      {state === "survivor-victory" && (
        <div
          key="sv"
          className="result-panel-flash"
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 45%, rgba(59,255,114,.24) 0%, #000 72%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 20,
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: "var(--fs-section-label)",
              letterSpacing: ".5em",
              color: "var(--screen-section-green)",
            }}
          >
            {EN ? "RESULT" : "RESULT · 결과"}
          </div>
          <div className="result-slam">
            <GlitchText
              size={96}
              color="var(--screen-section-green)"
              split={3.5}
              style={{
                letterSpacing: ".04em",
                textShadow: "0 0 32px rgba(59,255,114,.7)",
                textAlign: "center",
              }}
            >
              {EN ? "SURVIVORS WIN" : "생존자 승리"}
            </GlitchText>
          </div>
          <div
            className="anim-fade-up"
            style={{
              fontFamily: EN
                ? "'Chakra Petch',sans-serif"
                : "'Noto Sans KR',sans-serif",
              fontWeight: 700,
              fontSize: "var(--fs-result-sub)",
              color: "#fff",
              animationDelay: ".3s",
            }}
          >
            {EN ? "Regroup at the altar" : "제단으로 모여주세요"}
          </div>
          <div
            style={{
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: "var(--fs-meta)",
              color: "var(--screen-section-green)",
              letterSpacing: ".4em",
              opacity: 0.7,
              marginTop: 4,
            }}
          >
            POWER · RESTORED
          </div>
        </div>
      )}

      {state === "survivor-defeat" && (
        <div
          key="sd"
          className="result-panel-flash"
          style={{
            position: "absolute",
            inset: 0,
            background: "#A80606",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 20,
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: "var(--fs-section-label)",
              letterSpacing: ".5em",
              color: "#fff",
              opacity: 0.7,
            }}
          >
            {EN ? "RESULT" : "RESULT · 결과"}
          </div>
          <div className="result-slam alert-shake-once">
            <GlitchText
              size={96}
              color="#fff"
              split={3.5}
              style={{ letterSpacing: ".04em", textAlign: "center" }}
            >
              {EN ? "SURVIVORS LOSE" : "생존자 패배"}
            </GlitchText>
          </div>
          <div
            style={{
              fontFamily: EN
                ? "'Chakra Petch',sans-serif"
                : "'Noto Sans KR',sans-serif",
              fontWeight: 700,
              fontSize: "var(--fs-result-sub)",
              color: "#fff",
            }}
          >
            {EN ? "Regroup at the altar" : "제단으로 모여주세요"}
          </div>
          <div
            style={{
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: "var(--fs-meta)",
              color: "#fff",
              letterSpacing: ".4em",
              opacity: 0.6,
              marginTop: 4,
            }}
          >
            POWER · OFFLINE
          </div>
        </div>
      )}
    </Screen>
  );
}
window.Generator = Generator;
