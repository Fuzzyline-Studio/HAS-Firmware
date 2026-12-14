# Nextion 설정 가이드 — default_800x480.html

> 이 문서는 exporter 가 자동 생성합니다. 디자인 수정 후 `npm run export` 다시 돌리면 갱신됩니다.

- **소스**: `designs/v3/generator/default_800x480.html`
- **패널 해상도**: 800x480
- **지원 언어**: ko (한국어), en (English)
- **생성 시각**: 2026-05-01T09:03:49.019Z

## 1. Nextion Editor 프로젝트 설정

1. `File → New` 에서 대상 패널 모델을 선택합니다 (Enhanced 시리즈 권장).
2. 해상도를 **800x480** 으로 설정합니다. Editor 에서 리사이즈하면 품질이 떨어지므로 정확히 맞춥니다.
3. 배경색은 이미지에 구워져 있으므로 까만색(#000) 그대로 둬도 무방합니다.

## 2. 배경 페이지 / Picture (상태 스왑)

화면 전체 배경은 Page 당 **Picture 위젯 하나**로 충분합니다. 상태 전환 시 MCU 가 `pic` ID 만 교체합니다.

### 배경 이미지 목록

| # | 슬롯 이름 | 상태 | 언어 | 크기 | 파일 | Picture pic ID |
|---|---|---|---|---|---|---|
| 1 | `04_generator_ready` | — (instance=1) | ko | 800x480 | `04_generator_ready_ko_800x480.jpg` | `___` |
| 2 | `04_generator_battery-charging` | — (instance=2) | ko | 800x480 | `04_generator_battery-charging_ko_800x480.jpg` | `___` |
| 3 | `04_generator_starter-charging` | — (instance=7) | ko | 800x480 | `04_generator_starter-charging_ko_800x480.jpg` | `___` |
| 4 | `04_generator_fixed` | — (instance=9) | ko | 800x480 | `04_generator_fixed_ko_800x480.jpg` | `___` |
| 5 | `04_generator_all-fixed` | — (instance=11) | ko | 800x480 | `04_generator_all-fixed_ko_800x480.jpg` | `___` |
| 6 | `04_generator_survivor-victory` | — (instance=12) | ko | 800x480 | `04_generator_survivor-victory_ko_800x480.jpg` | `___` |
| 7 | `04_generator_survivor-defeat` | — (instance=13) | ko | 800x480 | `04_generator_survivor-defeat_ko_800x480.jpg` | `___` |
| 8 | `04_generator_ready` | — (instance=1) | en | 800x480 | `04_generator_ready_en_800x480.jpg` | `___` |
| 9 | `04_generator_battery-charging` | — (instance=2) | en | 800x480 | `04_generator_battery-charging_en_800x480.jpg` | `___` |
| 10 | `04_generator_starter-charging` | — (instance=7) | en | 800x480 | `04_generator_starter-charging_en_800x480.jpg` | `___` |
| 11 | `04_generator_fixed` | — (instance=9) | en | 800x480 | `04_generator_fixed_en_800x480.jpg` | `___` |
| 12 | `04_generator_all-fixed` | — (instance=11) | en | 800x480 | `04_generator_all-fixed_en_800x480.jpg` | `___` |
| 13 | `04_generator_survivor-victory` | — (instance=12) | en | 800x480 | `04_generator_survivor-victory_en_800x480.jpg` | `___` |
| 14 | `04_generator_survivor-defeat` | — (instance=13) | en | 800x480 | `04_generator_survivor-defeat_en_800x480.jpg` | `___` |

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

#### `04_generator_06_fixed_count` [ko]

- **배경 위 위치** (`04_generator_fixed` 기준): x=140 y=193 w=70 h=96  →  neon pad 포함 출력: 86×112
- **출력 사이즈** (내용 70x96, neon pad 포함 86×112)
- **범위**: `0` … `5` (step 1, 총 **6장**), zero-pad 1자리
- **파일명 패턴**: `04_generator_06_fixed_count_<lang>_<value>_86x112.jpg`

**Nextion Editor 에서:**

1. Picture 위젯을 x=140, y=193 에 배치 (크기 86×112).
2. Picture 라이브러리에 `04_generator_06_fixed_count_*` 파일 **6장을 순서대로** (값 0→5) 추가. 연속된 ID 로 들어가도록 한 번에 드래그.
3. 첫 장의 pic ID 를 `04_generator_06_fixed_count_base` (예: 예약번호) 로 기억.

**MCU 의사코드:**

```c
// Nextion 측 위젯 이름은 Editor 에서 영문+숫자 (첫 글자 영문) 로 따로 지정.
// 아래 "widget" 은 그 이름 자리 placeholder.
uint16_t base = /* 04_generator_06_fixed_count_base 에 해당하는 pic ID */;
uint16_t offset = value - 0;
widget.pic = base + offset;
```

#### `04_generator_06_fixed_count` [en]

- **배경 위 위치** (`04_generator_fixed` 기준): x=140 y=192 w=70 h=96  →  neon pad 포함 출력: 86×112
- **출력 사이즈** (내용 70x96, neon pad 포함 86×112)
- **범위**: `0` … `5` (step 1, 총 **6장**), zero-pad 1자리
- **파일명 패턴**: `04_generator_06_fixed_count_<lang>_<value>_86x112.jpg`

**Nextion Editor 에서:**

1. Picture 위젯을 x=140, y=192 에 배치 (크기 86×112).
2. Picture 라이브러리에 `04_generator_06_fixed_count_*` 파일 **6장을 순서대로** (값 0→5) 추가. 연속된 ID 로 들어가도록 한 번에 드래그.
3. 첫 장의 pic ID 를 `04_generator_06_fixed_count_base` (예: 예약번호) 로 기억.

**MCU 의사코드:**

```c
// Nextion 측 위젯 이름은 Editor 에서 영문+숫자 (첫 글자 영문) 로 따로 지정.
// 아래 "widget" 은 그 이름 자리 placeholder.
uint16_t base = /* 04_generator_06_fixed_count_base 에 해당하는 pic ID */;
uint16_t offset = value - 0;
widget.pic = base + offset;
```

### 3-B. 애니메이션 (Picture 프레임 스왑)

Nextion `Gif` 위젯보다 Picture + 타이머가 용량·타이밍 제어 면에서 유리합니다.

#### `04_generator_03_battery_1_anim` [ko]

- **위치** (`04_generator_battery-charging` 기준): x=178 y=160 w=96 h=170
- **사이즈**: 96x170
- **프레임**: 25 장 @ 12 fps (총 2000 ms, 프레임당 ~83 ms)
- **파일명**: `04_generator_03_battery_1_anim_ko_frame_<NNN>_96x170.jpg`

**Nextion Editor 에서:**

1. Picture 위젯을 위치에 배치 (크기 96x170).
2. Picture 라이브러리에 `04_generator_03_battery_1_anim_frame_*.jpg` **25장을 순서대로** 추가.

**MCU 타이머 의사코드:**

```c
// 83ms 주기의 Timer 이벤트로 호출
static uint8_t f = 0;
f = (f + 1) % 25;
widget.pic = anim_base + f;  // anim_base = 04_generator_03_battery_1_anim_frame_001 의 pic ID
```

#### `04_generator_03_battery_2_anim` [ko]

- **위치** (`04_generator_battery-charging` 기준): x=294 y=160 w=96 h=170
- **사이즈**: 96x170
- **프레임**: 25 장 @ 12 fps (총 2000 ms, 프레임당 ~83 ms)
- **파일명**: `04_generator_03_battery_2_anim_ko_frame_<NNN>_96x170.jpg`

**Nextion Editor 에서:**

1. Picture 위젯을 위치에 배치 (크기 96x170).
2. Picture 라이브러리에 `04_generator_03_battery_2_anim_frame_*.jpg` **25장을 순서대로** 추가.

**MCU 타이머 의사코드:**

```c
// 83ms 주기의 Timer 이벤트로 호출
static uint8_t f = 0;
f = (f + 1) % 25;
widget.pic = anim_base + f;  // anim_base = 04_generator_03_battery_2_anim_frame_001 의 pic ID
```

#### `04_generator_03_battery_3_anim` [ko]

- **위치** (`04_generator_battery-charging` 기준): x=410 y=160 w=96 h=170
- **사이즈**: 96x170
- **프레임**: 25 장 @ 12 fps (총 2000 ms, 프레임당 ~83 ms)
- **파일명**: `04_generator_03_battery_3_anim_ko_frame_<NNN>_96x170.jpg`

**Nextion Editor 에서:**

1. Picture 위젯을 위치에 배치 (크기 96x170).
2. Picture 라이브러리에 `04_generator_03_battery_3_anim_frame_*.jpg` **25장을 순서대로** 추가.

**MCU 타이머 의사코드:**

```c
// 83ms 주기의 Timer 이벤트로 호출
static uint8_t f = 0;
f = (f + 1) % 25;
widget.pic = anim_base + f;  // anim_base = 04_generator_03_battery_3_anim_frame_001 의 pic ID
```

#### `04_generator_03_battery_4_anim` [ko]

- **위치** (`04_generator_battery-charging` 기준): x=526 y=160 w=96 h=170
- **사이즈**: 96x170
- **프레임**: 25 장 @ 12 fps (총 2000 ms, 프레임당 ~83 ms)
- **파일명**: `04_generator_03_battery_4_anim_ko_frame_<NNN>_96x170.jpg`

**Nextion Editor 에서:**

1. Picture 위젯을 위치에 배치 (크기 96x170).
2. Picture 라이브러리에 `04_generator_03_battery_4_anim_frame_*.jpg` **25장을 순서대로** 추가.

**MCU 타이머 의사코드:**

```c
// 83ms 주기의 Timer 이벤트로 호출
static uint8_t f = 0;
f = (f + 1) % 25;
widget.pic = anim_base + f;  // anim_base = 04_generator_03_battery_4_anim_frame_001 의 pic ID
```

#### `04_generator_05_starter_pull_anim` [ko]

- **위치** (`04_generator_starter-charging` 기준): x=280 y=140 w=240 h=193
- **사이즈**: 240x193
- **프레임**: 25 장 @ 12 fps (총 2000 ms, 프레임당 ~83 ms)
- **파일명**: `04_generator_05_starter_pull_anim_ko_frame_<NNN>_240x193.jpg`

**Nextion Editor 에서:**

1. Picture 위젯을 위치에 배치 (크기 240x193).
2. Picture 라이브러리에 `04_generator_05_starter_pull_anim_frame_*.jpg` **25장을 순서대로** 추가.

**MCU 타이머 의사코드:**

```c
// 83ms 주기의 Timer 이벤트로 호출
static uint8_t f = 0;
f = (f + 1) % 25;
widget.pic = anim_base + f;  // anim_base = 04_generator_05_starter_pull_anim_frame_001 의 pic ID
```

#### `04_generator_03_battery_1_anim` [en]

- **위치** (`04_generator_battery-charging` 기준): x=178 y=160 w=96 h=170
- **사이즈**: 96x170
- **프레임**: 25 장 @ 12 fps (총 2000 ms, 프레임당 ~83 ms)
- **파일명**: `04_generator_03_battery_1_anim_en_frame_<NNN>_96x170.jpg`

**Nextion Editor 에서:**

1. Picture 위젯을 위치에 배치 (크기 96x170).
2. Picture 라이브러리에 `04_generator_03_battery_1_anim_frame_*.jpg` **25장을 순서대로** 추가.

**MCU 타이머 의사코드:**

```c
// 83ms 주기의 Timer 이벤트로 호출
static uint8_t f = 0;
f = (f + 1) % 25;
widget.pic = anim_base + f;  // anim_base = 04_generator_03_battery_1_anim_frame_001 의 pic ID
```

#### `04_generator_03_battery_2_anim` [en]

- **위치** (`04_generator_battery-charging` 기준): x=294 y=160 w=96 h=170
- **사이즈**: 96x170
- **프레임**: 25 장 @ 12 fps (총 2000 ms, 프레임당 ~83 ms)
- **파일명**: `04_generator_03_battery_2_anim_en_frame_<NNN>_96x170.jpg`

**Nextion Editor 에서:**

1. Picture 위젯을 위치에 배치 (크기 96x170).
2. Picture 라이브러리에 `04_generator_03_battery_2_anim_frame_*.jpg` **25장을 순서대로** 추가.

**MCU 타이머 의사코드:**

```c
// 83ms 주기의 Timer 이벤트로 호출
static uint8_t f = 0;
f = (f + 1) % 25;
widget.pic = anim_base + f;  // anim_base = 04_generator_03_battery_2_anim_frame_001 의 pic ID
```

#### `04_generator_03_battery_3_anim` [en]

- **위치** (`04_generator_battery-charging` 기준): x=410 y=160 w=96 h=170
- **사이즈**: 96x170
- **프레임**: 25 장 @ 12 fps (총 2000 ms, 프레임당 ~83 ms)
- **파일명**: `04_generator_03_battery_3_anim_en_frame_<NNN>_96x170.jpg`

**Nextion Editor 에서:**

1. Picture 위젯을 위치에 배치 (크기 96x170).
2. Picture 라이브러리에 `04_generator_03_battery_3_anim_frame_*.jpg` **25장을 순서대로** 추가.

**MCU 타이머 의사코드:**

```c
// 83ms 주기의 Timer 이벤트로 호출
static uint8_t f = 0;
f = (f + 1) % 25;
widget.pic = anim_base + f;  // anim_base = 04_generator_03_battery_3_anim_frame_001 의 pic ID
```

#### `04_generator_03_battery_4_anim` [en]

- **위치** (`04_generator_battery-charging` 기준): x=526 y=160 w=96 h=170
- **사이즈**: 96x170
- **프레임**: 25 장 @ 12 fps (총 2000 ms, 프레임당 ~83 ms)
- **파일명**: `04_generator_03_battery_4_anim_en_frame_<NNN>_96x170.jpg`

**Nextion Editor 에서:**

1. Picture 위젯을 위치에 배치 (크기 96x170).
2. Picture 라이브러리에 `04_generator_03_battery_4_anim_frame_*.jpg` **25장을 순서대로** 추가.

**MCU 타이머 의사코드:**

```c
// 83ms 주기의 Timer 이벤트로 호출
static uint8_t f = 0;
f = (f + 1) % 25;
widget.pic = anim_base + f;  // anim_base = 04_generator_03_battery_4_anim_frame_001 의 pic ID
```

#### `04_generator_05_starter_pull_anim` [en]

- **위치** (`04_generator_starter-charging` 기준): x=280 y=140 w=240 h=193
- **사이즈**: 240x193
- **프레임**: 25 장 @ 12 fps (총 2000 ms, 프레임당 ~83 ms)
- **파일명**: `04_generator_05_starter_pull_anim_en_frame_<NNN>_240x193.jpg`

**Nextion Editor 에서:**

1. Picture 위젯을 위치에 배치 (크기 240x193).
2. Picture 라이브러리에 `04_generator_05_starter_pull_anim_frame_*.jpg` **25장을 순서대로** 추가.

**MCU 타이머 의사코드:**

```c
// 83ms 주기의 Timer 이벤트로 호출
static uint8_t f = 0;
f = (f + 1) % 25;
widget.pic = anim_base + f;  // anim_base = 04_generator_05_starter_pull_anim_frame_001 의 pic ID
```

---

_자동 생성됨. 재생성: `npm run export -- --ui`_
