# 소제단

원본: `Fuzzyline-HAS2/sub-altar` main f2d45c2 (v24). 히스토리는 원본 레포에 있다. 첫 릴리스는 `subaltar-v25`.

하드웨어(회로도·핀맵·전원): [hardware/subaltar/](../../hardware/subaltar/)

## 프로필

덕트와 같다(`store2-badland`, `store2-city`, `store3-error`). 값은 `libraries/HASProfile/src/has_profile.h`.

## 파일

- `subaltar_pio.cpp`: .ino 파일을 묶는 파일(메인 다음 이름순). 함수 선언은 `subaltar.h` 끝에 둔다.
- `ota.ino`: `device_state`(github, github_rc, github_dev, github@N) → `libraries/HASOta` → 파티션 표 확인 → SecureOTA. 부팅 표식.
- `tests/run_tests.py`: 소스 검사(`scripts/port_checks.py`).
- 훈련소 소제단(Train_Has3_subaltar, AS)은 옛 본게임 채널 sub-altar/main을 읽는다. 브리지·정리 때 docs/wave2-migration.md 13.5를 따른다.

## 파티션 표

min_spiffs(`partitions/min_spiffs.csv`, 앱 1920K)로 빌드한다. 현장 장치가 옛 기본 표(앱 1280K)면 첫 OTA 요청 때 표를 바꾼다(app1에서 돌고 있으면 먼저 app0으로 자기 복사). 옛 펌웨어가 기본 표로 새 펌웨어를 받으므로 첫 릴리스들은 1280K 이하여야 한다(빌드 검사). 현장 절차: `docs/wave2-migration.md`.

## 부팅 로그

`[BOOT] profile=<프로필> fw=<버전> part=<min_spiffs|default|unknown> slot=<app0|app1|none>` — 버전 0은 로컬 빌드. 파티션 단계는 `[PART]`로 시작한다.
