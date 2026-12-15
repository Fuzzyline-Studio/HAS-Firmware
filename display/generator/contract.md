# generator 화면 명령

HMI: generator_game.HMI (옛 버전 generator_game_v1.HMI)

펌웨어가 Nextion에 보내는 명령과 받는 메시지. 키 형식과 검사는 `scripts/check_display_contract.py`. 펌웨어에서 page·컴포넌트 이름을 바꾸면 이 표도 고친다. 위치(파일:줄)도 검사한다. 펌웨어 줄이 바뀌면 `--draft <장치>`로 위치를 갱신한다.

## page

| 키 | 보내는 곳 | 뜻 |
|---|---|---|
| `page pgBeforeTagger` | devices/generator/generator.h:80 (목록에만 있음, 보내는 코드 못 찾음) | 쓰이지 않음 |
| `page pgEscapeOpen` | devices/generator/generator.h:84, devices/generator/Wifi.ino:50, devices/generator/rfid.ino:136 | device_state가 repaired_all일 때 탈출구 열림 화면 |
| `page pgFixed` | devices/generator/generator.h:78, devices/generator/Wifi.ino:62, devices/generator/rfid.ino:141 | repaired 상태 수리 완료 화면 |
| `page pgItemTaken` | devices/generator/nextion.ino:28 | 테스트용: Nextion이 test를 보내면 이 화면으로 바꿈 |
| `page pgLocked` | devices/generator/generator.h:79 (목록에만 있음, 보내는 코드 못 찾음) | 쓰이지 않음 |
| `page pgPlayerLose` | devices/generator/generator.h:83, devices/generator/Wifi.ino:89 | player_lose 상태 화면 |
| `page pgPlayerWin` | devices/generator/generator.h:82, devices/generator/Wifi.ino:83 | player_win 상태 화면 |
| `page pgPreTagger` | devices/generator/generator.h:81, devices/generator/Wifi.ino:103, devices/generator/Wifi.ino:147 | setting·ready 상태 화면(SettingFunc, ReadyFunc) |
| `page pgStarter` | devices/generator/generator.h:77, devices/generator/rfid.ino:107 | 배터리팩 가득 찬 뒤 시동 화면 |
| `page pgUnlocked` | devices/generator/generator.h:76, devices/generator/Wifi.ino:118 | activate 상태 화면(ActivateFunc) |
| (동적) | devices/generator/nextion.ino:38 | `"page E" + command.substring(5)` — 언어가 EN이면 받은 page 명령에서 이름 앞에 E를 붙임 |

## 컴포넌트

| 키 | 보내는 곳 | 뜻 |
|---|---|---|
| `pleftDevice.pic=` | devices/generator/nextion.ino:53 | 남은 발전기 수 그림 |
| `tBattery0.en=` | devices/generator/nextion.ino:60, devices/generator/nextion.ino:64 | 배터리팩 개수 표시(battery_pack 값에 따라 켜고 끔) |
| `tBattery1.en=` | devices/generator/nextion.ino:68 | 배터리팩 개수 표시(battery_pack 값에 따라 켜고 끔) |
| `tBattery2.en=` | devices/generator/nextion.ino:72 | 배터리팩 개수 표시(battery_pack 값에 따라 켜고 끔) |
| `tBattery3.en=` | devices/generator/nextion.ino:76 | 배터리팩 개수 표시(battery_pack 값에 따라 켜고 끔) |
| `vBatteryPack.val=` | devices/generator/nextion.ino:80 | 배터리팩 5개일 때 값 설정 |
| `wBatteryFull.en=` | devices/generator/Wifi.ino:31, devices/generator/rfid.ino:79 | 배터리팩 공급 완료 음성 켜기 |
| `wQuizSolved.en=` | devices/generator/nextion.ino:29 | 테스트용: test 수신 시 켬 |
| `wStaterOn.en=` | devices/generator/rfid.ino:109 | 시동 효과 켜기 |

## 받는 메시지

| 키 | 받는 곳 | 뜻 |
|---|---|---|
| `recv test` | devices/generator/nextion.ino:26 | 테스트: Nextion이 test를 보내면 pgItemTaken 화면으로 바꿈 |
