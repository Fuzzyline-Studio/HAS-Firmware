# FSM: subaltar

> **Source:** `designs/v3/sub-altar/default_480x800.html`
> **Generated:** 2026-05-01T09:03:49.019Z

## 상태 다이어그램

```mermaid
stateDiagram-v2
  [*] --> ready
  ready --> blink : GAME_START
  blink --> idle : GLOVE_ACTIVATED
  blink --> hunter-victory : HUNTER_WIN
  blink --> hunter-defeat : HUNTER_LOSE
  blink --> ready : RESET
  idle --> tagging : TAG_START
  idle --> used : ALL_USED
  idle --> hunter-victory : HUNTER_WIN
  idle --> hunter-defeat : HUNTER_LOSE
  idle --> ready : RESET
  tagging --> idle : TAG_OK
  tagging --> idle : TAG_CANCEL
  tagging --> hunter-victory : HUNTER_WIN
  tagging --> hunter-defeat : HUNTER_LOSE
  tagging --> ready : RESET
  used --> ready : RESET
  hunter-victory --> ready : RESET
  hunter-defeat --> ready : RESET
```

## 상태 목록

| 상태 | 슬롯(static) | 애니 |
|---|---|---|
| `ready` | 05_sub_altar_ready_ko, 05_sub_altar_ready_en | anim-slam |
| `blink` | 05_sub_altar_blink_ko, 05_sub_altar_blink_en | anim-slam |
| `idle` | 05_sub_altar_idle_ko, 05_sub_altar_idle_en | anim-slam |
| `tagging` | 05_sub_altar_tagging_ko, 05_sub_altar_tagging_en | anim-slam |
| `used` | 05_sub_altar_used_ko, 05_sub_altar_used_en | anim-slam |
| `hunter-victory` | 05_sub_altar_hunter-victory_ko, 05_sub_altar_hunter-victory_en | result-slam |
| `hunter-defeat` | 05_sub_altar_hunter-defeat_ko, 05_sub_altar_hunter-defeat_en | result-slam |

## 전이 목록

| from | event | to |
|---|---|---|
| `ready` | `GAME_START` | `blink` |
| `blink` | `GLOVE_ACTIVATED` | `idle` |
| `blink` | `HUNTER_WIN` | `hunter-victory` |
| `blink` | `HUNTER_LOSE` | `hunter-defeat` |
| `blink` | `RESET` | `ready` |
| `idle` | `TAG_START` | `tagging` |
| `idle` | `ALL_USED` | `used` |
| `idle` | `HUNTER_WIN` | `hunter-victory` |
| `idle` | `HUNTER_LOSE` | `hunter-defeat` |
| `idle` | `RESET` | `ready` |
| `tagging` | `TAG_OK` | `idle` |
| `tagging` | `TAG_CANCEL` | `idle` |
| `tagging` | `HUNTER_WIN` | `hunter-victory` |
| `tagging` | `HUNTER_LOSE` | `hunter-defeat` |
| `tagging` | `RESET` | `ready` |
| `used` | `RESET` | `ready` |
| `hunter-victory` | `RESET` | `ready` |
| `hunter-defeat` | `RESET` | `ready` |

## Nextion / MCU 이벤트 의사코드

```js
// ─── MCU → HMI ───────────────────────────────────────────
// MCU → HMI: 'state.<state-name>' 텍스트 변수 set + 'page <state-name>' 호출

// ─── HMI → MCU (Touch Release 예시) ─────────────────────
// HMI → MCU: printh '<EVENT>\xff\xff\xff'

// 각 Nextion 페이지 Touch Release 이벤트 코드:
//   event: ALL_USED
//     printh "ALL_USED\xff\xff\xff"
//   event: GAME_START  ← 게임 시작 (ready → blink)
//     printh "GAME_START\xff\xff\xff"
//   event: GLOVE_ACTIVATED  ← 술래가 제단에 태그하여 글러브 활성화 완료 (blink → idle)
//     printh "GLOVE_ACTIVATED\xff\xff\xff"
//   event: HUNTER_LOSE  ← 술래 패배 (MCU 판정)
//     printh "HUNTER_LOSE\xff\xff\xff"
//   event: HUNTER_WIN  ← 술래 승리 (MCU 판정)
//     printh "HUNTER_WIN\xff\xff\xff"
//   event: RESET  ← 관리자 리셋 / 다음 라운드
//     printh "RESET\xff\xff\xff"
//   event: TAG_CANCEL  ← 태그 취소 또는 실패
//     printh "TAG_CANCEL\xff\xff\xff"
//   event: TAG_OK  ← 태그 성공 (생명 이전 완료)
//     printh "TAG_OK\xff\xff\xff"
//   event: TAG_START  ← 생명 태그 감지 시작
//     printh "TAG_START\xff\xff\xff"
```

## 동적 슬롯

| 상태 | 슬롯명 패턴 | min | max | 파라미터 |
|---|---|---|---|---|
| `idle` | `05_sub_altar_02_idle_sacrificed` | 0 | 30 | — |
| `idle` | `05_sub_altar_02_idle_max` | 1 | 30 | — |

## JSON 명세

→ `default_480x800_FSM.json` 참조 (동일 디렉토리)
