# glove 화면 명령

HMI: glove_game.HMI, glove_train.HMI (2호점 legacy: glove_game_legacy2.HMI, glove_train_legacy2.HMI / 옛 버전 _v1)

펌웨어가 Nextion에 보내는 명령과 받는 메시지. 키 형식과 검사는 `scripts/check_display_contract.py`.
글러브는 화면을 `PageChange("이름")`, 값을 `SendHmiValue("이름", 값)`으로 바꾼다. 이 호출은 검사가 잡지 못하므로 `(동적)` 행으로 적었다. 화면이나 변수 이름을 바꾸면 이 표를 손으로 고친다.

## 펌웨어와 HMI가 다른 것

`glove_game.HMI` 안의 이름과 비교해 확인했다(2027-01-01). 원본 펌웨어 v1.2.4-dev.33부터 있던 차이이고, 매장에 깔린 화면이 이 HMI인지는 확인 필요.

- 펌웨어는 `pgTagAltar`를 부르지만 HMI에는 `pgAltarTag`가 있다. 이 HMI에서는 술래의 제단 안내 화면이 열리지 않는다.
- 펌웨어는 화면 버전을 `pgSetting.vVersion.val`로 읽지만 HMI에 `pgSetting`이 없다. 이 HMI에서는 서버에 `nextion_version=-1`이 올라간다.
- `glove_game_legacy2.HMI`에서는 펌웨어가 부르는 화면 이름을 하나도 찾지 못했다.

## page

| 키 | 보내는 곳 | 뜻 |
|---|---|---|
| `page pgInfo` | devices/glove/display.ino:75 | 준비 중 언어가 바뀌면 안내 화면을 다시 연다 |
| (동적) | devices/glove/display.ino:73, devices/glove/game_state.ino:554 | `pgInfo` ready 안내 |
| (동적) | devices/glove/display.ino:82, devices/glove/game_state.ino:394 | `pgSurvivor` 생존자 기본 |
| (동적) | devices/glove/display.ino:83, devices/glove/game_state.ino:252, devices/glove/game_state.ino:434, devices/glove/game_state.ino:436 | `pgGhost` 부활 대기 게이지 |
| (동적) | devices/glove/display.ino:84, devices/glove/game_state.ino:275, devices/glove/game_state.ino:434 | `pgRevival` 부활 완료 |
| (동적) | devices/glove/game_state.ino:352 | `pgSurConnect` 생존자 연결 |
| (동적) | devices/glove/game_state.ino:416, devices/glove/game_state.ino:499 | `pgTagEmpty` 술래 기본 |
| (동적) | devices/glove/game_state.ino:320 | `pgTagCapture` 술래 생명칩 획득 |
| (동적) | devices/glove/game_state.ino:338, devices/glove/game_state.ino:412 | `pgTagFull` 술래 칩 가득 |
| (동적) | devices/glove/game_state.ino:456 | `pgSurResult` 생존자 결과 |
| (동적) | devices/glove/game_state.ino:451 | `pgTagResult` 술래 결과 |
| (동적) | devices/glove/game_state.ino:627 | `pgSurWin` 생존자 승리 |
| (동적) | devices/glove/game_state.ino:639 | `pgSurLose` 생존자 패배 |
| (동적) | devices/glove/game_state.ino:635 | `pgTagWin` 술래 승리 |
| (동적) | devices/glove/game_state.ino:623 | `pgTagLose` 술래 패배 |
| (동적) | devices/glove/game_state.ino:649 | `pgTagAltar` 술래 제단 안내(blink). **HMI 이름은 `pgAltarTag`** |
| (동적) | devices/glove/game_state.ino:540 | `0` setting (화면 끄고 sleep) |

## 컴포넌트

| 키 | 보내는 곳 | 뜻 |
|---|---|---|
| `pgGhost.vTick.val=` | devices/glove/display.ino:114 | 도움받은 시간만큼 부활 게이지를 당긴다 |
| (동적) | devices/glove/display.ino:82, devices/glove/display.ino:83, devices/glove/display.ino:84 | `pgSurvivor`·`pgGhost`·`pgRevival`의 `vBatteryPack.val`, `pBatteryPack.pic` 배터리 수 |
| (동적) | devices/glove/display.ino:65 | `pgStart.vLanguage.val` 언어(0=영어, 1=한국어) |
| (동적) | devices/glove/display.ino:144, devices/glove/game_state.ino:250 | `pgGhost.vReviveTimeMax.val` 부활 시간(초) |
| (동적) | devices/glove/game_state.ino:251 | `pgGhost.vTick.val` 부활 게이지 초기화 |
| (동적) | devices/glove/display.ino:94 | `pgSurResult.vSurLevel.val` 생존자 레벨 |
| (동적) | devices/glove/display.ino:95 | `pgSurResult.vSurTakenLives.val` 잃은 생명 |
| (동적) | devices/glove/display.ino:96 | `pgSurResult.vBatTotal.val` 얻은 배터리 |
| (동적) | devices/glove/display.ino:97 | `pgTagResult.vTagLevel.val` 술래 레벨 |
| (동적) | devices/glove/display.ino:98 | `pgTagResult.vTagTakenLives.val` 얻은 생명 |

## 받는 메시지

| 키 | 받는 곳 | 뜻 |
|---|---|---|
| (동적) | devices/glove/display.ino:136 | `get pgSetting.vVersion.val` 화면 버전 |
