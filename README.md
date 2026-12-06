# HAS-Firmware

HAS 매장 장치 펌웨어를 한 레포에서 관리하고 릴리스한다. 매장은 폴더가 아니라 빌드 프로필로 구분한다.

| 장치 | 폴더 | 프로필 |
|---|---|---|
| 덕트 | `devices/duct` | `store2-badland`, `store2-city`, `store3-error` |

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

## 채널과 OTA

| 채널 | 의미 | 반영 | 장치에 보내는 `device_state` |
|---|---|---|---|
| dev | 개발 중 | main 머지마다 자동 | `github_dev` |
| rc | QA 대상 | Actions → Promote (rc) | `github_rc` |
| prd | QA 통과 | Actions → Promote (prd, 승인 필요) | `github` |

- `github@34`: 버전 고정. 롤백이나 한 대만 먼저 시험할 때.
- 결과: 같은 버전이면 `setting`, 실패하면 `ota_error`, 성공하면 `setting` 후 재부팅.
- prd에는 rc에 있던 버전만 올라간다. 롤백은 Promote에서 `skip_rc_check`를 켠다.
- `duct-v*` 릴리스는 지우지 않는다(같은 번호가 다시 쓰이면 장치가 다른 바이너리를 받을 수 있다).

## 매장 USB 복구

1. 릴리스 `duct-v<N>`에서 `duct-v<N>-<프로필>-usb.zip`을 받는다.
2. 압축을 풀고 `flash.bat`(Mac/Linux는 `flash.sh`)을 실행한다.
3. COM 포트를 넣고, 화면의 장치·프로필·버전이 맞으면 `UPLOAD`를 입력한다.

## 라이브러리

펌웨어가 쓰는 라이브러리는 전부 `libraries/`에 있다. 규칙은 `libraries/VERSIONS.md`.

## 문서

- 덕트: `devices/duct/README.md`
- QA 공간 요구사항: `docs/qa-space.md`
- 현장 덕트 이전(브리지): `docs/duct-migration.md`
- 설계: `docs/superpowers/specs/2026-12-05-duct-pilot-design.md`
