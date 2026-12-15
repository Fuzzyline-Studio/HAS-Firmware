# display

ESP32 장치에 연결된 Nextion 화면과 DFPlayer 소리 자료. 펌웨어는 `devices/<장치>/`, 보드는 `hardware/<장치>/`.

## 구조

```
display/
├── altar/ subaltar/ itembox/ generator/ glove/ life-machine/   화면(HMI·TFT) 장치
├── duct/ tagmachine/ escape-machine/ narration/                소리(MP3)만 있는 장치
├── <장치>/                           (아래는 화면 장치 기준. 소리 전용 장치는 audio/·sound.md만 있다)
│   ├── <장치>_<game|train>[_<v1|legacy2>].HMI / .tft
│   ├── images/, images-legacy/   HMI용 이미지
│   ├── wav/, wav-legacy/         HMI 안에서 재생하는 소리
│   ├── gmov/                     움짤
│   ├── audio/                    DFPlayer SD 카드용 소리 (01/, 02/ …)
│   ├── v1/                       옛 버전 자료
│   ├── contract.md               펌웨어 화면 명령 대응표
│   └── sound.md                  소리 대응표
├── designs/v6/<장치>/                HTML 디자인 소스 (exporter 입력)
│   └── _design-src/has3/             공통 컴포넌트
├── exports/                          exporter 산출물 (JPG/GIF/SETUP.md)
├── assets/                           폰트(fonts/), 영문 이미지(display-en/)
├── tools/nextion-exporter/           HTML → JPG/GIF exporter
└── deployment.md                     매장별 설치 대응표
```

장치 10개: altar, subaltar, itembox, generator, glove, life-machine, duct, tagmachine, escape-machine, narration.

## 이름 규칙

- HMI·TFT: `<장치>_<game|train>[_<v1|legacy2>]`. `game`은 본게임, `train`은 훈련소.
- `v1/` 폴더와 `_v1` 파일은 옛 버전 자료, `legacy2`는 2호점 옛 화면.
- `images/`·`images-legacy/` 이미지, `wav/`·`wav-legacy/` HMI 소리, `gmov/` 움짤, `audio/` SD 카드 소리.

## HMI 편집

1. Windows Nextion Editor([nextion.tech](https://nextion.tech/nextion-editor/))에서 `.HMI`를 연다.
2. 컴파일한다.
3. 나온 `.tft`를 같은 폴더에 같은 이름으로 둔다.
4. microSD 또는 USB-TTL로 화면에 올린다.

파일 이름을 바꿨으면 Editor에서 열어 컴파일되는지 본다(프로젝트 안의 이미지·소리 경로가 깨질 수 있다).

## 화면 디자인 바꾸기

1. `designs/v6/<장치>/*.html`을 고친다(색·문구·배치는 HTML+CSS라 Claude에게 말로 시켜도 된다).
2. `display/`에서 `npm run export -- --ui --watch`를 실행하고 `http://127.0.0.1:5175` 대시보드로 본다.
3. `exports/`의 JPG/GIF와 `exports/NEXTION_SETUP.md`(화면별 `<stem>_SETUP.md`)를 보고 Nextion Editor에서 Picture를 바꾼다. exporter는 `.HMI`를 자동으로 고치지 않는다.

`exports/`는 직접 고치지 않는다. 새 버전은 `designs/v6`을 `v7`로 복제해서 시작한다. 동적 영역에는 `data-nx-*` 태그를 쓴다(규칙은 `designs/DESIGNER_PROMPT.md`).

## exporter 처음 설정

Node.js 20 이상이 필요하다.

```bash
cd display
npm install
npx playwright install chromium
brew install gifski        # GIF 추출용. 없으면 GIF만 건너뛴다
```

| 명령 (`display/`에서) | 하는 일 |
|---|---|
| `npm run export -- --ui` | 라이브 대시보드(5175)로 전체 추출 |
| `npm run export -- --ui --watch` | 디자인 수정을 감시해 다시 추출 |
| `npm run export -- --ui --compare` | 원본·재조립·차이 비교 |
| `npm run export -- --ui --port=5176` | 포트가 겹칠 때 |
| `npm run export -- --ui --no-open` | 브라우저 자동 열기 끔 |
| `npm run export -- --ui --only=<이름>` | 파일 이름·경로 일부만 |
| `npm run export -- --ui --langs=ko,en` | 언어 지정 |
| `npm run export -- --ui --no-markers` | overlay 위치 표시 끔 |
| `npm run export -- --ui --no-auto` | `data-nx-export` 태그된 요소만 |
| `npm run inspect` | 태깅 리뷰·Playground·소스 편집기(5178) |

`--ui`는 빌드가 끝나도 서버가 떠 있다. 멈추려면 `Ctrl+C`.

## SD 카드 소리 복사 규칙

MP3만 쓰는 장치(탈출장치·태그머신·덕트)는 DFPlayer가 SD 카드에서 파일을 인식하는 방식 때문에 아래 규칙을 반드시 따른다.

```
폴더명: 01, 02, 03, ...          (두 자리 숫자)
파일명: 0001.mp3, 0002.mp3, ...  (네 자리 숫자로 시작)
```

- DFPlayer는 FAT 파일 시스템의 기록 순서를 기준으로 트랙 번호를 할당한다.
- 파일명이 숫자로 시작하지 않거나 파일을 삭제·추가하면 SD 카드 안의 순서가 바뀌어 엉뚱한 소리가 나온다.
- 파일 순서를 바꾸면 그 순서에 맞춰 펌웨어 코드도 함께 고친다.

복사할 때:

1. SD 카드를 FAT32로 포맷한 뒤 복사한다.
2. 폴더와 파일을 번호 오름차순으로 복사한다.
3. 탐색기에서 순서가 맞아 보여도 실제 FAT 기록 순서는 다를 수 있다. 포맷 후 순차 복사를 권장한다.

덕트·태그머신·나레이션은 원본 파일 그대로 올린다(이름·순서 변경 금지). 탈출장치·제단·발전기·아이템박스는 `01`=한국어, `02`=영어다. 생명장치는 `01`(한국어)만 있다.

## 대응표

- `<장치>/contract.md`: 펌웨어가 보내는 Nextion 화면 명령 ↔ HMI 페이지·컴포넌트
- `<장치>/sound.md`: 소리 폴더·파일 ↔ 재생하는 코드
- [deployment.md](deployment.md): 매장별로 설치된 TFT·SD 카드 소리

## 옛 이력

옮기기 전 이력은 `Fuzzyline-Studio/HAS2-Nextion`(archive, 커밋 5474d9d)에서 본다. 옛 디자인 v2·v3·v5도 거기에 있다.
