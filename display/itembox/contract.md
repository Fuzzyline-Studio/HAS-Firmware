# itembox 화면 명령

HMI: itembox_game.HMI (2호점 legacy: itembox_game_legacy2.HMI / 옛 버전 itembox_game_v1.HMI)

펌웨어가 Nextion에 보내는 명령과 받는 메시지. 키 형식과 검사는 `scripts/check_display_contract.py`. 펌웨어에서 page·컴포넌트 이름을 바꾸면 이 표도 고친다. 위치(파일:줄)도 검사한다. 펌웨어 줄이 바뀌면 `--draft <장치>`로 위치를 갱신한다.

## page

| 키 | 보내는 곳 | 뜻 |
|---|---|---|
| `page pgEscapeOpen` | devices/itembox/Wifi.ino:69 | repaired_all 상태 탈출구 열림 화면 |
| `page pgItemFail` | devices/itembox/rfid.ino:209 | 배터리팩을 더 못 가질 때 실패 화면 |
| `page pgItemOpen` | devices/itembox/Wifi.ino:47, devices/itembox/itembox.ino:51, devices/itembox/rfid.ino:212 | 아이템 상자 열림 화면 |
| `page pgItemTaken` | devices/itembox/Wifi.ino:33, devices/itembox/nextion.ino:31, devices/itembox/rfid.ino:192 | 아이템을 가져간 뒤(used) 화면 |
| `page pgReady` | devices/itembox/Wifi.ino:150, devices/itembox/Wifi.ino:168 | activate·ready 상태 대기 화면 |
| `page pgSetting` | devices/itembox/Wifi.ino:132 | 설정 상태 화면 |
| `page pgSurvivorLose` | devices/itembox/Wifi.ino:83 | player_lose 상태 생존자 패배 화면 |
| `page pgSurvivorWin` | devices/itembox/Wifi.ino:76 | player_win 상태 생존자 승리 화면 |

## 컴포넌트

| 키 | 보내는 곳 | 뜻 |
|---|---|---|
| `pgItemOpen.picExp.pic=` | devices/itembox/nextion.ino:39, devices/itembox/nextion.ino:44, devices/itembox/nextion.ino:49 | 경험치 팩 그림(10·30·50에 따라 0·1·2) |
| `pgItemOpen.vBatteryPack.val=` | devices/itembox/nextion.ino:56 | 남은 배터리팩 수 |
| `pgItemOpen.vExp.val=` | devices/itembox/nextion.ino:40, devices/itembox/nextion.ino:45, devices/itembox/nextion.ino:50 | 경험치 값(10·30·50) |
| `wEQuizSolved.en=` | devices/itembox/itembox.ino:57 | 퍼즐 해제 완료 연출 켜기(영어) |
| `wNotActivate.en=` | devices/itembox/rfid.ino:64 | 활성화 전 태그 안내 켜기 |
| `wOutTagged.en=` | devices/itembox/rfid.ino:190 | 외부 태그로 아이템 가져갈 때 효과 켜기 |
| `wQuizSolved.en=` | devices/itembox/Game_system.ino:36, devices/itembox/Game_system.ino:66, devices/itembox/itembox.ino:55, devices/itembox/nextion.ino:32 | 퍼즐 해제 완료 연출 켜기 |
| (동적) | devices/itembox/nextion.ino:13 | `String(pages[i]) + ".vLanguage.val="` — 여러 page의 vLanguage를 한 번에 설정 |

## 받는 메시지

| 키 | 받는 곳 | 뜻 |
|---|---|---|
| `recv test` | devices/itembox/nextion.ino:29 | 테스트: Nextion이 test를 보내면 pgItemTaken 화면으로 바꿈 |
