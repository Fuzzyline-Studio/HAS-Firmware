# 디스플레이·소리 배포 대응표

매장·장치마다 설치된 화면(TFT)과 SD 카드 소리를 적는다. 설치 매장은 이 표가 기준이다.
확인하지 않은 칸은 "확인 필요"로 두고, 파일 이름으로 짐작한 것은 괄호로 적는다. 현장에서 확인하면 확인일을 적는다.

| 장치 | 매장 | 화면 (TFT) | 소리 (SD) | 확인일 | 비고 |
|---|---|---|---|---|---|
| altar | 2호점 | 확인 필요 (altar_game) | — | | |
| altar | 3호점 | 확인 필요 (altar_game) | — | | |
| subaltar | 2호점 | 확인 필요 (subaltar_game) | — | | |
| subaltar | 3호점 | 확인 필요 (subaltar_game) | — | | |
| itembox | 2호점 | 확인 필요 (itembox_game_legacy2) | — | | |
| itembox | 3호점 | 확인 필요 (itembox_game) | — | | |
| generator | 2호점 | 확인 필요 (generator_game_v1?) | — | | |
| generator | 3호점 | 확인 필요 (generator_game) | — | | |
| glove | 2호점 | 확인 필요 (glove_game_legacy2) | — | | 레포에 legacy2 TFT 없음, HMI만. IoTglove 펌웨어와 짝인지 확인 필요 |
| glove | 3호점 | 확인 필요 (glove_game) | — | | |
| life-machine | ? | 확인 필요 | — | | 레포에 TFT 없음, HMI만. subaltar 옛 버전인지, 쓰는 장치인지 확인 필요 |
| duct | 2·3호점 | — | 확인 필요 (duct/audio) | | |
| tagmachine | ? | — | 확인 필요 (tagmachine/audio) | | |
| escape-machine | ? | — | 확인 필요 (escape-machine/audio) | | |
| narration | ? | — | 확인 필요 (narration/audio) | | 어느 장치가 재생하는지 확인 필요 |

## 레포 TFT가 HMI보다 오래된 것

TFT는 HMI를 컴파일한 결과다. 아래는 HMI가 TFT보다 나중에 바뀌어서, 레포 TFT가 매장 것과 같은지 확인이 필요하다(옛 레포 마지막 커밋 날짜).

| 파일 | HMI | TFT |
|---|---|---|
| subaltar_game | 2026-07-01 | 2026-06-24 |
| glove_train | 2026-07-15 | 2026-06-25 |
