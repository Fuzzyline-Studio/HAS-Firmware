# altar 화면 명령

HMI: altar_game.HMI, altar_train.HMI (옛 버전 altar_game_v1.HMI, altar_train_v1.HMI)

펌웨어가 Nextion에 보내는 명령과 받는 메시지. 키 형식과 검사는 `scripts/check_display_contract.py`. 펌웨어에서 page·컴포넌트 이름을 바꾸면 이 표도 고친다. 위치(파일:줄)도 검사한다. 펌웨어 줄이 바뀌면 `--draft <장치>`로 위치를 갱신한다.

## page

| 키 | 보내는 곳 | 뜻 |
|---|---|---|
| `page pgAltarTag` | devices/altar/game_state.ino:124 | blink 상태 제단 태그 화면 |
| `page pgChipCount` | devices/altar/game_state.ino:106 | activate 상태 생명칩 수 화면 |
| `page pgInfo` | devices/altar/game_state.ino:21 | ready 상태 안내 화면 |
| `page pgSetting` | devices/altar/game_state.ino:9 | 설정 상태 화면 |
| `page pgTaggerLose` | devices/altar/game_state.ino:112 | player_win 상태 술래 패배 화면 |
| `page pgTaggerWin` | devices/altar/game_state.ino:118 | player_lose 상태 술래 승리 화면 |

## 컴포넌트

| 키 | 보내는 곳 | 뜻 |
|---|---|---|
| `pgChipCount.vMaxChip.val=` | devices/altar/game_state.ino:143 | 최대 칩 수(max_chip) |
| `pgChipCount.vSacrificeChip.val=` | devices/altar/game_state.ino:135 | 제물로 바친 칩 수(taken_chip) |
| `pgSetting.vLanguage.val=` | devices/altar/display.ino:58 | 언어 설정(0=EN, 1=KO) |

## 받는 메시지

| 키 | 받는 곳 | 뜻 |
|---|---|---|
| `get pgSetting.vLanguage.val` | devices/altar/display.ino:73 | Nextion에 저장된 언어 값 읽기 |
| `get pgSetting.vVersion.val` | devices/altar/display.ino:76 | Nextion 화면 버전 읽기 |
