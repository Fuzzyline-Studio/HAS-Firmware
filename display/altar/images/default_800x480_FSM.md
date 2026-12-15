# FSM: altar

> **Source:** `designs/v3/altar/default_800x480.html`
> **Generated:** 2026-05-01T09:03:49.019Z

## 상태 다이어그램

```mermaid
stateDiagram-v2
  [*] --> ready
  ready --> waiting : GAME_START
  waiting --> activated : TAG_HUNTER
  waiting --> ready : RESET
  activated --> hunter-victory : HUNTER_WIN
  activated --> survivor-victory : SURVIVOR_WIN
  activated --> ready : RESET
  hunter-victory --> ready : RESET
  survivor-victory --> ready : RESET
```

## 상태 목록

| 상태 | 슬롯(static) | 애니 |
|---|---|---|
| `ready` | 02_altar_ready_ko, 02_altar_ready_en | anim-slam |
| `waiting` | 02_altar_waiting_ko, 02_altar_waiting_en | anim-slam |
| `activated` | 02_altar_activated_ko, 02_altar_activated_en | anim-slam |
| `hunter-victory` | 02_altar_hunter-victory_ko, 02_altar_hunter-victory_en | result-slam |
| `survivor-victory` | 02_altar_survivor-victory_ko, 02_altar_survivor-victory_en | result-slam |

## 전이 목록

| from | event | to |
|---|---|---|
| `ready` | `GAME_START` | `waiting` |
| `waiting` | `TAG_HUNTER` | `activated` |
| `waiting` | `RESET` | `ready` |
| `activated` | `HUNTER_WIN` | `hunter-victory` |
| `activated` | `SURVIVOR_WIN` | `survivor-victory` |
| `activated` | `RESET` | `ready` |
| `hunter-victory` | `RESET` | `ready` |
| `survivor-victory` | `RESET` | `ready` |

## Nextion / MCU 이벤트 의사코드

```js
// ─── MCU → HMI ───────────────────────────────────────────
// MCU → HMI: 'state.<state-name>' 텍스트 변수 set + 'page <state-name>' 호출

// ─── HMI → MCU (Touch Release 예시) ─────────────────────
// HMI → MCU: 각 인터랙션 (Touch Release) 에서 printh '<EVENT>\xff\xff\xff'

// 각 Nextion 페이지 Touch Release 이벤트 코드:
//   event: GAME_START  ← 게임 시작 — ready → waiting (술래에게 제단 태그 안내)
//     printh "GAME_START\xff\xff\xff"
//   event: HUNTER_WIN  ← MCU 게임 종료 판정 (술래 승)
//     printh "HUNTER_WIN\xff\xff\xff"
//   event: RESET  ← 관리자 리셋 또는 다음 라운드 시작
//     printh "RESET\xff\xff\xff"
//   event: SURVIVOR_WIN  ← MCU 게임 종료 판정 (생존자 승)
//     printh "SURVIVOR_WIN\xff\xff\xff"
//   event: TAG_HUNTER  ← 술래 글러브 NFC 태그 → 제단 리더 → 글러브 활성화
//     printh "TAG_HUNTER\xff\xff\xff"
```

## 동적 슬롯

| 상태 | 슬롯명 패턴 | min | max | 파라미터 |
|---|---|---|---|---|
| `activated` | `02_altar_03_activated_score` | 0 | 30 | — |
| `activated` | `02_altar_03_activated_max` | 1 | 30 | — |

## JSON 명세

→ `default_800x480_FSM.json` 참조 (동일 디렉토리)
