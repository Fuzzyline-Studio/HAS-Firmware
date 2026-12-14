# libraries-pinned 버전 기록

장치 하나만 쓰는, `libraries/`와 버전이 다른 라이브러리. PlatformIO는 이 폴더를 찾지 않는다(`lib_extra_dirs`는 `libraries/`만). 쓰는 장치의 `platformio.ini`가 `lib_deps = symlink://../../libraries-pinned/<폴더>`로 고른다. 규칙(출처, 해시, 수정 기록)은 `libraries/VERSIONS.md`와 같다. 폴더 이름은 `<libraries/의 폴더>-<버전>`.

| 폴더 | 버전 | 출처 | tree-sha256 | 수정 | 관리 |
|---|---|---|---|---|---|
| Adafruit_NeoPixel-1.15.5 | 1.15.5 | github.com/adafruit/Adafruit_NeoPixel 태그 1.15.5 | 72aafa3fc1d9e8d89036c928a8f243ade267702b898d8d9e4ce84c8c51979b74 | 아니오 | 외부 |

## 쓰는 장치

- `Adafruit_NeoPixel-1.15.5`: itembox. 원본 v34 배포 빌드가 1.15.5였다(설계 7절). Legacy-Fuzzyline-Studio/libraries@e5d8fba 커밋의 Adafruit_NeoPixel과 소스 파일이 같다(2026-12-13 확인). 단 줄바꿈만 다르다: `Adafruit_NeoPixel.cpp`가 현장 빌드 사본(e5d8fba)에서는 LF, 태그에서는 CRLF이고, `\r`을 지우면 서로 같다. 이 폴더는 태그 원본 바이트(CRLF)를 그대로 둔다(`.gitattributes`의 `libraries-pinned/** -text`).
- `Adafruit_NeoPixel-1.15.5`: altar. 1.12.0은 ESP-IDF 5에서 `espShow()`가 RMT 데이터를 스택 VLA로 잡아(픽셀 수×24×4바이트) 옆면 96구에서 9,216바이트가 된다. loop 스택 8KB를 넘어 부팅 직후 `applyBrightness()`에서 크래시가 났다(2026-12-14 BA 벤치). 1.15.5는 힙에 잡는다.

## 수정 기록

없음.
