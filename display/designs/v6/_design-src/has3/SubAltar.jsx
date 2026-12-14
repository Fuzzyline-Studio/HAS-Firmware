// SubAltar (소제단) — 480×800 PORTRAIT, violet frame.
// Nextion export:
//   - state: ready | blink | idle | tagging | alert | used
//            | hunter-victory | hunter-defeat
//   - dynamic number slot: sacrificed (0..maxLives) in `idle` / `used`
//   - blink: 술래가 제단에 태그하여 글러브를 활성화하지 않은 초기 대기 상태
function SubAltar({
  state = "idle",
  sacrificed = 7,
  maxLives = 13,
  lang = "ko",
}) {
  const EN = lang === "en";
  const isUsed = state === "used";
  // ready / blink / used 는 빨간색 테마, 그 외(idle/tagging 등)는 보라색.
  const isRedTheme = isUsed || state === "ready" || state === "blink";
  const themeVariant = isRedTheme ? "red" : "violet";
  const themeColor = isRedTheme ? "var(--has-signal-red)" : "#A53BFF";
  const themeSectionColor = isRedTheme
    ? "var(--screen-section-red)"
    : "var(--screen-section-violet)";
  const themeGlow = isRedTheme ? "rgba(255,0,4,.5)" : "rgba(165,59,255,.5)";
  const themeGlowInset = isRedTheme
    ? "rgba(255,0,4,.25)"
    : "rgba(165,59,255,.25)";
  return (
    <Screen w={480} h={800} variant={themeVariant}>
      {!/^(survivor-victory|survivor-defeat|hunter-victory|hunter-defeat)$/.test(
        state,
      ) && (
        <>
          {/* Dedicated nameplate — portrait: placed BELOW top chevrons */}
          <div
            style={{
              position: "absolute",
              top: 92,
              left: 48,
              width: 384,
              height: 74,
              zIndex: 36,
              background: "rgba(0,0,0,.82)",
              border: `1px solid ${themeColor}`,
              boxShadow: `0 0 14px ${themeGlow}, inset 0 0 10px ${themeGlowInset}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                position: "absolute",
                top: -1,
                left: -1,
                width: 10,
                height: 10,
                borderTop: `2px solid ${themeColor}`,
                borderLeft: `2px solid ${themeColor}`,
              }}
            />
            <span
              style={{
                position: "absolute",
                top: -1,
                right: -1,
                width: 10,
                height: 10,
                borderTop: `2px solid ${themeColor}`,
                borderRight: `2px solid ${themeColor}`,
              }}
            />
            <span
              style={{
                position: "absolute",
                bottom: -1,
                left: -1,
                width: 10,
                height: 10,
                borderBottom: `2px solid ${themeColor}`,
                borderLeft: `2px solid ${themeColor}`,
              }}
            />
            <span
              style={{
                position: "absolute",
                bottom: -1,
                right: -1,
                width: 10,
                height: 10,
                borderBottom: `2px solid ${themeColor}`,
                borderRight: `2px solid ${themeColor}`,
              }}
            />
            <span
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 9,
                color: themeSectionColor,
                letterSpacing: ".4em",
                textTransform: "uppercase",
              }}
            >
              {EN ? "SUB · ALTAR" : "SUB ALTAR · 소제단"}
            </span>
            <GlitchText
              family="'Major Mono Display', monospace"
              size={16}
              color="#fff"
              letterSpacing=".08em"
              split={1.2}
              style={{ marginTop: 8 }}
            >
              UmV2aXZhbF9NYWNoaW5lCg==
            </GlitchText>
          </div>
        </>
      )}

      {state === "ready" && (
        <div
          key="ready"
          className="anim-slam"
          style={{ position: "absolute", inset: 0, top: 70, height: 730 }}
        >
          <div
            className="anim-ready-blink"
            style={{
              position: "absolute",
              top: 321,
              left: 1,
              width: "100%",
              textAlign: "center",
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: "var(--fs-section-label)",
              color: "var(--screen-section-red)",
              letterSpacing: ".4em",
              textTransform: "uppercase",
            }}
          >
            {EN ? "READY · EXPLORE MAP" : "READY · 맵 탐색"}
          </div>
          <div
            className="ambient-glow-crimson"
            style={{
              position: "absolute",
              top: 252,
              left: 0,
              width: "100%",
              textAlign: "center",
            }}
          >
            <GlitchText
              size={44}
              weight={700}
              color="#fff"
              split={2.2}
              style={{
                letterSpacing: ".04em",
                textShadow: "0 0 24px rgba(255,0,4,.7)",
              }}
            >
              {EN ? "SUB ALTAR" : "소제단"}
            </GlitchText>
          </div>
          <div
            style={{
              position: "absolute",
              top: 366,
              left: 42,
              width: 400,
              textAlign: "center",
              fontFamily: EN
                ? "'Chakra Petch',sans-serif"
                : "'Noto Sans KR',sans-serif",
              fontWeight: 700,
              fontSize: 24,
              color: "#fff",
              lineHeight: 1.55,
            }}
          >
            {EN ? (
              <>
                A device to quickly offer
                <br />
                captured lives.
              </>
            ) : (
              <>
                술래는 소제단을 활용해 빼앗은 생명을
                <br />
                빠르게 바칠 수 있습니다.
              </>
            )}
          </div>
          <div
            style={{
              position: "absolute",
              bottom: 200,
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
            {EN ? "STANDBY" : "STANDBY"}
            <span
              style={{ color: "var(--screen-section-red)", margin: "0 8px" }}
            >
              ◆
            </span>
            NODE R-03 · LINK OK
          </div>
        </div>
      )}

      {state === "blink" && (
        <div
          key="blink"
          className="anim-slam"
          style={{ position: "absolute", inset: 0, top: 14, height: 730 }}
        >
          {/* "GLOVE INACTIVE" — 점멸 상태 레이블 */}

          {/* 제단으로 가라 아이콘 — 위에서 내려오는 chevron + 제단 단상 */}
          <div
            className="ambient-glow-crimson"
            style={{
              position: "absolute",
              top: 258,
              left: 0,
              width: "100%",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <svg
              viewBox="0 0 201 167"
              width={160}
              height={134}
              style={{
                display: "block",
                filter: "drop-shadow(0 0 6px rgba(255,0,4,.7))",
              }}
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* 위에서 내려오는 chevron 3개 */}
              {[0, 1, 2].map((i) => (
                <polyline
                  key={i}
                  fill="none"
                  stroke="#FF0004"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.4 + i * 0.2}
                  points={`72,${10 + i * 14} 100.5,${28 + i * 14} 129,${10 + i * 14}`}
                />
              ))}
              {/* 제단 상판 */}
              <polygon
                fill="#FF0004"
                fillOpacity="0.22"
                stroke="#FF0004"
                strokeWidth="3"
                strokeLinejoin="round"
                points="46,86 155,86 175,100 26,100"
              />
              {/* 제단 측면 */}
              <polygon
                fill="#FF0004"
                fillOpacity="0.10"
                stroke="#FF0004"
                strokeWidth="3"
                strokeLinejoin="round"
                points="26,100 175,100 165,150 36,150"
              />
              {/* 중앙 룬 (다이아몬드) */}
              <polygon
                fill="#FF0004"
                fillOpacity="0.6"
                stroke="#FF0004"
                strokeWidth="2"
                points="100.5,72 110,82 100.5,92 91,82"
              />
              <circle cx="100.5" cy="82" r="2.2" fill="#fff" />
              {/* 측면 빛줄기 */}
              <line
                x1="20"
                y1="78"
                x2="42"
                y2="92"
                stroke="#FF0004"
                strokeWidth="1.5"
                strokeDasharray="3 3"
                opacity="0.7"
              />
              <line
                x1="181"
                y1="78"
                x2="159"
                y2="92"
                stroke="#FF0004"
                strokeWidth="1.5"
                strokeDasharray="3 3"
                opacity="0.7"
              />
            </svg>
          </div>

          {/* 술래에게 전달하는 지시문 */}
          <div
            style={{
              position: "absolute",
              top: 420,
              left: 42,
              width: 400,
              textAlign: "center",
              fontFamily: EN
                ? "'Chakra Petch',sans-serif"
                : "'Noto Sans KR',sans-serif",
              fontWeight: 700,
              fontSize: 24,
              color: "#fff",
              lineHeight: 1.55,
            }}
          >
            {EN ? (
              <>
                Tag the altar first
                <br />
                to activate your glove
              </>
            ) : (
              <>
                술래는 제단에 태그하여
                <br />
                글러브를 먼저 활성화하세요
              </>
            )}
          </div>

          {/* 하단 상태 표시 */}
          <div
            style={{
              position: "absolute",
              bottom: 200,
              left: 0,
              width: "100%",
              textAlign: "center",
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: "var(--fs-meta)",
              color: "var(--screen-meta)",
              letterSpacing: ".3em",
              textTransform: "uppercase",
              height: 16,
              top: 571,
            }}
          >
            {EN ? "STANDBY" : "STANDBY"}
            <span
              style={{ color: "var(--screen-section-red)", margin: "0 8px" }}
            >
              ◆
            </span>
            NODE R-03 · LINK OK
          </div>
        </div>
      )}

      {state === "idle" && (
        <div
          key="idle"
          className="anim-slam"
          style={{ position: "absolute", inset: 0 }}
        >
          <div
            style={{
              position: "absolute",
              top: 230,
              left: 0,
              width: "100%",
              textAlign: "center",
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: "var(--fs-section-label)",
              color: "var(--screen-section-violet)",
              letterSpacing: ".4em",
            }}
          >
            TOTAL SACRIFICED
          </div>

          <div
            className="sa-ring-breath"
            style={{
              position: "absolute",
              top: 270,
              left: "50%",
              transform: "translateX(-50%)",
              width: 260,
              height: 260,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(165,59,255,.18) 0%, #000 78%)",
              border: "3px solid #A53BFF",
              boxShadow:
                "0 0 36px rgba(165,59,255,.45), inset 0 0 36px rgba(165,59,255,.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              className="sa-idle-breath anim-count-impact"
              key={sacrificed}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
              }}
            >
              {/* ★ DYNAMIC NUMBER SLOT — sacrificed (0..30, max 가능값).
                  data-nx-shared: 30개 maxLives 변형 마운트에 같은 이름이 붙지만
                  파일은 1번만 export. 각 변형 화면의 마커는 정상 표시. */}
              <div
                data-nx-export="number"
                data-nx-shared
                data-nx-name="05_sub_altar_02_idle_sacrificed"
                data-nx-number-min="0"
                data-nx-number-max="30"
                data-nx-neon-pad="20 30 0 30"
                style={{
                  width: 140,
                  height: 130,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "'Chakra Petch', sans-serif",
                  fontWeight: 700,
                  fontSize: 120,
                  color: "#fff",
                  textShadow: "0 0 24px rgba(165,59,255,.9)",
                  fontVariantNumeric: "tabular-nums",
                  lineHeight: 1,
                  letterSpacing: 0,
                }}
              >
                {sacrificed}
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginTop: 4,
                }}
              >
                <div
                  style={{
                    width: 24,
                    height: 1,
                    background: "#A53BFF",
                    opacity: 0.6,
                  }}
                />
                <span
                  style={{
                    fontFamily: "'JetBrains Mono',monospace",
                    fontWeight: 500,
                    fontSize: 22,
                    color: "#A53BFF",
                    letterSpacing: ".1em",
                    textShadow: "0 0 8px rgba(165,59,255,.5)",
                  }}
                >
                  MAX{" "}
                  {/* ★ MAX NUMBER SLOT — maxLives 1..30 단일 셋 (config-independent).
                      data-nx-shared 로 dedup. */}
                  <span
                    data-nx-export="number"
                    data-nx-shared
                    data-nx-name="05_sub_altar_02_idle_max"
                    data-nx-number-min="1"
                    data-nx-number-max="30"
                    data-nx-neon-pad="5"
                    style={{
                      display: "inline-block",
                      fontVariantNumeric: "tabular-nums",
                      lineHeight: 1,
                    }}
                  >
                    {maxLives}
                  </span>
                </span>
                <div
                  style={{
                    width: 24,
                    height: 1,
                    background: "#A53BFF",
                    opacity: 0.6,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {state === "tagging" && (
        <div key="tagging" style={{ position: "absolute", inset: 0 }}>
          <div
            style={{
              position: "absolute",
              top: 220,
              left: 0,
              width: "100%",
              textAlign: "center",
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: "var(--fs-section-label)",
              color: "var(--screen-section-violet)",
              letterSpacing: ".35em",
            }}
          >
            SACRIFICING…
          </div>

          {/* Nextion-style decorated ring — static layers (each one
              is a single Nextion picture) + 12 blinking segments that
              chase (12 pic frames, swapped 1-per-tick). */}
          <div
            data-nx-export="anim"
            data-nx-name="05_sub_altar_03_tagging_ring_anim"
            data-nx-frame-range="12-22"
            style={{
              position: "absolute",
              top: 266,
              left: 100,
              width: 280,
              height: 280,
            }}
          >
            {/* Static SVG decoration — outer frame, inner rings, tick marks,
                corner brackets, center glyph. Renders in Nextion as one
                pre-baked background picture. */}
            <svg
              viewBox="0 0 280 280"
              width="280"
              height="280"
              style={{ position: "absolute", inset: 0 }}
            >
              {/* corner brackets */}
              <g stroke="#A53BFF" strokeWidth="2" fill="none">
                <path d="M 0 18 L 0 0 L 18 0" />
                <path d="M 262 0 L 280 0 L 280 18" />
                <path d="M 280 262 L 280 280 L 262 280" />
                <path d="M 18 280 L 0 280 L 0 262" />
              </g>
              {/* cardinal tick marks along outer circle */}
              <g stroke="#A53BFF" strokeWidth="1.5">
                <line x1="140" y1="8" x2="140" y2="22" />
                <line x1="140" y1="258" x2="140" y2="272" />
                <line x1="8" y1="140" x2="22" y2="140" />
                <line x1="258" y1="140" x2="272" y2="140" />
              </g>
              {/* diagonal tick marks */}
              <g stroke="#6B00FF" strokeWidth="1" opacity="0.7">
                <line x1="48" y1="48" x2="58" y2="58" />
                <line x1="232" y1="48" x2="222" y2="58" />
                <line x1="48" y1="232" x2="58" y2="222" />
                <line x1="232" y1="232" x2="222" y2="222" />
              </g>
              {/* outer decorative ring */}
              <circle
                cx="140"
                cy="140"
                r="130"
                stroke="#6B00FF"
                strokeWidth="1"
                fill="none"
                opacity="0.5"
              />
              {/* middle dashed ring */}
              <circle
                cx="140"
                cy="140"
                r="118"
                stroke="#A53BFF"
                strokeWidth="1"
                fill="none"
                strokeDasharray="4 6"
                opacity="0.6"
              />
              {/* inner ring (circumscribes core) */}
              <circle
                cx="140"
                cy="140"
                r="88"
                stroke="#A53BFF"
                strokeWidth="2"
                fill="#120022"
              />
              {/* inner decorative ring */}
              <circle
                cx="140"
                cy="140"
                r="78"
                stroke="#6B00FF"
                strokeWidth="1"
                fill="none"
                opacity="0.6"
              />

              {/* center glyph — cracked heart (sacrificed life).
                  One complete heart path + a jagged crack line overlay.
                  Classic heart: cusp at top (0,-18), lobes at ±16, point at (0,24). */}
              <g
                transform="translate(140 140)"
                strokeLinejoin="round"
                strokeLinecap="round"
              >
                {/* full heart silhouette */}
                <path
                  d="M 0 -18
                         C 0 -26, -8 -32, -18 -32
                         C -30 -32, -36 -22, -36 -12
                         C -36 2, -22 12, 0 26
                         C 22 12, 36 2, 36 -12
                         C 36 -22, 30 -32, 18 -32
                         C 8 -32, 0 -26, 0 -18 Z"
                  stroke="#A53BFF"
                  strokeWidth="2.5"
                  fill="rgba(165,59,255,.18)"
                />
                {/* shadow gap under the crack (dark void showing thru) */}
                <path
                  d="M -3 -22
                         L -7 -10
                         L 2 -2
                         L -4 8
                         L 3 16
                         L 0 26
                         L 3 16
                         L -4 8
                         L 2 -2
                         L -7 -10 Z"
                  fill="#120022"
                  stroke="none"
                  opacity="0.95"
                />
                {/* jagged crack line — white-hot */}
                <path
                  d="M 0 -22
                         L -5 -10
                         L 4 -2
                         L -3 8
                         L 5 16
                         L 0 26"
                  stroke="#fff"
                  strokeWidth="1.8"
                  fill="none"
                  opacity="0.95"
                />
                {/* tiny shards flaking off */}
                <circle cx="-10" cy="-4" r="1.2" fill="#A53BFF" opacity="0.7" />
                <circle cx="8" cy="12" r="1.2" fill="#A53BFF" opacity="0.7" />
                <circle cx="-14" cy="6" r="0.9" fill="#6B00FF" opacity="0.6" />
              </g>
              {/* HOLD label below glyph */}
              <text
                x="140"
                y="180"
                fill="#A53BFF"
                textAnchor="middle"
                fontFamily="'JetBrains Mono',monospace"
                fontSize="11"
                letterSpacing="4"
              >
                HOLD
              </text>
            </svg>

            {/* 12 chasing segments — each is a tiny rotated block */}
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = i * 30 - 90;
              const rad = (angle * Math.PI) / 180;
              const r = 103; // segment radius (between dashed & inner rings)
              const cx = 140 + Math.cos(rad) * r;
              const cy = 140 + Math.sin(rad) * r;
              // tangential rotation so the segment reads as a tick
              const rot = angle + 90;
              return (
                <div
                  key={i}
                  className={`nx-ring-seg nx-ring-seg-${i}`}
                  style={{
                    position: "absolute",
                    left: cx - 3,
                    top: cy - 10,
                    width: 6,
                    height: 20,
                    background: "#A53BFF",
                    transform: `rotate(${rot}deg)`,
                    transformOrigin: "center",
                  }}
                />
              );
            })}
          </div>

          <BottomHint variant="violet" label="HOLD" w={480} bottom={88}>
            {EN ? "Keep the tag in place" : "태그를 떼지 마세요"}
          </BottomHint>
        </div>
      )}

      {state === "alert" && (
        <div
          key="alert"
          className="alert-shake-once"
          style={{ position: "absolute", inset: 0 }}
        >
          {/* full-screen warning layers */}
          <div className="sa-alert-stripes" />
          <div className="sa-alert-flash" />
          <div className="sa-alert-vignette" />

          {/* top warning marquee — scrolling notification banner */}
          <div
            style={{
              position: "absolute",
              top: 180,
              left: 16,
              right: 16,
              height: 28,
              overflow: "hidden",
              zIndex: 20,
              display: "flex",
              alignItems: "stretch",
              background: "rgba(168,6,6,.15)",
              borderTop: "1px solid rgba(255,0,4,.6)",
              borderBottom: "1px solid rgba(255,0,4,.6)",
              boxShadow:
                "0 0 10px rgba(255,0,4,.35), inset 0 0 8px rgba(255,0,4,.2)",
            }}
          >
            {/* sender / badge — fixed left */}
            <div
              style={{
                flex: "0 0 auto",
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "0 10px",
                background: "var(--has-signal-red)",
                color: "#000",
                fontFamily: "'JetBrains Mono',monospace",
                fontWeight: 700,
                fontSize: 10,
                letterSpacing: ".3em",
                textTransform: "uppercase",
                zIndex: 2,
                boxShadow: "2px 0 6px rgba(0,0,0,.6)",
              }}
            >
              <span
                className="sa-alert-badge-dot"
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "#000",
                }}
              />
              <span>SYS ALERT</span>
            </div>
            {/* scrolling message */}
            <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
              <div
                className="sa-alert-marquee-inner"
                style={{
                  whiteSpace: "nowrap",
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 11,
                  lineHeight: "28px",
                  color: "var(--has-signal-red)",
                  letterSpacing: ".35em",
                  textTransform: "uppercase",
                  textShadow: "0 0 6px rgba(255,0,4,.6)",
                }}
              >
                <span>
                  ▸ 위험 · 생명 미소지 감지 · SACRIFICE FAILED · 손에 생명이
                  없습니다 · CAPTURE A LIFE FIRST · 경고 · ALERT · 시스템 · SYS
                  ERR 0x4F4 · 제단에서 재시도 · RETRY AT ALTAR ·&nbsp;
                </span>
                <span aria-hidden="true">
                  ▸ 위험 · 생명 미소지 감지 · SACRIFICE FAILED · 손에 생명이
                  없습니다 · CAPTURE A LIFE FIRST · 경고 · ALERT · 시스템 · SYS
                  ERR 0x4F4 · 제단에서 재시도 · RETRY AT ALTAR ·&nbsp;
                </span>
              </div>
            </div>
            {/* timestamp — fixed right */}
            <div
              className="sa-alert-ts"
              style={{
                flex: "0 0 auto",
                display: "flex",
                alignItems: "center",
                padding: "0 10px",
                background: "rgba(0,0,0,.7)",
                borderLeft: "1px solid rgba(255,0,4,.6)",
                color: "var(--has-signal-red)",
                fontFamily: "'JetBrains Mono',monospace",
                fontWeight: 700,
                fontSize: 10,
                letterSpacing: ".2em",
              }}
            >
              NOW
            </div>
          </div>

          <div
            className="sa-alert-dot"
            style={{
              position: "absolute",
              top: 280,
              left: 110,
              width: 260,
              height: 260,
              borderRadius: "50%",
              background: "var(--has-signal-red)",
              zIndex: 10,
            }}
          />
          <div
            className="sa-alert-bang"
            style={{
              position: "absolute",
              top: 360,
              left: 0,
              width: "100%",
              textAlign: "center",
              fontFamily: "'Chakra Petch',sans-serif",
              fontWeight: 700,
              fontSize: 72,
              color: "#fff",
              letterSpacing: ".05em",
              zIndex: 15,
            }}
          >
            !
          </div>
          <div
            className="sa-alert-text"
            style={{
              position: "absolute",
              bottom: 160,
              left: 40,
              width: 400,
              textAlign: "center",
              fontFamily: EN
                ? "'Chakra Petch',sans-serif"
                : "'Noto Sans KR',sans-serif",
              fontWeight: 700,
              fontSize: 22,
              color: "var(--has-signal-red)",
              letterSpacing: ".04em",
              zIndex: 20,
            }}
          >
            {EN ? "A life must be held" : "생명을 소지해야합니다"}
          </div>
          <BottomHint variant="red" label="ALERT" w={480} bottom={88}>
            {EN ? "Capture a life first" : "생명을 먼저 빼앗으세요."}
          </BottomHint>
        </div>
      )}

      {state === "used" && (
        <div
          key="used"
          className="anim-slam"
          style={{ position: "absolute", inset: 0 }}
        >
          <div
            style={{
              position: "absolute",
              top: 230,
              left: 0,
              width: "100%",
              textAlign: "center",
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: "var(--fs-section-label)",
              color: "var(--screen-section-red)",
              letterSpacing: ".4em",
            }}
          >
            TOTAL SACRIFICED
          </div>

          <div
            className="sa-ring-breath"
            style={{
              position: "absolute",
              top: 270,
              left: "50%",
              transform: "translateX(-50%)",
              width: 260,
              height: 260,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(255,0,4,.18) 0%, #000 78%)",
              border: "3px solid var(--has-signal-red)",
              boxShadow:
                "0 0 36px rgba(255,0,4,.45), inset 0 0 36px rgba(255,0,4,.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              className="sa-idle-breath anim-count-impact"
              key={sacrificed}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
              }}
            >
              <div
                data-nx-export="number"
                data-nx-shared
                data-nx-name="05_sub_altar_04_used_sacrificed"
                data-nx-number-min="0"
                data-nx-number-max="30"
                data-nx-neon-pad="20 30 0 30"
                style={{
                  width: 140,
                  height: 130,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "'Chakra Petch', sans-serif",
                  fontWeight: 700,
                  fontSize: 120,
                  color: "#fff",
                  textShadow: "0 0 24px rgba(255,0,4,.9)",
                  fontVariantNumeric: "tabular-nums",
                  lineHeight: 1,
                  letterSpacing: 0,
                }}
              >
                {sacrificed}
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginTop: 4,
                }}
              >
                <div
                  style={{
                    width: 24,
                    height: 1,
                    background: "var(--has-signal-red)",
                    opacity: 0.6,
                  }}
                />
                <span
                  style={{
                    fontFamily: "'JetBrains Mono',monospace",
                    fontWeight: 500,
                    fontSize: 22,
                    color: "var(--has-signal-red)",
                    letterSpacing: ".1em",
                    textShadow: "0 0 8px rgba(255,0,4,.5)",
                  }}
                >
                  MAX{" "}
                  <span
                    data-nx-export="number"
                    data-nx-shared
                    data-nx-name="05_sub_altar_04_used_max"
                    data-nx-number-min="1"
                    data-nx-number-max="30"
                    data-nx-neon-pad="5"
                    style={{
                      display: "inline-block",
                      fontVariantNumeric: "tabular-nums",
                      lineHeight: 1,
                    }}
                  >
                    {maxLives}
                  </span>
                </span>
                <div
                  style={{
                    width: 24,
                    height: 1,
                    background: "var(--has-signal-red)",
                    opacity: 0.6,
                  }}
                />
              </div>
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              top: 596,
              left: 42,
              width: 396,
              textAlign: "center",
              fontFamily: EN
                ? "'Chakra Petch',sans-serif"
                : "'Noto Sans KR',sans-serif",
              fontWeight: 700,
              fontSize: 22,
              color: "#fff",
              lineHeight: 1.34,
              textShadow: "0 0 12px rgba(255,0,4,.65)",
            }}
          >
            {EN ? (
              <>
                Already used.
                <br />
                Offer life at another sub altar or the main altar.
              </>
            ) : (
              <>
                이미 사용된 소제단입니다
                <br />
                다른 소제단 혹은 대제단에
                <br />
                생명을 바쳐주세요
              </>
            )}
          </div>
        </div>
      )}

      {state === "hunter-victory" && (
        <div
          key="hv"
          className="result-panel-flash"
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 40%, rgba(165,59,255,.32) 0%, #000 78%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 24,
            padding: "0 32px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: "var(--fs-section-label)",
              letterSpacing: ".5em",
              color: "var(--screen-section-violet)",
            }}
          >
            {EN ? "RESULT" : "RESULT · 결과"}
          </div>
          <div className="result-slam">
            <GlitchText
              size={80}
              color="var(--screen-section-violet)"
              split={3}
              style={{
                letterSpacing: ".04em",
                textShadow: "0 0 32px rgba(165,59,255,.9)",
                textAlign: "center",
                display: "block",
                width: "100%",
              }}
            >
              {EN ? "TAGGER WINS" : "술래 승리"}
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
        </div>
      )}

      {state === "hunter-defeat" && (
        <div
          key="hd"
          className="result-panel-flash"
          style={{
            position: "absolute",
            inset: 0,
            background: "#A80606",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 24,
            padding: "0 32px",
            textAlign: "center",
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
              size={80}
              color="#fff"
              split={2.5}
              style={{ letterSpacing: ".04em" }}
            >
              {EN ? "TAGGER LOSES" : "술래 패배"}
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
              marginTop: 8,
            }}
          >
            DEVICE · TERMINATED
          </div>
        </div>
      )}
    </Screen>
  );
}
window.SubAltar = SubAltar;
