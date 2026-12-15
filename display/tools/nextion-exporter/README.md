# @has2-nextion/exporter

> HAS-Firmware로 옮겨진 뒤의 구조·명령은 [display/README.md](../../README.md)가 기준이다. 아래의 `designs/v2`·`v3`, `sub-altar` 경로는 옛 레포 기준이다.

Hide & Seek Nextion 패널 (Enhanced K시리즈) 용 이미지/GIF/애니메이션 애셋을 HTML 디자인에서 자동 추출한다.
HTML 만 주면 **CSS animation → JPG 프레임 시퀀스 (anim)**, **\<video>/\<canvas>/\<img .gif> → GIF**,
**텍스트 전용 블록 → 폰트 후보**, **나머지 → JPG** 로 자동 분류해서 `exports/` 에 떨군다.
필요하면 `data-nx-*` 속성으로 언제든 오버라이드 가능.

## 전제

- 타겟 패널: 800×480 × 3개 (Altar / Generator / ItemBox) + 480×800 portrait × 1개 (SubAltar · 소제단) + 320×240 × 1개 (Glove · IoT 글러브)
- 출력: JPG (정적) + GIF (애니메이션, 품질 우선) + 폰트 후보 리포트
- Node 20+, gifski, Playwright

## 최초 세팅

레포 루트에서 한 번만 실행.

```bash
# 1) gifski 설치 (GIF 품질 핵심)
# macOS
brew install gifski
# Linux
cargo install gifski   # 또는 https://gif.ski/ 에서 바이너리

# 2) Node 의존성 (레포 루트에서)
npm install
npx playwright install chromium
```

## 사용법

```bash
npm run export                          # designs/ 전체 → exports/ (auto 모드 ON)
npm run export:watch                    # 파일 변경 시 자동 재빌드
npm run export -- --only=03_altar       # 이름에 "03_altar" 들어간 것만
npm run export -- --no-auto             # legacy: data-nx-export 있는 것만
npm run export -- --compare             # 원본 vs 재조립 스크린샷 diff 생성
npm run export -- --ui                  # 라이브 대시보드 (브라우저)
npm run export -- --langs=ko            # lang-aware 페이지 중 ko 만 추출 (override)
npm run export -- --no-markers          # 배경 JPG/anim 에 overlay 슬롯 위치 마커 그리지 않음
npm run inspect                         # 태깅 리뷰 + Playground + 소스 편집기 — http://127.0.0.1:5178
```

빌드 끝에 `exports/export-report.json` + **Nextion Editor 작업자용 설정 가이드**
(`exports/NEXTION_SETUP.md` 인덱스 + 디자인별 `<stem>_SETUP.md`) 가 생기고,
폰트 TTF/OTF/WOFF 소스는 레포 루트의 `assets/fonts/sources/` 로 자동 수집된다.

## Nextion 설정 가이드 (`NEXTION_SETUP.md`)

프로그래머에게 HMI 프로젝트 조립 방법을 넘길 때 쓰는 Markdown. 디자인별 소스
해석 결과를 **좌표/사이즈/파일명 패턴/MCU 의사코드** 로 풀어 적어둔다.

- `exports/NEXTION_SETUP.md` — 전체 디자인 인덱스 + 폰트·Flash 용량 요약 + 공통 주의사항
- `exports/<vN>/<device>/<stem>_SETUP.md` — 디자인 1장당 상세 가이드:
  - 배경 Picture 목록 (상태별, 언어별, pic ID 빈칸 포함)
  - Overlay 위젯 좌표 (number / anim / gif / button) — 모두 배경 이미지 기준 픽셀 좌표
  - Number 슬롯 값별 스왑표 + base pic ID + `value - min` offset 산식
  - Anim 프레임 시퀀스 타이머 추천 주기 (fps → ms)
  - 버튼 normal/pressed 파일 매핑
- UI 헤더에 `NEXTION_SETUP.md` 링크가 뜨며, 소스 수정 후 재빌드하면 갱신된다

## Live UI (`--ui`)

빌드 진행 상황을 브라우저에서 실시간으로 확인한다. 번들러·프레임워크 없는 순수 Node
HTTP + Server-Sent Events. 추가 설치 불필요.

```bash
npm run export -- --ui              # 원샷 빌드 + 서버 유지 (Ctrl+C 로 종료)
npm run export -- --ui --watch      # 파일 변경마다 자동 재빌드 + 실시간 반영
npm run export -- --ui --compare    # 3-up diff 이미지 (original / reassembled / diff)
npm run export -- --ui --port=6000 --no-open   # 포트 변경 + 자동 오픈 억제
```

대시보드 구성:

- **Header** — 전체 progress bar, 빌드/완료 상태 pill, 파일/export/warn/err 카운터
- **Sidebar** — 소스 HTML 리스트 (pending · processing · done · error 아이콘 + 타겟
  진행률)
- **Main**
  - Exports 그리드 — 각 JPG/GIF 썸네일이 `target:done` 이벤트 시점에 즉시 채워짐.
    GIF / number 슬롯은 진행률 표시 (100ms 쓰로틀)
  - Compare 3-up — `--compare` 가 켜져 있을 때 원본·재조립·diff 이미지 + diff_ratio
    pill (`< 0.1%` 🟢, `< 1%` 🟡, 그 외 🔴)
  - Font candidates — 원본 font 를 그대로 렌더한 sample + Nextion Editor 세팅 안내
  - Errors / Warnings — 파일별로 분리 표시 (scope=`export`/`compare`/`file` 은 error,
    나머지는 warning)
- 우측 하단 **`console`** 토글 — 원시 이벤트 스트림 (디버그용)

기본 포트는 `5175`. 접속은 `http://127.0.0.1:<port>` 만 허용 (외부 바인딩 없음). WSL2
에선 `wslview` → `explorer.exe` → `xdg-open` 순으로 자동 오픈을 시도하고, 실패해도
URL 만 출력하고 빌드를 계속 진행한다.

SSE 스트림은 ring buffer 로 최근 이벤트를 보관하므로 브라우저 F5 새로고침 시 현재까지의
상태가 그대로 복원된다. `--watch` 모드에서 새 빌드가 시작되면 버퍼를 비우고 새 run 을
방송한다 (자동 오픈은 첫 run 에서만).

## 인스펙터 (`inspect`)

`npm run inspect` 한 번에 세 가지 UI 가 같은 서버 (기본 `http://127.0.0.1:5178`) 에 뜬다:

1. **태깅 리뷰** — 호스트 HTML 을 iframe 에 띄우고 모든 슬롯에 색상 오버레이
2. **Playground** — 디바이스 한 대를 골라 상태를 클릭으로 전이, 슬라이더로 숫자 입력, 태그 토글
3. **GUI 편집기** — 캔버스에서 마우스로 드래그/리사이즈/텍스트 편집 → JSX 소스 자동 갱신
4. **소스 편집기** — Playground 에서 JSX/FSM/CSS 를 바로 편집·저장 → 자동 리로드

```bash
npm run inspect                     # http://127.0.0.1:5178
npm run inspect -- --port=5180      # 포트 변경
```

좌측 사이드바에서 **▶ Playground** 또는 디자인 호스트 파일 선택.

### 1. 태깅 리뷰 (호스트 파일)

`designs/**/*.html` 을 클릭하면 iframe 에 실제 렌더된 상태 위로 **타입별 색상 outline + 라벨**
이 깔린다. 디자이너에게 JSX 작성을 맡긴 뒤 결과를 빠르게 sanity-check 할 때 쓴다.

- 좌하단 요약 — `N tagged · M missing`
- 우상단 범례 — type ↔ 색상 매핑

색상 코드:

| type    | 색상   |
| ------- | ------ |
| number  | 마젠타 |
| anim    | 시안   |
| gif     | 오렌지 |
| jpg     | 그린   |
| font    | 블루   |
| button  | 보라   |
| missing | 레드   |

**missing**: 디지털 텍스트(예: `{count}`)가 보이는데 `data-nx-number-*` 태그가
없는 후보. 휴리스틱이라 false positive 가 가끔 뜨지만, 0 으로 유지하는 걸
목표로 JSX 에서 태그를 달면 됨 (또는 근본적으로 배경 JPG 에 포함될 값이면 무시).

단축키 (호스트 iframe 안에서):

- <kbd>O</kbd> — 오버레이 on/off
- <kbd>L</kbd> — 라벨 on/off
- <kbd>W</kbd> — 경고(missing)만 표시

### 2. Playground — 인터랙티브 디바이스 시뮬레이터

`/play` 또는 사이드바 ▶ Playground 에서 진입. 호스트 HTML 처럼 모든 슬롯을
한꺼번에 띄우는 대신, **디바이스 한 대를 골라 단일 인스턴스로 렌더링** 하고 FSM 의
상태/이벤트와 컴포넌트의 prop 을 라이브로 조작한다.

레이아웃:

- **헤더** — 디바이스 드롭다운 (Altar / Generator / ItemBox / SubAltar / Glove), 캔버스
  사이즈 표시, `TAGS` / `LABELS` 토글, `RESET`, `EDIT`
- **좌측 패널 (FSM 컨트롤)**
  - 현재 상태 큼지막하게 표시
  - **가능한 이벤트** — 현재 state 의 `on: { EVENT: target, ... }` 가 그대로 버튼화.
    클릭하면 target state 로 전이. 호버 시 FSM 의 `interface.events[EVENT]` 메모 툴팁
  - **상태 직접 점프** — 모든 state 리스트, 클릭으로 즉시 이동
  - **인터페이스** — MCU↔HMI 프로토콜 메모 (FSM `interface` 필드)
- **중앙 스테이지** — 디바이스 실제 픽셀 사이즈로 렌더 (800×480 또는 480×800 portrait).
  우상단 줌 ± / ⤢ (fit-to-screen), 좌하단 태그 색상 범례. 태그된 요소 위에 점선
  outline + `NUMBER · 02_altar_03_activated_score_max13 [0..13]` 같은 라벨
- **우측 패널 (파라미터 슬라이더)**
  - **언어** — `params.lang.values` (보통 ko/en) 세그먼트 토글
  - **maxLives** — `params.maxLives` 가 있는 디바이스만 (Altar/SubAltar), 1~30 슬라이더
  - **기타 prop 슬라이더** — 디바이스별로:
    - Altar: `hunterScore` (0~maxLives)
    - Generator: `batteries` (0~4), `starterGauge` (0~100%), `fixedCount` (0~5), `id`
    - ItemBox: `puzzleProgress`, `batteryCount` (1~4), `lifeChips`, `id`
    - SubAltar: `sacrificed` (0~maxLives), `livesHeld`
    - Glove: `reviveProgress` (0~100%, ghost 모드), `batteryCount` (0~4), `id`
  - **이 상태의 동적 슬롯** — 현재 state 의 `dynamic[]` / `slots[]` / `slotPattern`
    을 미리보기 (값에 `{maxLives}` 치환됨)

단축키:

- <kbd>O</kbd> 오버레이 · <kbd>L</kbd> 라벨 · <kbd>G</kbd> 그리드 · <kbd>R</kbd> 리셋 · <kbd>E</kbd> 편집기

선택한 디바이스/상태/lang/슬라이더 값은 `localStorage` 에 저장되어 새로고침해도
유지된다 (`RESET` 으로 초기화).

#### FSM 인라인 편집

좌측 패널에서 마우스 한 번으로 FSM 명세 (`<Device>.fsm.js`) 를 직접 갱신:

- **현재 상태** 박스의 `★ INITIAL` pill — 현재 state 가 initial 인지 표시
- **가능한 이벤트** 옆 `+` — 새 트랜지션 추가 (이벤트명 + 타깃 state 드롭다운)
- 각 트랜지션 버튼 hover → `✎` (이벤트명/타깃 변경) · `×` (삭제). 본문 클릭은 기존대로 전이 발동
- **상태 목록** 옆 `+` — 새 state 추가 (`name: { on: {} }`)
- 각 state 행 hover → `★` (initial 로 설정) · `×` (삭제). state rename 은 다중 참조 안전을 위해 EDIT 모달로 위임
- 변경 시 즉시 패치 + 페이지 리로드 — 펜딩 큐에 안 쌓임 (FSM 변경은 시각 미리보기가 의미 없음)
- delete-state 시 transition target 등에서 참조 중이면 warning + 직접 정리 안내

지원되는 작업: `add-transition`, `delete-transition`, `rename-event`, `set-transition-target`, `add-state`, `delete-state`, `set-initial`. params/interface 같은 메타는 EDIT 모달에서 직접 수정.

### 3. GUI 편집기 (Playground 안)

캔버스에 그려진 **모든 JSX 요소** (태깅 여부 무관) 를 마우스로 직접 이동·리사이즈·
텍스트 편집한다. 변경 사항은 펜딩 큐에 쌓였다가 **APPLY** 버튼 한 번으로 JSX 원본에
패치된다 — 정규식 + brace-balance 기반의 surgical 갱신이라 주변 코드 포맷팅·주석은
그대로 유지된다.

매칭 메커니즘 (자동, 사용자가 신경 쓸 필요 없음):

- **`data-nx-name`** — Nextion export 태그가 붙은 요소는 이 이름으로 매칭. 템플릿 리터럴
  (`` `..${X}..` ``) 도 인식
- **`data-gui-id`** — Babel 플러그인이 컴파일 시점에 모든 JSXOpeningElement 에 자동
  주입하는 `<file>:<line>:<col>` 식별자. 태깅 안 된 요소도 매칭 가능
- 클라이언트는 더 안정적인 `nxName` 을 우선 사용, 없으면 `guiId` 로 fallback

#### 사용 흐름

1. 캔버스의 요소 클릭 → **선택 (노란 outline + 8 핸들)**. 우측 패널의 `선택 요소`
   인스펙터에 type / name / range / pos / size / 소스 파일·라인 + `OPEN IN EDITOR` 가 표시됨
2. **드래그** — 노란 박스 본체 끌어 이동 (좌상단 기준 left/top). 마우스 옆에 HUD 가 떠서 `Δ` + 새 좌표 실시간 표시
3. **리사이즈** — 8 핸들 중 하나 끌기. HUD 가 width/height 를 보여줌
4. **인라인 텍스트** — 단일 텍스트 노드 더블클릭 → contentEditable. <kbd>Enter</kbd> 로 커밋, <kbd>Esc</kbd> 로 취소
5. **APPLY** — 헤더 우측의 `★ N APPLY` 클릭 → 서버가 JSX 의 `style={{...}}` 안의
   numeric prop (`top`, `left`, `width`, `height` 등) 또는 단일 텍스트 노드를 갱신 →
   `/files/write` 로 저장 → 페이지 자동 리로드 (디바이스/상태/슬라이더는 localStorage 유지)
6. **DISCARD** — 펜딩 변경 모두 취소 (페이지 리로드)

#### 단축키 (요소 선택된 상태)

- <kbd>←</kbd>/<kbd>→</kbd>/<kbd>↑</kbd>/<kbd>↓</kbd> — 1px nudge
- <kbd>Shift</kbd>+화살표 — 10px nudge
- <kbd>Esc</kbd> — 인라인 텍스트 취소 또는 선택 해제
- <kbd>Alt</kbd> 누른 채 드래그 — 5px 그리드 스냅
- <kbd>Alt</kbd>+<kbd>Shift</kbd> 드래그 — 10px 스냅

#### 픽셀 그리드

헤더 `GRID` (또는 <kbd>G</kbd>) 로 토글. 10px 점 + 50px 실선 + 100px 굵은선.
정렬 기준 잡을 때 활용.

#### 패치 가능 / 불가능 (lock 표시)

GUI 가 직접 갱신할 수 있는 prop:

- 인라인 `style={{ top: 60, left: 80, width: 200, height: 100 }}` 처럼 numeric literal
- `style={{ top: "60px" }}` 같은 px 문자열
- 자식이 단일 텍스트 노드인 경우 — 텍스트 갱신
- 누락된 prop 은 자동 삽입 (들여쓰기·줄바꿈 매칭)

거부되는 케이스 (인스펙터에 `lock` 표시 + APPLY 시 warning):

- `top: SY - H` 같은 표현식 값 — 변수/연산은 GUI 가 손대지 않음. 모달 편집기에서 직접
- `top: \`${pct}%\`` 같은 동적 단위
- 자식이 여러 개거나 JSX expression children 인 텍스트
- `position: static` 인 요소 — `top/left` 갱신해도 효과 없으므로 lock

표현식 값은 `OPEN IN EDITOR` 로 모달 편집기를 해당 라인에 띄워 손으로 고친다.

#### 안전 장치

- 패치는 서버에서 정규식 매칭 실패 시 해당 prop 만 skip + warning. 다른 prop 영향 없음
- `data-nx-name` 이 없거나 매칭이 안 되면 변경 안 됨 (warning 으로 보고)
- 파일 쓰기 전 항상 `/files/patch` 의 dry-run 응답을 받아본 뒤 `/files/write` 로 PUT

### 4. 소스 편집기 (Playground 안)

Playground 헤더의 **EDIT** 또는 <kbd>E</kbd> → 풀스크린 모달이 열리고 `designs/`
하위의 모든 편집가능 파일이 드롭다운에 나온다. 디바이스 JSX → FSM → CSS → HTML
순으로 정렬되며, 현재 보고 있는 디바이스의 JSX 가 자동 선택된다.

기능:

- **CodeMirror 5** + `material-darker` 테마 + JSX/CSS/HTML 모드 자동 전환
- 라인넘버, 괄호 매칭/자동 닫기
- <kbd>Ctrl</kbd>+<kbd>S</kbd> (Mac: <kbd>Cmd</kbd>+<kbd>S</kbd>) 또는 **SAVE** —
  저장 성공 시 **페이지 자동 리로드** → 변경된 JSX/FSM/CSS 가 즉시 스테이지에 반영
  (디바이스/상태/슬라이더 값은 `localStorage` 라 유지됨)
- **REVERT** — 저장 안 한 변경 되돌리기
- **CLOSE** 또는 <kbd>Esc</kbd> — 닫기 (더티 상태면 confirm)
- 더티 상태에서 다른 파일 / 페이지 닫으려 하면 경고

서버 측 안전장치:

- 화이트리스트 확장자만 read/write — `.jsx · .js · .mjs · .css · .html`
- 경로는 항상 `designs/` 안으로 강제 (`..` traversal 차단)
- 본문 5MB 한도, `127.0.0.1` localhost 만 바인드 (외부 노출 없음)

워크플로 예: Altar.jsx 의 `state === "ready"` 분기에서 텍스트를 바꾸고 <kbd>Ctrl</kbd>+<kbd>S</kbd>
→ 페이지가 리로드되면서 즉시 Playground 스테이지에 결과 반영. FSM (`Altar.fsm.js`)
도 같은 방식으로 편집 가능하므로 상태 추가 / 이벤트 추가 → 좌측 패널에 즉시 반영.

## 자동 분류 규칙 (Hybrid)

요소마다 아래 순서로 판정. 가장 먼저 매치되는 규칙이 이긴다.

| #   | 조건                                                 | 결과                             |
| --- | ---------------------------------------------------- | -------------------------------- |
| 1   | `data-nx-export="..."` 속성 있음                     | 속성 값 그대로 (legacy 호환)     |
| 2   | `data-nx-skip` 속성 있음                             | **제외**                         |
| 3   | `data-nx-number-min` 또는 `data-nx-number-max` 존재  | `number` (범위 프리렌더)         |
| 4   | `nx-state-*` 클래스가 2종 이상 자기+자식에 존재      | `button`                         |
| 5   | CSS animation 감지 (`getAnimations({subtree:true})`) | `anim` (JPG 프레임 시퀀스)       |
| 6   | `<video>` / `<canvas>` / `<img *.gif>`               | `gif` (timeline 제어 불가 → GIF) |
| 7   | 직계 자식이 텍스트 노드뿐 + 단색 배경 + 웹폰트 사용  | `font` (후보 리포트만)           |
| 8   | 그 외                                                | `jpg`                            |

자동 스캔 범위는 기본적으로 `<body>` 의 **top-level 자식** 만. 너무 많으면
`<div data-nx-auto-root>` 로 스캔 루트를 좁힐 수 있음.

## 네이밍 컨벤션

파일명은 알파벳 정렬만으로도 **장치/상태별 그룹핑이 그대로 보이도록** 접두 숫자를 붙인다.

```
<NN>_<device>_<MM>_<state>_<WxH>.<ext>
└┬┘ └──┬───┘ └┬┘ └──┬───┘ └──┬───┘
 │    │      │    │        └── 크기 (exporter 가 자동 첨부)
 │    │      │    └── 소분류: 게임 플로우 순서대로 붙인 state 번호
 │    │      └── 소분류 순번 (01 부터 zero-pad)
 │    └── 대분류 이름 (altar / generator / …)
 └── 대분류 순번 (01 부터 zero-pad)
```

**대분류 매핑** (현재 등록된 패널/장치 — 실제 `data-nx-name=` 접두 기준)

| NN   | 장치           | 소스 파일                                    |
| ---- | -------------- | -------------------------------------------- |
| `01` | `main` (메인)  | `designs/vN/_shared/panel_main_800x480.html` |
| `02` | `altar` (제단) | `designs/vN/altar/default_800x480.html`      |
| `03` | `itembox`      | `designs/vN/itembox/default_800x480.html`    |
| `04` | `generator`    | `designs/vN/generator/default_800x480.html`  |
| `05` | `sub-altar`    | `designs/vN/sub-altar/default_480x800.html`  |
| `06` | `glove`        | `designs/v3/glove/default_320x240.html`      |
| `99` | `test` (회귀)  | `auto_test.html`                             |

새 장치를 추가할 때는 **`99` 직전의 빈 번호**를 쓰거나 (예: `07_<name>`) 카테고리별로
블록 단위로 끊어서 번호를 예약한다 (`10~19` = 생존자 소품, `20~29` = 운영용 등).

**소분류 순서** — 게임 플로우 기준 (`ready → waiting → active → 승패`) 로 고정.
예: `03_altar`

| MM   | state              | 의미                  |
| ---- | ------------------ | --------------------- |
| `01` | `ready`            | 초기/대기 준비        |
| `02` | `waiting`          | 조건 충족 대기        |
| `03` | `activated`        | 발동                  |
| `04` | `hunter_victory`   | 술래 승리             |
| `05` | `survivor_victory` | 생존자 승리           |
| `06` | `score`            | 현재 점수 number 슬롯 |
| `07` | `max`              | 최대 점수 number 슬롯 |

Number 슬롯 (점수·HP 자릿수 등) 은 `data-nx-number-pad` 기본값 (`max` 자리수) 을
그대로 두어 `03_altar_06_score_00_260x200.jpg` … `30_260x200.jpg` 처럼 zero-pad 되게
한다. 패딩을 끄면 `1`, `10`, `11`, … `2` 순으로 사전식 정렬이 깨진다.

## 옵션 속성 레퍼런스

| 속성                  | 의미                                                                                                                       | 기본값                        |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `data-nx-export`      | `jpg` \| `gif` \| `anim` \| `button` \| `font` \| `number` 강제                                                            | auto 분류                     |
| `data-nx-skip`        | 자동 스캔에서 제외                                                                                                         | —                             |
| `data-nx-auto-root`   | 이 요소의 자식들만 자동 스캔                                                                                               | `<body>` 직계                 |
| `data-nx-anim-detect` | 본인/조상에 붙이면, `data-nx-export="jpg"` 여도 내부에 CSS animation 이 있으면 자동으로 `anim` 으로 승격. 없으면 jpg 유지. | off                           |
| `data-nx-name`        | 출력 파일명 prefix                                                                                                         | `id` → 첫 클래스 → `tag_hash` |
| `data-nx-size`        | `800x480` 등                                                                                                               | 요소 렌더링 사이즈            |
| `data-nx-quality`     | JPG 품질 1~100                                                                                                             | 92                            |
| `data-nx-states`      | 버튼 상태 콤마구분                                                                                                         | `normal,pressed`              |
| `data-nx-duration`    | GIF / anim 애니 길이 ms                                                                                                    | 2000                          |
| `data-nx-fps`         | GIF / anim 프레임레이트                                                                                                    | `gif` 24 / `anim` 12          |
| `data-nx-frames`      | anim 프레임 수 강제 (fps × duration 계산 우회)                                                                             | `round(duration/1000 * fps)`  |
| `data-nx-loop`        | GIF 루프 — `infinite` \| 숫자 (anim 은 MCU 가 제어하므로 무시됨)                                                           | `infinite`                    |
| `data-nx-chars`       | 폰트 후보 char_set 오버라이드                                                                                              | 실제 렌더링된 텍스트          |
| `data-nx-number-min`  | number 슬롯: 범위 시작 (정수, 포함)                                                                                        | `0`                           |
| `data-nx-number-max`  | number 슬롯: 범위 끝 (정수, 포함) — number 자동 감지                                                                       | —                             |
| `data-nx-number-step` | number 슬롯: 증가 간격                                                                                                     | `1`                           |
| `data-nx-number-pad`  | number 슬롯: 0 패딩 자리수 (`0` 이면 패딩 없음)                                                                            | `max` 자리수                  |

## HTML 예시

### 완전 자동 (속성 없음)

```html
<body>
  <!-- 자동 → jpg (복잡 배경) -->
  <div class="scene">
    <div class="title">HIDE &amp; SEEK</div>
  </div>

  <!-- 자동 → anim (CSS animation 감지) — JPG 프레임 시퀀스로 추출 -->
  <div class="loader"></div>

  <!-- 자동 → button (nx-state-* 2개) -->
  <div class="btn nx-state-normal">START</div>

  <!-- 자동 → font 후보 (텍스트만 + 단색 배경 + 웹폰트) -->
  <div class="score">42:30</div>
</body>
```

### 명시 오버라이드

기본 규칙이 빗나갈 때만 쓰면 된다.

```html
<!-- 텍스트만이지만 font 대신 JPG 로 프리렌더 -->
<div class="score" data-nx-export="jpg" data-nx-name="score_static">99:99</div>

<!-- 버튼 상태 추가 -->
<div
  class="btn nx-state-normal"
  data-nx-export="button"
  data-nx-states="normal,pressed,disabled"
>
  …
</div>

<!-- 애니메이션이지만 JPG 한 장만 원할 때 -->
<div class="banner" data-nx-export="jpg">…</div>
```

### 하이브리드: `data-nx-anim-detect` — 정적 jpg 안의 애니메이션 자동 감지

기존 HTML 이 `data-nx-export="jpg"` 로 잔뜩 마킹돼있는데, 내부엔 CSS animation 이 살아있는
상태가 섞여있는 경우 (예: React state 분기로 tagging/alert 만 애니 활성) 가 많다. 부모 컨테이너
(또는 요소 자체) 에 `data-nx-anim-detect` 를 걸어두면 타입을 수작업으로 바꾸지 않아도 된다.

규칙:

- `data-nx-anim-detect` 가 본인 또는 조상 중 하나에 있음 → 감지 대상
- `data-nx-export="jpg"` 이고 내부 `getAnimations({subtree:true})` ≥ 1 → `anim` 으로 자동 승격
- animation 이 0 개면 아무 일도 일어나지 않음 → jpg 유지
- 승격된 엔트리는 report 의 `promoted_from: "jpg"` 로 식별 가능

```html
<body class="anims-paused">
  <div data-nx-auto-root data-nx-anim-detect>
    <div
      data-nx-export="jpg"
      data-nx-name="sub_altar_ready"
      data-nx-state="ready"
    ></div>
    <div
      data-nx-export="jpg"
      data-nx-name="sub_altar_tagging"
      data-nx-state="tagging"
    ></div>
    <div
      data-nx-export="jpg"
      data-nx-name="sub_altar_alert"
      data-nx-state="alert"
    ></div>
  </div>
</body>
```

결과:

- `sub_altar_ready` → 애니 없음 → `jpg` (1 장)
- `sub_altar_tagging` / `sub_altar_alert` → 내부에 `@keyframes` 활성 → **anim 프레임 JPG 시퀀스**

`data-nx-anim-detect` 가 꺼져 있어도, exporter 는 모든 타겟의 CSS animation 개수를 항상
카운트해서 **`anim-hint` warning** 으로 알려준다. 놓친 애니메이션을 찾기 쉬움.

**`body.anims-paused` 같은 전역 일시정지 클래스 자동 처리:** 스냅샷용으로 body 에
`.anims-paused` 를 걸어 모든 animation 을 CSS 로 멈춘 HTML 이라도, anim 프레임 워크 동안엔
해당 클래스를 일시 제거 → 캡처 → 원복 이라 별도 작업 없이 동작한다.

### Number 슬롯 (Picture 스왑용 프리렌더)

숫자 표시 (HP, 타이머 자릿수, 점수 등) 는 Nextion `.zi` 폰트의 시각 한계 (단색 비트맵) 때문에
스타일이 살아남지 못한다. 대신 **가능한 값을 전부 JPG 로 구워두고** 런타임에 Picture 컴포넌트의
`pic` ID 만 바꾸면, 원본 HTML 의 폰트·그라디언트·글로우를 그대로 유지할 수 있다.

```html
<!-- HP 1자리 (0~9) × 10장, 각각 180×96 동일 사이즈로 출력 -->
<div
  class="counter"
  data-nx-name="07_hp_01_digit"
  data-nx-number-min="0"
  data-nx-number-max="9"
>
  0
</div>

<!-- 타이머 초 2자리 (00~59) × 60장 -->
<div
  class="timer-sec"
  data-nx-number-min="0"
  data-nx-number-max="59"
  data-nx-number-pad="2"
>
  00
</div>

<!-- 점수 1000점 단위 (0, 1000, 2000, ..., 99000) × 100장 -->
<div
  class="score-kilo"
  data-nx-number-min="0"
  data-nx-number-max="99000"
  data-nx-number-step="1000"
  data-nx-number-pad="5"
>
  00000
</div>
```

동작 세부:

- 요소 박스를 `data-nx-size` (없으면 초기 렌더링 rect) 로 **CSS 고정** → 각 값의 textContent 길이가
  달라도 모든 JPG 가 픽셀 단위로 동일한 dimension 을 가진다.
- 출력 파일명: `<name>_<paddedValue>_<WxH>.jpg` (예: `07_hp_01_digit_05_180x96.jpg`) → natural sort 보장.
- 2000장 넘으면 Flash 용량 경고. 자릿수를 쪼개서 (ex. 1의 자리 × 10의 자리 × 100의 자리) 각각
  범위 0~9 로 만들면 TFT 절약 효과가 크다.

리포트 예시 (`exports[]`):

```json
{
  "name": "07_hp_01_digit",
  "type": "number",
  "value": 0,
  "text": "0",
  "out": "...07_hp_01_digit_0_180x96.jpg",
  "size": "180x96"
}
```

### Overlay 위치 마커 (배경 bake 시 자동)

배경으로 구워지는 `jpg` / `anim` 슬롯 안에 별도로 export 되는 **number / anim / gif**
자식이 있으면, 해당 영역을 **점선 테두리 + 타입/이름 라벨**로 배경에 표시한다.
Nextion Editor 에서 Picture 위젯을 올릴 좌표를 눈대중으로 맞추지 않아도 되고,
MCU 가 런타임에 Picture 로 완전히 덮는 영역이라 **실제 표시에는 영향 없음**.

색상 코드:

- `number` — 마젠타 (`#ff4080`)
- `anim` — 시안 (`#40c0ff`)
- `gif` — 오렌지 (`#ffa040`)

끄고 싶으면 `--no-markers`. 기존처럼 원본 요소만 숨긴 채 깔끔한 배경을 얻는다.
리포트 `exports[]` 에 `overlay_markers: <개수>` 필드로 찍힌다.

### Anim — JPG 프레임 시퀀스 (CSS animation)

`@keyframes` 같은 **CSS animation 이 걸린 요소**는 자동으로 `anim` 타입으로 분류되어,
가짜 GIF 대신 **여러 장의 JPG 프레임**으로 구워진다. Nextion Picture 컴포넌트에 올린 뒤
MCU 에서 `pic=<id>` 를 차례로 스왑하면 GIF 위젯보다 **타이밍 제어가 정밀하고 Flash 도 절약** 된다.

```html
<!-- 완전 자동: 1200ms 주기의 pulse 애니메이션 → 12fps × 2s 기본 = 24프레임 JPG -->
<div class="pulse"></div>

<!-- 명시 파라미터: 1초에 걸쳐 16프레임만 -->
<div class="loader" data-nx-duration="1000" data-nx-frames="16"></div>

<!-- 강제 gif: anim 대신 단일 .gif 파일이 필요할 때 -->
<div class="loader" data-nx-export="gif" data-nx-fps="24"></div>
```

동작 세부:

- 브라우저의 `getAnimations({ subtree: true })` 로 timeline 을 잡아서 `currentTime` 을
  frame 수만큼 균등 분할하며 deterministic 캡처 → frame 간 타이밍 편차 없음
- 프레임 수 = `data-nx-frames` 명시값 > `round(duration/1000 × fps)`. 기본 `fps=12`, `duration=2000` → **24 프레임**
- 출력 파일명: `<name>_frame_<idx>_<WxH>.jpg` (예: `99_test_02_pulse_frame_001_160x160.jpg`) — idx 는 `max(3, digit(frameCount))` zero-pad → natural sort 보장
- 모든 프레임은 **동일 dimension** (Picture 스왑 요건)
- `data-nx-loop` 는 GIF 위젯 전용이라 anim 에서는 무시 — 루프는 MCU 가 제어

리포트 예시 (`exports[]`):

```json
{
  "name": "99_test_02_pulse",
  "type": "anim",
  "out": "...99_test_02_pulse_frame_001_160x160.jpg",
  "frames": [
    "exports/v2/_shared/auto_test/99_test_02_pulse_frame_001_160x160.jpg",
    "exports/v2/_shared/auto_test/99_test_02_pulse_frame_002_160x160.jpg",
    "exports/v2/_shared/auto_test/99_test_02_pulse_frame_003_160x160.jpg"
  ],
  "frame_count": 24,
  "duration": 2000,
  "fps": 12,
  "size": "160x160",
  "bytes": 132480
}
```

### 폰트 후보 + char_set 명시

동적 텍스트 (점수·시간 등) 는 실제 표시된 글자 외에도 필요한 문자를 전부 Nextion `.zi` 에 넣어야 한다.

```html
<div class="score" data-nx-chars="0123456789:">42:30</div>
```

출력 리포트 예시:

```json
{
  "name": "score",
  "family": "Pretendard",
  "weight": "900",
  "size_px": 64,
  "color": "rgb(0, 255, 170)",
  "text_sample": "42:30",
  "char_set": "0123456789:",
  "panel_size": "200x88",
  "source_file": "designs/v2/_shared/auto_test.html",
  "suggestion": "Nextion Editor Font Generator 에서 Pretendard (weight 900) 를 size 64 로 로드하고 char set \"0123456789:\" 로 .zi 생성"
}
```

## 폰트 수집 파이프

페이지 CSSOM 의 `@font-face` 규칙을 스캔해 로컬/CDN URL 에서 TTF·OTF·WOFF·WOFF2 를 다운로드.

- 저장 위치: `assets/fonts/sources/<Family>-<weight>-<style>.<ext>` (레포 루트 기준)
- 같은 내용이면 skip (SHA1 비교)
- WOFF / WOFF2 는 Nextion Font Generator 가 못 읽으므로 **수동으로 TTF 변환 필요** — 리포트에 경고

워크플로우:

1. `npm run export` → `assets/fonts/sources/Pretendard-900-normal.otf` 자동 수집
2. `exports/export-report.json` 의 `font_candidates` 확인 → 어떤 요소가 어떤 폰트/사이즈/글자셋을 쓰는지 파악
3. Nextion Editor의 Tools → Font Generator 에서 해당 TTF/OTF + 사이즈 + char_set 으로 `.zi` 생성
4. 생성한 `.zi` 를 `assets/fonts/` 에 저장하고 HMI 프로젝트에서 Add Font

## 다국어 추출 (lang-aware 페이지)

HTML 이 **한국어 / English** 같이 여러 언어 버전을 렌더할 수 있을 때, exporter 가 각
언어별로 같은 slot 을 모두 구워낸다. Nextion Flash 에는 `_ko_` / `_en_` 두 벌이 들어가고
런타임에 Picture 위젯의 `pic` 만 바꾸면 언어 전환이 끝난다.

### 페이지 쪽 opt-in

mount 스크립트 최상단에 두 전역을 노출하고, React props 의 `lang` 을 URL 쿼리로 읽게 한다.

```html
<script src="bundle.js"></script>
<script>
  window.__NX_LANG_AWARE__ = true;
  window.__NX_LANGS__ = ["ko", "en"];
  (function mount() {
    const lang = new URLSearchParams(location.search).get("lang") || "ko";
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-nx-export]").forEach((el) => {
      ReactDOM.createRoot(el).render(
        React.createElement(window.Altar, { ...props, lang }),
      );
    });
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        window.__nxReady = true;
      }),
    );
  })();
</script>
```

- `window.__NX_LANG_AWARE__ = true` 만 있으면 exporter 가 pass 를 분기.
- `window.__NX_LANGS__` 는 추출할 언어 목록. exporter 가 `?lang=<v>` 를 URL 에 붙여서
  각 언어로 페이지를 재마운트한다. React 컴포넌트는 `props.lang` 을 읽어 다른 텍스트/레이아웃을 렌더.
- CLI `--langs=ko,en` 으로 page 의 `__NX_LANGS__` 를 무시하고 특정 언어만 돌릴 수 있음.

### 출력 파일명

`_<lang>_` 접미사가 `<name>` 바로 뒤, state/value/frame idx 앞에 붙는다.

| 타입   | 파일명 예시                                            |
| ------ | ------------------------------------------------------ |
| jpg    | `03_altar_01_ready_ko_800x480.jpg` / `_en_800x480.jpg` |
| button | `btn_start_ko_pressed_300x90.jpg`                      |
| number | `06_score_ko_07_260x200.jpg`                           |
| anim   | `05_sub_altar_03_tagging_ko_frame_012_480x800.jpg`     |
| gif    | `01_main_03_loader_ko_200x200.gif`                     |

lang-aware 가 아닌 페이지 (`panel_main`, `auto_test` 등) 는 기존 그대로 접미사 없음.

### Compare 산출물

`--compare` 와 조합하면 언어별로 분리 저장된다.

```
exports/compare/<design>/<stem>/ko/{original,reassembled,diff}.png
exports/compare/<design>/<stem>/en/{original,reassembled,diff}.png
```

리포트 `exports[]`, `comparisons[]`, `font_candidates[]` 각 엔트리도 `lang: "ko"|"en"`
필드를 갖는다 (lang-aware 가 아닌 항목은 필드 자체를 생략).

## WYSIWYG 검증 (`--compare`)

"Nextion 에 올렸을 때 이 디자인이 얼마나 원본과 달라지는가" 를 자동으로 시각화한다.

파이프라인:

1. 원본 HTML 을 Playwright 로 fullPage 스크린샷 (`original.png`)
2. 추출된 JPG/GIF/font 후보들을 **원본과 동일한 좌표**에 깐 합성 HTML 을 자동 생성 (`reassembled.html`) — `.zi` 폰트의 한계를 시뮬레이션 (text-shadow/filter/gradient 전부 제거)
3. 합성 페이지를 스크린샷 (`reassembled.png`)
4. `pixelmatch` 로 두 PNG 를 픽셀 비교 → 다른 부분을 빨간색으로 표시한 `diff.png` 저장
5. `exports/export-report.json` 의 `comparisons[]` 에 diff 비율 기록

산출물: `exports/<vN>/<device>/<source>/compare/{original.png, reassembled.png, diff.png, reassembled.html}`

**해석 가이드**

- `diff_ratio < 0.1%` → Nextion 으로 거의 동일하게 재현 가능
- `0.1% ~ 1%` → 주로 네온 글로우, 그림자, 그라디언트 경계 — 정적이면 JPG 로 구워도 됨
- `> 1%` → 텍스트 효과나 미세 애니메이션이 원본과 크게 차이남. 디자인 재검토 권장

네온/섀도우가 걸린 `font` 후보는 자동으로 `lost_effects` 배열에 기록되고 `suggestion` 에 "`data-nx-export="jpg"` 오버라이드 권장" 이 붙는다.

## 디렉토리 구조

exporter 툴 자체는 `tools/nextion-exporter/` 안에만 존재. 디자인 소스와 산출물은
레포 루트의 `designs/` · `exports/` 를 사용한다 (`devices/` 와 대칭 구조).

```
tools/nextion-exporter/
└── scripts/
    ├── export.mjs             # 메인 오케스트레이션
    └── lib/
        ├── collect-browser.mjs  # 브라우저 컨텍스트 분류/수집
        ├── font-download.mjs    # TTF/OTF 다운로드·복사
        ├── reassemble.mjs       # 추출물 재조립 HTML
        ├── diff.mjs             # original vs reassembled 픽셀 비교
        ├── report.mjs           # export-report.json 작성
        ├── ui-server.mjs        # 라이브 대시보드 서버 (SSE)
        └── ui-client.html       # 대시보드 프런트엔드

designs/vN/                    # 디자인 소스 HTML (git 추적)
├── <device>/*.html
├── _shared/*.html             # 장치 대응 없는 범용 패널
└── _design-src/               # JSX 레퍼런스 (exporter 스캔에서 제외)

exports/vN/                    # 산출물 + export-report.json (gitignored)
└── <device>/<design_stem>/
    ├── *.jpg / *.gif
    └── compare/               # --compare 시 original/reassembled/diff
```

exporter 는 `designs/**/*.html` 을 재귀 스캔하고 (`_design-src/` 제외) 동일한
상대경로를 유지해 `exports/` 에 기록한다. 즉 `designs/v2/temple/altar_800x480.html`
→ `exports/v2/temple/altar_800x480/*.jpg`.

추출된 JPG/GIF 는 대상 버전의 장치 디렉토리 (`devices/vN/<name>/`) 로 **수동** 복사.
자동 덮어쓰기는 리스크가 커서 지원하지 않음.

## 리포트 (`exports/export-report.json`)

각 `exports[]` 엔트리에 Nextion 설정 가이드 생성용 메타가 덧붙는다:

| 필드           | 타입                                   | 설명                                                                                      |
| -------------- | -------------------------------------- | ----------------------------------------------------------------------------------------- |
| `rect`         | `{x,y,w,h}`                            | 페이지 전체 기준 절대 좌표 (픽셀)                                                         |
| `parent_name`  | string \| omit                         | 가장 가까운 `[data-nx-export]` 조상의 `data-nx-name` (있으면)                             |
| `parent_size`  | `WxH` \| omit                          | 조상의 `data-nx-size`                                                                     |
| `parent_rel`   | `{x,y,w,h}` \| omit                    | 조상 기준 상대 좌표 — overlay Picture 배치 좌표로 그대로 사용                             |
| `slot_state`   | string \| omit                         | `data-nx-state` (배경의 ready/waiting/active 등)                                          |
| `slot_attrs`   | object \| omit                         | 알려진 예약어 외의 모든 `data-nx-*` 속성 (커스텀 상태 세부값: `bat`, `score`, `fixed` 등) |
| `output_rect`  | `{x,y,w,h}` (number 만)                | neon pad 포함 실제 출력 박스                                                              |
| `number_range` | `{min,max,step,pad,count}` (number 만) | 값 범위와 총 장수 — MCU `base + offset` 산식 산출용                                       |

```json
{
  "generated_at": "...",
  "source_files": ["designs/v2/_shared/panel_main_800x480.html"],
  "exports": [
    {
      "name": "01_main_01_screen", "type": "jpg", "auto": false,
      "out": "...", "size": "800x480",
      "rect": { "x": 0, "y": 0, "w": 800, "h": 480 },
      "slot_state": "ready",
      "slot_attrs": { "state": "ready" }
    }
  ],
  "font_candidates": [...],
  "fonts_copied": [
    { "family": "Pretendard", "weight": 900, "src": "https://cdn...", "dst": "assets/fonts/sources/Pretendard-900-normal.otf" }
  ],
  "comparisons": [
    {
      "source_file": "...",
      "canvas": "1280x900",
      "diff_pixels": 3233,
      "total_pixels": 1152000,
      "diff_ratio": 0.0028,
      "paths": { "original": "...", "reassembled": "...", "diff": "..." }
    }
  ],
  "warnings": [
    { "scope": "size", "name": "...", "msg": "1200x900 exceeds known panels" }
  ]
}
```

## Nextion 측 주의사항

- **Enhanced 는 투명도 거의 못 씀** → 배경색을 구워 넣은 상태로 디자인
- **JPG 만 Picture 로 쓸 수 있음** (BMP 도 가능하지만 용량 폭탄)
- **GIF 는 Gif 컴포넌트에서만 재생됨**. Flash 용량 확인 필수
- 해상도는 Nextion 패널과 **정확히 일치** 시킬 것. Editor 에서 리사이즈하면 품질 내려감

## 디자인 체크리스트

- [ ] 네온/글로우는 GIF 에서 뭉개질 수 있다 → 실제 패널에서 미리 확인
- [ ] GIF 용량 500KB 넘으면 다시 생각
- [ ] 버튼 pressed 상태는 확실히 시각 차이가 나게
- [ ] 동적 텍스트는 `data-nx-chars` 로 실제 char_set 지정
