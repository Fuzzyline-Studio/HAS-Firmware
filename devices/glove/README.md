# 글러브 메인 보드

TTGO T8 v1.7.1. 게임, 화면(Nextion), IR, 진동, 서버 통신을 맡는다. 방 위치는 위치 보드([glove-beetle](../glove-beetle/README.md))가 UART로 알려준다.

원본: `Fuzzyline-Studio/updated_IoTglove` d90c75a (v1.2.4-dev.33). 히스토리, 서버 DB 설명, Nextion TFT USB 업로더는 원본 레포에 있다.

## 프로필

| 프로필 | 매장 | SSID | 서버 |
|---|---|---|---|
| store2-badland | 2호점 badland | `badland_ruins` | 172.30.1.43 |
| store2-city | 2호점 city | `bar` | 172.30.1.44 |
| store3-error | 3호점 the error | `badland_shoot` | 172.30.1.43 |

값과 BLE 방 목록은 `store_profile.h`에 있다. 다른 장치와 달리 SSID 하나에만 붙는다.
`store_profile.h`, `location_protocol.h`, `ota_request.h`는 `devices/glove-beetle`에도 같은 파일이 있다. 둘 다 고쳐야 테스트를 통과한다.

## OTA

| `device_state` | 동작 |
|---|---|
| `github`, `github_rc`, `github_dev` | 위치 보드에 먼저 넘기고, 결과를 받거나 180초가 지나면 메인 보드도 같은 채널로 OTA |
| `github@35` | 메인 보드만 v35. 두 보드의 버전 번호가 따로라 위치 보드에는 넘기지 않는다 |

원본에서 `github`는 dev였지만 여기서는 다른 장치처럼 prd다. rc·prd 승격은 `glove`와 `glove-beetle`을 각각 실행한다.
위치 보드 버전은 Telnet(23번 포트) 로그의 `beetle_version=<버전>`으로 본다.

## 파일

- `glove_pio.cpp`: .ino를 묶는 파일. 함수 선언은 `glove.h`에 둔다.
- `ota.ino`, `ota_request.h`: OTA 순서와 요청 해석
- `nextion_tft_upload.ino`: USB로 화면(TFT)을 올리는 통로. 부팅 직후 1.5초 동안 PC 연결을 기다린다.
- `tests/run_tests.py`: 프로필, 방 이름, OTA, 깨진 서버 응답

WiFi 비밀번호는 `scripts/pio_wifi_pass.py`가 공용 `libraries/HAS2_Wifi`에서 읽는다.
부팅 로그: `[BOOT] profile=<프로필> fw=<버전>` — 버전 0은 로컬 빌드.
