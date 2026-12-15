// Glove (글러브) — 320×240 wrist LCD.
// 역할별 분기:
//   ready / tagger-{idle,blink,hold,catche} / player-idle /
//   revival-{idle,connect,revive} / {tagger,player}-{win,lose}
//
// 프로젝트 정합성:
//   - Screen 셸 (CyberFrame + crash-subtle, decor=off ─ 320×240 은 너무 좁음)
//   - cyan variant 추가 (CyberFrame.jsx 의 FRAME_COLORS) → revival 역할 전용
//   - 전 상태 정적 슬롯. reviveProgress 같은 게이지는 대표값 1장만 캡처.
//   - 320×240 사이즈 규칙:
//       · 좌상단 디바이스 이름택 미표시 (공간 절약)
//       · HINT 패널은 박스/HINT 라벨 없이 텍스트만 (공간 절약)
//   - 모든 ambient/decor 애니는 animations.css 가 정적 disable

// ───────── role color tokens ─────────
const GLOVE_COLORS = {
  violet: { main: "#A53BFF", dim: "rgba(165,59,255,.45)" },
  green: { main: "#3BFF72", dim: "rgba(59,255,114,.45)" },
  cyan: { main: "#3BD8FF", dim: "rgba(59,216,255,.45)" },
  red: { main: "#FF0004", dim: "rgba(255,0,4,.45)" },
  white: { main: "#FFFFFF", dim: "rgba(255,255,255,.40)" },
};

// ───────── hint helper (320×240 사이즈 전용, 텍스트만) ─────────
// 글러브 화면은 좁아서 다른 디바이스의 BottomHint 같은 박스/배경/HINT 라벨을
// 모두 떼고 본문 텍스트만 깔끔하게 표시한다.
function GloveHintMini({ children, lang = "ko" }) {
  const EN = lang === "en";
  return (
    <div
      style={{
        position: "absolute",
        left: 18,
        right: 18,
        top: 183,
        height: 20,
        zIndex: 36,
        textAlign: "center",
        fontFamily: EN
          ? "'Chakra Petch',sans-serif"
          : "'Noto Sans KR',sans-serif",
        fontWeight: 500,
        fontSize: 13,
        color: "#fff",
        letterSpacing: ".02em",
        lineHeight: 1.2,
      }}
    >
      {children}
    </div>
  );
}

// ───────── iconography ─────────
// 술래 (tagger) 상태에서 하트는 idle/blink/hold 모두 동일한 크기·위치.
// 이 상수가 그 단일 소스. 변경 시 세 상태가 함께 따라간다.
const TAGGER_HEART = { w: 110, h: 92, top: (240 - 92) / 2 };

function HeartIcon({ color = "#FFFFFF", w = 130, h = 110, empty = false, emphasis = false }) {
  const HEART_D = `M100.5 162
           C 78 142, 50 122, 30 100
           C 10 78, 4 56, 14 36
           C 24 16, 50 8, 72 16
           C 86 21, 96 32, 100.5 44
           C 105 32, 115 21, 129 16
           C 151 8, 177 16, 187 36
           C 197 56, 191 78, 171 100
           C 151 122, 123 142, 100.5 162 Z`;
  if (empty) {
    return (
      <svg
        viewBox="0 0 201 167"
        width={w}
        height={h}
        style={{ display: "block" }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill="#1a1a1a"
          fillOpacity="0.55"
          stroke="#6A6A6A"
          strokeWidth="3"
          strokeDasharray="6 4"
          strokeLinejoin="round"
          d={HEART_D}
        />
        <line
          x1="56"
          y1="78"
          x2="145"
          y2="78"
          stroke="#5A5A5A"
          strokeWidth="1"
          strokeDasharray="2 4"
          opacity="0.6"
        />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 201 167"
      width={w}
      height={h}
      style={{ display: "block", filter: `drop-shadow(0 0 ${emphasis ? 10 : 5}px ${color})` }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fill={color}
        fillOpacity={emphasis ? "0.38" : "0.18"}
        stroke={color}
        strokeWidth={emphasis ? "5" : "4"}
        strokeLinejoin="round"
        d={HEART_D}
      />
      <path
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        opacity={emphasis ? "0.82" : "0.5"}
        d="M 88 38 C 96 42, 100.5 50, 100.5 58"
      />
    </svg>
  );
}

// AltarBeckonIcon — "제단으로 가라" 픽토그램.
// 위쪽에서 내려오는 3개의 chevron 화살표 + 발광하는 제단 단상 + 중앙 룬.
function AltarBeckonIcon({ color = "#A53BFF", w = 130, h = 110 }) {
  return (
    <svg
      viewBox="0 0 201 167"
      width={w}
      height={h}
      style={{ display: "block", filter: `drop-shadow(0 0 5px ${color})` }}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* 상단 chevron 화살표 3개 (제단을 가리킴) */}
      {[0, 1, 2].map((i) => (
        <polyline
          key={i}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.4 + i * 0.2}
          points={`72,${10 + i * 14} 100.5,${28 + i * 14} 129,${10 + i * 14}`}
        />
      ))}

      {/* 제단 상판 (top slab) */}
      <polygon
        fill={color}
        fillOpacity="0.22"
        stroke={color}
        strokeWidth="3"
        strokeLinejoin="round"
        points="46,86 155,86 175,100 26,100"
      />
      {/* 제단 측면 (perspective) */}
      <polygon
        fill={color}
        fillOpacity="0.10"
        stroke={color}
        strokeWidth="3"
        strokeLinejoin="round"
        points="26,100 175,100 165,150 36,150"
      />

      {/* 중앙 룬 (다이아몬드 + 점) */}
      <polygon
        fill={color}
        fillOpacity="0.6"
        stroke={color}
        strokeWidth="2"
        points="100.5,72 110,82 100.5,92 91,82"
      />
      <circle cx="100.5" cy="82" r="2.2" fill="#fff" />

      {/* 측면 빛줄기 (제단 좌우) */}
      <line
        x1="20"
        y1="78"
        x2="42"
        y2="92"
        stroke={color}
        strokeWidth="1.5"
        strokeDasharray="3 3"
        opacity="0.7"
      />
      <line
        x1="181"
        y1="78"
        x2="159"
        y2="92"
        stroke={color}
        strokeWidth="1.5"
        strokeDasharray="3 3"
        opacity="0.7"
      />
    </svg>
  );
}

function BatteryRow({
  color = "#3BFF72",
  count = 4,
  w = 264,
  h = 86,
  filledLevel = 1.0,
  cellW = 48,
  cellH = 76,
  capW = 16,
  capH = 6,
}) {
  const fillW = cellW * 0.625,
    fillH = cellH * 0.62;
  const total = cellH + capH;
  const gap = (w - cellW * count) / (count + 1);
  const top = (h - total) / 2;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={w}
      height={h}
      style={{ display: "block", filter: `drop-shadow(0 0 3px ${color})` }}
      xmlns="http://www.w3.org/2000/svg"
    >
      {Array.from({ length: count }).map((_, i) => {
        const cx = gap + i * (cellW + gap);
        const bodyY = top + capH;
        const capX = cx + (cellW - capW) / 2;
        const fillX = cx + (cellW - fillW) / 2;
        const fillY = bodyY + (cellH - fillH) / 2;
        return (
          <g key={i}>
            <rect x={capX} y={top} width={capW} height={capH} fill={color} />
            <rect
              x={cx}
              y={bodyY}
              width={cellW}
              height={cellH}
              fill={color}
              fillOpacity="0.08"
              stroke={color}
              strokeWidth="1.5"
            />
            {i / count < filledLevel && (
              <rect
                x={fillX}
                y={fillY}
                width={fillW}
                height={fillH}
                fill={color}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

// ───────── battery held display (생존자 소지 배터리 N/4) ─────────
// FSM 외부의 정적 number 슬롯. 같은 패턴 = ItemBox.OpenedContent:
//   1. exporter 가 invisible <span>.textContent 를 0..4 로 순회하며 set
//   2. MutationObserver 가 count state 갱신 → BatteryRow 재렌더
//   3. window.__nx_count_ready = true 로 다음 캡처 트리거
// 결과: Nextion 측에서 0~4 변형을 Picture pic 으로 swap.
function BatteryHeldDisplay({
  color,
  exportName,
  w = 264,
  h = 86,
  cellW,
  cellH,
  capW,
  capH,
  initialCount = 4,
}) {
  const [count, setCount] = React.useState(initialCount);
  const numRef = React.useRef(null);

  // playground 슬라이더 → prop 변경 시 내부 state 동기화.
  // exporter 는 textContent 를 직접 set 하므로 MutationObserver 가 처리한다.
  React.useEffect(() => {
    setCount(initialCount);
  }, [initialCount]);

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

  React.useEffect(() => {
    window.__nx_count_ready = true;
  });

  const filledLevel = Math.min(4, Math.max(0, count)) / 4;

  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <BatteryRow
        color={color}
        count={4}
        w={w}
        h={h}
        cellW={cellW}
        cellH={cellH}
        capW={capW}
        capH={capH}
        filledLevel={filledLevel}
      />
      {/* number-static crop target — 보이지 않지만 BatteryRow 영역과 동일한
          bbox 를 차지해서 exporter 가 이 영역만 잘라 jpg 로 저장한다. */}
      <span
        ref={numRef}
        data-nx-export="number-static"
        data-nx-name={exportName}
        data-nx-number-min="0"
        data-nx-number-max="4"
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0,
          color: "transparent",
          fontSize: 1,
          pointerEvents: "none",
        }}
      >
        {count}
      </span>
    </div>
  );
}

// ───────── result banner (승/패 표시 전용) ─────────
// {tagger,player}-{win,lose} 4개 상태에서 사용. 짧은 배너 후 SHOW_RESULT
// 이벤트로 통계 화면으로 전환된다.
function GloveResultBanner({ title, sub, color, alert, en }) {
  return (
    <div
      className={`result-panel-flash ${alert ? "alert-shake-once" : ""}`}
      style={{
        position: "absolute",
        inset: 0,
        background: alert
          ? "#A80606"
          : `radial-gradient(circle at 50% 45%, ${color}33 0%, #000 72%)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        zIndex: 30,
      }}
    >
      <div
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: "var(--fs-meta)",
          letterSpacing: ".4em",
          color: alert ? "rgba(255,255,255,.7)" : color,
        }}
      >
        {en ? "RESULT" : "RESULT · 결과"}
      </div>
      <div className="result-slam">
        <GlitchText
          size={36}
          split={2}
          color={alert ? "#fff" : color}
          style={{
            letterSpacing: ".04em",
            textShadow: alert ? "none" : `0 0 8px ${color}66`,
            textAlign: "center",
          }}
        >
          {title}
        </GlitchText>
      </div>
      <div
        className="anim-fade-up"
        style={{
          fontFamily: en
            ? "'Chakra Petch',sans-serif"
            : "'Noto Sans KR',sans-serif",
          fontWeight: 700,
          fontSize: 14,
          color: "#fff",
          animationDelay: ".3s",
        }}
      >
        {sub}
      </div>
    </div>
  );
}

// ───────── stats screen (게임 통계 전용) ─────────
// {tagger,player}-result 2개 상태. 역할별 스탯 그리드.
//   tagger  : level / lives taken / touches
//   player: level / lives gained / lives lost / boxes opened / boxes fixed / touches
// 통계 값은 정적 placeholder. MCU 측에서 number widget 으로 오버레이하거나
// 추후 dynamic slot 으로 분리 가능.
// ───────── skull icon (생존자 빼앗긴 생명 — "사망" 의미) ─────────
function SkullIcon({ color = "#FF0004", w = 14, h = 12 }) {
  return (
    <svg
      viewBox="0 0 100 90"
      width={w}
      height={h}
      style={{ display: "block", filter: `drop-shadow(0 0 3px ${color})` }}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* 두개골 + 턱 (이빨 노치 포함) */}
      <path
        fill={color}
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
        d="M50 6
           C 18 6, 10 38, 18 60
           C 22 68, 28 70, 28 80
           L 36 80 L 36 72 L 44 72 L 44 80 L 56 80 L 56 72 L 64 72 L 64 80 L 72 80
           C 72 70, 78 68, 82 60
           C 90 38, 82 6, 50 6 Z"
      />
      {/* 눈구멍 */}
      <ellipse cx="34" cy="44" rx="11" ry="13" fill="#000" />
      <ellipse cx="66" cy="44" rx="11" ry="13" fill="#000" />
      {/* 코 (역삼각형) */}
      <polygon points="50,56 44,68 56,68" fill="#000" />
    </svg>
  );
}

// 단일 배터리 셀 — BatteryRow 의 한 칸을 떼어낸 버전.
function BatteryIcon({ color, w = 18, h = 30 }) {
  const capH = 3;
  const cellH = h - capH;
  const capW = w * 0.45;
  const fillW = w * 0.6;
  const fillH = cellH * 0.62;
  const capX = (w - capW) / 2;
  const fillX = (w - fillW) / 2;
  const fillY = capH + (cellH - fillH) / 2;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={w}
      height={h}
      style={{
        display: "block",
        filter: `drop-shadow(0 0 3px ${color})`,
      }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x={capX} y={0} width={capW} height={capH} fill={color} />
      <rect
        x={0}
        y={capH}
        width={w}
        height={cellH}
        fill={color}
        fillOpacity="0.08"
        stroke={color}
        strokeWidth="1.5"
      />
      <rect x={fillX} y={fillY} width={fillW} height={fillH} fill={color} />
    </svg>
  );
}

// ───────── stat visualizers (사진 촬영용 큰 픽토그램) ─────────
// 멀리서도 한눈에 들어오게 글자 대신 아이콘으로 카운트 표현.
// IconGrid: 카운트가 적으면 "행/열 축소 + 아이콘 확대" 자동 적용.
//   - rows × cols 는 max 한도. 카운트 N <= cols → 1행 큰 아이콘.
//   - 카운트가 max 행/열 한도를 채우면 base 사이즈 그대로.
//   - 한 행에서 cols 가 많아 가로가 부족하면 step 이 줄며 겹쳐 배치.
//   - 빈 칸은 그리지 않음 (요구사항).
//   - 컨테이너 높이는 max 그리드 기준으로 고정 → 적은 카운트일 때
//     세로 중앙 정렬을 위해 상단 패딩 자동 추가.
function IconGrid({
  Icon,
  count,
  rows: maxRows,
  cols: maxCols,
  color,
  w: baseW,
  h: baseH,
  rowGap = 2,
  containerW = 156,
  maxScale = 3, // base 의 최대 N 배까지 확대
  centerVertical = true,
}) {
  const containerH = maxRows * (baseH + rowGap);
  const N = Math.max(0, Math.min(maxRows * maxCols, count));

  if (N === 0) {
    return (
      <div
        style={{ position: "relative", width: containerW, height: containerH }}
      />
    );
  }

  // 효과적 행/열: 카운트가 한 행에 들어가면 1행, 아니면 최대한 균등 분배
  let effectiveCols, effectiveRows;
  if (N <= maxCols) {
    effectiveCols = N;
    effectiveRows = 1;
  } else {
    effectiveRows = Math.min(maxRows, Math.ceil(N / maxCols));
    effectiveCols = Math.ceil(N / effectiveRows);
  }

  // 셀 크기로 아이콘 크기 산출 (aspect 유지, maxScale 까지 확대)
  const cellH = containerH / effectiveRows;
  const cellW = containerW / effectiveCols;
  const aspect = baseW / baseH;

  let h = Math.min(cellH - rowGap, baseH * maxScale);
  let w = h * aspect;
  if (w > cellW * 0.95) {
    w = Math.min(cellW * 0.95, baseW * maxScale);
    h = w / aspect;
  }
  if (h < baseH) {
    h = baseH;
    w = baseW;
  }

  const rowH = h + rowGap;
  const step =
    effectiveCols > 1 ? Math.min(w, (containerW - w) / (effectiveCols - 1)) : 0;

  // 가로 좌측 정렬, 세로 위쪽 정렬.
  const offsetX = 0;
  const offsetY = 0;

  return (
    <div
      style={{ position: "relative", width: containerW, height: containerH }}
    >
      {Array.from({ length: N }).map((_, i) => {
        const r = Math.floor(i / effectiveCols);
        const c = i % effectiveCols;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: offsetX + c * step,
              top: offsetY + r * rowH,
              zIndex: c,
            }}
          >
            <Icon color={color} w={w} h={h} />
          </div>
        );
      })}
    </div>
  );
}

// ───────── big level display (좌측 핵심 — 사진 잘 보이게) ─────────
function BigLevel({ value, color }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
      }}
    >
      <div
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: ".5em",
          color,
          textShadow: `0 0 6px ${color}66`,
          paddingLeft: ".5em" /* letter-spacing 균형 */,
        }}
      >
        LEVEL
      </div>
      <div
        style={{
          fontFamily: "'Major Mono Display', monospace",
          fontSize: 80,
          fontWeight: 400,
          lineHeight: 0.9,
          color: "#fff",
          textShadow: `0 0 14px ${color}cc, 0 0 4px ${color}, 0 0 2px #fff`,
          letterSpacing: "-.04em",
        }}
      >
        {value}
      </div>
    </div>
  );
}

// ───────── stat block (우측 카운터 한 줄) ─────────
// ───────── number wrapper (exporter 0..max 변형 캡처) ─────────
// 보이지 않는 <span data-nx-export={type}> 이 부모 bbox 를 덮고,
// exporter 가 textContent 를 0..max 로 set 하면 MutationObserver 가 React
// state 를 갱신해 children 이 새 값으로 재렌더된다.
//   type="number-static" → 모든 값 변형을 jpg 로 enumerate
//   type="number"        → dynamic number 슬롯 (Nextion 측 widget 으로 swap)
// children 은 render prop: (count) => JSX
function NumStat({
  type = "number-static",
  name,
  min,
  max,
  pad,
  initial,
  padBottom = 0,
  className,
  containerStyle,
  children,
}) {
  const [count, setCount] = React.useState(initial);
  const numRef = React.useRef(null);

  React.useEffect(() => {
    setCount(initial);
  }, [initial]);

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

  React.useEffect(() => {
    window.__nx_count_ready = true;
  });

  const tagAttrs = {
    "data-nx-export": type,
    "data-nx-name": name,
    "data-nx-number-min": String(min),
    "data-nx-number-max": String(max),
  };
  if (pad != null) tagAttrs["data-nx-number-pad"] = String(pad);

  return (
    <div
      className={className}
      style={{
        position: "relative",
        paddingBottom: padBottom,
        ...containerStyle,
      }}
    >
      {typeof children === "function" ? children(count) : children}
      <span
        ref={numRef}
        {...tagAttrs}
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0,
          color: "transparent",
          fontSize: 1,
          pointerEvents: "none",
        }}
      >
        {count}
      </span>
    </div>
  );
}

function StatBlock({ label, en, children }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      <div
        style={{
          height: 18,
          overflow: "hidden",
          fontFamily: en
            ? "'Chakra Petch',sans-serif"
            : "'Noto Sans KR',sans-serif",
          fontWeight: 700,
          fontSize: 13,
          color: "rgba(255,255,255,.92)",
          letterSpacing: en ? ".1em" : ".04em",
          textTransform: en ? "uppercase" : "none",
        }}
      >
        {label}
      </div>
      {children}
    </div>
  );
}

function GloveStatsScreen({
  color,
  en,
  role,
  level = 7,
  livesTaken = 6, // 술래: 빼앗은 생명 (0~30)
  livesLost = 2, // 생존자: 빼앗긴 생명 (0~30)
  batteriesGained = 4, // 생존자: 얻은 배터리 (0~20)
}) {
  const isTagger = role === "tagger";

  // 그리드 레이아웃 (rows × cols).
  // tagger lives taken 0~30 → 5 rows × 6 cols
  // survivor lives lost 0~30 → 3 rows × 10 cols (해골)
  // survivor batteries  0~20 → 2 rows × 10 cols
  const LEVEL = String(level).padStart(2, "0");

  // 추출 슬롯 이름 — state-name 기반
  const stateName = isTagger ? "tagger-result" : "player-result";
  const baseName = `06_glove_${stateName}`;

  return (
    <div
      className="anim-slam"
      style={{
        position: "absolute",
        inset: 0,
        background: `radial-gradient(circle at 28% 55%, ${color}33 0%, #000 72%)`,
        zIndex: 30,
      }}
    >
      {/* 좌·우 분리선 */}
      <div
        style={{
          position: "absolute",
          top: 36,
          bottom: 8,
          left: 142,
          width: 1,
          background: `linear-gradient(180deg, transparent 0%, ${color}88 20%, ${color}88 80%, transparent 100%)`,
        }}
      />

      {/* 좌측: 거대 LEVEL — data-nx-export="number" 태그.
          bbox 는 LEVEL 라벨 + 숫자를 모두 포함. observer 로 textContent
          변경 시 BigLevel 도 새 값으로 재렌더. */}
      <NumStat
        type="number"
        name={`${baseName}_level`}
        min={0}
        max={99}
        pad={2}
        initial={level}
        className="anim-fade-up"
        containerStyle={{
          position: "absolute",
          top: 36,
          bottom: 8,
          left: 0,
          width: 142,
          animationDelay: ".1s",
        }}
      >
        {(c) => (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <BigLevel value={String(c).padStart(2, "0")} color={color} />
          </div>
        )}
      </NumStat>

      {/* 우측: 시각 카운터 */}
      <div
        className="anim-fade-up"
        style={{
          position: "absolute",
          top: 36,
          bottom: 8,
          left: 152,
          right: 12,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-around",
          paddingLeft: 6,
          animationDelay: ".2s",
        }}
      >
        {isTagger ? (
          <NumStat
            name={`${baseName}_lives_taken`}
            min={0}
            max={30}
            initial={livesTaken}
          >
            {(c) => (
              <StatBlock label={en ? "Lives taken" : "빼앗은 생명"} en={en}>
                <IconGrid
                  Icon={HeartIcon}
                  count={c}
                  rows={5}
                  cols={6}
                  color={color}
                  w={22}
                  h={19}
                  rowGap={3}
                  containerW={156}
                />
              </StatBlock>
            )}
          </NumStat>
        ) : (
          <>
            <NumStat
              name={`${baseName}_lives_lost`}
              min={0}
              max={30}
              initial={livesLost}
            >
              {(c) => (
                <StatBlock label={en ? "Lives lost" : "빼앗긴 생명"} en={en}>
                  <IconGrid
                    Icon={SkullIcon}
                    count={c}
                    rows={3}
                    cols={10}
                    color="#FF4D4D"
                    w={14}
                    h={12}
                    rowGap={2}
                    containerW={156}
                  />
                </StatBlock>
              )}
            </NumStat>
            <NumStat
              name={`${baseName}_batteries_gained`}
              min={0}
              max={20}
              initial={batteriesGained}
              padBottom={20}
            >
              {(c) => (
                <StatBlock label={en ? "Batteries" : "얻은 배터리"} en={en}>
                  <IconGrid
                    Icon={BatteryIcon}
                    count={c}
                    rows={3}
                    cols={7}
                    color={color}
                    w={14}
                    h={20}
                    rowGap={2}
                    containerW={156}
                  />
                </StatBlock>
              )}
            </NumStat>
          </>
        )}
      </div>
    </div>
  );
}

// ───────── progress ribbon (slim, top of screen) ─────────
function GloveProgressRibbon({ pct, color }) {
  const filled = Math.round((320 * Math.min(100, Math.max(0, pct))) / 100);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        right: 0,
        height: 6,
        background: "rgba(255,255,255,.06)",
        borderBottom: `1px solid ${color}`,
        zIndex: 35,
      }}
    >
      <div
        style={{
          width: filled,
          height: "100%",
          background: color,
          boxShadow: `0 0 6px ${color}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 6,
          top: 8,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 9,
          color,
          letterSpacing: ".25em",
        }}
      >
        {pct}%
      </div>
    </div>
  );
}

// ───────── main ─────────
function Glove({
  state = "ready",
  reviveProgress = 52,
  batteryCount = 4,
  lang = "ko",
  id = "GL01",
  // 결과 통계 화면 (tagger-result / player-result) prop
  level = 7,
  livesTaken = 6, // 술래: 빼앗은 생명 (0~30)
  livesLost = 2, // 생존자: 빼앗긴 생명 (0~30)
  batteriesGained = 4, // 생존자: 얻은 배터리 (0~20)
}) {
  const EN = lang === "en";

  // Role → variant mapping for Screen shell + role color.
  // revival 는 cyan (CyberFrame 에 추가된 신규 variant) — tagger 의 violet 와
  // 구분되는 "spectator/data echo" 톤.
  const variant = state.startsWith("tagger")
    ? "violet"
    : state.startsWith("player")
      ? "green"
      : state.startsWith("revival")
        ? "cyan"
        : "red"; // ready

  const roleColor = GLOVE_COLORS[variant].main;

  return (
    <Screen
      w={320}
      h={240}
      variant={variant}
      intensity="light"
      crash="subtle"
      decor="off"
    >
      {/* 320×240 규칙: 좌상단 디바이스 이름택 미표시 (공간 절약). */}

      {/* ───────── READY ───────── */}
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
              top: 66,
              left: 0,
              width: "100%",
              textAlign: "center",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "var(--fs-section-label)",
              color: "var(--screen-section-red)",
              letterSpacing: ".4em",
              textTransform: "uppercase",
              height: 20,
            }}
          >
            {EN ? "EXPLORING" : "맵 탐색"}
          </div>

          <div
            style={{
              position: "absolute",
              top: 104,
              left: 24,
              width: 272,
              textAlign: "center",
              fontFamily: EN
                ? "'Chakra Petch',sans-serif"
                : "'Noto Sans KR',sans-serif",
              fontWeight: 700,
              fontSize: 14,
              color: "#fff",
              lineHeight: 1.4,
              height: 46,
            }}
          >
            {EN ? (
              <>
                Tagger has not been chosen yet.
                <br />
                Please explore the map thoroughly.
              </>
            ) : (
              <>
                술래가 아직 결정되지 않았습니다.
                <br />
                맵을 꼼꼼히 탐색해주세요.
              </>
            )}
          </div>
        </div>
      )}

      {/* ───────── TAGGER · IDLE ───────── */}
      {/* 술래 상태 3종 (idle/blink/hold) 의 하트는 사이즈·위치 고정.
          {@link TAGGER_HEART} */}
      {state === "tagger-idle" && (
        <div
          key="tagger-idle"
          className="anim-slam"
          style={{ position: "absolute", inset: 0 }}
        >
          <div
            style={{
              position: "absolute",
              top: TAGGER_HEART.top,
              left: 0,
              width: "100%",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <HeartIcon empty w={TAGGER_HEART.w} h={TAGGER_HEART.h} />
          </div>
        </div>
      )}

      {/* ───────── TAGGER · BLINK ───────── */}
      {state === "tagger-blink" && (
        <div
          key="tagger-blink"
          className="anim-slam"
          style={{ position: "absolute", inset: 0 }}
        >
          <div
            className="ambient-glow-violet"
            style={{
              position: "absolute",
              top: TAGGER_HEART.top,
              left: 0,
              width: "100%",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <AltarBeckonIcon
              color={roleColor}
              w={TAGGER_HEART.w}
              h={TAGGER_HEART.h}
            />
          </div>
          <GloveHintMini lang={lang}>
            {EN
              ? "Tag the altar to activate."
              : "제단에 태그하여 글러브를 활성화"}
          </GloveHintMini>
        </div>
      )}

      {/* ───────── TAGGER · HOLD ───────── */}
      {state === "tagger-hold" && (
        <div
          key="tagger-hold"
          className="anim-slam"
          style={{ position: "absolute", inset: 0 }}
        >
          <div
            className="ambient-glow-violet"
            style={{
              position: "absolute",
              top: TAGGER_HEART.top,
              left: 0,
              width: "100%",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <HeartIcon
              color="#C95CFF"
              w={TAGGER_HEART.w}
              h={TAGGER_HEART.h}
              emphasis
            />
          </div>
          <GloveHintMini lang={lang}>
            {EN
              ? "Sacrifice a life to take it back."
              : "생명을 바쳐야 다시 빼앗을 수 있습니다"}
          </GloveHintMini>
        </div>
      )}

      {/* ───────── TAGGER · CATCHE (full-bleed) ───────── */}
      {state === "tagger-catche" && (
        <div
          key="tagger-catche"
          className="anim-slam"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 40,
            background:
              "radial-gradient(circle at 30% 40%, #A53BFF 0%, #000 70%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 9,
              color: roleColor,
              letterSpacing: ".4em",
              opacity: 0.8,
            }}
          >
            0xCATCHE · LIFE_TAKEN
          </div>
          <GlitchText
            size={32}
            split={3}
            color="#fff"
            style={{
              letterSpacing: ".06em",
              textShadow: "0 0 10px rgba(165,59,255,.6)",
            }}
          >
            {EN ? "CAPTURED" : "포획"}
          </GlitchText>
          <div
            style={{
              fontFamily: EN
                ? "'Chakra Petch',sans-serif"
                : "'Noto Sans KR',sans-serif",
              fontWeight: 700,
              fontSize: 12,
              color: "#fff",
              opacity: 0.85,
            }}
          >
            {EN ? "Life transferring.." : "생명을 빼앗고 있습니다.."}
          </div>
        </div>
      )}

      {/* ───────── SURVIVAL · IDLE ───────── */}
      {state === "player-idle" && (
        <div
          key="player-idle"
          className="anim-slam"
          style={{ position: "absolute", inset: 0 }}
        >
          <div
            className="ambient-glow-green"
            style={{
              position: "absolute",
              top: 74,
              left: 0,
              width: "100%",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <BatteryHeldDisplay
              color={roleColor}
              w={264}
              h={86}
              exportName="06_glove_player-idle_battery_count"
              initialCount={batteryCount}
            />
          </div>
          <GloveHintMini lang={lang}>
            {EN ? "Hide. Survive. Escape.." : "숨고, 도망치고, 탈출하세요.."}
          </GloveHintMini>
        </div>
      )}

      {/* ───────── GHOST · IDLE ─────────
          못쓰는 배터리 + 디지털 크래시 + 경고창. 아래에 단순 선형 게이지. */}
      {state === "revival-idle" &&
        (() => {
          const cols = 32,
            rows = 8;
          const rand = (n) => {
            const t = Math.sin(7 + n * 12.9898) * 43758.5453;
            return t - Math.floor(t);
          };
          return (
            <div
              key="revival-idle"
              className="anim-slam"
              style={{ position: "absolute", inset: 0 }}
            >
              {/* battery + glitch crash zone — player-idle 와 동일한 top:74 */}
              <div
                style={{
                  position: "absolute",
                  top: 74,
                  left: 24,
                  right: 24,
                  height: 86,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <BatteryHeldDisplay
                    color={roleColor}
                    w={264}
                    h={86}
                    exportName="06_glove_revival-idle_battery_count"
                    initialCount={batteryCount}
                  />
                </div>

                {/* digital crash — 못쓰는 배터리 표현 (강도↑) */}
                <svg
                  viewBox={`0 0 ${cols * 8} ${rows * 8}`}
                  preserveAspectRatio="none"
                  width="100%"
                  height="100%"
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "block",
                    opacity: 0.65,
                    mixBlendMode: "screen",
                    pointerEvents: "none",
                  }}
                >
                  {Array.from({ length: cols * rows }).map((_, i) => {
                    const r = rand(i);
                    if (r < 0.65) return null;
                    const cc = i % cols,
                      rr = Math.floor(i / cols);
                    const fill =
                      r > 0.92 ? "#FF0004" : r > 0.84 ? "#fff" : roleColor;
                    const op = 0.55 + rand(i * 1.7) * 0.4;
                    return (
                      <rect
                        key={i}
                        x={cc * 8}
                        y={rr * 8}
                        width="6"
                        height="6"
                        fill={fill}
                        fillOpacity={op}
                      />
                    );
                  })}
                </svg>

                {/* corner error tags */}
                <div
                  style={{
                    position: "absolute",
                    top: 4,
                    left: 4,
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 8,
                    color: "#FF0004",
                    letterSpacing: ".25em",
                    textShadow: "0 0 3px rgba(0,0,0,.9)",
                    zIndex: 4,
                  }}
                >
                  0xDEAD
                </div>
                <div
                  style={{
                    position: "absolute",
                    bottom: 4,
                    right: 4,
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 8,
                    color: "#fff",
                    letterSpacing: ".25em",
                    textShadow: "0 0 3px rgba(0,0,0,.9)",
                    zIndex: 4,
                  }}
                >
                  BUF · CORRUPT
                </div>
              </div>

              {/* warning popup — 배터리 중앙에 1개 (battery top:74 + center) */}
              <div
                style={{
                  position: "absolute",
                  top: 106,
                  left: "50%",
                  transform: "translateX(-50%) rotate(-3deg)",
                  padding: "4px 12px",
                  background: "#0A3D62",
                  border: `1px solid ${GLOVE_COLORS.cyan.main}`,
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: ".25em",
                  color: "#fff",
                  boxShadow: `0 0 10px ${GLOVE_COLORS.cyan.dim}`,
                  zIndex: 6,
                  whiteSpace: "nowrap",
                }}
              >
                ⚠ CELL · DEAD
              </div>

              {/* progress bar — 배터리 위로 이동 (게이지/배터리 위치 swap)
                  data-nx-gauge: exporter 가 base 캡처 시 fill 을 0% 로 강제하고
                  full 100% sprite 를 fill rect 만 따로 떠낸다 (Nextion xpic 동적 크롭용). */}
              <div
                data-nx-gauge="revival-idle"
                style={{
                  position: "absolute",
                  top: 38,
                  left: 24,
                  right: 24,
                  height: 18,
                  border: `1px solid ${roleColor}`,
                  background: "rgba(0,0,0,.6)",
                  boxShadow: `0 0 6px ${GLOVE_COLORS.cyan.dim}, inset 0 0 4px ${GLOVE_COLORS.cyan.dim}`,
                  padding: 2,
                }}
              >
                <div
                  data-nx-gauge-fill
                  style={{
                    width: `${Math.max(0, Math.min(100, reviveProgress))}%`,
                    height: "100%",
                    background: roleColor,
                    boxShadow: `0 0 6px ${roleColor}`,
                  }}
                />
              </div>

              <GloveHintMini lang={lang}>
                {EN
                  ? "Find a survivor. Scan their sensor."
                  : "생존자를 찾아 센서를 인식하세요"}
              </GloveHintMini>
            </div>
          );
        })()}

      {/* ───────── GHOST · CONNECT ───────── */}
      {state === "revival-connect" && (
        <div
          key="revival-connect"
          className="anim-slam"
          style={{ position: "absolute", inset: 0 }}
        >
          <GloveProgressRibbon pct={reviveProgress} color={roleColor} />
          {/* faint underlay */}
          <div
            style={{
              position: "absolute",
              top: 68,
              left: 0,
              width: "100%",
              display: "flex",
              justifyContent: "center",
              opacity: 0.35,
            }}
          >
            <BatteryRow
              color={roleColor}
              w={264}
              h={86}
              filledLevel={reviveProgress / 100}
            />
          </div>
          {/* dialog box */}
          <div
            className="result-slam"
            style={{
              position: "absolute",
              top: 27,
              left: 22,
              right: 22,
              background: "rgba(0,0,0,.92)",
              border: `2px solid ${roleColor}`,
              boxShadow: `0 0 8px ${GLOVE_COLORS.cyan.dim}, inset 0 0 6px ${GLOVE_COLORS.cyan.dim}`,
              padding: "14px 14px 16px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
              zIndex: 38,
              height: 163,
            }}
          >
            {[
              { t: -3, l: -3, bt: 1, bl: 1 },
              { t: -3, r: -3, bt: 1, br: 1 },
              { b: -3, l: -3, bb: 1, bl: 1 },
              { b: -3, r: -3, bb: 1, br: 1 },
            ].map((p, i) => (
              <span
                key={i}
                style={{
                  position: "absolute",
                  width: 8,
                  height: 8,
                  top: p.t,
                  bottom: p.b,
                  left: p.l,
                  right: p.r,
                  borderTop: p.bt ? `2px solid ${roleColor}` : undefined,
                  borderBottom: p.bb ? `2px solid ${roleColor}` : undefined,
                  borderLeft: p.bl ? `2px solid ${roleColor}` : undefined,
                  borderRight: p.br ? `2px solid ${roleColor}` : undefined,
                }}
              />
            ))}
            {/* high-five icon — 손바닥 두 개가 마주치는 사이버 픽토그램 */}
            <svg
              viewBox="0 0 180 100"
              width={96}
              height={54}
              style={{
                display: "block",
                filter: `drop-shadow(0 0 6px ${roleColor})`,
              }}
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* 충돌 광선 — 12 방향 */}
              {Array.from({ length: 12 }).map((_, i) => {
                const a = (i * 30 * Math.PI) / 180;
                const r1 = 22,
                  r2 = 32;
                return (
                  <line
                    key={i}
                    x1={90 + Math.cos(a) * r1}
                    y1={50 + Math.sin(a) * r1}
                    x2={90 + Math.cos(a) * r2}
                    y2={50 + Math.sin(a) * r2}
                    stroke={roleColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.7"
                  />
                );
              })}
              {/* 중앙 충돌 스파크 */}
              <circle cx="90" cy="50" r="9" fill={roleColor} opacity="0.45" />
              <circle cx="90" cy="50" r="4.5" fill="#fff" opacity="0.95" />

              {/* 왼쪽 손 — 30° 기울임 */}
              <g transform="rotate(-25 90 50)">
                {/* 손바닥 */}
                <rect
                  x="20"
                  y="38"
                  width="44"
                  height="36"
                  rx="8"
                  fill={`${roleColor}26`}
                  stroke={roleColor}
                  strokeWidth="2.5"
                />
                {/* 손가락 4개 */}
                <rect
                  x="22"
                  y="14"
                  width="9"
                  height="28"
                  rx="4"
                  fill={`${roleColor}26`}
                  stroke={roleColor}
                  strokeWidth="2.5"
                />
                <rect
                  x="33"
                  y="8"
                  width="9"
                  height="34"
                  rx="4"
                  fill={`${roleColor}26`}
                  stroke={roleColor}
                  strokeWidth="2.5"
                />
                <rect
                  x="44"
                  y="8"
                  width="9"
                  height="34"
                  rx="4"
                  fill={`${roleColor}26`}
                  stroke={roleColor}
                  strokeWidth="2.5"
                />
                <rect
                  x="55"
                  y="14"
                  width="9"
                  height="28"
                  rx="4"
                  fill={`${roleColor}26`}
                  stroke={roleColor}
                  strokeWidth="2.5"
                />
                {/* 엄지 (옆으로) */}
                <rect
                  x="60"
                  y="48"
                  width="20"
                  height="10"
                  rx="5"
                  fill={`${roleColor}26`}
                  stroke={roleColor}
                  strokeWidth="2.5"
                />
              </g>

              {/* 오른쪽 손 — 좌우반전 */}
              <g transform="translate(180 0) scale(-1 1) rotate(-25 90 50)">
                <rect
                  x="20"
                  y="38"
                  width="44"
                  height="36"
                  rx="8"
                  fill={`${roleColor}26`}
                  stroke={roleColor}
                  strokeWidth="2.5"
                />
                <rect
                  x="22"
                  y="14"
                  width="9"
                  height="28"
                  rx="4"
                  fill={`${roleColor}26`}
                  stroke={roleColor}
                  strokeWidth="2.5"
                />
                <rect
                  x="33"
                  y="8"
                  width="9"
                  height="34"
                  rx="4"
                  fill={`${roleColor}26`}
                  stroke={roleColor}
                  strokeWidth="2.5"
                />
                <rect
                  x="44"
                  y="8"
                  width="9"
                  height="34"
                  rx="4"
                  fill={`${roleColor}26`}
                  stroke={roleColor}
                  strokeWidth="2.5"
                />
                <rect
                  x="55"
                  y="14"
                  width="9"
                  height="28"
                  rx="4"
                  fill={`${roleColor}26`}
                  stroke={roleColor}
                  strokeWidth="2.5"
                />
                <rect
                  x="60"
                  y="48"
                  width="20"
                  height="10"
                  rx="5"
                  fill={`${roleColor}26`}
                  stroke={roleColor}
                  strokeWidth="2.5"
                />
              </g>
            </svg>

            {/* 텍스트를 아이콘에서 4px 내림 (컨택 성공 + 팁) */}
            <div style={{ height: 4 }} />

            <GlitchText
              size={22}
              split={1.4}
              color="#fff"
              style={{
                letterSpacing: ".05em",
                textShadow: `0 0 6px ${GLOVE_COLORS.cyan.dim}`,
              }}
            >
              {EN ? "CONNECTED" : "컨택 성공"}
            </GlitchText>
            <div
              style={{
                fontFamily: EN
                  ? "'Chakra Petch',sans-serif"
                  : "'Noto Sans KR',sans-serif",
                fontWeight: 500,
                fontSize: 12,
                color: "#fff",
                textAlign: "center",
              }}
            >
              {EN
                ? "Revive cooldown decreasing."
                : "부활 대기시간이 감소합니다"}
            </div>
          </div>
        </div>
      )}

      {/* ───────── GHOST · REVIVE ───────── */}
      {state === "revival-revive" && (
        <div
          key="revival-revive"
          className="anim-slam"
          style={{ position: "absolute", inset: 0 }}
        >
          <GloveProgressRibbon pct={100} color={roleColor} />
          <div
            style={{
              position: "absolute",
              top: 38,
              left: 24,
              right: 24,
              height: 18,
              border: `1px solid ${roleColor}`,
              background: "rgba(0,0,0,.6)",
              boxShadow: `0 0 6px ${GLOVE_COLORS.cyan.dim}, inset 0 0 4px ${GLOVE_COLORS.cyan.dim}`,
              padding: 2,
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                background: roleColor,
                boxShadow: `0 0 6px ${roleColor}`,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                paddingTop: 1,
              }}
            >
              <GlitchText
                size={12}
                split={1.4}
                color="#000"
                style={{
                  letterSpacing: ".06em",
                  fontWeight: 700,
                }}
              >
                {EN ? "REVIVING" : "부활 대기중"}
              </GlitchText>
            </div>
          </div>
          <div
            className="ambient-glow-cyan"
            style={{
              position: "absolute",
              top: 74,
              left: 0,
              width: "100%",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <BatteryHeldDisplay
              color={roleColor}
              w={264}
              h={86}
              exportName="06_glove_revival-revive_battery_count"
              initialCount={batteryCount}
            />
          </div>
          <GloveHintMini lang={lang}>
            {EN
              ? "Stand by — returning to play soon."
              : "곧 생존자로 복귀합니다"}
          </GloveHintMini>
        </div>
      )}

      {/* ───────── RESULT BANNERS ──────��── */}
      {state === "tagger-win" && (
        <GloveResultBanner
          color="#A53BFF"
          title={EN ? "TAGGER WINS" : "술래 승리"}
          sub={EN ? "Regroup at altar" : "제단으로 모여주세요"}
          en={EN}
        />
      )}
      {state === "tagger-lose" && (
        <GloveResultBanner
          color="#fff"
          alert
          title={EN ? "TAGGER LOSE" : "술래 패배"}
          sub={EN ? "Regroup at altar" : "제단으로 모여주세요"}
          en={EN}
        />
      )}
      {state === "player-win" && (
        <GloveResultBanner
          color="#3BFF72"
          title={EN ? "SURVIVORS WIN" : "생존자 승리"}
          sub={EN ? "Regroup at altar" : "제단으로 모여주세요"}
          en={EN}
        />
      )}
      {state === "player-lose" && (
        <GloveResultBanner
          color="#fff"
          alert
          title={EN ? "SURVIVORS LOSE" : "생존자 패배"}
          sub={EN ? "Regroup at altar" : "제단으로 모여주세요"}
          en={EN}
        />
      )}

      {/* ───────── STATS SCREENS ─────────
          역할별 게임 통계. 결과 배너 다음 단계 화면. */}
      {state === "tagger-result" && (
        <GloveStatsScreen
          color="#A53BFF"
          en={EN}
          role="tagger"
          level={level}
          livesTaken={livesTaken}
        />
      )}
      {state === "player-result" && (
        <GloveStatsScreen
          color="#3BFF72"
          en={EN}
          role="player"
          level={level}
          livesLost={livesLost}
          batteriesGained={batteriesGained}
        />
      )}
    </Screen>
  );
}
window.Glove = Glove;
