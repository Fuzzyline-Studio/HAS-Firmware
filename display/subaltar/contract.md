# subaltar 화면 명령

HMI: subaltar_game.HMI, subaltar_train.HMI

펌웨어가 Nextion에 보내는 명령과 받는 메시지. 키 형식과 검사는 `scripts/check_display_contract.py`. 펌웨어에서 page·컴포넌트 이름을 바꾸면 이 표도 고친다. 위치(파일:줄)도 검사한다. 펌웨어 줄이 바뀌면 `--draft <장치>`로 위치를 갱신한다.

## page

| 키 | 보내는 곳 | 뜻 |
|---|---|---|
| `page pgAltarTag` | devices/subaltar/game_state.ino:118 | blink 상태 제단 태그 화면 |
| `page pgChipCount` | devices/subaltar/game_state.ino:91 | activate 상태 생명칩 수 화면 |
| `page pgInfo` | devices/subaltar/game_state.ino:21 | ready 상태 안내 화면 |
| `page pgKeepTag` | devices/subaltar/sensor.ino:150 | 봉헌 성공 직후 태그 유지 화면 |
| `page pgSetting` | devices/subaltar/game_state.ino:9 | 설정 상태 화면 |
| `page pgTaggerLose` | devices/subaltar/game_state.ino:105 | player_win 상태 술래 패배 화면 |
| `page pgTaggerWin` | devices/subaltar/game_state.ino:111 | player_lose 상태 술래 승리 화면 |
| `page pgUsed` | devices/subaltar/game_state.ino:99 | used 상태 화면 |

## 컴포넌트

| 키 | 보내는 곳 | 뜻 |
|---|---|---|
| `pgCardCheckin.wNoChip.en=` | devices/subaltar/sensor.ino:87, devices/subaltar/sensor.ino:185 | 잘못된 태그·봉헌 불가 시 사용 불가 안내 켜기(87: 태그 형식이 G#P#가 아님, 185: tagger가 아니거나 tagger인데 바칠 칩이 없음) |
| `pgChipCount.vMaxChip.val=` | devices/subaltar/game_state.ino:133 | 최대 칩 수(max_chip) |
| `pgChipCount.vSacrificeChip.val=` | devices/subaltar/game_state.ino:128 | 제물로 바친 칩 수(taken_chip) |
| `pgSetting.vLanguage.val=` | devices/subaltar/display.ino:79 | 언어 설정(0=EN, 1=KO) |
| `pgUsed.wNoChip.en=` | devices/subaltar/sensor.ino:95 | 이미 사용된 제단 안내 켜기 |

## 받는 메시지

| 키 | 받는 곳 | 뜻 |
|---|---|---|
| `get dp` | devices/subaltar/game_state.ino:98 | 현재 page 번호 읽기 |
| `get pgSetting.vLanguage.val` | devices/subaltar/display.ino:94 | Nextion에 저장된 언어 값 읽기 |
| `get pgSetting.vVersion.val` | devices/subaltar/display.ino:97 | Nextion 화면 버전 읽기 |
