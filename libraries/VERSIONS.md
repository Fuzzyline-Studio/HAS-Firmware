# libraries 버전 기록

펌웨어가 쓰는 라이브러리는 전부 이 폴더에 둔다. 빌드는 이 폴더만 본다(전역 Arduino 라이브러리 폴더를 쓰지 않음).

- `관리=외부`: 원본 그대로 둔다. 고쳐야 하면 `수정`을 `예`로 바꾸고 아래 "수정 기록"에 무엇을 왜 바꿨는지 적은 뒤
  `python3 scripts/lib_versions.py --write`로 해시를 갱신한다. CI가 폴더 내용과 해시를 비교한다.
- `관리=우리`: 이 레포에서 직접 고치는 라이브러리. 해시는 기록용이다.
- 버전을 올릴 때는 폴더를 통째로 바꾸는 PR로 한다.

| 폴더 | 버전 | 출처 | tree-sha256 | 수정 | 관리 |
|---|---|---|---|---|---|
| HAS2_Wifi | 1.0.0 | Legacy-Fuzzyline-Studio/libraries@e5d8fbad49b4017c14b11b4129e7b050be4eb6f3 (third_store) | 0564b4d3109ce3bdaa534095f865ed5c4856c7861db4aa7f646e7a59c234f9bb | 아니오 | 우리 |
| SecureOTA | 1.0.0 | Fuzzyline-Studio/SecureOTA@162db758e6806895ef10ca39b101f9f8753bdc20 (src, library.properties, README.md) | 68e4dbf4ef8441aca848e429a3e408cdd29c93d48a0e8e9282f86ea6154f1db6 | 아니오 | 우리 |
| SimpleTimer | - | Legacy-Fuzzyline-Studio/libraries@e5d8fbad49b4017c14b11b4129e7b050be4eb6f3 | 2724d84d0c42d035532a15f32172fb5c74a824a250db318a7ddbf1abe64590c2 | 아니오 | 외부 |
| Adafruit_NeoPixel | 1.12.0 | github.com/adafruit/Adafruit_NeoPixel 태그 1.12.0 | b6ed46bf547000e1bb1913ca626b5520466eeed627a1b0b301b07b22c168f993 | 아니오 | 외부 |
| Adafruit_PN532 | 1.2.2 | Legacy-Fuzzyline-Studio/libraries@e5d8fbad49b4017c14b11b4129e7b050be4eb6f3 | 01004a109064ec43db2d2c7d61757f8deb2ab940405528e730090aaec7be660f | 아니오 | 외부 |
| Adafruit_BusIO | 1.11.6 | Legacy-Fuzzyline-Studio/libraries@e5d8fbad49b4017c14b11b4129e7b050be4eb6f3 | fdd1715142a41de14815cee692c930e012712efdead8b6365c96de686e9312f8 | 아니오 | 외부 |
| ArduinoJson | 6.19.4 | Legacy-Fuzzyline-Studio/libraries@e5d8fbad49b4017c14b11b4129e7b050be4eb6f3 | 35e357c91ad3376b159c0b74834344e0d8ddd72459ae1f83b81ce8789757640b | 아니오 | 외부 |
| DFRobotDFPlayerMini | 1.0.5 | Legacy-Fuzzyline-Studio/libraries@e5d8fbad49b4017c14b11b4129e7b050be4eb6f3 (폴더 DFRobotDFPlayerMini-master) | 58f134829763dfbd9914664ec27b72c59d0e0a1d368480f2576c239ef845a531 | 아니오 | 외부 |
| ITEADLIB_Arduino_Nextion | - | Legacy-Fuzzyline-Studio/libraries@e5d8fbad49b4017c14b11b4129e7b050be4eb6f3 (폴더 ITEADLIB_Arduino_Nextion-master) | 3bca532f374c8040a19783e66272f7ca2fd5b6f57543e7da23c92d27361a76c2 | 아니오 | 외부 |
| HASPartition | 1.0.0 | 이 레포 (2차 이전 설계 10절) | c18734038171920de18db007c1543fce6e0067d96aeb1827d55be15904678a55 | 아니오 | 우리 |
| HASProfile | 1.0.0 | 이 레포 (2차 이전 설계 5절, 덕트 store_profile.h와 같은 값) | 970c21c2d5ff6dd7c0252ff20345d7a67d758e5e59b218b3176eafc7a66a5110 | 아니오 | 우리 |
| HASOta | 1.0.0 | 이 레포 (2차 이전 설계 9절, 덕트 ota.ino와 같은 규칙) | 57b0559fa0cf9823c4453f9e1bf03f15009ed2ee13b3de629cf23041cebcba77 | 아니오 | 우리 |

## 수정 기록

- 2026-12-22 HAS2_Wifi(관리=우리): `ConnectTheme(String theme)` 추가. 재부팅·서버 요청 없이 연결만 하고 성공 여부를 돌려준다. 태그머신 Beetle OTA용. 기존 함수는 바꾸지 않았다.

## 현장 빌드와의 관계 (2026-12-05 확인)

- 현장 v32·v33은 로컬 Arduino 라이브러리 폴더(`libraries` 레포 `third_store` e5d8fba 클론)로 빌드됐다.
- 그 폴더의 NeoPixel은 커밋에 없는 변경으로 1.12.0이었다(커밋은 1.15.5). 여기서는 GitHub 태그 1.12.0을 쓰며, 로컬 사본과 소스 파일(.c, .cpp, .h, library.properties)이 같음을 확인했다. 다른 것은 GitHub 관리용 파일(.github, 예제 테스트 표시 파일)뿐이다.
- 그 폴더의 HAS2_Wifi.cpp는 기본 서버 주소 두 곳이 `172.30.1.5`로 바뀌어 있었다. 덕트가 쓰지 않는 기본 생성자에만 쓰이고 `Setup(theme)`이 덮어쓰므로 커밋 그대로 쓴다.
- 2차 이전(2026-12-13): Nextion(`ITEADLIB_Arduino_Nextion`)은 로컬 폴더 사본과 같음을 확인했다. 아이템박스만 NeoPixel 1.15.5를 쓰며 `libraries-pinned/`에 둔다.
