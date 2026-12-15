// ItemBox (아이템박스) FSM — 단일 명세.
// 상태: ready → opened → (warn) → used → 결과
(function () {
  const ItemBoxFSM = {
    id: "itembox",
    initial: "ready",
    states: {
      ready: {
        on: { GAME_START: "opened" },
        slots: ["03_itembox_ready_ko", "03_itembox_ready_en"],
        anim: "anim-slam",
      },
      opened: {
        on: {
          TAKE_BATTERY: "used",
          TAKE_OVER_CAP: "warn",
          SURVIVOR_WIN: "survivor-victory",
          SURVIVOR_LOSE: "survivor-defeat",
          RESET: "ready",
        },
        slots: ["03_itembox_opened_ko", "03_itembox_opened_en"],
        pictures: [
          "03_itembox_05_opened_count_1",
          "03_itembox_05_opened_count_2",
          "03_itembox_05_opened_count_3",
          "03_itembox_05_opened_count_4",
        ],
        anim: "anim-slam",
      },
      warn: {
        on: {
          DISMISS: "opened",
          TIMEOUT: "opened",
          RESET: "ready",
        },
        slots: ["03_itembox_warn_ko", "03_itembox_warn_en"],
        anim: "alert-shake-once",
      },
      used: {
        on: {
          RESET: "ready",
          SURVIVAL_WIN: "survivor-victory",
          SURVIVAL_LOSE: "survivor-defeat",
        },
        slots: ["03_itembox_used_ko", "03_itembox_used_en"],
        anim: "anim-slam",
      },
      "survivor-victory": {
        on: { RESET: "ready" },
        slots: [
          "03_itembox_survivor-victory_ko",
          "03_itembox_survivor-victory_en",
        ],
        anim: "result-slam",
      },
      "survivor-defeat": {
        on: { RESET: "ready" },
        slots: [
          "03_itembox_survivor-defeat_ko",
          "03_itembox_survivor-defeat_en",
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
        GAME_START: "게임 시작 신호 (ready → idle)",
        UNLOCK_START: "잠금 해제 시작 (NFC 태그 또는 버튼)",
        UNLOCK_OK: "잠금 해제 성공",
        UNLOCK_FAIL: "잠금 해제 실패",
        OPEN: "박스 열기",
        TAKE_BATTERY: "배터리 회수 → 박스 소진",
        TAKE_OVER_CAP: "배터리 회수 시도했으나 보유 한도 초과 → 경고",
        DISMISS: "경고 닫기 (사용자/타임아웃) → opened",
        TIMEOUT: "경고 자동 사라짐 → opened",
        TAKE_LIFE_CHIPS: "생명 칩 묶음 회수 시작",
        ALL_CHIPS_TAKEN: "생명 칩 전부 소진 → used",
        SURVIVOR_WIN: "생존자 승리 (MCU 판정)",
        SURVIVOR_LOSE: "생존자 패배 (MCU 판정)",
        RESET: "관리자 리셋 / 다음 라운드",
      },
    },
  };

  if (typeof window !== "undefined") window.ItemBoxFSM = ItemBoxFSM;
  if (typeof module !== "undefined" && module.exports !== undefined) {
    module.exports = ItemBoxFSM;
  }
})();
