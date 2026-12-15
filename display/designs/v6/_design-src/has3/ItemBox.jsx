// Opened 상태 서브컴포넌트 — MutationObserver 로 exporter 의 textContent 교체를 감지해
// React state 를 동기화한다. 배터리 그래픽 + 숫자가 함께 업데이트된다.
function OpenedContent({ batteryCount: initialCount, EN, exportCount = true }) {
  const [count, setCount] = React.useState(initialCount);
  const numRef = React.useRef(null);

  React.useEffect(() => {
    const el = numRef.current;
    if (!el) return;
    const obs = new MutationObserver(() => {
      const v = parseInt(el.textContent, 10);
      if (Number.isFinite(v)) setCount(v);
    });
    obs.observe(el, { childList: true, characterData: true, subtree: true });
    return () => obs.disconnect();
  }, []);

  // exporter 가 다음 스크린샷 전에 대기할 수 있도록 렌더 완료 신호.
  React.useEffect(() => {
    window.__nx_count_ready = true;
  });

  const shown = Math.min(4, Math.max(0, count));
  const LW = 220,
    RW = 360,
    GAP = 48;
  const VISIBLE_R = 170;
  const visibleTotal = LW + GAP + VISIBLE_R;
  const leftX = Math.round((800 - visibleTotal) / 2);
  const rightX = leftX + LW + GAP;

  return (
    <div className="anim-slam" style={{ position: "absolute", inset: 0 }}>
      {/* LEFT — battery visuals */}
      <div
        style={{
          position: "absolute",
          left: leftX,
          top: 150,
          width: LW,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "flex-end",
            gap: 10,
            minWidth: 130,
            justifyContent: "center",
          }}
        >
          {Array.from({ length: shown }).map((_, idx) => (
            <div
              key={idx}
              className="box-battery-bounce"
              style={{
                position: "relative",
                width: 62,
                height: 118,
                animationDelay: `${idx * 0.1}s`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 22,
                  height: 9,
                  background: "#3BFF72",
                  boxShadow: "0 0 8px rgba(59,255,114,.65)",
                }}
              />
              <div
                className="box-battery-glow"
                style={{
                  position: "absolute",
                  top: 9,
                  left: 0,
                  width: 62,
                  height: 109,
                  border: "2px solid #3BFF72",
                  background: "rgba(59,255,114,.08)",
                  boxShadow:
                    "0 0 14px rgba(59,255,114,.45), inset 0 0 10px rgba(59,255,114,.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 74,
                    background: "#3BFF72",
                    boxShadow: "0 0 6px rgba(59,255,114,.75)",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
        <div
          style={{
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-meta)",
            color: "var(--screen-section-green)",
            letterSpacing: ".3em",
          }}
        >
          BATTERY {count > 4 ? "· 4+" : `× ${shown}`}
        </div>
      </div>

      {/* RIGHT — counter + text */}
      <div
        style={{
          position: "absolute",
          left: rightX,
          top: 150,
          width: RW,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: "var(--fs-meta)",
            color: "var(--screen-meta)",
            letterSpacing: ".3em",
          }}
        >
          {EN ? "ACQUIRED" : "ACQUIRED · 획득"}
        </div>
        <div
          className="count-shine anim-count-impact"
          style={{
            position: "absolute",
            top: 24,
            display: "flex",
            alignItems: "flex-end",
            gap: 10,
          }}
        >
          {/* ★ STATIC COUNT CROP — exporter 가 textContent 교체 → MutationObserver → setCount → 재렌더.
              warn 상태에서는 이미 opened 가 동일 자산을 export 하므로 마커를 끈다. */}
          <div
            ref={numRef}
            {...(exportCount
              ? {
                  "data-nx-export": "number-static",
                  "data-nx-name": "03_itembox_05_opened_count",
                  "data-nx-number-min": "1",
                  "data-nx-number-max": "4",
                  "data-nx-neon-pad": "55 160 80 360",
                }
              : {})}
            style={{
              width: 100,
              height: 150,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'Chakra Petch', sans-serif",
              fontWeight: 700,
              fontSize: 138,
              color: "#3BFF72",
              textShadow: "0 0 24px rgba(59,255,114,.6)",
              fontVariantNumeric: "tabular-nums",
              lineHeight: 1,
            }}
          >
            {count}
          </div>
          <div
            style={{
              width: 60,
              height: 150,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "flex-start",
              paddingBottom: 16,
            }}
          >
            <span
              style={{
                fontFamily: "'Chakra Petch',sans-serif",
                fontWeight: 700,
                fontSize: 42,
                color: "var(--screen-meta)",
                lineHeight: 1,
              }}
            >
              EA
            </span>
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            top: 184,
            fontFamily: EN
              ? "'Chakra Petch',sans-serif"
              : "'Noto Sans KR',sans-serif",
            fontWeight: 700,
            fontSize: 22,
            color: "#fff",
          }}
        >
          {EN ? "Tag to acquire batteries" : "태그하여 배터리 획득"}
        </div>
        <div
          style={{
            position: "absolute",
            top: 214,
            fontFamily: EN
              ? "'Chakra Petch',sans-serif"
              : "'Noto Sans KR',sans-serif",
            fontWeight: 500,
            fontSize: 14,
            color: "var(--screen-meta)",
          }}
        >
          {EN ? "Charge at the generator" : "전원공급장치에 충전하세요"}
        </div>
      </div>
    </div>
  );
}

// ItemBox (아이템박스) — 800×480, green frame (neo terminal accent).
// Nextion export:
//   - state: ready | idle | unlocking | unlocked | opened | warn | life-chips
//            | used | survivor-victory | survivor-defeat
//   - static count crops: batteryCount (1..4) in `opened` (number-static 타입)
//   - `warn` 은 opened 화면 위에 "최대 보유 한도 초과" 경고 오버레이를 띄운다.
function ItemBox({
  state = "opened",
  puzzleProgress = 2,
  batteryCount = 1,
  lifeChips = 7,
  id = "I01",
  lang = "ko",
}) {
  const EN = lang === "en";
  return (
    <Screen w={800} h={480} variant="green">
      {!/^(survivor-victory|survivor-defeat|hunter-victory|hunter-defeat)$/.test(
        state,
      ) && (
        <DeviceLabel
          en="ITEM BOX"
          ko="아이템 박스"
          id={id}
          variant="green"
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
          color: "var(--screen-section-green)",
          letterSpacing: ".25em",
          zIndex: 36,
        }}
      >
        LOCK ·{state === "idle" ? "ON" : state === "unlocking" ? "…" : "OFF"}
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
              color: "var(--screen-section-green)",
              letterSpacing: ".4em",
              textTransform: "uppercase",
            }}
          >
            {EN ? "READY · EXPLORE MAP" : "READY · 맵 탐색"}
          </div>
          <div
            className="ambient-glow-green"
            style={{
              position: "absolute",
              top: 158,
              left: 0,
              width: "100%",
              textAlign: "center",
            }}
          >
            <GlitchText
              size={52}
              weight={700}
              color="#fff"
              split={2.2}
              style={{
                letterSpacing: ".04em",
                textShadow: "0 0 24px rgba(59,255,114,.6)",
              }}
            >
              {EN ? "ITEM BOX" : "아이템 박스"}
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
                Solve a puzzle to unlock, then open
                <br />
                for batteries needed to repair generators.
              </>
            ) : (
              <>
                퍼즐을 풀어 잠금을 해제하면
                <br />
                전원공급장치 수리에 필요한 배터리를 얻습니다.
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
            {EN ? "SEAL ENGAGED · CIPHER DORMANT" : "봉인 잠금 · 암호 휴면"}
            <span
              style={{
                color: "var(--screen-section-green)",
                margin: "0 10px",
              }}
            >
              ◆
            </span>
            NODE I-01 · VAULT SYNC OK
          </div>
        </div>
      )}

      {state === "idle" && (
        <div
          key="idle"
          className="anim-slam itembox-idle-breathe"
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
            fontSize: 32,
            color: "#fff",
            lineHeight: 1.4,
          }}
        >
          {EN ? (
            <>
              Tag to{" "}
              <GlitchText size={32} color="#3BFF72" split={1}>
                UNLOCK
              </GlitchText>
            </>
          ) : (
            <>
              태그하여{" "}
              <GlitchText size={32} color="#3BFF72" split={1}>
                잠금
              </GlitchText>
              을 해제하세요
            </>
          )}
        </div>
      )}

      {state === "unlocking" && (
        <div
          key="unlocking"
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
              color: "var(--screen-section-green)",
              letterSpacing: ".35em",
            }}
          >
            PUZZLE · {puzzleProgress}/3
          </div>
          <div
            style={{
              position: "absolute",
              top: 170,
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              gap: 36,
            }}
          >
            {[0, 1, 2].map((i) => {
              const done = i < puzzleProgress;
              return (
                <div
                  key={i}
                  className={
                    done
                      ? "puzzle-tick-pop puzzle-tick-glow"
                      : "puzzle-pending-pulse"
                  }
                  style={{
                    width: 140,
                    height: 140,
                    border: "3px solid " + (done ? "#3BFF72" : "#2a2a2a"),
                    background: done ? "rgba(59,255,114,.15)" : "transparent",
                    boxShadow: done ? "0 0 14px rgba(59,255,114,.55)" : "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "'Chakra Petch',sans-serif",
                    fontWeight: 700,
                    fontSize: 84,
                    color: done ? "#3BFF72" : "#2a2a2a",
                    position: "relative",
                    animationDelay: done ? `${i * 0.15}s` : "0s",
                  }}
                >
                  {done ? "✓" : i + 1}
                  {/* inner bracket */}
                  <span
                    style={{
                      position: "absolute",
                      inset: 6,
                      border:
                        "1px solid " +
                        (done ? "rgba(59,255,114,.5)" : "#1a1a1a"),
                      pointerEvents: "none",
                    }}
                  />
                </div>
              );
            })}
          </div>
          <BottomHint variant="green" label="HINT" w={800}>
            {EN
              ? "Solve the puzzle to unlock"
              : "퍼즐을 풀어 잠금을 해제하세요"}
          </BottomHint>
        </div>
      )}

      {state === "unlocked" && (
        <div
          key="unlocked"
          className="anim-slam"
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
          }}
        >
          <div className="unlock-burst">
            <GlitchText
              size={80}
              color="#3BFF72"
              split={2.5}
              style={{ textShadow: "0 0 24px rgba(59,255,114,.6)" }}
            >
              {EN ? "UNLOCKED" : "잠금 해제"}
            </GlitchText>
          </div>
          <div
            className="anim-fade-up"
            style={{
              fontFamily: EN
                ? "'Chakra Petch',sans-serif"
                : "'Noto Sans KR',sans-serif",
              fontWeight: 700,
              fontSize: 24,
              color: "#fff",
              animationDelay: ".3s",
            }}
          >
            {EN ? "Tag to open the box" : "태그하여 박스를 여세요"}
          </div>
        </div>
      )}

      {state === "opened" && (
        <OpenedContent batteryCount={batteryCount} EN={EN} />
      )}

      {state === "warn" && (
        <div key="warn" style={{ position: "absolute", inset: 0 }}>
          {/* Underlying opened screen — dimmed so the alert reads on top */}
          <div style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
            <OpenedContent
              batteryCount={batteryCount}
              EN={EN}
              exportCount={false}
            />
          </div>

          {/* Center alert panel — red gradient lives INSIDE the dialog */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              width: 620,
              padding: "26px 32px 30px",
              background:
                "#000 radial-gradient(circle at 50% 50%, rgba(168,6,6,1) 0%, rgba(50,2,2,1) 70%, rgba(0,0,0,1) 100%)",
              border: "2px solid var(--has-signal-red)",
              boxShadow:
                "0 0 24px rgba(255,0,4,.55), inset 0 0 16px rgba(255,0,4,.25)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
            }}
          >
            {/* Top tag — SYS WARN badge */}
            <div
              style={{
                position: "absolute",
                top: -14,
                left: 24,
                background: "var(--has-signal-red)",
                color: "#000",
                padding: "4px 10px",
                fontFamily: "'JetBrains Mono',monospace",
                fontWeight: 700,
                fontSize: 11,
                letterSpacing: ".35em",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "#000",
                  marginRight: 6,
                  verticalAlign: "middle",
                }}
              />
              SYS WARN
            </div>

            {/* Heading */}

            {/* Big main message */}
            <div
              style={{
                fontFamily: EN
                  ? "'Chakra Petch',sans-serif"
                  : "'Noto Sans KR',sans-serif",
                fontWeight: 700,
                fontSize: 36,
                color: "#fff",
                textAlign: "center",
                lineHeight: 1.25,
              }}
            >
              {EN ? (
                <>
                  Cannot carry more
                  <br />
                  batteries
                </>
              ) : (
                <>
                  더 이상 배터리를
                  <br />
                  획득 할 수 없습니다
                </>
              )}
            </div>

            {/* Hint — moved from bottom into the dialog */}
            <div
              style={{
                marginTop: 6,
                paddingTop: 12,
                width: "100%",
                borderTop: "1px solid rgba(255,0,4,.45)",
                textAlign: "center",
                fontFamily: EN
                  ? "'Chakra Petch',sans-serif"
                  : "'Noto Sans KR',sans-serif",
                fontWeight: 500,
                fontSize: 18,
                color: "#fff",
                opacity: 0.9,
              }}
            >
              {EN
                ? "Charge at the generator to free up space"
                : "전원공급장치에 충전하여 공간을 확보하세요"}
            </div>
          </div>
        </div>
      )}

      {state === "life-chips" && (
        <>
          {/* Section label — centered above grid, clear of DeviceLabel */}
          <div
            style={{
              position: "absolute",
              top: 124,
              left: 0,
              width: "100%",
              textAlign: "center",
              fontFamily: EN
                ? "'Chakra Petch',sans-serif"
                : "'Noto Sans KR',sans-serif",
              fontWeight: 700,
              fontSize: 16,
              color: "#fff",
              letterSpacing: ".12em",
            }}
          >
            <span style={{ color: "#3BFF72", marginRight: 8 }}>▸</span>
            {EN ? "Captured life chips" : "현재 빼앗은 생명칩"}
          </div>
          {/* Life chip grid, 5 × 2 */}
          <div
            style={{
              position: "absolute",
              top: 160,
              left: "50%",
              transform: "translateX(-50%)",
              display: "grid",
              gridTemplateColumns: "repeat(5, 100px)",
              gap: 22,
            }}
          >
            {Array.from({ length: 10 }).map((_, i) => {
              const on = i < lifeChips;
              return (
                <div
                  key={i}
                  style={{
                    width: 100,
                    height: 86,
                    position: "relative",
                    opacity: on ? 1 : 0.22,
                  }}
                >
                  {/* chip silhouette built from strokes */}
                  <svg viewBox="0 0 100 86" width="100" height="86">
                    <g
                      fill="none"
                      stroke={on ? "#3BFF72" : "#555"}
                      strokeWidth="1.6"
                    >
                      <path d="M 12 22 L 22 14 L 82 14 L 92 22 L 92 60 L 82 68 L 22 68 L 12 60 Z" />
                      <path d="M 22 26 L 78 26" />
                      <path d="M 22 32 L 78 32" />
                      <path d="M 22 38 L 78 38" />
                      <path d="M 22 46 L 62 46 L 66 50 L 66 58" />
                      <path d="M 22 52 L 56 52" />
                      <path d="M 28 18 L 76 18" />
                      <path d="M 42 10 L 42 14" />
                      <path d="M 50 10 L 50 14" />
                      <path d="M 58 10 L 58 14" />
                    </g>
                    <text
                      x="28"
                      y="22"
                      fill={on ? "#3BFF72" : "#444"}
                      style={{
                        fontFamily: "'JetBrains Mono',monospace",
                        fontSize: 5,
                        letterSpacing: ".1em",
                      }}
                    >
                      LIFE
                    </text>
                  </svg>
                </div>
              );
            })}
          </div>
          <BottomHint variant="green" label="STATUS" w={800}>
            {EN
              ? `CAPTURED · ${lifeChips} / 10 life chips taken`
              : `CAPTURED · ${lifeChips} / 10 빼앗은 생명칩`}
          </BottomHint>
        </>
      )}

      {state === "used" && (
        <div
          key="used"
          className="anim-slam empty-ghost"
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <GlitchText size={72} color="#555" split={1.5}>
            {EN ? "USED" : "사용 완료"}
          </GlitchText>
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
              {EN ? "SURVIVOR WIN" : "생존자 승리"}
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
              color: "var(--screen-section-green)",
              letterSpacing: ".4em",
              opacity: 0.7,
              marginTop: 4,
            }}
          >
            LOCK · RELEASED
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
              {EN ? "SURVIVOR LOSE" : "생존자 패배"}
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
            BOX · SEALED
          </div>
        </div>
      )}
    </Screen>
  );
}
window.ItemBox = ItemBox;
