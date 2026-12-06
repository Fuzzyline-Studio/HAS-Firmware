# 현장 덕트 이전 (브리지)

현장 덕트는 옛 주소(`raw.githubusercontent.com/Fuzzyline-HAS2/updated_duct/main/…`)와 `github`만 안다.
새 펌웨어(v34)를 옛 채널로 한 번 받게 해서 HAS-Firmware 채널로 옮긴다. 단계마다 확인받고 진행한다.

## 0. 준비

1. 키 확인 (키 값은 출력되지 않는다). 현장 키를 `devices/duct/secrets.h`(git이 무시하는 파일)의 `#define HMAC_SECRET "..."`에 넣고 레포 폴더에서 실행한다. 키를 명령줄에 직접 적으면 셸 기록에 남으니 적지 않는다.
   ```bash
   git -C ../updated_duct show a525de5:update.bin > /tmp/v33.bin && git -C ../updated_duct show a525de5:update.sig > /tmp/v33.sig
   python3 scripts/legacy_bridge.py check-key --bin /tmp/v33.bin --sig /tmp/v33.sig   # 3호점
   git -C ../updated_duct show 8691629:update.bin > /tmp/v32.bin && git -C ../updated_duct show 8691629:update.sig > /tmp/v32.sig
   python3 scripts/legacy_bridge.py check-key --bin /tmp/v32.bin --sig /tmp/v32.sig   # 2호점 city
   ```
   확인이 끝나면 로컬 빌드끼리 비교할 때를 위해 `cp devices/duct/secrets.h.example devices/duct/secrets.h`로 예제 키로 되돌려도 된다.
   둘 다 `MATCH`여야 한다. 2호점 badland는 USB로 올린 v32라 미리 확인할 수 없다.
2. 프로필마다 해당 매장 덕트 한 대에 `duct-v34-<프로필>-usb.zip`을 설치한다. 부팅, WiFi, 서버, 태그 동작을 확인한 뒤 `github_dev`와 `github@34`(같은 버전 → `setting`)를 확인한다.
3. Promote로 v34를 rc, 이어서 prd로 반영한다(이 시험을 v34의 QA로 본다).
4. 카나리 때는 해당 프로필 USB ZIP, 노트북, 케이블을 현장에 준비한다.

## 1~3. 매장 순서

| 단계 | 옛 채널에 올릴 프로필 | `github`를 보낼 장치 | 다음 단계 조건 |
|---|---|---|---|
| 1 | store3-error | 3호점 덕트 한 대 → 확인 후 나머지 | 3호점 덕트 전부 `esp_version=34` |
| 2 | store2-city | 2호점 city 덕트 한 대 → 나머지 | 2호점 city 전부 34 |
| 3 | store2-badland | 2호점 badland 덕트 한 대 → 나머지 | 2호점 badland 전부 34 |

각 단계:
```bash
gh release download duct-v34 --repo Fuzzyline-Studio/HAS-Firmware --dir /tmp/duct-v34
python3 scripts/legacy_bridge.py stage --version 34 --profile <프로필> --release-dir /tmp/duct-v34 --legacy-dir ../updated_duct
git -C ../updated_duct add update.bin update.sig version.txt
git -C ../updated_duct commit -m "브리지: <프로필> v34"
git -C ../updated_duct push        # 확인받고 실행
# 10분 이상 기다린 뒤 (raw.githubusercontent.com 캐시 5분)
python3 scripts/legacy_bridge.py check-live --version 34 --profile <프로필> --build-info /tmp/duct-v34/build-info.json
```
`OK`일 때만 카나리 장치에 `github`를 보낸다.

- 단계 동안 다른 매장 덕트의 DB `device_state`가 `github`로 남아 있지 않은지 확인한다(부팅 때도 OTA가 시작된다).
- 2호점 badland 카나리가 v32에 그대로 있고 `device_state`가 `github`에 머물며 `ota_error`도 없으면, 키가 다른 것이다. 그 매장은 USB ZIP으로 옮긴다.

## 4. 옛 채널 정리

모든 덕트가 34가 되면 옛 레포의 `version.txt`, `update.bin`, `update.sig`를 지운다(확인받고). 이후 옛 채널의 버전 확인이 실패해 OTA를 건너뛴다.
