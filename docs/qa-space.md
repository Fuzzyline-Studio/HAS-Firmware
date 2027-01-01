# QA 공간 요구사항

QA 공간은 아직 없다. 만들 때는 아래를 지킨다. rc 채널 버전을 여기서 시험하고, 통과한 바로 그 바이너리를 prd로 올린다.

- 매장용 바이너리를 그대로 시험하려면, QA 네트워크가 시험할 프로필의 매장과 **같은 WiFi 이름, 같은 비밀번호, 같은 서버 IP**를 써야 한다. 매장 설정은 빌드할 때 바이너리에 들어간다.
  - badland 계열(`store2-badland`, `store3-error`): SSID는 `badland_ruins`, `badland_auto`, `badland_shoot` 중 하나, 서버는 `172.30.1.43`.
  - city(`store2-city`): SSID는 `bar`, `office`, `gun` 중 하나, 서버는 `172.30.1.44`.
  - 글러브는 프로필마다 SSID 하나에만 붙는다: `store2-badland`는 `badland_ruins`, `store2-city`는 `bar`, `store3-error`는 `badland_shoot`.
- 매장과 IP가 같으므로 QA 네트워크는 매장 네트워크와 분리한다.
- QA 서버 DB에 QA 장치를 등록한다. 장치는 MAC으로 자기 행을 찾는다.
- badland와 city를 동시에 시험하려면 공유기 두 대(SSID 두 개)와 서버 두 대(.43, .44)가 필요하다.
- QA 장치에는 `github_rc`를 보낸다. 시험이 끝나면 Actions → Promote에서 그 버전을 prd로 올린다.

## 매장 서버 없이 시험하기 (사무실·QA 공간)

`tools/mock_store_server.py`가 매장 서버(`has2.php`)를 흉내 낸다. 실제 서버와 DB 없이 장치의 부팅, WiFi, 서버 통신, OTA 전 과정을 시험할 수 있다.

준비 (badland 계열 프로필 예시):

1. 공유기: 내부망 `172.30.1.1/24`, WiFi 이름 `badland_shoot`, 비밀번호는 매장과 같게, 인터넷 연결(GitHub에서 받기 위해). 매장 네트워크와 연결하지 않는다.
2. 서버를 돌릴 PC: 이 공유기에 연결하고 IP를 `172.30.1.43`(city 프로필이면 `.44`)으로 고정한다.
3. 서버 실행: `python3 tools/mock_store_server.py` (포트 80). 처음 접속한 장치는 `DT_TEST`라는 이름으로 등록된다.
4. 장치(TTGO T1 보드만 있어도 됨)를 USB로 연결해 시험할 빌드를 올린다.

시험 조종 (다른 터미널에서):

```bash
curl "http://172.30.1.43/control/set?column=device_state&value=github_dev"   # OTA 요청
curl "http://172.30.1.43/control/state"                                       # 장치 행과 장치가 보낸 값
```

- 기본 동작은 장치가 직접 보낸 값(`ota_error`, `setting` 등)에는 Loop 표시를 올리지 않는다. 실제 서버가 그 값을 다시 내려주지 않는 가장 까다로운 경우를 흉내 낸 것이다. 반대 경우는 `--echo-own-sends`로 시험한다.
- 카드 태그(`Receive`)는 항상 `role=player`로 답한다. 술래·봉쇄 같은 게임 흐름은 실제 서버에서 시험한다.

## 2차 이전 장치 파티션 시험 (사무실)

제단·아이템박스·발전기·소제단은 OTA 요청 때 파티션 표를 옮긴다. TTGO T1 한 대로 시작 상태를 만들어 시험한다(장치 빌드가 모두 ttgo-t1).

```bash
ESPTOOL() { ~/.platformio/penv/bin/python ~/.platformio/packages/tool-esptoolpy/esptool.py "$@"; }
PORT=/dev/cu.usbserial-XXXX
D=dist/subaltar/store3-error            # 시험할 v0 빌드 (build.py, 실제 키로)
F=libraries/HASPartition/tests/fixtures
# 기본 표 + app0 실행
ESPTOOL --port $PORT write-flash 0x1000 $D/bootloader.bin 0x8000 $F/arduino3_default.bin 0xe000 $D/boot_app0.bin 0x10000 $D/firmware.bin
# 기본 표 + app1 실행: 위 다음에
ESPTOOL --port $PORT write-flash 0x150000 $D/firmware.bin
python3 scripts/partition_table.py otadata-make 1 /tmp/otadata-app1.bin
ESPTOOL --port $PORT write-flash 0xe000 /tmp/otadata-app1.bin
# 시리얼 로그 받기 (보드를 재부팅하지 않고 듣기)
~/.platformio/penv/bin/python tools/partition_spike/send.py --port $PORT --listen 180 | tee qa.log
```

- 행 i(시도 직후 재부팅)는 `HAS_PART_TEST_RESTART_AFTER_MARK`를 넣은 시험용 빌드가 필요하다. `build.py`는 `PLATFORMIO_BUILD_FLAGS`를 `-D FIRMWARE_VER=<버전>` 하나로 덮어쓰고 이 빌드를 검사에서 거부하므로(`시험 전용 빌드 흔적`) 쓰지 않는다. 빌드 이미지 안에서 `pio`를 직접 부른다.

  ```bash
  python3 scripts/docker_build.py env PLATFORMIO_BUILD_FLAGS="-D FIRMWARE_VER=0 -D HAS_PART_TEST_RESTART_AFTER_MARK" pio run -d devices/subaltar -e store3-error
  ```

  결과는 `devices/subaltar/.pio/build/store3-error/firmware.bin`이다(`dist/`에 복사되지 않으니 릴리스 경로와 섞이지 않는다). 위 "기본 표 + app0 실행"에서 `$D/firmware.bin` 대신 이 파일을 쓰고, bootloader·boot_app0은 `$D`의 것을 그대로 쓴다. 시험이 끝나면 `rm -rf devices/subaltar/.pio/build/store3-error`로 지운다(다음 일반 빌드가 다시 만든다). 로그에 `[PART] test: restart after marker`가 보여야 시험용 빌드다.
- 표와 실행 슬롯은 `ESPTOOL read-flash 0x8000 0xC00 pt.bin` + `python3 scripts/partition_table.py show pt.bin`, `ESPTOOL read-flash 0xe000 0x2000 od.bin` + `python3 scripts/partition_table.py otadata od.bin`.
- 시험 목록과 기대 결과는 `docs/wave2-migration.md` 앞부분의 "사무실 QA" 표.
