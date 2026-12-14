# 복도용 BLE 동글 · 벤치 초안

Waveshare ESP32-S3-GEEK(USB-A, 16 MB flash)용 펌웨어다. 동글 한 대는 고유 ID 하나를 기본 광고의 Complete Local Name(0x09)으로 보낸다. 같은 복도에 설치한 여러 대는 ID를 다르게 배정한다. 광고 간격은 200 ms이다.

| 적용 범위 | 초안 동작 |
| --- | --- |
| 1호점 The Origin | H로 시작하는 2~18자 ASCII ID를 허용한다. 예를 들어 H01·H02는 각각 HAS3:H01·HAS3:H02로 송신하며 글러브의 예상 방은 hallway다. 현장 중복 여부는 설치대장과 대조한다. |
| 2호점 City·Badland | 저장을 막는다. City에서 H는 house이고 Badland에서는 미등록이다. 글러브 호환 규칙과 ID 범위가 확정된 후 프로필·테스트를 추가한다. |
| 3호점 The Error | 신규 설치 대상에서 제외한다. |

## 벤치 사용법

1. 미설정 동글은 광고하지 않는다. 부팅이 끝나고 BOOT를 3초간 누르면 LCD에 5분간 유효한 설정 Wi-Fi 이름, 임시 비밀번호, 주소가 나온다. BOOT를 누른 채 전원을 넣으면 다운로드 모드에 들어갈 수 있다.
2. 스마트폰으로 해당 Wi-Fi에 연결하고 LCD의 IP를 브라우저에서 **http://** 로 연다. 한 번에 한 대의 휴대폰이 연결된다. 매장 네트워크나 인터넷 연결은 사용하지 않는다.
3. ID를 입력하고 전체 이름과 예상 방을 확인해 저장한다. 저장 후 설정 Wi-Fi는 종료된다. 취소·시간 초과는 기존 설정을 보존한다. 변경 전까지 기존 광고를 유지한다.
4. 전원을 다시 넣어 전체 이름이 복원되는지 확인한다. 새 ID를 저장할 때마다 동글 펌웨어를 다시 설치할 필요는 없다.

## 빌드와 테스트

저장소 루트에서 실행한다. 로컬 결과물은 개발 벤치용이다.

```sh
python scripts/docker_build.py python devices/ble-beacon/tests/run_tests.py
python scripts/docker_build.py pio run -d devices/ble-beacon -e store1-origin
python -m unittest discover -s scripts/tests
```

고정 빌더에 S3 도구가 없으면 저장소의 빌더 갱신 절차가 필요하다. 개발용 대안은 같은 고정 플랫폼을 사용하는 `pio run -d devices/ble-beacon -e store1-origin`이다. ESP32-S3 대상 설정과 16 MB 파티션을 사용한다. 덕트용 USB ZIP을 사용하지 않는다.

## 현장 배포 전 확인

- BLE 검사 앱의 수동 스캔으로 광고 본문의 0x09를 확인한다. 화면, 실제 이름과 장갑의 위치 보고를 대조한다.
- BOOT, LCD 방향과 표시 영역, 설정 취소·시간 초과, 전원 복원, 두 동글 사이와 인접 방의 판정을 실물로 확인한다.
- 공식 배포 대상(`ble-beacon`)으로 등록돼 있다. main에 머지되면 `ble-beacon-vN` 릴리스와 `ble-beacon-vN-store1-origin-usb.zip`이 만들어진다. 매장용은 prd 채널에 오른 버전의 USB ZIP만 쓴다.
- 매장 WiFi에 붙지 않으므로 OTA가 없다(`ota=False`). 업데이트는 USB ZIP으로 한다. 저장된 ID는 USB 재설치 뒤에도 남는다(NVS를 지우지 않음).
- USB ZIP의 `flash.bat`이 포트를 못 잡거나 실패하면 동글을 뽑고 BOOT를 누른 채 다시 꽂은 뒤 다시 실행한다.

[보드 사양](https://docs.waveshare.com/ESP32-S3-GEEK) · [LCD 배선도](https://files.waveshare.com/wiki/ESP32-S3-GEEK/ESP32-S3-GEEK-Schematic1.pdf) · [Origin의 방 매핑](https://github.com/Fuzzyline-Studio/New_HAS1/blob/b1561e1e8e5235b13eced79a6430a1792bf009e4/devices/iotglove/iotglove_beetle/beacon_map.h) · [저장소 기여 규칙](../../CONTRIBUTING.md)
