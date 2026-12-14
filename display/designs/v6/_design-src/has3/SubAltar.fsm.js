// SubAltar (소제단) FSM — 단일 명세. 480×800 portrait.
// 8 상태: ready / blink / idle(동적 슬롯) / tagging / alert / used / hunter-victory / hunter-defeat
(function () {
  const SubAltarFSM = {
    id: "subaltar",
    initial: "ready",
    states: {
      ready: {
        on: { GAME_START: "blink" },
        slots: ["05_sub_altar_ready_ko", "05_sub_altar_ready_en"],
        anim: "anim-slam",
      },
      blink: {
        on: {
          GLOVE_ACTIVATED: "idle",
          HUNTER_WIN: "hunter-victory",
          HUNTER_LOSE: "hunter-defeat",
          RESET: "ready",
        },
        slots: ["05_sub_altar_blink_ko", "05_sub_altar_blink_en"],
        anim: "anim-slam",
      },
      idle: {
        on: {
          TAG_START: "tagging",
          ALL_USED: "used",
          HUNTER_WIN: "hunter-victory",
          HUNTER_LOSE: "hunter-defeat",
          RESET: "ready",
        },
        // 단일 idle 화면 + dynamic digit 슬롯 (lives/max 는 독립 추출).
        slots: ["05_sub_altar_idle_ko", "05_sub_altar_idle_en"],
        dynamic: [
          {
            kind: "number",
            name: "05_sub_altar_02_idle_sacrificed",
            min: 0,
            max: 30,
          },
          {
            kind: "number",
            name: "05_sub_altar_02_idle_max",
            min: 1,
            max: 30,
          },
        ],
        anim: "anim-slam",
      },
      tagging: {
        on: {
          TAG_OK: "idle",
          TAG_CANCEL: "idle",
          HUNTER_WIN: "hunter-victory",
          HUNTER_LOSE: "hunter-defeat",
          RESET: "ready",
        },
        slots: ["05_sub_altar_tagging_ko", "05_sub_altar_tagging_en"],
        anim: "anim-slam",
      },
      used: {
        on: { RESET: "ready" },
        slots: ["05_sub_altar_used_ko", "05_sub_altar_used_en"],
        dynamic: [
          {
            kind: "number",
            name: "05_sub_altar_04_used_sacrificed",
            min: 0,
            max: 30,
          },
          {
            kind: "number",
            name: "05_sub_altar_04_used_max",
            min: 1,
            max: 30,
          },
        ],
        anim: "anim-slam",
      },
      "hunter-victory": {
        on: { RESET: "ready" },
        slots: [
          "05_sub_altar_hunter-victory_ko",
          "05_sub_altar_hunter-victory_en",
        ],
        anim: "result-slam",
      },
      "hunter-defeat": {
        on: { RESET: "ready" },
        slots: [
          "05_sub_altar_hunter-defeat_ko",
          "05_sub_altar_hunter-defeat_en",
        ],
        anim: "result-slam",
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
        GAME_START: "게임 시작 (ready → blink)",
        GLOVE_ACTIVATED:
          "술래가 제단에 태그하여 글러브 활성화 완료 (blink → idle)",
        TAG_START: "생명 태그 감지 시작",
        TAG_OK: "태그 성공 (생명 이전 완료)",
        TAG_CANCEL: "태그 취소 또는 실패",
        HUNTER_WIN: "술래 승리 (MCU 판정)",
        HUNTER_LOSE: "술래 패배 (MCU 판정)",
        ALERT: "술래가 생명 소지 상태로 태그 → 경고 표시",
        ALERT_DISMISS: "경고 화면 닫기 → idle 복귀",
        RESET: "관리자 리셋 / 다음 라운드",
      },
    },
  };

  if (typeof window !== "undefined") window.SubAltarFSM = SubAltarFSM;
  if (typeof module !== "undefined" && module.exports !== undefined) {
    module.exports = SubAltarFSM;
  }
})();
