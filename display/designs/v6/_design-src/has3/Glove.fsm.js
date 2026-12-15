// Glove (글러브) FSM — 단일 명세. 320×240 wrist LCD.
// 15 상태: ready / tagger × 4 / player × 1 / revival × 3 / 결과 배너 × 4 / 통계 × 2
//
// 역할별 분기:
//   ready                                       — 게임 시작 후 역할 결정 대기
//   tagger-{idle,blink,hold,catche}             — 술래
//   player-idle                               — 생존자
//   revival-{idle,connect,revive}                 — 유령 (생명 0 후)
//   {tagger,player}-{win,lose}                — 결과 배너 (승/패 표시)
//   {tagger,player}-result                    — 게임 통계 화면 (역할별 스탯)
//
// 모든 상태가 정적 (number/dynamic slot 없음). reviveProgress 같은
// 게이지는 호스트 화면이 픽업하는 게 아니라 한 장의 대표 프레임만 캡처.
// 진행률 표시는 Nextion 측에서 number widget 으로 오버레이하거나
// 추후 개선 시 anim 슬롯으로 분리.
(function () {
  const GloveFSM = {
    id: "glove",
    initial: "ready",
    states: {
      ready: {
        on: { ROLE_TAGGER: "tagger-blink", ROLE_SURVIVAL: "player-idle" },
        slots: ["06_glove_ready_ko", "06_glove_ready_en"],
        anim: "anim-slam",
      },
      "tagger-idle": {
        on: {
          TAG_ALTAR: "tagger-blink",
          CAPTURE: "tagger-catche",
          HOLD_LIFE: "tagger-hold",
          HUNTER_WIN: "tagger-win",
          HUNTER_LOSE: "tagger-lose",
          RESET: "ready",
        },
        slots: ["06_glove_tagger-idle_ko", "06_glove_tagger-idle_en"],
        anim: "anim-slam",
      },
      "tagger-blink": {
        on: {
          ALTAR_OK: "tagger-idle",
          RESET: "ready",
        },
        slots: ["06_glove_tagger-blink_ko", "06_glove_tagger-blink_en"],
        anim: "anim-slam",
      },
      "tagger-hold": {
        on: {
          SACRIFICE_DONE: "tagger-idle",
          RESET: "ready",
        },
        slots: ["06_glove_tagger-hold_ko", "06_glove_tagger-hold_en"],
        anim: "anim-slam",
      },
      "tagger-catche": {
        on: {
          DISMISS: "tagger-idle",
          RESET: "ready",
        },
        slots: ["06_glove_tagger-catche_ko", "06_glove_tagger-catche_en"],
        anim: "anim-slam",
      },
      "player-idle": {
        on: {
          LIFE_ZERO: "revival-idle",
          SURVIVOR_WIN: "player-win",
          SURVIVOR_LOSE: "player-lose",
          RESET: "ready",
        },
        slots: ["06_glove_player-idle_ko", "06_glove_player-idle_en"],
        anim: "anim-slam",
      },
      "revival-idle": {
        on: {
          SCAN_OK: "revival-connect",
          REVIVE_READY: "revival-revive",
          RESET: "ready",
        },
        slots: ["06_glove_revival-idle_ko", "06_glove_revival-idle_en"],
        anim: "anim-slam",
      },
      "revival-connect": {
        on: {
          SCAN_END: "revival-idle",
          REVIVE_READY: "revival-revive",
          RESET: "ready",
        },
        slots: ["06_glove_revival-connect_ko", "06_glove_revival-connect_en"],
        anim: "anim-slam",
      },
      "revival-revive": {
        on: {
          REVIVE_DONE: "player-idle",
          RESET: "ready",
        },
        slots: ["06_glove_revival-revive_ko", "06_glove_revival-revive_en"],
        anim: "anim-slam",
      },
      "tagger-win": {
        on: { SHOW_RESULT: "tagger-result", RESET: "ready" },
        slots: ["06_glove_tagger-win_ko", "06_glove_tagger-win_en"],
        anim: "result-slam",
      },
      "tagger-lose": {
        on: { SHOW_RESULT: "tagger-result", RESET: "ready" },
        slots: ["06_glove_tagger-lose_ko", "06_glove_tagger-lose_en"],
        anim: "result-slam",
      },
      "player-win": {
        on: { SHOW_RESULT: "player-result", RESET: "ready" },
        slots: ["06_glove_player-win_ko", "06_glove_player-win_en"],
        anim: "result-slam",
      },
      "player-lose": {
        on: { SHOW_RESULT: "player-result", RESET: "ready" },
        slots: ["06_glove_player-lose_ko", "06_glove_player-lose_en"],
        anim: "result-slam",
      },
      "tagger-result": {
        on: { RESET: "ready" },
        slots: ["06_glove_tagger-result_ko", "06_glove_tagger-result_en"],
        anim: "anim-slam",
      },
      "player-result": {
        on: { RESET: "ready" },
        slots: ["06_glove_player-result_ko", "06_glove_player-result_en"],
        anim: "anim-slam",
      },
    },
    params: {
      lang: { values: ["ko", "en"] },
    },
    interface: {
      mcuToHmi:
        "MCU → HMI: 'state.<state-name>' 텍스트 변수 set + 'page <state-name>' 호출",
      hmiToMcu: "HMI → MCU: printh '<EVENT>\\xff\\xff\\xff'",
      events: {
        ROLE_TAGGER: "역할 결정 — 술래",
        ROLE_SURVIVAL: "역할 결정 — 생존자",
        TAG_ALTAR: "제단에 태그 시도",
        ALTAR_OK: "제단 태그 성공 → 글러브 활성화",
        HOLD_LIFE: "생명 보유 상태 진입 (sacrifice 안내 표시)",
        SACRIFICE_DONE: "제단에서 sacrifice 완료",
        CAPTURE: "생존자 포획 (생명칩 이전)",
        DISMISS: "포획 결과 화면 닫기",
        LIFE_ZERO: "생명 0 → 유령 모드 전환",
        SCAN_OK: "다른 생존자 글러브 스캔 성공",
        SCAN_END: "스캔 다이얼로그 닫기",
        REVIVE_READY: "부활 쿨다운 완료",
        REVIVE_DONE: "부활 완료 → 생존자 복귀",
        HUNTER_WIN: "술래 승리 (MCU 판정)",
        HUNTER_LOSE: "술래 패배 (MCU 판정)",
        SURVIVOR_WIN: "생존자 승리 (MCU 판정)",
        SURVIVOR_LOSE: "생존자 패배 (MCU 판정)",
        SHOW_RESULT: "결과 배너 → 통계 화면 전환",
        RESET: "관리자 리셋 / 다음 라운드",
      },
    },
  };

  if (typeof window !== "undefined") window.GloveFSM = GloveFSM;
  if (typeof module !== "undefined" && module.exports !== undefined) {
    module.exports = GloveFSM;
  }
})();
