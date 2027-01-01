# HAS-Firmware

HAS 매장 장치 펌웨어를 한 레포에서 관리하고 릴리스한다. 매장은 폴더가 아니라 **빌드 프로필**로 구분한다.

| 장치 | 폴더 | 프로필 (매장) |
|---|---|---|
| 덕트 | `devices/duct` | `store2-badland` (2호점 badland), `store2-city` (2호점 city), `store3-error` (3호점 the error) |
| 태그머신 Beetle | `devices/tagmachine-beetle` | `store2-badland` (2호점 badland), `store2-city` (2호점 city), `store3-error` (3호점 the error) |
| 제단 | `devices/altar` | 덕트와 같음 |
| 아이템박스 | `devices/itembox` | 덕트와 같음 |
| 발전기 | `devices/generator` | 덕트와 같음 |
| 소제단 | `devices/subaltar` | 덕트와 같음 |
| 글러브 메인 보드 | `devices/glove` | 덕트와 같음 |
| 글러브 위치 보드 | `devices/glove-beetle` | 덕트와 같음 — ESP32-C3, 글러브 메인 보드가 넘긴 요청으로 OTA |
| 복도 BLE 동글 | `devices/ble-beacon` | `store1-origin` (1호점 the origin) — ESP32-S3, USB 설치만(OTA 없음) |

작업 규칙은 [CONTRIBUTING.md](CONTRIBUTING.md)에 있다.

## 한눈에 보기

```mermaid
flowchart LR
    code["코드 수정<br/>(작업 브랜치)"] --> pr["Pull Request"]
    pr --> ci{"CI<br/>테스트·전체 빌드"}
    ci -->|통과 + 리뷰| main["main 머지"]
    ci -->|실패| code
    main -->|"devices/** 또는 2차 이전 공유 라이브러리가 바뀌면 자동"| rel["Release<br/>duct-vN 게시"]
    rel --> dev["dev 채널"]
    dev -->|"Promote"| rc["rc 채널"]
    rc -->|"Promote + 승인"| prd["prd 채널"]
    dev -.-> d1["개발 벤치 장치"]
    rc -.-> d2["QA 공간 장치"]
    prd -.-> d3["매장 장치"]
```

- **한 번 빌드한 바이너리를 채널 사이로 복사만 한다.** QA에서 시험한 바이너리가 그대로 매장에 간다.
- 장치는 서버 `device_state`로 받을 채널을 고른다(`github_dev`, `github_rc`, `github`).

## 레포 구조

```
HAS-Firmware/
├── CLAUDE.md                   Claude 안내 (하드웨어·화면·소리 자료 찾는 법)
├── hardware/                   장치 PCB 자료 (회로도·핀맵·전원), 보드 버전별
├── display/                    Nextion 화면·소리 (HMI·TFT·이미지·DFPlayer MP3·디자인 v6·exporter), 장치별
├── devices/                    장치 하나 = PlatformIO 프로젝트 하나
│   ├── duct/
│   │   ├── platformio.ini      매장 프로필 env (store2-badland, store2-city, store3-error)
│   │   ├── store_profile.h     프로필별 WiFi 테마·서버 (빌드 플래그로 하나만 고름)
│   │   ├── duct_pio.cpp        .ino 파일 묶음 (함수 선언은 duct.h)
│   │   ├── *.ino, *.h          장치 코드. ota.ino = device_state → 릴리스 주소 → OTA
│   │   ├── secrets.h.example   HMAC 키 자리 (실제 secrets.h는 커밋 안 함)
│   │   └── tests/              호스트 테스트 (프로필 값, 게임 동작, OTA)
│   └── altar/, itembox/, generator/, subaltar/   2차 이전 장치 (min_spiffs 표, ota.ino = HASOta 연결)
├── libraries/                  펌웨어가 쓰는 라이브러리 전부 + VERSIONS.md
│   └── HASProfile/, HASOta/, HASPartition/   2차 이전 장치 공유 (프로필, OTA 요청, 파티션 표 이전)
├── libraries-pinned/           장치 하나만 쓰는 다른 버전 라이브러리 (아이템박스 NeoPixel 1.15.5)
├── partitions/min_spiffs.csv   2차 이전 장치와 태그머신 Beetle 파티션 표
├── platformio-common.ini       모든 장치 공통 빌드 설정 (플랫폼·보드·플래시·파티션)
├── docker/                     빌드 이미지 (PlatformIO + 툴체인 미리 설치)
├── toolchain/
│   ├── builder-image.txt       CI·로컬이 쓰는 빌드 이미지 digest
│   └── esptool.txt             USB ZIP에 넣는 esptool 버전·sha256
├── scripts/                    빌드·릴리스 스크립트 (Python, Windows·Mac·Linux 공통)
│   ├── firmware_targets.py     장치 목록 (폴더, 프로필, 버전 하한)
│   ├── check_display_contract.py   펌웨어 Nextion 명령 ↔ display/<장치>/contract.md 대조
│   ├── docker_build.py         빌드 이미지 안에서 명령 실행 (네트워크 없이)
│   ├── build.py                프로필 빌드 → dist/ (표식·헤더·크기 검사)
│   ├── publish.py              서명 → 버전 릴리스 게시
│   ├── promote.py              버전 릴리스 → dev/rc/prd 채널 복사
│   ├── make_usb_zip.py         매장 PC용 USB 설치 ZIP
│   ├── legacy_bridge.py        옛 채널에서 새 채널로 옮기는 도구
│   └── tests/                  스크립트 단위 테스트
├── tools/mock_store_server.py  매장 서버 흉내 (사무실·QA 시험용)
├── usb/                        USB ZIP에 들어가는 flash.bat / flash.sh
├── docs/                       QA 공간 요구사항, 현장 이전 절차 (덕트, 2차)
└── .github/workflows/          ci, release, promote, builder-image
```

## 작업 흐름

### 1. PR과 CI

```mermaid
flowchart LR
    br["작업 브랜치에서 수정"] --> pr["PR 생성<br/>(main 대상)"]
    pr --> ci
    subgraph ci["CI (ci.yml) · 빌드 이미지 안, 네트워크 없이"]
        direction TB
        u["① 스크립트 단위 테스트"] --> h["② 장치 호스트 테스트<br/>(프로필 3개 × 게임·OTA 동작)"]
        h --> b["③ 장치 × 프로필 전부 빌드<br/>(예제 키, 표식·헤더·크기 검사)"]
    end
    ci -->|통과| review["리뷰"]
    review --> merge["main 머지"]
```

CI가 실패하면 같은 브랜치에서 고쳐 다시 push한다. PR의 CI가 다시 돈다.

### 2. 릴리스와 채널

```mermaid
flowchart LR
    merge["main 머지<br/>(devices/** 또는<br/>공유 라이브러리 변경)"] --> r1
    manual["수동 실행<br/>(Actions → Release)"] --> r1
    subgraph release["Release 워크플로 (release.yml)"]
        r1["다음 버전 계산<br/>(기존 최대 + 1)"] --> r2["실제 키로 프로필별 빌드"]
        r2 --> r3["바이너리 검사<br/>(프로필·버전·키)"]
        r3 --> r4["HMAC 서명, USB ZIP"]
    end
    r4 --> vN["duct-vN<br/>버전 릴리스<br/>(덮어쓰지 않음)"]
    vN -->|자동 복사| dev["duct-dev"]
    vN -->|"Promote: rc"| rc["duct-rc"]
    rc -->|"Promote: prd<br/>production 승인"| prd["duct-prd"]
    vN -.->|"Promote: prd + skip_rc_check<br/>(롤백만)"| prd
```

- **버전 릴리스(`duct-vN`)**: 그 버전의 프로필별 `.bin`, `.sig`, `.version.txt`, USB ZIP, `build-info.json`. 지우거나 덮어쓰지 않는다.
- **채널(`duct-dev`, `duct-rc`, `duct-prd`)**: 장치가 실제로 받는 곳. 버전 릴리스 파일을 `.bin` → `.sig` → `.version.txt` 순서로 복사한다.
- **prd는 rc에 있던 버전만** 받는다. 롤백할 때만 `skip_rc_check`로 예외를 둔다. 이때도 승인이 필요하다.
- 프로필 하나만 승격할 수 있다(예: 3호점만 먼저 prd).

### 3. 장치가 OTA를 받는 과정

```mermaid
sequenceDiagram
    participant A as 관리자 화면
    participant S as 매장 서버
    participant D as 장치
    participant G as GitHub 릴리스
    A->>S: device_state = github_rc
    D->>S: Loop (2초마다)
    S-->>D: 바뀜 표시
    D->>S: ReceiveMine
    S-->>D: device_state = github_rc
    D->>G: duct-rc / <프로필>.version.txt
    alt 버전이 다름
        D->>G: <프로필>.bin, <프로필>.sig
        D->>D: HMAC 서명 확인 후 설치
        D->>S: device_state = setting
        D->>D: 재부팅 (새 버전)
    else 같은 버전
        D->>S: device_state = setting
    else 받기·검증 실패, 잘못된 요청
        D->>S: device_state = ota_error
    end
```

### 4. 빌드 이미지 갱신

```mermaid
flowchart LR
    ch["docker/ 또는<br/>platformio-common.ini 변경"] --> bi["Builder image 워크플로"]
    bi --> ghcr["GHCR에 새 이미지 게시"]
    bi --> pr["digest 갱신 PR<br/>+ 그 브랜치에서 CI 실행"]
    pr -->|CI 통과 후 머지| use["이후 CI·릴리스가<br/>새 이미지로 빌드"]
```

## 채널과 `device_state`

| 채널 | 의미 | 반영 | 장치에 보내는 `device_state` |
|---|---|---|---|
| dev | 개발 중 | `devices/**` 또는 2차 이전 공유 라이브러리(`libraries/HASProfile`·`HASOta`·`HASPartition`)가 바뀐 main 머지마다 자동 (공유 라이브러리는 제단·아이템박스·발전기·소제단만 다시 게시, `HASProfile`은 태그머신 Beetle도. 덕트는 제외) | `github_dev` |
| rc | QA 대상 | Actions → Promote (rc) | `github_rc` |
| prd | QA 통과 | Actions → Promote (prd, 승인 필요) | `github` 또는 `github_prd` |
| (버전 고정) | 롤백, 한 대만 먼저 시험 | 없음 | `github@34` |

- 결과: 같은 버전이면 `setting`, 실패하면 `ota_error`, 성공하면 `setting` 후 재부팅.
- 실패나 스킵 뒤에는 같은 요청을 다시 보내면 다시 실행한다.

2차 이전 장치(제단, 아이템박스, 발전기, 소제단)는 OTA 요청을 받으면 앱을 받기 전에 파티션 표를 확인한다. 표가 옛 기본 표면 min_spiffs로 바꾸고(필요하면 자기 복사, 재부팅 두 번) 같은 요청으로 앱 OTA를 잇는다. 모르는 표는 `ota_error`. 부팅 로그 `[BOOT] … part=<표> slot=<슬롯>`과 `[PART]` 로그로 확인한다.

## 빌드 (Windows, Mac, Linux 공통)

필요한 것: Docker Desktop(Windows는 WSL2), Python 3.9 이상, git

```bash
python scripts/write_secrets.py --device duct                          # 처음 한 번 (예제 키)
python scripts/docker_build.py python devices/duct/tests/run_tests.py   # 호스트 테스트
python scripts/docker_build.py python scripts/build.py --device duct   # dist/duct/<프로필>/
```

- 빌드는 `toolchain/builder-image.txt`의 이미지 안에서 네트워크 없이 돈다. CI와 같은 이미지라 같은 커밋이면 결과가 같다.
- 로컬 빌드는 `FIRMWARE_VER=0`이다. 장치에 넣는 공식 바이너리는 GitHub Actions가 만든 릴리스 파일뿐이다.
- Docker 없이 `pio run -d devices/duct -e store3-error`로도 빌드된다(개발용, 바이트 결과는 다를 수 있음).
- 개발자 USB 업로드: `pio run -d devices/duct -e store3-error -t upload`
- 부팅 로그 첫 줄 `[BOOT] profile=<프로필> fw=<버전>`으로 어떤 빌드인지 알 수 있다(버전 0 = 로컬 빌드).

## 매장 USB 복구

1. 릴리스 `duct-v<N>`에서 `duct-v<N>-<프로필>-usb.zip`을 받는다.
2. 압축을 풀고 `flash.bat`(Mac/Linux는 `flash.sh`)을 실행한다. 매장 PC에 Python이나 Docker는 필요 없다.
3. COM 포트를 넣고, 화면의 장치·프로필·버전이 맞으면 `UPLOAD`를 입력한다.

## 라이브러리

펌웨어가 쓰는 라이브러리는 전부 `libraries/`에 있다. 외부 라이브러리는 원본 그대로 두고, 출처·버전·해시는 `libraries/VERSIONS.md`에 기록한다.

## 문서

- 작업 규칙: [CONTRIBUTING.md](CONTRIBUTING.md)
- 덕트: [devices/duct/README.md](devices/duct/README.md)
- QA 공간 요구사항과 사무실 시험 환경: [docs/qa-space.md](docs/qa-space.md)
- 현장 덕트 이전(브리지): [docs/duct-migration.md](docs/duct-migration.md)
- 2차 이전 장치: [devices/altar](devices/altar/README.md), [devices/itembox](devices/itembox/README.md), [devices/generator](devices/generator/README.md), [devices/subaltar](devices/subaltar/README.md)
- 현장 2차 이전(브리지와 파티션 표): [docs/wave2-migration.md](docs/wave2-migration.md)
