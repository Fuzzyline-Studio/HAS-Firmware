# 글러브 위치 보드

DFRobot Beetle ESP32-C3. 장치들의 BLE 광고(`HAS3:<장치 이름>`)를 훑어 가장 가까운 방을 메인 보드([glove](../glove/README.md))에 알린다. 서버와 통신하지 않는다.

원본: `Fuzzyline-Studio/updated_IoTglove` d90c75a의 `wifi_location/` (v1.2.4-dev.33).

## 메인 보드와 주고받는 것 (UART 115200)

| 방향 | 내용 |
|---|---|
| 메인 → 위치 | `setting `, `ready `, `activate `, `github… ` (공백으로 끝남) |
| 위치 → 메인 | `ROOM:<방>`, `reset`, `beetle_version=<버전>`, `beetle_ota_start` / `done` / `skip` / `error` (줄바꿈으로 끝남) |

옛 메인 보드와 함께 도는 기간이 있으므로 이 규약을 바꾸지 않는다.

OTA는 채널 요청(`github`, `github_rc`, `github_dev`)만 받고, 그 밖의 `github…`에는 바로 `beetle_ota_error`로 답한다. 이때만 WiFi를 켠다.

프로필과 방 목록은 `store_profile.h`에 있다. 파티션은 현장 보드와 같은 min_spiffs(앱 1920K)다.
