# 덕트

원본: `Fuzzyline-Studio/updated_duct` a525de5 (v33). 히스토리는 원본 레포에 있다.

하드웨어(회로도·핀맵·전원): [hardware/duct/](../../hardware/duct/)

## 프로필

| 프로필 | 매장 | 테마 | 서버 |
|---|---|---|---|
| store2-badland | 2호점 badland | badland | 172.30.1.43 |
| store2-city | 2호점 city | city | 172.30.1.44 |
| store3-error | 3호점 the error | badland | 172.30.1.43 |

값은 `store_profile.h` 한 곳에 있다. 프로필 없이 빌드하면 컴파일 오류가 난다.

## 파일

- `duct_pio.cpp`: .ino 파일을 묶는 파일. 함수 선언은 `duct.h`에 둔다.
- `ota.ino`: `device_state`(github, github_rc, github_dev, github@N) → 릴리스 주소 → SecureOTA
- `tests/run_tests.py`: 프로필 값, HAS2_Wifi 서버 규칙, 호스트 테스트(봉쇄·MMMM·OTA). Windows는 docker_build.py로 실행.

## 부팅 로그

`[BOOT] profile=<프로필> fw=<버전>` — 버전 0은 로컬 빌드.
