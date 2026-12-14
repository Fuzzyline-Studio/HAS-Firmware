# Nextion 설정 가이드 — default_320x240.html

> 이 문서는 exporter 가 자동 생성합니다. 디자인 수정 후 `npm run export` 다시 돌리면 갱신됩니다.

- **소스**: `designs/v3/glove/default_320x240.html`
- **패널 해상도**: 320x240
- **지원 언어**: ko (한국어), en (English)
- **생성 시각**: 2026-05-01T09:03:49.019Z

## 1. Nextion Editor 프로젝트 설정

1. `File → New` 에서 대상 패널 모델을 선택합니다 (Enhanced 시리즈 권장).
2. 해상도를 **320x240** 으로 설정합니다. Editor 에서 리사이즈하면 품질이 떨어지므로 정확히 맞춥니다.
3. 배경색은 이미지에 구워져 있으므로 까만색(#000) 그대로 둬도 무방합니다.

## 2. 배경 페이지 / Picture (상태 스왑)

화면 전체 배경은 Page 당 **Picture 위젯 하나**로 충분합니다. 상태 전환 시 MCU 가 `pic` ID 만 교체합니다.

### 배경 이미지 목록

| # | 슬롯 이름 | 상태 | 언어 | 크기 | 파일 | Picture pic ID |
|---|---|---|---|---|---|---|
| 1 | `06_glove_ready` | — (instance=1) | ko | 320x240 | `06_glove_ready_ko_320x240.jpg` | `___` |
| 2 | `06_glove_tagger-idle` | — (instance=2) | ko | 320x240 | `06_glove_tagger-idle_ko_320x240.jpg` | `___` |
| 3 | `06_glove_tagger-blink` | — (instance=3) | ko | 320x240 | `06_glove_tagger-blink_ko_320x240.jpg` | `___` |
| 4 | `06_glove_tagger-hold` | — (instance=4) | ko | 320x240 | `06_glove_tagger-hold_ko_320x240.jpg` | `___` |
| 5 | `06_glove_tagger-catche` | — (instance=5) | ko | 320x240 | `06_glove_tagger-catche_ko_320x240.jpg` | `___` |
| 6 | `06_glove_player-idle` | — (instance=6) | ko | 320x240 | `06_glove_player-idle_ko_320x240.jpg` | `___` |
| 7 | `06_glove_player-idle_battery_count` | — (instance=7) | ko | 264x86 | `06_glove_player-idle_battery_count_ko_0_264x86.jpg` | `___` |
| 8 | `06_glove_player-idle_battery_count` | — (instance=7) | ko | 264x86 | `06_glove_player-idle_battery_count_ko_1_264x86.jpg` | `___` |
| 9 | `06_glove_player-idle_battery_count` | — (instance=7) | ko | 264x86 | `06_glove_player-idle_battery_count_ko_2_264x86.jpg` | `___` |
| 10 | `06_glove_player-idle_battery_count` | — (instance=7) | ko | 264x86 | `06_glove_player-idle_battery_count_ko_3_264x86.jpg` | `___` |
| 11 | `06_glove_player-idle_battery_count` | — (instance=7) | ko | 264x86 | `06_glove_player-idle_battery_count_ko_4_264x86.jpg` | `___` |
| 12 | `06_glove_revival-idle` | — (instance=8) | ko | 320x240 | `06_glove_revival-idle_ko_320x240.jpg` | `___` |
| 13 | `06_glove_revival-idle_battery_count` | — (instance=9) | ko | 264x86 | `06_glove_revival-idle_battery_count_ko_0_264x86.jpg` | `___` |
| 14 | `06_glove_revival-idle_battery_count` | — (instance=9) | ko | 264x86 | `06_glove_revival-idle_battery_count_ko_1_264x86.jpg` | `___` |
| 15 | `06_glove_revival-idle_battery_count` | — (instance=9) | ko | 264x86 | `06_glove_revival-idle_battery_count_ko_2_264x86.jpg` | `___` |
| 16 | `06_glove_revival-idle_battery_count` | — (instance=9) | ko | 264x86 | `06_glove_revival-idle_battery_count_ko_3_264x86.jpg` | `___` |
| 17 | `06_glove_revival-idle_battery_count` | — (instance=9) | ko | 264x86 | `06_glove_revival-idle_battery_count_ko_4_264x86.jpg` | `___` |
| 18 | `06_glove_revival-connect` | — (instance=10) | ko | 320x240 | `06_glove_revival-connect_ko_320x240.jpg` | `___` |
| 19 | `06_glove_revival-revive` | — (instance=11) | ko | 320x240 | `06_glove_revival-revive_ko_320x240.jpg` | `___` |
| 20 | `06_glove_revival-revive_battery_count` | — (instance=12) | ko | 264x86 | `06_glove_revival-revive_battery_count_ko_0_264x86.jpg` | `___` |
| 21 | `06_glove_revival-revive_battery_count` | — (instance=12) | ko | 264x86 | `06_glove_revival-revive_battery_count_ko_1_264x86.jpg` | `___` |
| 22 | `06_glove_revival-revive_battery_count` | — (instance=12) | ko | 264x86 | `06_glove_revival-revive_battery_count_ko_2_264x86.jpg` | `___` |
| 23 | `06_glove_revival-revive_battery_count` | — (instance=12) | ko | 264x86 | `06_glove_revival-revive_battery_count_ko_3_264x86.jpg` | `___` |
| 24 | `06_glove_revival-revive_battery_count` | — (instance=12) | ko | 264x86 | `06_glove_revival-revive_battery_count_ko_4_264x86.jpg` | `___` |
| 25 | `06_glove_tagger-win` | — (instance=13) | ko | 320x240 | `06_glove_tagger-win_ko_320x240.jpg` | `___` |
| 26 | `06_glove_tagger-lose` | — (instance=14) | ko | 320x240 | `06_glove_tagger-lose_ko_320x240.jpg` | `___` |
| 27 | `06_glove_player-win` | — (instance=15) | ko | 320x240 | `06_glove_player-win_ko_320x240.jpg` | `___` |
| 28 | `06_glove_player-lose` | — (instance=16) | ko | 320x240 | `06_glove_player-lose_ko_320x240.jpg` | `___` |
| 29 | `06_glove_tagger-result` | — (instance=17) | ko | 320x240 | `06_glove_tagger-result_ko_320x240.jpg` | `___` |
| 30 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_00_150x134.jpg` | `___` |
| 31 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_01_150x134.jpg` | `___` |
| 32 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_02_150x134.jpg` | `___` |
| 33 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_03_150x134.jpg` | `___` |
| 34 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_04_150x134.jpg` | `___` |
| 35 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_05_150x134.jpg` | `___` |
| 36 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_06_150x134.jpg` | `___` |
| 37 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_07_150x134.jpg` | `___` |
| 38 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_08_150x134.jpg` | `___` |
| 39 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_09_150x134.jpg` | `___` |
| 40 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_10_150x134.jpg` | `___` |
| 41 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_11_150x134.jpg` | `___` |
| 42 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_12_150x134.jpg` | `___` |
| 43 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_13_150x134.jpg` | `___` |
| 44 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_14_150x134.jpg` | `___` |
| 45 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_15_150x134.jpg` | `___` |
| 46 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_16_150x134.jpg` | `___` |
| 47 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_17_150x134.jpg` | `___` |
| 48 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_18_150x134.jpg` | `___` |
| 49 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_19_150x134.jpg` | `___` |
| 50 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_20_150x134.jpg` | `___` |
| 51 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_21_150x134.jpg` | `___` |
| 52 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_22_150x134.jpg` | `___` |
| 53 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_23_150x134.jpg` | `___` |
| 54 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_24_150x134.jpg` | `___` |
| 55 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_25_150x134.jpg` | `___` |
| 56 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_26_150x134.jpg` | `___` |
| 57 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_27_150x134.jpg` | `___` |
| 58 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_28_150x134.jpg` | `___` |
| 59 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_29_150x134.jpg` | `___` |
| 60 | `06_glove_tagger-result_lives_taken` | — (instance=19) | ko | 150x134 | `06_glove_tagger-result_lives_taken_ko_30_150x134.jpg` | `___` |
| 61 | `06_glove_player-result` | — (instance=20) | ko | 320x240 | `06_glove_player-result_ko_320x240.jpg` | `___` |
| 62 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_00_150x66.jpg` | `___` |
| 63 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_01_150x66.jpg` | `___` |
| 64 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_02_150x66.jpg` | `___` |
| 65 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_03_150x66.jpg` | `___` |
| 66 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_04_150x66.jpg` | `___` |
| 67 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_05_150x66.jpg` | `___` |
| 68 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_06_150x66.jpg` | `___` |
| 69 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_07_150x66.jpg` | `___` |
| 70 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_08_150x66.jpg` | `___` |
| 71 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_09_150x66.jpg` | `___` |
| 72 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_10_150x66.jpg` | `___` |
| 73 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_11_150x66.jpg` | `___` |
| 74 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_12_150x66.jpg` | `___` |
| 75 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_13_150x66.jpg` | `___` |
| 76 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_14_150x66.jpg` | `___` |
| 77 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_15_150x66.jpg` | `___` |
| 78 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_16_150x66.jpg` | `___` |
| 79 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_17_150x66.jpg` | `___` |
| 80 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_18_150x66.jpg` | `___` |
| 81 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_19_150x66.jpg` | `___` |
| 82 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_20_150x66.jpg` | `___` |
| 83 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_21_150x66.jpg` | `___` |
| 84 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_22_150x66.jpg` | `___` |
| 85 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_23_150x66.jpg` | `___` |
| 86 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_24_150x66.jpg` | `___` |
| 87 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_25_150x66.jpg` | `___` |
| 88 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_26_150x66.jpg` | `___` |
| 89 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_27_150x66.jpg` | `___` |
| 90 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_28_150x66.jpg` | `___` |
| 91 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_29_150x66.jpg` | `___` |
| 92 | `06_glove_player-result_lives_lost` | — (instance=22) | ko | 150x66 | `06_glove_player-result_lives_lost_ko_30_150x66.jpg` | `___` |
| 93 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_00_150x110.jpg` | `___` |
| 94 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_01_150x110.jpg` | `___` |
| 95 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_02_150x110.jpg` | `___` |
| 96 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_03_150x110.jpg` | `___` |
| 97 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_04_150x110.jpg` | `___` |
| 98 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_05_150x110.jpg` | `___` |
| 99 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_06_150x110.jpg` | `___` |
| 100 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_07_150x110.jpg` | `___` |
| 101 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_08_150x110.jpg` | `___` |
| 102 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_09_150x110.jpg` | `___` |
| 103 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_10_150x110.jpg` | `___` |
| 104 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_11_150x110.jpg` | `___` |
| 105 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_12_150x110.jpg` | `___` |
| 106 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_13_150x110.jpg` | `___` |
| 107 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_14_150x110.jpg` | `___` |
| 108 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_15_150x110.jpg` | `___` |
| 109 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_16_150x110.jpg` | `___` |
| 110 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_17_150x110.jpg` | `___` |
| 111 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_18_150x110.jpg` | `___` |
| 112 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_19_150x110.jpg` | `___` |
| 113 | `06_glove_player-result_batteries_gained` | — (instance=23) | ko | 150x110 | `06_glove_player-result_batteries_gained_ko_20_150x110.jpg` | `___` |
| 114 | `06_glove_ready` | — (instance=1) | en | 320x240 | `06_glove_ready_en_320x240.jpg` | `___` |
| 115 | `06_glove_tagger-idle` | — (instance=2) | en | 320x240 | `06_glove_tagger-idle_en_320x240.jpg` | `___` |
| 116 | `06_glove_tagger-blink` | — (instance=3) | en | 320x240 | `06_glove_tagger-blink_en_320x240.jpg` | `___` |
| 117 | `06_glove_tagger-hold` | — (instance=4) | en | 320x240 | `06_glove_tagger-hold_en_320x240.jpg` | `___` |
| 118 | `06_glove_tagger-catche` | — (instance=5) | en | 320x240 | `06_glove_tagger-catche_en_320x240.jpg` | `___` |
| 119 | `06_glove_player-idle` | — (instance=6) | en | 320x240 | `06_glove_player-idle_en_320x240.jpg` | `___` |
| 120 | `06_glove_player-idle_battery_count` | — (instance=7) | en | 264x86 | `06_glove_player-idle_battery_count_en_0_264x86.jpg` | `___` |
| 121 | `06_glove_player-idle_battery_count` | — (instance=7) | en | 264x86 | `06_glove_player-idle_battery_count_en_1_264x86.jpg` | `___` |
| 122 | `06_glove_player-idle_battery_count` | — (instance=7) | en | 264x86 | `06_glove_player-idle_battery_count_en_2_264x86.jpg` | `___` |
| 123 | `06_glove_player-idle_battery_count` | — (instance=7) | en | 264x86 | `06_glove_player-idle_battery_count_en_3_264x86.jpg` | `___` |
| 124 | `06_glove_player-idle_battery_count` | — (instance=7) | en | 264x86 | `06_glove_player-idle_battery_count_en_4_264x86.jpg` | `___` |
| 125 | `06_glove_revival-idle` | — (instance=8) | en | 320x240 | `06_glove_revival-idle_en_320x240.jpg` | `___` |
| 126 | `06_glove_revival-idle_battery_count` | — (instance=9) | en | 264x86 | `06_glove_revival-idle_battery_count_en_0_264x86.jpg` | `___` |
| 127 | `06_glove_revival-idle_battery_count` | — (instance=9) | en | 264x86 | `06_glove_revival-idle_battery_count_en_1_264x86.jpg` | `___` |
| 128 | `06_glove_revival-idle_battery_count` | — (instance=9) | en | 264x86 | `06_glove_revival-idle_battery_count_en_2_264x86.jpg` | `___` |
| 129 | `06_glove_revival-idle_battery_count` | — (instance=9) | en | 264x86 | `06_glove_revival-idle_battery_count_en_3_264x86.jpg` | `___` |
| 130 | `06_glove_revival-idle_battery_count` | — (instance=9) | en | 264x86 | `06_glove_revival-idle_battery_count_en_4_264x86.jpg` | `___` |
| 131 | `06_glove_revival-connect` | — (instance=10) | en | 320x240 | `06_glove_revival-connect_en_320x240.jpg` | `___` |
| 132 | `06_glove_revival-revive` | — (instance=11) | en | 320x240 | `06_glove_revival-revive_en_320x240.jpg` | `___` |
| 133 | `06_glove_revival-revive_battery_count` | — (instance=12) | en | 264x86 | `06_glove_revival-revive_battery_count_en_0_264x86.jpg` | `___` |
| 134 | `06_glove_revival-revive_battery_count` | — (instance=12) | en | 264x86 | `06_glove_revival-revive_battery_count_en_1_264x86.jpg` | `___` |
| 135 | `06_glove_revival-revive_battery_count` | — (instance=12) | en | 264x86 | `06_glove_revival-revive_battery_count_en_2_264x86.jpg` | `___` |
| 136 | `06_glove_revival-revive_battery_count` | — (instance=12) | en | 264x86 | `06_glove_revival-revive_battery_count_en_3_264x86.jpg` | `___` |
| 137 | `06_glove_revival-revive_battery_count` | — (instance=12) | en | 264x86 | `06_glove_revival-revive_battery_count_en_4_264x86.jpg` | `___` |
| 138 | `06_glove_tagger-win` | — (instance=13) | en | 320x240 | `06_glove_tagger-win_en_320x240.jpg` | `___` |
| 139 | `06_glove_tagger-lose` | — (instance=14) | en | 320x240 | `06_glove_tagger-lose_en_320x240.jpg` | `___` |
| 140 | `06_glove_player-win` | — (instance=15) | en | 320x240 | `06_glove_player-win_en_320x240.jpg` | `___` |
| 141 | `06_glove_player-lose` | — (instance=16) | en | 320x240 | `06_glove_player-lose_en_320x240.jpg` | `___` |
| 142 | `06_glove_tagger-result` | — (instance=17) | en | 320x240 | `06_glove_tagger-result_en_320x240.jpg` | `___` |
| 143 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_00_150x134.jpg` | `___` |
| 144 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_01_150x134.jpg` | `___` |
| 145 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_02_150x134.jpg` | `___` |
| 146 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_03_150x134.jpg` | `___` |
| 147 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_04_150x134.jpg` | `___` |
| 148 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_05_150x134.jpg` | `___` |
| 149 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_06_150x134.jpg` | `___` |
| 150 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_07_150x134.jpg` | `___` |
| 151 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_08_150x134.jpg` | `___` |
| 152 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_09_150x134.jpg` | `___` |
| 153 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_10_150x134.jpg` | `___` |
| 154 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_11_150x134.jpg` | `___` |
| 155 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_12_150x134.jpg` | `___` |
| 156 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_13_150x134.jpg` | `___` |
| 157 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_14_150x134.jpg` | `___` |
| 158 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_15_150x134.jpg` | `___` |
| 159 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_16_150x134.jpg` | `___` |
| 160 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_17_150x134.jpg` | `___` |
| 161 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_18_150x134.jpg` | `___` |
| 162 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_19_150x134.jpg` | `___` |
| 163 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_20_150x134.jpg` | `___` |
| 164 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_21_150x134.jpg` | `___` |
| 165 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_22_150x134.jpg` | `___` |
| 166 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_23_150x134.jpg` | `___` |
| 167 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_24_150x134.jpg` | `___` |
| 168 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_25_150x134.jpg` | `___` |
| 169 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_26_150x134.jpg` | `___` |
| 170 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_27_150x134.jpg` | `___` |
| 171 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_28_150x134.jpg` | `___` |
| 172 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_29_150x134.jpg` | `___` |
| 173 | `06_glove_tagger-result_lives_taken` | — (instance=19) | en | 150x134 | `06_glove_tagger-result_lives_taken_en_30_150x134.jpg` | `___` |
| 174 | `06_glove_player-result` | — (instance=20) | en | 320x240 | `06_glove_player-result_en_320x240.jpg` | `___` |
| 175 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_00_150x66.jpg` | `___` |
| 176 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_01_150x66.jpg` | `___` |
| 177 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_02_150x66.jpg` | `___` |
| 178 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_03_150x66.jpg` | `___` |
| 179 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_04_150x66.jpg` | `___` |
| 180 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_05_150x66.jpg` | `___` |
| 181 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_06_150x66.jpg` | `___` |
| 182 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_07_150x66.jpg` | `___` |
| 183 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_08_150x66.jpg` | `___` |
| 184 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_09_150x66.jpg` | `___` |
| 185 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_10_150x66.jpg` | `___` |
| 186 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_11_150x66.jpg` | `___` |
| 187 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_12_150x66.jpg` | `___` |
| 188 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_13_150x66.jpg` | `___` |
| 189 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_14_150x66.jpg` | `___` |
| 190 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_15_150x66.jpg` | `___` |
| 191 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_16_150x66.jpg` | `___` |
| 192 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_17_150x66.jpg` | `___` |
| 193 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_18_150x66.jpg` | `___` |
| 194 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_19_150x66.jpg` | `___` |
| 195 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_20_150x66.jpg` | `___` |
| 196 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_21_150x66.jpg` | `___` |
| 197 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_22_150x66.jpg` | `___` |
| 198 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_23_150x66.jpg` | `___` |
| 199 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_24_150x66.jpg` | `___` |
| 200 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_25_150x66.jpg` | `___` |
| 201 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_26_150x66.jpg` | `___` |
| 202 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_27_150x66.jpg` | `___` |
| 203 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_28_150x66.jpg` | `___` |
| 204 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_29_150x66.jpg` | `___` |
| 205 | `06_glove_player-result_lives_lost` | — (instance=22) | en | 150x66 | `06_glove_player-result_lives_lost_en_30_150x66.jpg` | `___` |
| 206 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_00_150x110.jpg` | `___` |
| 207 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_01_150x110.jpg` | `___` |
| 208 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_02_150x110.jpg` | `___` |
| 209 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_03_150x110.jpg` | `___` |
| 210 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_04_150x110.jpg` | `___` |
| 211 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_05_150x110.jpg` | `___` |
| 212 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_06_150x110.jpg` | `___` |
| 213 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_07_150x110.jpg` | `___` |
| 214 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_08_150x110.jpg` | `___` |
| 215 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_09_150x110.jpg` | `___` |
| 216 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_10_150x110.jpg` | `___` |
| 217 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_11_150x110.jpg` | `___` |
| 218 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_12_150x110.jpg` | `___` |
| 219 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_13_150x110.jpg` | `___` |
| 220 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_14_150x110.jpg` | `___` |
| 221 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_15_150x110.jpg` | `___` |
| 222 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_16_150x110.jpg` | `___` |
| 223 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_17_150x110.jpg` | `___` |
| 224 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_18_150x110.jpg` | `___` |
| 225 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_19_150x110.jpg` | `___` |
| 226 | `06_glove_player-result_batteries_gained` | — (instance=23) | en | 150x110 | `06_glove_player-result_batteries_gained_en_20_150x110.jpg` | `___` |

> `Picture pic ID` 란은 Editor 에서 Picture 를 드래그 앤 드롭으로 추가한 뒤 실제 할당된 ID (0, 1, 2, …) 를 적어 MCU 코드와 매칭시키세요.

**MCU 의사코드:**

```c
// 상태 변경 시
page0.bg.pic = pic_id_for_current_state;
```

> **다국어 — Flash 두 벌 배치.** MCU 가 `lang` 전역 변수에 따라 `pic_id_ko_base + offset` ↔ `pic_id_en_base + offset` 로 스왑합니다.

## 3. Overlay 위젯 배치

배경 JPG 에는 점선 마커로 overlay 위젯 자리가 표시돼 있습니다 (`--no-markers` 로 끌 수 있음).
마커 위치에 맞춰 Nextion Editor 에서 Picture / Gif / Button 위젯을 얹으면 됩니다.
**좌표는 전부 배경 이미지 기준 (픽셀, 좌상단 원점)** 입니다.

### 3-A. Number 슬롯 (값별 Picture 스왑)

각 값마다 동일한 사이즈의 JPG 가 1장씩 준비돼 있습니다. Picture 의 `pic` ID 만 바꾸면 값 표시가 됩니다.

#### `06_glove_tagger-result_level` [ko]

- **배경 위 위치** (`06_glove_tagger-result` 기준): x=0 y=36 w=142 h=196  →  neon pad 포함 출력: 142×196
- **출력 사이즈** (내용 142x196, neon pad 포함 142×196)
- **범위**: `0` … `99` (step 1, 총 **100장**), zero-pad 2자리
- **파일명 패턴**: `06_glove_tagger-result_level_<lang>_<value>_142x196.jpg`

**Nextion Editor 에서:**

1. Picture 위젯을 x=0, y=36 에 배치 (크기 142×196).
2. Picture 라이브러리에 `06_glove_tagger-result_level_*` 파일 **100장을 순서대로** (값 0→99) 추가. 연속된 ID 로 들어가도록 한 번에 드래그.
3. 첫 장의 pic ID 를 `06_glove_tagger-result_level_base` (예: 예약번호) 로 기억.

**MCU 의사코드:**

```c
// Nextion 측 위젯 이름은 Editor 에서 영문+숫자 (첫 글자 영문) 로 따로 지정.
// 아래 "widget" 은 그 이름 자리 placeholder.
uint16_t base = /* 06_glove_tagger-result_level_base 에 해당하는 pic ID */;
uint16_t offset = value - 0;
widget.pic = base + offset;
```

#### `06_glove_player-result_level` [ko]

- **배경 위 위치** (`06_glove_player-result` 기준): x=0 y=36 w=142 h=196  →  neon pad 포함 출력: 142×196
- **출력 사이즈** (내용 142x196, neon pad 포함 142×196)
- **범위**: `0` … `99` (step 1, 총 **100장**), zero-pad 2자리
- **파일명 패턴**: `06_glove_player-result_level_<lang>_<value>_142x196.jpg`

**Nextion Editor 에서:**

1. Picture 위젯을 x=0, y=36 에 배치 (크기 142×196).
2. Picture 라이브러리에 `06_glove_player-result_level_*` 파일 **100장을 순서대로** (값 0→99) 추가. 연속된 ID 로 들어가도록 한 번에 드래그.
3. 첫 장의 pic ID 를 `06_glove_player-result_level_base` (예: 예약번호) 로 기억.

**MCU 의사코드:**

```c
// Nextion 측 위젯 이름은 Editor 에서 영문+숫자 (첫 글자 영문) 로 따로 지정.
// 아래 "widget" 은 그 이름 자리 placeholder.
uint16_t base = /* 06_glove_player-result_level_base 에 해당하는 pic ID */;
uint16_t offset = value - 0;
widget.pic = base + offset;
```

#### `06_glove_tagger-result_level` [en]

- **배경 위 위치** (`06_glove_tagger-result` 기준): x=0 y=36 w=142 h=196  →  neon pad 포함 출력: 142×196
- **출력 사이즈** (내용 142x196, neon pad 포함 142×196)
- **범위**: `0` … `99` (step 1, 총 **100장**), zero-pad 2자리
- **파일명 패턴**: `06_glove_tagger-result_level_<lang>_<value>_142x196.jpg`

**Nextion Editor 에서:**

1. Picture 위젯을 x=0, y=36 에 배치 (크기 142×196).
2. Picture 라이브러리에 `06_glove_tagger-result_level_*` 파일 **100장을 순서대로** (값 0→99) 추가. 연속된 ID 로 들어가도록 한 번에 드래그.
3. 첫 장의 pic ID 를 `06_glove_tagger-result_level_base` (예: 예약번호) 로 기억.

**MCU 의사코드:**

```c
// Nextion 측 위젯 이름은 Editor 에서 영문+숫자 (첫 글자 영문) 로 따로 지정.
// 아래 "widget" 은 그 이름 자리 placeholder.
uint16_t base = /* 06_glove_tagger-result_level_base 에 해당하는 pic ID */;
uint16_t offset = value - 0;
widget.pic = base + offset;
```

#### `06_glove_player-result_level` [en]

- **배경 위 위치** (`06_glove_player-result` 기준): x=0 y=36 w=142 h=196  →  neon pad 포함 출력: 142×196
- **출력 사이즈** (내용 142x196, neon pad 포함 142×196)
- **범위**: `0` … `99` (step 1, 총 **100장**), zero-pad 2자리
- **파일명 패턴**: `06_glove_player-result_level_<lang>_<value>_142x196.jpg`

**Nextion Editor 에서:**

1. Picture 위젯을 x=0, y=36 에 배치 (크기 142×196).
2. Picture 라이브러리에 `06_glove_player-result_level_*` 파일 **100장을 순서대로** (값 0→99) 추가. 연속된 ID 로 들어가도록 한 번에 드래그.
3. 첫 장의 pic ID 를 `06_glove_player-result_level_base` (예: 예약번호) 로 기억.

**MCU 의사코드:**

```c
// Nextion 측 위젯 이름은 Editor 에서 영문+숫자 (첫 글자 영문) 로 따로 지정.
// 아래 "widget" 은 그 이름 자리 placeholder.
uint16_t base = /* 06_glove_player-result_level_base 에 해당하는 pic ID */;
uint16_t offset = value - 0;
widget.pic = base + offset;
```

### 3-E. Progress Gauge (xpic 동적 크롭)

진행률 게이지는 **base JPG 가 게이지 0% (빈 상태)** 로 구워져 있고,
**full sprite (100% 채움)** 을 `xpic` 으로 가로 슬라이스만 잘라 위에 덮어 그립니다.
이렇게 하면 0..100 어떤 진행률도 sprite 한 장으로 표현 가능 (number 슬롯처럼 N장 굽지 않음).

#### `06_glove_revival-idle_gauge_full` [ko]

- **base 위 위치** (`06_glove_revival-idle` 기준): x=27 y=41 w=266 h=18
- **Full sprite 사이즈**: 266x18
- **파일명**: `06_glove_revival-idle_gauge_full_ko_266x18.jpg`

**Nextion HMI 의사코드:**

```nextion
// progress: 0..100
xpic <full_pic_id>, 0, 0, (266*progress/100), 18, <base_x>+27, <base_y>+41
```

**MCU 의사코드:**

```c
uint16_t fill_w = (266 * progress) / 100;
// Nextion 측 위젯 이름은 Editor 에서 영문+숫자 (첫 글자 영문) 로 따로 지정.
sendf("xpic %u,0,0,%u,18,%u,%u",
      FULL_PIC_ID, fill_w, BASE_X + 27, BASE_Y + 41);
```

#### `06_glove_revival-idle_gauge_full` [en]

- **base 위 위치** (`06_glove_revival-idle` 기준): x=27 y=41 w=266 h=18
- **Full sprite 사이즈**: 266x18
- **파일명**: `06_glove_revival-idle_gauge_full_en_266x18.jpg`

**Nextion HMI 의사코드:**

```nextion
// progress: 0..100
xpic <full_pic_id>, 0, 0, (266*progress/100), 18, <base_x>+27, <base_y>+41
```

**MCU 의사코드:**

```c
uint16_t fill_w = (266 * progress) / 100;
// Nextion 측 위젯 이름은 Editor 에서 영문+숫자 (첫 글자 영문) 로 따로 지정.
sendf("xpic %u,0,0,%u,18,%u,%u",
      FULL_PIC_ID, fill_w, BASE_X + 27, BASE_Y + 41);
```

---

_자동 생성됨. 재생성: `npm run export -- --ui`_
