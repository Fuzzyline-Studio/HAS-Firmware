// Generator (전원공급장치) FSM — 단일 명세.
// 8 상태: ready → waiting-altar → battery-charging → starter-charging → fixed → all-fixed → 결과
// (logout 상태 삭제됨)
(function () {
  const GeneratorFSM = {
    id: "generator",
    initial: "ready",
    states: {
      ready: {
        on: { GAME_START: "battery-charging" },
        slots: ["04_generator_ready_ko", "04_generator_ready_en"],
        anim: "anim-slam",
      },
      "battery-charging": {
        on: {
          BATTERY_FULL: "starter-charging",
          RESET: "ready",
        },
        slots: [
          "04_generator_battery-charging_ko",
          "04_generator_battery-charging_en",
        ],
        dynamic: [
          {
            kind: "number",
            name: "04_generator_04_battery_charging_count",
            min: 0,
            max: 4,
          },
        ],
        anim: "anim-slam",
      },
      "starter-charging": {
        on: {
          STARTER_READY: "fixed",
          RESET: "ready",
        },
        slots: [
          "04_generator_starter-charging_ko",
          "04_generator_starter-charging_en",
        ],
        anim: "anim-slam",
      },
      fixed: {
        on: {
          ALL_FIXED: "all-fixed",
          SURVIVOR_WIN: "survivor-victory",
          SURVIVOR_LOSE: "survivor-defeat",
          RESET: "ready",
        },
        slots: ["04_generator_fixed_ko", "04_generator_fixed_en"],
        dynamic: [
          {
            kind: "number",
            name: "04_generator_06_fixed_count",
            min: 0,
            max: 5,
          },
        ],
        anim: "anim-slam",
      },
      "all-fixed": {
        on: {
          SURVIVOR_WIN: "survivor-victory",
          SURVIVOR_LOSE: "survivor-defeat",
          RESET: "ready",
        },
        slots: ["04_generator_all-fixed_ko", "04_generator_all-fixed_en"],
        anim: "anim-slam",
      },
      "survivor-victory": {
        on: { RESET: "ready" },
        slots: [
          "04_generator_survivor-victory_ko",
          "04_generator_survivor-victory_en",
        ],
        anim: "result-slam",
      },
      "survivor-defeat": {
        on: { RESET: "ready" },
        slots: [
          "04_generator_survivor-defeat_ko",
          "04_generator_survivor-defeat_en",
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
        ALTAR_ACTIVATED: "제단 활성화 완료 신호 (술래 태그 후 MCU 발화)",
        HUNTER_TAGGED: "술래가 제너레이터에 태그",
        BATTERY_FULL: "배터리 슬롯 4개 완충",
        STARTER_READY: "스타터 게이지 100% 충전",
        ALL_FIXED: "모든 발전기 수리 완료",
        SURVIVOR_WIN: "생존자 승리 (MCU 판정)",
        SURVIVOR_LOSE: "생존자 패배 (MCU 판정)",
        RESET: "관리자 리셋 / 다음 라운드",
      },
    },
  };

  if (typeof window !== "undefined") window.GeneratorFSM = GeneratorFSM;
  if (typeof module !== "undefined" && module.exports !== undefined) {
    module.exports = GeneratorFSM;
  }
})();
