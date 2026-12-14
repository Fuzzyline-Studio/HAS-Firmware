// NumSlot — Nextion-friendly fixed-width digit rail.
//
// 왜 필요한가: Nextion에서는 숫자를 문자열로 렌더링하는 대신
// 각 자릿수(0-9)마다 개별 이미지를 쓰는 경우가 많다. 값이 1 → 10 → 100으로
// 바뀌면 글리프 폭이 달라져 오른쪽/왼쪽 여백이 흔들리는데,
// 이 컴포넌트는 각 자릿수에 동일 크기 "슬롯"을 미리 예약해 두고
// 그 자리에 이미지(또는 텍스트 모킹)를 갈아끼는 방식으로 이 문제를 해결한다.
//
// 슬롯 규칙 (Nextion 리소스와 1:1):
//   - slotW × slotH 고정 (예 160×200)
//   - 각 슬롯의 원점(x,y)은 digits * slotW 간격으로 고정
//   - 값이 작으면 앞자리는 "blank" 이미지(투명 or "0") 또는 미표시
//   - align: "right"(카운터 기본) | "left" | "center"
//
// 실제 Nextion 구현에서는 <NumSlot> 좌표 그대로 Picture 컴포넌트를 깔고
// 코드상 `pic0.pic = digit_image_id` 로 이미지만 바꾸면 된다.

function NumSlot({
  value,
  digits = 2, // 슬롯 개수 (최대 자리수)
  slotW = 120, // 슬롯 폭
  slotH = 180, // 슬롯 높이
  gap = 0, // 슬롯 사이 간격
  color = "#fff",
  glow, // textShadow
  align = "right", // 'right' | 'left' | 'center' | 'center-shrink'
  valign = "center", // 'center' | 'bottom'
  halign = "center", // 'center' | 'left' | 'right'  — 슬롯 내부 글리프 수평 정렬
  blank = "hide", // 'hide' | 'zero' | 'dim'
  showGuides = false,
  style = {},
  digitStyle = {},
  slotBg = "transparent",
}) {
  const str = String(Math.max(0, Math.floor(Number(value) || 0)));
  const raw = str.split("");
  const totalW = digits * slotW + (digits - 1) * gap;
  const slotAlignY = valign === "bottom" ? "flex-end" : "center";
  const slotAlignX =
    halign === "left"
      ? "flex-start"
      : halign === "right"
        ? "flex-end"
        : "center";

  // center-shrink: rail 폭은 고정(Nextion 좌표 유지),
  // 값만큼 슬롯을 렌더해 rail 중앙에 배치한다.
  // digits=2 + "7" → 레일 중앙에 7 한 칸, digits=2 + "17" → 두 칸 꽉참.
  // Nextion 이식 시: 값 길이별로 Picture 위젯 그룹을
  // 미리 배치 좌표 테이블(len1=center, len2=left+right)로 갈아끼우면 됨.
  if (align === "center-shrink") {
    const usedW = raw.length * slotW + Math.max(0, raw.length - 1) * gap;
    return (
      <div
        style={{
          display: "inline-flex",
          width: totalW,
          height: slotH,
          justifyContent: "center",
          alignItems: "center",
          position: "relative",
          ...style,
        }}
      >
        {showGuides && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              outline: "1px dashed rgba(255,195,0,.25)",
              pointerEvents: "none",
            }}
          >
            <span
              style={{
                position: "absolute",
                top: 2,
                left: 4,
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 8,
                color: "rgba(255,195,0,.6)",
                letterSpacing: ".15em",
              }}
            >
              RAIL · {digits}D · SHRINK
            </span>
          </div>
        )}
        <div
          style={{ display: "inline-flex", gap, width: usedW, height: slotH }}
        >
          {raw.map((d, i) => (
            <div
              key={i}
              style={{
                position: "relative",
                width: slotW,
                height: slotH,
                background: slotBg,
                outline: showGuides
                  ? "1px dashed rgba(255,255,255,.28)"
                  : "none",
                display: "flex",
                alignItems: slotAlignY,
                justifyContent: slotAlignX,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  fontFamily: "'Chakra Petch', sans-serif",
                  fontWeight: 700,
                  fontSize: Math.round(slotH * 0.92),
                  color,
                  textShadow: glow,
                  letterSpacing: 0,
                  fontVariantNumeric: "tabular-nums",
                  ...digitStyle,
                }}
              >
                {d}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 슬롯 채우기
  let cells = [];
  if (align === "right") {
    const pad = Math.max(0, digits - raw.length);
    for (let i = 0; i < pad; i++) cells.push(null);
    for (const d of raw) cells.push(d);
  } else if (align === "left") {
    for (const d of raw) cells.push(d);
    const pad = Math.max(0, digits - raw.length);
    for (let i = 0; i < pad; i++) cells.push(null);
  } else {
    // center: 남는 pad가 홀수면 남는 1칸을 오른쪽(뒤)에 둔다.
    // 예: digits=2, value="7" → [7][_]  (왼쪽 슬롯에 값)
    //     digits=3, value="7" → [_][7][_]
    //     digits=2, value="17" → [1][7]
    // 이유: 한 자리 값이 "오른쪽 슬롯에 치우쳐" 보이는 문제를
    //      피하기 위해, 중앙 정렬은 값을 왼쪽-우선으로 배치한다.
    //      Nextion에서 단일 Picture 위젯을 rail 중앙에 정확히 놓고
    //      싶다면 <NumSlot mode="shrink">를 사용할 것.
    const pad = Math.max(0, digits - raw.length);
    const padL = Math.floor(pad / 2);
    const padR = pad - padL;
    for (let i = 0; i < padL; i++) cells.push(null);
    for (const d of raw) cells.push(d);
    for (let i = 0; i < padR; i++) cells.push(null);
  }
  if (cells.length > digits) {
    // overflow: keep the rightmost `digits` digits (counter-style)
    cells = cells.slice(cells.length - digits);
  }

  return (
    <div
      style={{
        display: "inline-flex",
        width: totalW,
        height: slotH,
        gap,
        lineHeight: 1,
        ...style,
      }}
    >
      {cells.map((d, i) => {
        const isBlank = d === null;
        let shown = d;
        let opacity = 1;
        if (isBlank) {
          if (blank === "zero") {
            shown = "0";
            opacity = 0.25;
          } else if (blank === "dim") {
            shown = "0";
            opacity = 0.15;
          } else {
            shown = "";
            opacity = 0;
          } // hide
        }
        return (
          <div
            key={i}
            style={{
              position: "relative",
              width: slotW,
              height: slotH,
              background: slotBg,
              outline: showGuides ? "1px dashed rgba(255,255,255,.18)" : "none",
              display: "flex",
              alignItems: slotAlignY,
              justifyContent: slotAlignX,
              overflow: "hidden",
            }}
          >
            {showGuides && (
              <span
                style={{
                  position: "absolute",
                  top: 2,
                  left: 4,
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 8,
                  color: "rgba(255,255,255,.35)",
                  letterSpacing: ".15em",
                }}
              >
                D{digits - i}
              </span>
            )}
            {/* 실제 Nextion에서는 이 <div>가 Picture 위젯. 지금은 글리프로 모킹. */}
            <div
              style={{
                fontFamily: "'Chakra Petch', sans-serif",
                fontWeight: 700,
                fontSize: Math.round(slotH * 0.92),
                color,
                textShadow: glow,
                opacity,
                letterSpacing: 0,
                fontVariantNumeric: "tabular-nums",
                ...digitStyle,
              }}
            >
              {shown}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Separator (슬래시, 콜론 등) — 고정폭 슬롯과 같은 규칙을 따른다.
// 숫자 슬롯 사이에 넣으면 "12 / 30" 같은 카운터를 만들 수 있다.
function NumSep({
  ch = "/",
  slotW = 60,
  slotH = 180,
  color = "#555",
  style = {},
  size,
}) {
  return (
    <div
      style={{
        width: slotW,
        height: slotH,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Chakra Petch', sans-serif",
        fontWeight: 700,
        fontSize: size || Math.round(slotH * 0.7),
        color,
        lineHeight: 1,
        ...style,
      }}
    >
      {ch}
    </div>
  );
}

// 두 개의 NumSlot을 묶어 "현재 / 최대" 카운터를 만드는 헬퍼.
// 총 폭이 고정되기 때문에 Nextion에서 Picture 위젯을 정확히 예약 가능.
function NumCounter({
  value,
  max,
  valueDigits = 2,
  maxDigits = 2,
  slotW = 100,
  slotH = 160,
  gap = 0,
  sepGap = 20,
  color = "#fff",
  maxColor,
  glow,
  sepChar = "/",
  align = "right",
  blank = "hide",
  showGuides = false,
  showMax = true,
}) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center" }}>
      <NumSlot
        value={value}
        digits={valueDigits}
        slotW={slotW}
        slotH={slotH}
        gap={gap}
        color={color}
        glow={glow}
        align={align}
        blank={blank}
        showGuides={showGuides}
      />
      {showMax && (
        <>
          <NumSep
            ch={sepChar}
            slotW={sepGap}
            slotH={slotH}
            color={maxColor || "#555"}
          />
          <NumSlot
            value={max}
            digits={maxDigits}
            slotW={Math.round(slotW * 0.7)}
            slotH={Math.round(slotH * 0.7)}
            gap={gap}
            color={maxColor || "#555"}
            align="left"
            blank="hide"
            showGuides={showGuides}
            style={{
              alignSelf: "flex-end",
              marginBottom: Math.round((slotH - slotH * 0.7) * 0.1),
            }}
          />
        </>
      )}
    </div>
  );
}

window.NumSlot = NumSlot;
window.NumSep = NumSep;
window.NumCounter = NumCounter;
