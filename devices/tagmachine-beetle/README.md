# 태그머신 Beetle

태그머신 양쪽 리더 보드(DFRobot Beetle ESP32-C3) 펌웨어. PN532로 카드를 읽어 4글자를 메인 보드(TTGO)에 UART로 보낸다.

원본: 1호점 `New_HAS1` `devices/HAS1_tagmachine_sub`(Beetle v4)의 카드 읽기·복구. 2·3호점 현장 Beetle은 2023년 `tagmachine_sub`를 쓰고 있었다.

## 프로필

| 프로필 | 매장 | Wi-Fi 테마 |
|---|---|---|
| store2-badland | 2호점 badland | badland |
| store2-city | 2호점 city | city |
| store3-error | 3호점 the error | badland |

Beetle은 서버와 통신하지 않는다. Wi-Fi는 OTA 때만 쓴다.

## 동작

- PN532 초기화에 실패하면 1초부터 두 배씩, 최대 10초 간격으로 다시 시도한다. 루프가 12초 멈추거나 OTA가 180초를 넘기면 워치독이 재부팅한다(부팅 로그가 `[WDT] unavailable`이면 멈춘 루프는 재부팅되지 않는다).
- 카드를 대고 있는 동안 태그 줄을 계속 보낸다. 간격 700ms 이하가 설계 기준이다(메인 보드는 1초 동안 태그가 없으면 게이지를 멈춘다). 실제 간격은 USB 로그 `maxgap`으로 확인한다. 카드를 놓쳐도 500ms까지는 대고 있는 것으로 보고 다시 보낸다.
- 카드를 대고 있지 않은 동안 10초마다 PN532를 처음부터 다시 설정한다. 칩이 응답은 하면서 카드만 못 읽는 상태는 "카드 없음"처럼 보이기 때문이다. 안테나나 RF 단이 고장 난 것은 이것으로 고쳐지지 않는다.
- 메인 보드로 보내는 줄: 태그 4글자, `W` `H` `A` `E` `R`, `RV:…`, `RO:…`.
  - 스태프 카드 `MMMM`은 태그로 보내고 메인 보드가 문을 연다. 보드가 그 밖에 `M`으로 시작하는 줄을 만들지는 않는다.
  - 카드 데이터가 공백 아닌 출력 가능한 ASCII 4글자가 아니면 버린다.
- `W`는 메인 보드가 `W`로 답할 때까지 1초마다, `H`와 `A`/`E`는 카드가 없을 때 2초마다 보낸다.

## 명령 (메인 보드 UART, USB 둘 다)

| 줄 | 뜻 |
|---|---|
| `H` | 생존 신호 요청 → `H`, `A`(PN532 초기화됨) 또는 `E`(초기화 안 됨). 카드를 대고 있는 동안 UART로 온 `H`에는 답하지 않는다 |
| `R` | PN532 다시 초기화 → 성공하면 명령이 온 포트로 `R`, 메인 보드 UART로 `A`. OTA 중이면 끝난 뒤에 한다 |
| `Q:<번호>` | 버전 조회 → `RV:<번호>:1:<버전>:<부팅ID>`. OTA 기록이 있고 진행 중이 아니면 마지막 결과 `RO:…`도 보낸다 |
| `U:<번호>:<대상>` | OTA. 대상 `prd`, `rc`, `dev`, 또는 버전 숫자 → `RO:<번호>:<결과>:<버전>:<부팅ID>` |

- `<번호>`는 1~4294967295. 번호가 틀린 줄에는 답하지 않고, 대상이 틀리면 `F`를 보낸다.
- OTA 결과: `A` 접수, `U` 완료(재부팅 뒤), `S` 같은 버전, `F` 실패, `B` 다른 OTA 진행 중.
- 끝난 OTA와 같은 번호(직전 번호)를 다시 보내면 설치하지 않고 결과만 다시 보낸다.
- 대상의 버전이 지금과 다르면 더 낮아도 설치한다.
- OTA 중에는 카드를 읽지 않는다.
- 재부팅 뒤의 결과(`U`)는 한 번만 보낸다. USB 터미널이 놓쳤으면 `Q`로 다시 확인한다.

USB로 보낼 때(115200bps)는 줄 끝에 줄바꿈을 넣는다. 예: `U:101:prd`

## 파일

- `tagmachine_beetle_pio.cpp`: .ino 묶음. 함수 선언은 `tagmachine_beetle.h`.
- `beetle_protocol.h`, `tag_tracker.h`, `ota_record.h`, `recovery_policy.h`: Arduino 없이 시험하는 로직.
- `tests/run_tests.py`: 프로필 값과 위 헤더 테스트. Windows는 `python scripts/docker_build.py python devices/tagmachine-beetle/tests/run_tests.py`.

## USB 로그

| 로그 | 뜻 |
|---|---|
| `[BOOT] profile=<프로필> fw=<버전>` | 부팅. 버전 0은 로컬 빌드 |
| `[TAG] held=<ms> maxgap=<ms>` | 카드를 뗀 뒤. 대고 있던 시간과 태그 줄 최대 간격 |
| `[TAG] regap=<ms>` | 뗀 것으로 판단한 같은 카드가 3초 안에 다시 잡힘. 이 간격은 `maxgap`에 들어가지 않는다 |
| `[RFID] refresh ms=<ms>` | 카드가 없을 때의 주기 재설정에 걸린 시간 |

현장 설치 절차: [docs/tagmachine-beetle-install.md](../../docs/tagmachine-beetle-install.md)
