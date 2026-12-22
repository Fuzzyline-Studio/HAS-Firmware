# HAS-Firmware 레포 규칙

이 레포는 매장 장치에 들어가는 펌웨어를 만든다. `main`에 머지되는 순간 릴리스가 만들어지고, 승인을 거쳐 매장 장치까지 간다. 아래 규칙은 **잘못된 매장 빌드, 키 유출, 되돌릴 수 없는 릴리스**를 막기 위한 것이다.

전체 흐름 그림은 [README.md](README.md)의 "작업 흐름"을 본다.

## 1. 브랜치와 PR

- `main`에 직접 push하지 않는다. 작업 브랜치 → PR → CI 통과 → 리뷰 1명 이상 → 머지.
- 브랜치 이름: `feat/<내용>`, `fix/<내용>`, `docs/<내용>` 등.
- PR 하나에는 목적 하나. 여러 장치를 함께 바꿀 때는 이유를 PR 본문에 적는다.
- 머지는 squash를 기본으로 한다.
- **`devices/**`를 바꾼 PR은 머지되는 순간 새 버전(`duct-vN`)이 만들어지고 dev 채널에 올라간다.** `libraries/HASProfile/`·`libraries/HASOta/`·`libraries/HASPartition/`를 바꾼 PR도 머지되는 순간 제단·아이템박스·발전기·소제단의 dev 릴리스가 새로 올라간다(`libraries/HASProfile/`은 태그머신 Beetle도. 덕트는 제외). 실험 중인 코드는 머지하지 않는다.
- Builder image 워크플로가 만든 digest PR은 그 PR의 CI가 통과하면 머지한다.
- 관리자는 `main` 브랜치 보호(PR 필수, CI 통과 필수)를 켜 두는 것을 권장한다.

## 2. 커밋 메시지

```
종류(범위): 한국어 요약

왜 바꿨는지, 무엇이 달라지는지
```

- 종류: `feat`, `fix`, `build`, `ci`, `docs`, `chore`
- 범위: 장치 이름(`duct`) 또는 `release`, `usb`, `tools`, `bridge`, `build`
- 예: `fix(duct): 봉쇄 중 스위치로 열린 덕트가 잠기지 않는 문제`

## 3. 장치 코드

- **매장 설정(WiFi 테마, 서버 IP)은 `store_profile.h`에만 둔다.** 코드에 SSID, 서버 주소, 매장 이름을 직접 쓰지 않는다.
- `FIRMWARE_VER`를 코드에 쓰지 않는다. 릴리스가 빌드할 때 넣는다(로컬 빌드는 0).
- 함수 선언은 장치 헤더(`duct.h`)에 둔다. `.ino` 파일은 `duct_pio.cpp`가 묶으며 Arduino IDE의 자동 선언이 없다.
- OTA 주소·파일 이름 규칙(`ota.ino`)과 `scripts/release_names.py`는 함께 바꾼다. 단위 테스트가 둘이 맞는지 확인한다.
- PR 전에 확인한다:
  ```bash
  python scripts/docker_build.py python devices/duct/tests/run_tests.py
  python scripts/docker_build.py python scripts/build.py --device duct
  python -m unittest discover -s scripts/tests
  ```
- 동작을 바꾸면 호스트 테스트(`devices/<장치>/tests/host_tests.cpp`)를 먼저 추가한다.

## 4. 새 매장(프로필) 추가

빠뜨리면 새 매장 장치가 다른 매장 네트워크에 조용히 붙는다. 한 PR에서 전부 바꾼다.

1. `libraries/HAS2_Wifi`: 새 테마의 SSID 후보와 서버 IP 규칙
2. 각 장치의 `store_profile.h`: 새 프로필 블록
3. 각 장치의 `platformio.ini`: 새 `[env:<프로필>]`
4. `scripts/firmware_targets.py`: 장치별 `profiles`
5. 각 장치의 `tests/run_tests.py`: `EXPECTED` 기대값
6. `docs/qa-space.md`: QA 네트워크 표

프로필 이름은 `store<호점>-<테마>` 형식이고, 빌드 플래그는 `HAS_PROFILE_` + 대문자로 바꾼 이름이다(`-`는 `_`).

## 5. 새 장치 추가

1. `devices/<이름>/`: PlatformIO 프로젝트(`platformio.ini`는 `platformio-common.ini`를 `extends`), 묶음 파일, `store_profile.h`, 덕트와 같은 방식의 OTA 처리
   - 매장 WiFi에 붙지 않는 장치(예: `ble-beacon`)는 OTA 없이 `ota=False`로 두고 USB ZIP으로만 배포한다. `secrets.h.example`을 두지 않는다.
2. `scripts/firmware_targets.py`: `DEVICES`에 추가. `version_floor`는 현장에 있는 그 장치의 가장 높은 옛 버전
   - ESP32가 아닌 칩이면 `chip`, `flash_layout`, 앱 헤더 기대값(`flash_mode/size/freq`)을 넣는다. 빌드 이미지에 그 칩 도구가 있는지 CI 빌드로 확인한다.
3. `devices/<이름>/tests/run_tests.py`: 호스트 테스트
4. `.github/workflows/release.yml`, `promote.yml`: `device` 선택지에 추가
5. 현장 이전 절차 문서(`docs/<이름>-migration.md`). 옛 장치를 바꾸지 않는 새 설치 장치는 장치 README에 설치 절차를 둔다

## 6. 라이브러리

- 펌웨어가 쓰는 라이브러리는 전부 `libraries/`에 둔다. `lib_deps`로 외부에서 받지 않는다.
- **외부 라이브러리(`관리=외부`)는 고치지 않는다.** 버전을 올릴 때는 폴더를 통째로 바꾸는 PR을 만들고 `python scripts/lib_versions.py --write`로 해시를 갱신한다. 꼭 고쳐야 하면 `VERSIONS.md`의 `수정`을 `예`로 바꾸고 수정 기록을 남긴다.
- 우리 라이브러리(`HAS2_Wifi`, `SecureOTA`)는 직접 고친다. 모든 장치×프로필 CI가 통과해야 머지한다.

## 7. 키와 비밀 정보

- **`secrets.h`는 커밋하지 않는다**(`.gitignore` 대상). HMAC 키는 GitHub Secret `HMAC_SECRET`에만 둔다.
- 키를 로그, PR, 이슈, 문서, 커밋 메시지, 명령줄에 쓰지 않는다. 키가 맞는지는 `python scripts/legacy_bridge.py check-key`로 확인한다(값을 출력하지 않음).
- 이 레포는 public이다. 문서에 내부 보안 약점의 자세한 설명, 개인 PC 경로, 비밀번호를 쓰지 않는다. 설계·검토 문서는 레포 밖에서 관리한다.
- 릴리스 바이너리는 공개된다. 바이너리에 들어가면 안 되는 정보를 펌웨어에 넣지 않는다.

## 8. 릴리스와 채널

- 릴리스는 Actions로만 만든다: **Release**(main 머지 시 자동 또는 수동), **Promote**(수동). 릴리스 파일을 손으로 올리거나 고치지 않는다.
- **버전 릴리스(`<장치>-vN`)는 지우거나 덮어쓰지 않는다.** 같은 번호가 다시 쓰이면 장치가 다른 바이너리를 같은 버전으로 받는다.
- 승격 순서: dev → rc(QA) → prd. prd는 `production` 환경 승인자가 승인한다.
- 롤백: Promote에서 이전 버전을 prd로, `skip_rc_check`를 켠다. 장치 한 대만이면 `device_state=github@<버전>`.
- **매장 장치에는 릴리스 파일만 넣는다**(OTA 또는 USB ZIP). 로컬 빌드(`fw=0`)는 개발용이다.

## 9. 빌드 환경

- 빌드 이미지, 플랫폼, 라이브러리 버전은 레포에 고정돼 있다. 바꾸려면 `docker/` 또는 `platformio-common.ini`를 고치는 PR → Builder image 워크플로 → digest PR 순서로 한다.
- `toolchain/builder-image.txt`(digest)는 손으로 바꾸지 않는다.
- 공식 바이너리는 CI에서만 만든다. 같은 커밋·같은 이미지면 로컬 빌드와 결과가 같아야 한다.

## 10. 현장 작업

- 매장 장치에 `github…`를 보낼 때는 **그 매장 장치만, 한 대 먼저**(카나리) 보내고 확인한 뒤 나머지에 보낸다.
- OTA 결과는 관리자 화면의 `device_state`(`setting` / `ota_error`)와 `esp_version`으로 확인한다.
- 옛 레포(updated_duct 등)의 OTA 채널을 바꾸는 작업은 [docs/duct-migration.md](docs/duct-migration.md) 순서대로 하고, 단계마다 확인받는다.

## PR 체크리스트

PR 본문에 붙여 쓴다.

```markdown
- [ ] 호스트 테스트·단위 테스트·전체 빌드 통과
- [ ] 매장 설정은 store_profile.h에만 있음
- [ ] 키·비밀번호·개인 PC 경로가 없음
- [ ] devices/** 또는 libraries/HASProfile·HASOta·HASPartition 변경이면: 머지 후 dev 릴리스가 생기는 것을 알고 있음
- [ ] 새 프로필·장치면: CONTRIBUTING.md 4·5장 목록을 모두 반영함
- [ ] 관련 문서(README, docs/) 갱신
```
