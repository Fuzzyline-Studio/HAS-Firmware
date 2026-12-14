// Altar (제단) — 800×480, violet frame (제단의 테마 컬러).
// Nextion export:
//   - state: ready | waiting | activated | hunter-victory | survivor-victory
//   - dynamic number slot: hunterScore in `activated` state
function Altar({
  state = "activated",
  hunterScore = 3,
  maxLives = 10,
  lang = "ko",
}) {
  const EN = lang === "en";
  const pad = String(maxLives).length;
  return (
    <Screen w={800} h={480} variant="violet">
      {!/^(survivor-victory|survivor-defeat|hunter-victory|hunter-defeat)$/.test(
        state,
      ) && (
        <DeviceLabel
          en="ALTAR"
          ko="제단"
          id="A01"
          variant="violet"
          side="left"
          w={800}
          lang={lang}
        />
      )}
      <div
        style={{
          position: "absolute",
          top: 60,
          right: 72,
          fontFamily: "'JetBrains Mono',monospace",
          fontSize: "var(--fs-meta)",
          color: "var(--screen-meta)",
          letterSpacing: ".25em",
          zIndex: 36,
        }}
      >
        SYNC · 0.92
      </div>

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
              color: "var(--screen-section-violet)",
              letterSpacing: ".4em",
              textTransform: "uppercase",
            }}
          >
            {EN ? "READY · EXPLORE MAP" : "READY · 맵 탐색"}
          </div>
          <div
            className="ambient-glow-violet"
            style={{
              position: "absolute",
              top: 158,
              left: 0,
              width: "100%",
              textAlign: "center",
            }}
          >
            <GlitchText
              size={56}
              weight={700}
              color="#fff"
              split={2.2}
              style={{
                letterSpacing: ".04em",
                textShadow: "0 0 24px rgba(165,59,255,.6)",
              }}
            >
              {EN ? "ALTAR" : "제단"}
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
                Taggers tag here at game start to activate their glove,
                <br />
                and sacrifice captured lives here to empower themselves.
              </>
            ) : (
              <>
                술래는 게임 시작시 이곳에 태그하여 글러브를 활성화하고,
                <br />
                빼앗은 생명을 이곳에 바쳐 자신을 강화합니다.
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
            SYS://ALTAR.LINK · SYNC 0xA53B · CH.03 ONLINE
          </div>
        </div>
      )}

      {state === "waiting" && (
        <div
          key="waiting"
          className="anim-slam"
          style={{ position: "absolute", inset: 0 }}
        >
          <div
            style={{
              position: "absolute",
              left: 80,
              top: 180,
              width: 640,
              textAlign: "center",
              fontFamily: "'Chakra Petch','Noto Sans KR',sans-serif",
              fontWeight: 700,
              fontSize: 32,
              color: "#fff",
              lineHeight: 1.4,
            }}
          >
            {EN ? (
              <>
                <GlitchText size={32} split={1.2}>
                  TAGGER
                </GlitchText>
                , tag the{" "}
                <img
                  src="assets/has-logo-white.png"
                  alt="altar"
                  style={{
                    height: "1em",
                    verticalAlign: "-0.18em",
                    margin: "0 .15em",
                    filter: "drop-shadow(0 0 8px rgba(255,255,255,.55))",
                  }}
                />
                <br />
                to activate your glove
              </>
            ) : (
              <>
                <GlitchText size={32} split={1.2}>
                  술래
                </GlitchText>
                는{" "}
                <img
                  src="assets/has-logo-white.png"
                  alt="제단"
                  style={{
                    height: "1em",
                    verticalAlign: "-0.18em",
                    margin: "0 .15em",
                    filter: "drop-shadow(0 0 8px rgba(255,255,255,.55))",
                  }}
                />
                에 카드를 태그하여
                <br />
                자신의 글러브를 활성화하세요
              </>
            )}
          </div>
        </div>
      )}

      {state === "activated" &&
        (() => {
          // Counter layout — slash-anchored.
          // 값 숫자는 slash 왼쪽에 우측 정렬, MAX는 slash 오른쪽에 좌측 정렬.
          // slash의 x좌표(SX)는 고정 → Nextion 이식 시 값 자릿수별 Picture
          // 위젯 좌표는 (SX - n*DW, y)로 우측 정렬 테이블로만 관리.
          //
          // 사이즈 규약:
          //   - 값 글리프 높이 = H (200px)
          //   - MAX 글리프 높이 = H * 0.70 (140px)
          //   - slash 글리프는 값과 MAX 사이 크기, 수직 선분
          //   - 세 그룹 모두 같은 바닥선(baseline)을 공유
          const SY = 350; // baseline y (bottom)
          const H = 200; // value cap height (containing box)
          const MH = 140; // max cap height
          const DW_V = 108; // value digit advance width (tabular)
          const DW_M = 78; // max digit advance width
          const SW = 56; // slash wedge width (must fit glyph ~70w)
          const gapL = 6; // value ↔ slash gap
          const gapR = 6; // slash ↔ max gap

          const valueStr = String(Math.min(hunterScore, maxLives));
          const maxStr = String(maxLives);
          // Reserve a FIXED value box sized for maxLives digit count, so 1-digit vs
          // 2-digit values don't shift the slash or MAX readout. Value is right-aligned
          // within its reserved box. Nextion port keeps SX/maxLeft constant and only
          // swaps the value digit Picture widgets right-to-left from SX.
          const valueDigits = maxStr.length;
          const maxW = maxStr.length * DW_M;
          const valueW = valueDigits * DW_V; // reserved width, independent of hunterScore
          // Center whole counter group (value + gap + slash + gap + max) on canvas.
          const groupW = valueW + gapL + SW + gapR + maxW;
          const groupLeft = Math.round((800 - groupW) / 2);
          const valueLeft = groupLeft;
          const SX = valueLeft + valueW + gapL;
          const maxLeft = SX + SW + gapR;

          return (
            <div
              key="activated"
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
                  color: "var(--screen-section-violet)",
                  letterSpacing: ".35em",
                  textTransform: "uppercase",
                }}
              >
                SACRIFICE COUNT
              </div>
              {/* VALUE — right-aligned within a fixed-width box sized for maxLives digits,
              so the slash position never shifts when value crosses 9 → 10. */}
              {/* ★ DYNAMIC NUMBER SLOT — flat <div>, styles on same element.
              exporter 가 textContent를 0..maxLives 로 덮어씁. */}
              <div
                data-nx-export="number"
                data-nx-shared
                data-nx-name="02_altar_03_activated_score"
                data-nx-number-min="0"
                data-nx-number-max="30"
                data-nx-neon-pad="10 50 0 90"
                style={{
                  position: "absolute",
                  left: valueLeft,
                  top: SY - H,
                  width: valueW,
                  height: H,
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "flex-end",
                  fontFamily: "'Chakra Petch',sans-serif",
                  fontWeight: 700,
                  fontSize: Math.round(H * 1.02),
                  color: "#A53BFF",
                  textShadow: "0 0 32px rgba(165,59,255,.7)",
                  fontVariantNumeric: "tabular-nums",
                  lineHeight: 1,
                  letterSpacing: 0,
                }}
              >
                {valueStr}
              </div>
              {/* SLASH — fixed x, bottom-aligned to same baseline. */}
              <div
                style={{
                  position: "absolute",
                  left: SX,
                  top: SY - H,
                  width: SW,
                  height: H,
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "center",
                  fontFamily: "'Chakra Petch',sans-serif",
                  fontWeight: 400,
                  fontSize: Math.round(H * 0.85),
                  color: "#3a3a3a",
                  lineHeight: 0.9,
                }}
              >
                /
              </div>
              {/* MAX — single number slot. exporter가 textContent 를 min..max
              로 덮어쓰는 구조라 per-digit 쪼개기를 포기하고 tabular-nums 로 정렬.
              maxLives 는 게임 config 값이라 min=max=maxLives → 단일 이미지 산출.
              파일명에 maxLives 포함해서 config 바뀌면 별도 이미지셋 생성. */}
              <div
                data-nx-export="number"
                data-nx-shared
                data-nx-name="02_altar_03_activated_max"
                data-nx-number-min="1"
                data-nx-number-max="30"
                data-nx-neon-pad="10 30 0 0"
                style={{
                  position: "absolute",
                  left: maxLeft,
                  top: SY - H,
                  width: maxW,
                  height: H,
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "flex-start",
                  fontFamily: "'Chakra Petch',sans-serif",
                  fontWeight: 700,
                  fontSize: Math.round(MH * 1.02),
                  color: "#5a5a5a",
                  fontVariantNumeric: "tabular-nums",
                  lineHeight: 1,
                  letterSpacing: 0,
                  outline: window.__NUMSLOT_GUIDES__
                    ? "1px dashed rgba(255,255,255,.2)"
                    : "none",
                }}
              >
                {maxStr}
              </div>
              <BottomHint variant="violet" label="HINT" w={800}>
                {EN
                  ? "Tag while holding a life"
                  : "생명을 소지한 채 제단에 태그하세요"}
              </BottomHint>
            </div>
          );
        })()}

      {state === "hunter-victory" && (
        <div
          key="hv"
          className="result-panel-flash"
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 45%, rgba(165,59,255,.28) 0%, #000 72%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
          }}
        >
          <div className="result-slam">
            <GlitchText
              size={96}
              split={3.5}
              color="#A53BFF"
              style={{
                letterSpacing: ".05em",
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
        </div>
      )}

      {state === "survivor-victory" && (
        <div
          key="sv"
          className="result-panel-flash"
          style={{
            position: "absolute",
            inset: 0,
            background: "#A80606",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
          }}
        >
          <div className="result-slam alert-shake-once">
            <GlitchText
              size={96}
              split={3.5}
              color="#fff"
              style={{ letterSpacing: ".05em", textAlign: "center" }}
            >
              {EN ? "TAGGER LOSE" : "술래 패배"}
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
        </div>
      )}
    </Screen>
  );
}
window.Altar = Altar;
