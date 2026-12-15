// Altar (제단) FSM — 단일 명세.
//
// Source of truth for: HTML host 의 STATES 배열, exporter 의 _FSM.md/_FSM.json,
// --ui 시뮬레이터, lint. JSX (Altar.jsx) 의 `state === "..."` 분기는 이 fsm 의
// states 키와 정확히 일치해야 한다 (build-designs lint 가 검증).
//
// 형식: xstate createMachine 호환 서브셋. 가드/액션은 아직 미사용.
// 이벤트 이름은 UPPER_SNAKE_CASE — Nextion 측 printh 페이로드 토큰과 매칭.
//
// dual export — 브라우저: window.AltarFSM, Node: module.exports.
(function () {
  const AltarFSM = {
    id: "altar",
    initial: "ready",
    states: {
      ready: {
        on: { GAME_START: "waiting" },
        slots: ["02_altar_ready_ko", "02_altar_ready_en"],
        anim: "anim-slam",
      },
      waiting: {
        on: { TAG_HUNTER: "activated", RESET: "ready" },
        slots: ["02_altar_waiting_ko", "02_altar_waiting_en"],
        anim: "anim-slam",
      },
      activated: {
        on: {
          HUNTER_WIN: "hunter-victory",
          SURVIVOR_WIN: "survivor-victory",
          RESET: "ready",
        },
        // 단일 activated 화면 + dynamic number 슬롯 (score/max 는 독립 추출).
        slots: ["02_altar_activated_ko", "02_altar_activated_en"],
        dynamic: [
          {
            kind: "number",
            name: "02_altar_03_activated_score",
            min: 0,
            max: 30,
          },
          {
            kind: "number",
            name: "02_altar_03_activated_max",
            min: 1,
            max: 30,
          },
        ],
        anim: "anim-slam",
      },
      "hunter-victory": {
        on: { RESET: "ready" },
        slots: ["02_altar_hunter-victory_ko", "02_altar_hunter-victory_en"],
        anim: "result-slam",
      },
      "survivor-victory": {
        on: { RESET: "ready" },
        slots: ["02_altar_survivor-victory_ko", "02_altar_survivor-victory_en"],
        anim: "result-slam",
      },
    },
    // 게임 config 차원 — slot 카탈로그 펼치기와 시뮬레이터 dropdown 에 사용.
    params: {
      lang: { values: ["ko", "en"] },
    },
    // Nextion / MCU 인터페이스 메모 — 자동 생성 _FSM.md 에 그대로 인용됨.
    // (실제 protocol 은 게임 로직 확정 시 채움. 지금은 이벤트 이름만 SoT.)
    interface: {
      mcuToHmi:
        "MCU → HMI: 'state.<state-name>' 텍스트 변수 set + 'page <state-name>' 호출",
      hmiToMcu:
        "HMI → MCU: 각 인터랙션 (Touch Release) 에서 printh '<EVENT>\\xff\\xff\\xff'",
      events: {
        GAME_START: "게임 시작 — ready → waiting (술래에게 제단 태그 안내)",
        TAG_HUNTER: "술래 글러브 NFC 태그 → 제단 리더 → 글러브 활성화",
        HUNTER_WIN: "MCU 게임 종료 판정 (술래 승)",
        SURVIVOR_WIN: "MCU 게임 종료 판정 (생존자 승)",
        RESET: "관리자 리셋 또는 다음 라운드 시작",
      },
    },
  };

  if (typeof window !== "undefined") window.AltarFSM = AltarFSM;
  if (typeof module !== "undefined" && module.exports !== undefined) {
    module.exports = AltarFSM;
  }
})();
