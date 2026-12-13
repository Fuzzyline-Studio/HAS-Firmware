# 현장 2차 이전 (제단·아이템박스·발전기·소제단)

현장 장치는 옛 주소(`raw.githubusercontent.com/Fuzzyline-HAS2/<레포>/<브랜치>/…`)와 `github`만 안다. 새 펌웨어를 옛 채널로 한 번 받게 해서 HAS-Firmware 채널로 옮긴다(덕트와 같음, [duct-migration.md](duct-migration.md)). 덕트와 다른 점은 파티션 표다. 새 펌웨어는 min_spiffs 표(앱 1920K)로 빌드되고, OTA 요청을 받을 때 현장 표가 옛 기본 표(앱 1280K)면 스스로 min_spiffs로 바꾼다.

- 순서: **제단 → 아이템박스 → 발전기 → 소제단.** 한 장치가 6절(정리)까지 끝나야 다음 장치의 현장 단계를 시작한다.
- 시작 조건: 그 장치의 사무실 QA(아래 표)가 통과했다.
- 단계마다 확인받고 진행한다: 옛 채널 push, 승격(prd), 장치 `github` 전송, 옛 채널 정리.
- **브리지 전에는 옛 펌웨어 장치에 `github`를 보내지 않는다.** 컴파일된 `PARTITION_VER`가 채널의 `partition_version.txt`와 다른 장치(예: 3호점 아이템박스 v29)는 옛 파티션 OTA가 표 쓰기를 시도하다 재부팅을 반복할 수 있다. 3절 2단계가 채널의 파티션 파일을 지운 뒤에만 보낸다.

| 장치 | 옛 채널 (레포 / 브랜치) | 옛 최신 | 첫 새 버전 | 레포 이력상 표 |
|---|---|---|---|---|
| 제단 `altar` | `updated_temple` / `main` | v27 | v28 | min_spiffs |
| 아이템박스 `itembox` | `updated_itembox` / `third_store` | v34 | v35 | min_spiffs |
| 발전기 `generator` | `generator` / `third_store` (2호점은 1절에서 확인) | v11 | v12 | 기본 |
| 소제단 `subaltar` | `sub-altar` / `main` | v24 | v25 | 기본 |

"레포 이력상 표"는 추정이다. 옛 파티션 OTA는 어느 장치에서도 표를 쓰지 못했을 수 있으므로 현장 표는 1절에서 읽어서 정한다.

## 사무실 QA (현장 전에, TTGO T1)

준비는 [qa-space.md](qa-space.md)의 "2차 이전 장치 파티션 시험". 최소 소제단과 발전기 빌드로 하고, **제단(altar) 빌드도 b·h·k를 한다**(제단만 loop 태스크가 30초 워치독에 등록돼 있어 자기 복사의 워치독 먹이 경로가 여기서만 시험된다).

| # | 시작 상태 | 보낼 값 | 기대 결과 |
|---|---|---|---|
| a | 기본 표, app0에서 v0 | `github_dev` | 표 교체 → 재부팅 → v(N)이 app1에 설치. 표식 `part=min_spiffs slot=app1`. 보고 `setting` 한 번 |
| b | 기본 표, app1에서 v0 | `github_dev` | 자기 복사 → app0 재부팅 → a와 같은 결과 |
| c | b를 하다 `[PART] self copy` 중 전원 차단 | 다시 켠 뒤 그대로 | app1로 부팅, 다시 요청하면 성공 |
| d | min_spiffs 표 (USB ZIP 설치) | `github_dev` | 표를 건드리지 않고 OTA만 |
| e | 모르는 표 (`huge_app.bin`) | `github_dev` | `[PART] … unknown partition table`, 앱 OTA 없음, `ota_error` |
| f | a 뒤 | — | 0x3D0000~0x3F0000 모두 0xFF |
| g | a 뒤 (발전기 제외) | — | a 전 NVS의 이름 문자열이 모두 남아 있다 |
| h | b와 같은 시험에서 | `github_dev` 한 번 | 재전송 없이 끝까지, 서버 기록에 장치가 보낸 `device_state`는 `setting` 하나 |
| i | 기본 표, app0, 시험용 빌드(`HAS_PART_TEST_RESTART_AFTER_MARK`, 빌드 명령은 qa-space.md) | `github_dev` | 재부팅 뒤 `partition attempt interrupted`, `ota_error`, 재부팅 반복 없음, 표는 기본 그대로 |
| i2 | i 직후 보드 전원을 완전히 끊었다 켠다(USB 뽑기) | `github_dev` | `[PART] table=default …` 다음에 `[PART] test: restart after marker`가 나오고 그 앞에 `partition attempt interrupted`는 없다(전원 차단이 시도 표시를 지웠다는 증거). 그 재부팅 뒤에는 i와 같이 `partition attempt interrupted`, `ota_error`, 표는 기본 그대로 |
| j | 아무 상태 | `github_x` | `[PART]` 로그 없이 `ota_error` |
| k | b의 자기 복사 뒤 app0 첫 부팅 | — | 표 교체 직전 `[PART] table=default running=app0 boot=app0 confirmed=1` |

## 0. 도구와 키 확인

```bash
ESPTOOL() { ~/.platformio/penv/bin/python ~/.platformio/packages/tool-esptoolpy/esptool.py "$@"; }
PORT=/dev/cu.usbserial-XXXX
```

키 확인 (키 값은 출력되지 않는다). 2026-12-13에 네 채널 모두 `MATCH`였다. 브리지 전에 옛 채널 최신 파일로 다시 확인한다. 현장 키를 `devices/<장치>/secrets.h`(git이 무시하는 파일)에 넣고:
```bash
git -C ../<옛 레포> show <옛 최신 커밋>:update.bin > /tmp/old.bin && git -C ../<옛 레포> show <옛 최신 커밋>:update.sig > /tmp/old.sig
python3 scripts/legacy_bridge.py check-key --device <장치> --bin /tmp/old.bin --sig /tmp/old.sig
```
`MATCH`가 아니면 멈춘다(레포 secret `HMAC_SECRET` 하나로 서명하므로 키가 다르면 그 장치는 이 방식으로 옮길 수 없다).

## 1. 사전 확인 (매장마다, 읽기만)

1. 대시보드 `http://<서버>:8080/api/DB_devices`에서 그 장치의 대수와 `esp_version`을 적는다. 훈련소 장치는 `/api/training/devices`에 따로 있다(`has2.php?request=Receive`는 훈련소 장치에도 답하므로 목록 조회에 쓰지 않는다).
2. 한 대를 USB로 연결해 읽는다.
   ```bash
   ESPTOOL --port $PORT flash-id                                  # ESP32, 4MB
   ESPTOOL --port $PORT read-flash 0x1000 0x7000 boot.bin
   ESPTOOL --port $PORT read-flash 0x8000 0xC00 pt.bin
   ESPTOOL --port $PORT read-flash 0xe000 0x2000 otadata.bin
   python3 scripts/partition_table.py show pt.bin                 # 항목과 판정 (min_spiffs / default / unknown)
   python3 scripts/partition_table.py otadata otadata.bin         # 실행 슬롯 (app0 / app1 / none = app0)
   ```
   실행 중인 앱을 읽는다. 위치·크기: 기본 표 app0 `0x10000 0x140000`, app1 `0x150000 0x140000` / min_spiffs app0 `0x10000 0x1E0000`, app1 `0x1F0000 0x1E0000`.
   ```bash
   ESPTOOL --port $PORT read-flash <위치> <크기> app.bin
   python3 scripts/fwcheck.py app.bin                              # header가 DIO/4MB/80m
   LC_ALL=C grep -c "파티션 버전 확인 실패" app.bin                 # 1 이상이어야 3절 2단계가 성립
   ```
   부트로더를 새 빌드와 비교한다(새 빌드 = 그 버전 USB ZIP 안의 `bootloader.bin`). 아래 블록은 일부러 목록 들여쓰기 없이 둔다(들여쓰면 원문에서 복사했을 때 `EOF`가 줄 맨 앞이 아니어서 heredoc이 끝나지 않는다):

```bash
python3 - boot.bin <USB ZIP 푼 폴더>/bootloader.bin <<'EOF'
import sys
field, new = open(sys.argv[1], "rb").read(), open(sys.argv[2], "rb").read()
print("같음" if field[:len(new)] == new else "다름")
EOF
```

3. 버전을 옛 레포 이력과 맞춰 그 매장 장치가 읽는 옛 채널(레포·브랜치)을 확정한다.
4. 같은 매장 훈련소의 아이템박스·발전기·제단·소제단이 어느 채널을 읽는지도 확인한다(대시보드 훈련소 버전과 `Train_*` 레포 이력). 본게임 채널을 읽는 훈련소 장치는 5절처럼 다룬다.
5. 표가 unknown이거나, 부트로더가 "다름"이거나, 앱 헤더가 DIO/4MB/80m가 아니거나, 3절 2단계 문자열이 없으면 **멈추고** 설계를 다시 본다.
6. 그 장치의 모든 매장 표가 min_spiffs로 확인되면, 그 장치의 1280K 빌드 한도(`scripts/firmware_targets.py`의 `bridge_slot_bytes`)를 빼는 PR을 만들 수 있다. 하나라도 기본 표면 한도를 둔다.

## 2. 벤치 (프로필마다 한 대)

실제 키로 v0을 빌드한다(`devices/<장치>/secrets.h`에 현장 키, `python scripts/docker_build.py python scripts/build.py --device <장치> --profile <프로필>`). 키가 다르면 v(N)의 서명을 거부한다.

- 그 매장 표가 **min_spiffs**: v0을 표와 함께 설치한다.
  ```bash
  D=dist/<장치>/<프로필>
  ESPTOOL --port $PORT write-flash 0x1000 $D/bootloader.bin 0x8000 $D/partitions.bin 0xe000 $D/boot_app0.bin 0x10000 $D/firmware.bin
  ```
- 그 매장 표가 **기본**: 현장 표를 그대로 두고 앱만 app0에 쓰고 otadata를 지운다.
  ```bash
  ESPTOOL --port $PORT write-flash 0x10000 dist/<장치>/<프로필>/firmware.bin
  ESPTOOL --port $PORT erase-region 0xe000 0x2000
  ```
그다음 device_state를 차례로 보낸다: `github_dev`(기본 표면 표 교체 뒤 v(N) 설치, 표식 `part=min_spiffs`) → `github@N`(같은 버전 → `setting`) → `github`(prd가 아직 비어 있으면 `ota_error`) → `github_x`(`ota_error`) → 같은 값 재전송 감지 → 장치 기능(Nextion, PN532, 인코더, 모터, NeoPixel, BLE 위치 신호).
제단처럼 매장에 한 대뿐이면 게임이 없는 시간에 하고, 옛 펌웨어 USB 복구 파일(옛 레포 git의 `update.bin`)을 미리 준비한다.

## 3. 승격과 브리지

1. Actions → Promote로 그 장치·프로필의 v(N)을 rc, 이어서 prd에 반영한다(prd는 production 승인).
2. 옛 채널에 새 v(N)을 올린다. 파티션 파일 삭제는 필수다(지우지 않으면 옛 펌웨어가 표 쓰기를 시도하다 재부팅을 반복할 수 있다).
   ```bash
   gh release download <장치>-v<N> --repo Fuzzyline-Studio/HAS-Firmware --dir /tmp/<장치>-v<N>
   python3 scripts/legacy_bridge.py stage --version <N> --profile <프로필> --release-dir /tmp/<장치>-v<N> --legacy-dir ../<옛 레포> --drop-partition-files
   git -C ../<옛 레포> add -- update.bin update.sig version.txt
   git -C ../<옛 레포> rm -q --ignore-unmatch -- partitions.bin partitions.sig partition_version.txt
   git -C ../<옛 레포> status --short        # 커밋 전에: 파티션 파일 세 개가 삭제(D)로 올라 있는지 본다 (발전기 레포는 원래 없어 비어도 정상)
   git -C ../<옛 레포> commit -m "브리지: <프로필> v<N>"
   git -C ../<옛 레포> push        # 확인받고 실행
   ```
3. push 뒤 10분 이상 기다리고 확인한다. 파티션 파일 세 개가 404인지도 본다.
   ```bash
   python3 scripts/legacy_bridge.py check-live --device <장치> --version <N> --profile <프로필> --build-info /tmp/<장치>-v<N>/build-info.json
   ```
4. `OK`이면 카나리 한 대에 `github`를 보내고, 대시보드에서 버전이 바뀐 것을 확인한 뒤 나머지에 보낸다. 카나리는 시리얼 로그로 옛 펌웨어의 `[PRT] 파티션 버전 확인 실패 — 파티션 업데이트 스킵`을 확인한다.
5. 브리지된 장치마다 `github`를 **한 번 더** 보낸다. 옛 펌웨어는 재부팅 직전에 `setting`을 보내므로 새 펌웨어는 첫 부팅에서 표를 옮기지 않는다. 두 번째 `github`는 prd에 같은 버전이 있어 앱 OTA를 건너뛰고 표만 옮긴다. `setting`이 돌아오면 표가 min_spiffs다(모르는 표와 이전 실패는 `ota_error`). 카나리는 시리얼 로그로 `part=min_spiffs`도 확인한다.

**기본 표 장치가 브리지를 못 받는 경우:** 앱이 1280K를 넘으면 옛 펌웨어가 OTA에 실패하고 아무것도 보내지 않는다(device_state가 `github`에 머물고 버전 그대로). 빌드 검사가 1280K 이하로 막으므로 보통은 생기지 않는다(1절 6에서 한도를 뺀 장치에서만). 이런 장치는 device_state를 `setting`으로 되돌리고 USB ZIP으로 옮긴다.

**`ota_error`가 돌아오면:** 시리얼 로그의 `[PART]` 줄로 이유를 본다.
- `unknown partition table`: 1절에서 본 표와 다르다. 멈추고 표를 읽는다.
- `pending boot change`, `app not confirmed`: 장치를 다시 켠 뒤 다시 요청한다.
- `partition attempt interrupted`: 지난 시도가 끊겼다. 표를 읽어(1절) 기본 표면 전원을 껐다 켠 뒤 다시 요청한다.
- `partition write failed, original table restored`: 표는 원래대로다. 전원을 껐다 켠 뒤 다시 요청한다.
- `partition write failed, restore failed`: **전원을 끄지 말고** 그 프로필 USB ZIP으로 설치한다.
- `table broken after failed restore`: 위 `restore failed`가 난 뒤 같은 요청을 다시 보낸 것이다. 표가 깨진 채 장치만 아직 돌고 있다. **전원을 끄거나 리셋하지 말고**(USB로 표를 읽는 것도 보드를 리셋한다) 그 프로필 USB ZIP으로 설치한다.

## 4. 여러 매장이 읽는 옛 채널

- 한 번에 한 프로필만 채널에 올린다. 올리기 전에 그 채널을 읽는 다른 매장·테마 장치의 device_state가 `github`가 아닌지 확인한다(부팅 때도 OTA가 시작된다).
- 아이템박스 `third_store`: 2호점 city, 2호점 badland, 3호점이 같이 읽는다. 프로필 순서대로 올리고 단계 사이에 10분 이상 기다린다.
- 발전기: 2호점이 `second_store`(옛 주소 `generator/main`)를 쓰면 채널이 둘이다. 1절에서 확정한 채널마다 따로 브리지한다(`check-live --base-url`로 그 채널 주소를 준다).

## 5. 훈련소 소제단(AS) 주의

`Train_Has3_subaltar`는 본게임 `sub-altar/main` 채널을 읽는다.
- 소제단 브리지 동안 각 매장 AS의 device_state가 `github`가 아닌지 확인한다.
- 6절에서 채널 파일을 지우면 AS의 OTA는 404로 건너뛴다. AS 펌웨어 수정은 훈련소 이전 때 따로 한다.

## 6. 정리

그 장치의 모든 매장이 새 버전이고 표가 min_spiffs(두 번째 `github`가 `setting`)이면, 옛 채널의 `update.bin`, `update.sig`, `version.txt`와 파티션 파일을 지운다(확인받고). 지운 뒤 옛 주소가 404인지 확인한다. 장치 하나 단위로 한다.

## 7. 되돌리기

- 새 펌웨어끼리는 `github@N`으로 이전 버전을 받거나 USB ZIP으로 설치한다.
- 옛 펌웨어로 돌아가야 하면 옛 레포 git의 `update.bin`을 USB로 app0(0x10000)에 쓰고 otadata를 지운다. 앱은 표와 상관없이 돌아가므로 min_spiffs로 바뀐 장치에서도 실행된다. 단, 그 채널의 파티션 파일이 지워져 있어야 한다(옛 파티션 OTA가 다시 돌지 않게).
