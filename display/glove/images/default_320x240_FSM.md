# FSM: glove

> **Source:** `designs/v3/glove/default_320x240.html`
> **Generated:** 2026-05-01T09:03:49.019Z

## 상태 다이어그램

```mermaid
stateDiagram-v2
  [*] --> ready
  ready --> tagger-blink : ROLE_TAGGER
  ready --> player-idle : ROLE_SURVIVAL
  tagger-idle --> tagger-blink : TAG_ALTAR
  tagger-idle --> tagger-catche : CAPTURE
  tagger-idle --> tagger-hold : HOLD_LIFE
  tagger-idle --> tagger-win : HUNTER_WIN
  tagger-idle --> tagger-lose : HUNTER_LOSE
  tagger-idle --> ready : RESET
  tagger-blink --> tagger-idle : ALTAR_OK
  tagger-blink --> ready : RESET
  tagger-hold --> tagger-idle : SACRIFICE_DONE
  tagger-hold --> ready : RESET
  tagger-catche --> tagger-idle : DISMISS
  tagger-catche --> ready : RESET
  player-idle --> revival-idle : LIFE_ZERO
  player-idle --> player-win : SURVIVOR_WIN
  player-idle --> player-lose : SURVIVOR_LOSE
  player-idle --> ready : RESET
  revival-idle --> revival-connect : SCAN_OK
  revival-idle --> revival-revive : REVIVE_READY
  revival-idle --> ready : RESET
  revival-connect --> revival-idle : SCAN_END
  revival-connect --> revival-revive : REVIVE_READY
  revival-connect --> ready : RESET
  revival-revive --> player-idle : REVIVE_DONE
  revival-revive --> ready : RESET
  tagger-win --> tagger-result : SHOW_RESULT
  tagger-win --> ready : RESET
  tagger-lose --> tagger-result : SHOW_RESULT
  tagger-lose --> ready : RESET
  player-win --> player-result : SHOW_RESULT
  player-win --> ready : RESET
  player-lose --> player-result : SHOW_RESULT
  player-lose --> ready : RESET
  tagger-result --> ready : RESET
  player-result --> ready : RESET
```

## 상태 목록

| 상태 | 슬롯(static) | 애니 |
|---|---|---|
| `ready` | 06_glove_ready_ko, 06_glove_ready_en | anim-slam |
| `tagger-idle` | 06_glove_tagger-idle_ko, 06_glove_tagger-idle_en | anim-slam |
| `tagger-blink` | 06_glove_tagger-blink_ko, 06_glove_tagger-blink_en | anim-slam |
| `tagger-hold` | 06_glove_tagger-hold_ko, 06_glove_tagger-hold_en | anim-slam |
| `tagger-catche` | 06_glove_tagger-catche_ko, 06_glove_tagger-catche_en | anim-slam |
| `player-idle` | 06_glove_player-idle_ko, 06_glove_player-idle_en | anim-slam |
| `revival-idle` | 06_glove_revival-idle_ko, 06_glove_revival-idle_en | anim-slam |
| `revival-connect` | 06_glove_revival-connect_ko, 06_glove_revival-connect_en | anim-slam |
| `revival-revive` | 06_glove_revival-revive_ko, 06_glove_revival-revive_en | anim-slam |
| `tagger-win` | 06_glove_tagger-win_ko, 06_glove_tagger-win_en | result-slam |
| `tagger-lose` | 06_glove_tagger-lose_ko, 06_glove_tagger-lose_en | result-slam |
| `player-win` | 06_glove_player-win_ko, 06_glove_player-win_en | result-slam |
| `player-lose` | 06_glove_player-lose_ko, 06_glove_player-lose_en | result-slam |
| `tagger-result` | 06_glove_tagger-result_ko, 06_glove_tagger-result_en | anim-slam |
| `player-result` | 06_glove_player-result_ko, 06_glove_player-result_en | anim-slam |

## 전이 목록

| from | event | to |
|---|---|---|
| `ready` | `ROLE_TAGGER` | `tagger-blink` |
| `ready` | `ROLE_SURVIVAL` | `player-idle` |
| `tagger-idle` | `TAG_ALTAR` | `tagger-blink` |
| `tagger-idle` | `CAPTURE` | `tagger-catche` |
| `tagger-idle` | `HOLD_LIFE` | `tagger-hold` |
| `tagger-idle` | `HUNTER_WIN` | `tagger-win` |
| `tagger-idle` | `HUNTER_LOSE` | `tagger-lose` |
| `tagger-idle` | `RESET` | `ready` |
| `tagger-blink` | `ALTAR_OK` | `tagger-idle` |
| `tagger-blink` | `RESET` | `ready` |
| `tagger-hold` | `SACRIFICE_DONE` | `tagger-idle` |
| `tagger-hold` | `RESET` | `ready` |
| `tagger-catche` | `DISMISS` | `tagger-idle` |
| `tagger-catche` | `RESET` | `ready` |
| `player-idle` | `LIFE_ZERO` | `revival-idle` |
| `player-idle` | `SURVIVOR_WIN` | `player-win` |
| `player-idle` | `SURVIVOR_LOSE` | `player-lose` |
| `player-idle` | `RESET` | `ready` |
| `revival-idle` | `SCAN_OK` | `revival-connect` |
| `revival-idle` | `REVIVE_READY` | `revival-revive` |
| `revival-idle` | `RESET` | `ready` |
| `revival-connect` | `SCAN_END` | `revival-idle` |
| `revival-connect` | `REVIVE_READY` | `revival-revive` |
| `revival-connect` | `RESET` | `ready` |
| `revival-revive` | `REVIVE_DONE` | `player-idle` |
| `revival-revive` | `RESET` | `ready` |
| `tagger-win` | `SHOW_RESULT` | `tagger-result` |
| `tagger-win` | `RESET` | `ready` |
| `tagger-lose` | `SHOW_RESULT` | `tagger-result` |
| `tagger-lose` | `RESET` | `ready` |
| `player-win` | `SHOW_RESULT` | `player-result` |
| `player-win` | `RESET` | `ready` |
| `player-lose` | `SHOW_RESULT` | `player-result` |
| `player-lose` | `RESET` | `ready` |
| `tagger-result` | `RESET` | `ready` |
| `player-result` | `RESET` | `ready` |

## Nextion / MCU 이벤트 의사코드

```js
// ─── MCU → HMI ───────────────────────────────────────────
// MCU → HMI: 'state.<state-name>' 텍스트 변수 set + 'page <state-name>' 호출

// ─── HMI → MCU (Touch Release 예시) ─────────────────────
// HMI → MCU: printh '<EVENT>\xff\xff\xff'

// 각 Nextion 페이지 Touch Release 이벤트 코드:
//   event: ALTAR_OK  ← 제단 태그 성공 → 글러브 활성화
//     printh "ALTAR_OK\xff\xff\xff"
//   event: CAPTURE  ← 생존자 포획 (생명칩 이전)
//     printh "CAPTURE\xff\xff\xff"
//   event: DISMISS  ← 포획 결과 화면 닫기
//     printh "DISMISS\xff\xff\xff"
//   event: HOLD_LIFE  ← 생명 보유 상태 진입 (sacrifice 안내 표시)
//     printh "HOLD_LIFE\xff\xff\xff"
//   event: HUNTER_LOSE  ← 술래 패배 (MCU 판정)
//     printh "HUNTER_LOSE\xff\xff\xff"
//   event: HUNTER_WIN  ← 술래 승리 (MCU 판정)
//     printh "HUNTER_WIN\xff\xff\xff"
//   event: LIFE_ZERO  ← 생명 0 → 유령 모드 전환
//     printh "LIFE_ZERO\xff\xff\xff"
//   event: RESET  ← 관리자 리셋 / 다음 라운드
//     printh "RESET\xff\xff\xff"
//   event: REVIVE_DONE  ← 부활 완료 → 생존자 복귀
//     printh "REVIVE_DONE\xff\xff\xff"
//   event: REVIVE_READY  ← 부활 쿨다운 완료
//     printh "REVIVE_READY\xff\xff\xff"
//   event: ROLE_SURVIVAL  ← 역할 결정 — 생존자
//     printh "ROLE_SURVIVAL\xff\xff\xff"
//   event: ROLE_TAGGER  ← 역할 결정 — 술래
//     printh "ROLE_TAGGER\xff\xff\xff"
//   event: SACRIFICE_DONE  ← 제단에서 sacrifice 완료
//     printh "SACRIFICE_DONE\xff\xff\xff"
//   event: SCAN_END  ← 스캔 다이얼로그 닫기
//     printh "SCAN_END\xff\xff\xff"
//   event: SCAN_OK  ← 다른 생존자 글러브 스캔 성공
//     printh "SCAN_OK\xff\xff\xff"
//   event: SHOW_RESULT  ← 결과 배너 → 통계 화면 전환
//     printh "SHOW_RESULT\xff\xff\xff"
//   event: SURVIVOR_LOSE  ← 생존자 패배 (MCU 판정)
//     printh "SURVIVOR_LOSE\xff\xff\xff"
//   event: SURVIVOR_WIN  ← 생존자 승리 (MCU 판정)
//     printh "SURVIVOR_WIN\xff\xff\xff"
//   event: TAG_ALTAR  ← 제단에 태그 시도
//     printh "TAG_ALTAR\xff\xff\xff"
```

## 동적 슬롯

_동적 슬롯 없음_

## JSON 명세

→ `default_320x240_FSM.json` 참조 (동일 디렉토리)
