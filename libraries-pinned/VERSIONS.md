# libraries-pinned 버전 기록

장치 하나만 쓰는, `libraries/`와 버전이 다른 라이브러리. PlatformIO는 이 폴더를 찾지 않는다(`lib_extra_dirs`는 `libraries/`만). 쓰는 장치의 `platformio.ini`가 `lib_deps = symlink://../../libraries-pinned/<폴더>`로 고른다. 규칙(출처, 해시, 수정 기록)은 `libraries/VERSIONS.md`와 같다. 폴더 이름은 `<libraries/의 폴더>-<버전>`.

| 폴더 | 버전 | 출처 | tree-sha256 | 수정 | 관리 |
|---|---|---|---|---|---|
| Adafruit_NeoPixel-1.15.5 | 1.15.5 | github.com/adafruit/Adafruit_NeoPixel 태그 1.15.5 | 72aafa3fc1d9e8d89036c928a8f243ade267702b898d8d9e4ce84c8c51979b74 | 아니오 | 외부 |
| ArduinoJson-7.4.3 | 7.4.3 | github.com/bblanchon/ArduinoJson 태그 v7.4.3 | 813a0fa01ccf7b799dc35a47016a883fbae55d616ec9269c703488ea4afd0dcf | 아니오 | 외부 |
| IRremoteESP8266-2.9.0 | 2.9.0 | github.com/crankyoldgit/IRremoteESP8266 태그 v2.9.0 | 389fb5ae16f61439f1038deb0005739ab88341c1d954c9dbb795c90ae0c0ae7c | 아니오 | 외부 |
| Pangodream_18650_CL-1.0.1 | 1.0.1 | github.com/pangodream/18650CL@e1be2aa402bd19473aac2a843c9aeb4f274418c7 | 344873145e7c5e9cbbb7d6bdc0962286670b826b4c1c6afea42a81a36adeec8e | 아니오 | 외부 |
| HAS2_Wifi-glove | 1.0.0 | Fuzzyline-Studio/updated_IoTglove@d90c75a (lib/vendor/HAS2_Wifi) | 63e6cdb6e9f1f48333f48acd87bd21300293b90019122133c6e371e085c77462 | 예 | 우리 |

## 쓰는 장치

- `Adafruit_NeoPixel-1.15.5`: itembox. 원본 v34 배포 빌드가 1.15.5였다(설계 7절). Legacy-Fuzzyline-Studio/libraries@e5d8fba 커밋의 Adafruit_NeoPixel과 소스 파일이 같다(2026-12-13 확인). 단 줄바꿈만 다르다: `Adafruit_NeoPixel.cpp`가 현장 빌드 사본(e5d8fba)에서는 LF, 태그에서는 CRLF이고, `\r`을 지우면 서로 같다. 이 폴더는 태그 원본 바이트(CRLF)를 그대로 둔다(`.gitattributes`의 `libraries-pinned/** -text`).
- `Adafruit_NeoPixel-1.15.5`: altar. 1.12.0은 ESP-IDF 5에서 `espShow()`가 RMT 데이터를 스택 VLA로 잡아(픽셀 수×24×4바이트) 옆면 96구에서 9,216바이트가 된다. loop 스택 8KB를 넘어 부팅 직후 `applyBrightness()`에서 크래시가 났다(2026-12-14 BA 벤치). 1.15.5는 힙에 잡는다.
- `Adafruit_NeoPixel-1.15.5`, `ArduinoJson-7.4.3`, `IRremoteESP8266-2.9.0`, `Pangodream_18650_CL-1.0.1`: glove. 원본 v1.2.4-dev.33 배포 빌드의 버전이다. 새로 넣은 셋은 점으로 시작하는 GitHub 관리 파일만 뺐다.
- `HAS2_Wifi-glove`: glove. 공용 `HAS2_Wifi`에 없는 글러브 동작이 있다: 로밍 끄기와 90초 워치독, 끊김 중 서버 요청 건너뛰기, 깨진 ReceiveMine 응답 무시. 공용본과 합치는 일은 현장 이전이 끝난 뒤 따로 한다.

## 수정 기록

- `HAS2_Wifi-glove`: `HAS2_Wifi.cpp`의 `#include "secrets.h"`를 뺐다. 비밀번호(`GLOVE_WIFI_PASS`)는 `scripts/pio_wifi_pass.py`가 빌드 플래그로 넣는다.
