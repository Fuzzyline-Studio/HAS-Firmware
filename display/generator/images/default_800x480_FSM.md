# FSM: generator

> **Source:** `designs/v3/generator/default_800x480.html`
> **Generated:** 2026-05-01T09:03:49.019Z

## 상태 다이어그램

```mermaid
stateDiagram-v2
  [*] --> ready
  ready --> battery-charging : GAME_START
  battery-charging --> starter-charging : BATTERY_FULL
  battery-charging --> ready : RESET
  starter-charging --> fixed : STARTER_READY
  starter-charging --> ready : RESET
  fixed --> all-fixed : ALL_FIXED
  fixed --> survivor-victory : SURVIVOR_WIN
  fixed --> survivor-defeat : SURVIVOR_LOSE
  fixed --> ready : RESET
  all-fixed --> survivor-victory : SURVIVOR_WIN
  all-fixed --> survivor-defeat : SURVIVOR_LOSE
  all-fixed --> ready : RESET
  survivor-victory --> ready : RESET
  survivor-defeat --> ready : RESET
```

## 상태 목록

| 상태 | 슬롯(static) | 애니 |
|---|---|---|
| `ready` | 04_generator_ready_ko, 04_generator_ready_en | anim-slam |
| `battery-charging` | 04_generator_battery-charging_ko, 04_generator_battery-charging_en | anim-slam |
| `starter-charging` | 04_generator_starter-charging_ko, 04_generator_starter-charging_en | anim-slam |
| `fixed` | 04_generator_fixed_ko, 04_generator_fixed_en | anim-slam |
| `all-fixed` | 04_generator_all-fixed_ko, 04_generator_all-fixed_en | anim-slam |
| `survivor-victory` | 04_generator_survivor-victory_ko, 04_generator_survivor-victory_en | result-slam |
| `survivor-defeat` | 04_generator_survivor-defeat_ko, 04_generator_survivor-defeat_en | result-slam |

## 전이 목록

| from | event | to |
|---|---|---|
| `ready` | `GAME_START` | `battery-charging` |
| `battery-charging` | `BATTERY_FULL` | `starter-charging` |
| `battery-charging` | `RESET` | `ready` |
| `starter-charging` | `STARTER_READY` | `fixed` |
| `starter-charging` | `RESET` | `ready` |
| `fixed` | `ALL_FIXED` | `all-fixed` |
| `fixed` | `SURVIVOR_WIN` | `survivor-victory` |
| `fixed` | `SURVIVOR_LOSE` | `survivor-defeat` |
| `fixed` | `RESET` | `ready` |
| `all-fixed` | `SURVIVOR_WIN` | `survivor-victory` |
| `all-fixed` | `SURVIVOR_LOSE` | `survivor-defeat` |
| `all-fixed` | `RESET` | `ready` |
| `survivor-victory` | `RESET` | `ready` |
| `survivor-defeat` | `RESET` | `ready` |

## Nextion / MCU 이벤트 의사코드

```js
// ─── MCU → HMI ───────────────────────────────────────────
// MCU → HMI: 'state.<state-name>' 텍스트 변수 set + 'page <state-name>' 호출

// ─── HMI → MCU (Touch Release 예시) ─────────────────────
// HMI → MCU: printh '<EVENT>\xff\xff\xff'

// 각 Nextion 페이지 Touch Release 이벤트 코드:
//   event: ALL_FIXED  ← 모든 발전기 수리 완료
//     printh "ALL_FIXED\xff\xff\xff"
//   event: BATTERY_FULL  ← 배터리 슬롯 4개 완충
//     printh "BATTERY_FULL\xff\xff\xff"
//   event: GAME_START
//     printh "GAME_START\xff\xff\xff"
//   event: RESET  ← 관리자 리셋 / 다음 라운드
//     printh "RESET\xff\xff\xff"
//   event: STARTER_READY  ← 스타터 게이지 100% 충전
//     printh "STARTER_READY\xff\xff\xff"
//   event: SURVIVOR_LOSE  ← 생존자 패배 (MCU 판정)
//     printh "SURVIVOR_LOSE\xff\xff\xff"
//   event: SURVIVOR_WIN  ← 생존자 승리 (MCU 판정)
//     printh "SURVIVOR_WIN\xff\xff\xff"
```

## 동적 슬롯

| 상태 | 슬롯명 패턴 | min | max | 파라미터 |
|---|---|---|---|---|
| `battery-charging` | `04_generator_04_battery_charging_count` | 0 | 4 | — |
| `fixed` | `04_generator_06_fixed_count` | 0 | 5 | — |

## JSON 명세

→ `default_800x480_FSM.json` 참조 (동일 디렉토리)
