# duct 소리

DFPlayer Mini, SD 카드. SD 카드에는 `audio/` 안의 번호 폴더(`01/` …)를 그대로 복사한다(복사 순서 규칙은 `display/README.md`).

재생 함수: `devices/duct/sensor.ino` `Mp3PlayLargeFolder(folder, file)` → `myDFPlayer.playLargeFolder`.
언어가 EN이면 폴더 번호에 4를 더한다(`01`→`05`). 그래서 `01`~`04`는 한국어, `05`~`08`은 영어다.

**폴더·파일 번호를 바꾸면 펌웨어 호출도 함께 고친다.**

| 폴더/파일 (KO) | 재생하는 곳 | 언제 |
|---|---|---|
| 01/0002 | devices/duct/duct_function.ino:40 | `DuctOpen`: 덕트를 열 때(`duct_available` 또는 스위치 눌림) |
| 01/0002 | devices/duct/duct_function.ino:79 | `TaggerDoorOpen`: 봉쇄 중 도어만 열 때 |
| 04/0003 | devices/duct/duct_function.ino:157 | `DuctKill`: 플레이어가 덕트킬 당할 때. EN/KO 분기가 둘 다 `(4, 3)`이라 EN은 `08/0003` |
| 04/0003 | devices/duct/duct_function.ino:161 | `DuctKill`: 위 157행과 별도 호출(else 분기, 같은 `(4, 3)`) |
| 01/0002 | devices/duct/duct_function.ino:223 | `MmmmOpen`: MMMM 카드로 덕트를 열 때 |
| 01/0002 | devices/duct/sensor.ino:217 | `Mp3Check`: `mp3_open`이 참일 때(이 값을 참으로 만드는 코드는 찾지 못함) |
| 01/0003 | devices/duct/sensor.ino:234 | `CooltimeMp3`: 쿨타임 안내 시작, 2.8초 대기 |
| 02/(분) | devices/duct/sensor.ino:238 | `CooltimeMp3`: 남은 분이 0보다 클 때. 쿨타임 분을 파일 번호로 읽음 |
| 01/0004 | devices/duct/sensor.ino:240 | `CooltimeMp3`: 분 읽은 뒤 |
| 03/(초) | devices/duct/sensor.ino:245 | `CooltimeMp3`: 남은 분이 0 이하일 때. 쿨타임 초를 파일 번호로 읽음 |
| 01/0005 | devices/duct/sensor.ino:247 | `CooltimeMp3`: 초 읽은 뒤 |

`CooltimeMp3`는 `duct_function.ino:18`(`duct_available`이 거짓일 때)과 `Mp3Check`(`mp3_cool`이 참일 때, sensor.ino:219)에서 부른다. `mp3_cool`도 `mp3_open`처럼 이 값을 참으로 만드는 코드는 devices/duct에서 찾지 못했다.
이 레포 펌웨어에서 부르지 않음: 01/0001(영어 05/0001), 04/0001, 04/0002. 영어 05/0002는 01/0002의 영어판이라 위 호출에서 재생된다.
`audio/`에는 `01`(5개), `02`(10개), `03`(60개), `04`(3개)와 영어 `05`~`08`이 있다.
