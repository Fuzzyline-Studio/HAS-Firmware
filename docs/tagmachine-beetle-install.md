# 태그머신 Beetle 현장 설치

태그머신 한 대에는 Beetle이 2개(Main, Sub) 있다. 둘 다 같은 ZIP으로 올린다. 메인 보드(TTGO)는 건드리지 않는다.

## 준비

- QA(rc)를 통과한 버전의 `tagmachine-beetle-v<N>-<프로필>-usb.zip` (매장에 맞는 프로필)
- USB-C 케이블, 노트북(Windows는 ZIP 안의 `flash.bat`, Mac은 `flash.sh` + `python3 -m pip install esptool==4.8.1`)
- 시리얼 터미널(115200bps, 줄바꿈 보내기): Arduino IDE 시리얼 모니터 등

## Beetle 하나씩

1. 태그머신 전원을 끄고 Beetle을 꺼내 노트북에 USB로 연결한다.
2. ZIP을 풀고 `flash.bat`(Mac은 터미널에서 `sh flash.sh`)을 실행한다.
3. 화면의 `device=tagmachine-beetle`, `profile=…`, `version=…`이 맞는지 보고 포트를 넣는다(Windows는 `COM3` 같은 이름).
4. `UPLOAD`를 입력한다.
5. 덤프 이름을 넣는다. 영문, 숫자, `-`만 쓴다. 예: `store2-prison-main`. 쓰기 전에 지금 플래시 전체(4MB)가 ZIP을 푼 폴더에 `backup-store2-prison-main.bin`으로 저장된다.
   - **이 파일이 되돌림 이미지다. 지우지 말고 매장별로 보관한다.** 플래시 전체라 Wi-Fi 비밀번호 같은 값이 들어 있을 수 있으니 공개 레포나 외부에 올리지 않는다.
   - 같은 이름의 파일이 이미 있으면 아무것도 쓰지 않고 멈춘다. Beetle마다 다른 이름을 쓴다.
   - 덤프가 실패하면 아무것도 쓰지 않고 멈춘다.
6. 쓰기가 끝나면 `Done.`이 나온다. `Done.`이 없으면 실패다. 자동으로 다운로드 모드에 들어가지 않으면 BOOT를 누른 채 RST를 눌렀다 떼고 BOOT를 뗀 뒤 다시 실행한다.
   - 덤프 전이나 덤프 중에 실패했으면 그대로 다시 실행한다.
   - 덤프를 저장한 뒤 쓰기에서 실패했으면 **다른 이름**으로 다시 실행한다(예: `…-retry`). 되돌림 이미지는 **처음 만든 파일**이다. 다시 뜬 덤프는 쓰다 만 상태이므로 되돌림에 쓰지 않는다.

## 제자리에서 확인

1. 노트북 USB를 뽑고 Beetle을 제자리에 다시 단다. **태그머신 전원을 먼저 켜고, 그다음 USB를 연결한다.** 전원을 켠 뒤 20초쯤 기다린다.
   - 두 전원을 함께 연결해도 되는지는 벤치에서 아직 확인하지 않았다. 확인하기 전에는 현장에서 이 단계를 하지 않는다.
   - 태그는 게임이 시작된 뒤(`game_state`가 activate) 문이 activate 또는 lock일 때, 일반 모드에서 **생존자 카드**로 확인한다. 다른 상태나 술래 카드에서는 게이지가 움직이지 않아도 고장이 아니다.
2. 시리얼 터미널에서 `Q:<번호>`를 보내 `RV:<번호>:1:<버전>:…`의 버전이 설치한 버전인지 본다. 번호는 매번 다른 값을 쓴다(예: 날짜+순번 `120901`).
   - 부팅 로그 `[BOOT] profile=<프로필> fw=<버전>`은 터미널이 붙기 전에 지나가면 보이지 않는다.
3. 양쪽에서 카드를 대 보고, 게이지가 끝까지 가는지 본다. 카드를 뗀 뒤 터미널의 `[TAG] held=… maxgap=…`에서 `maxgap`이 700 이하인지 본다. 카드를 대고 있는 동안 `[TAG] regap=…`이 나오면 그 값도 기록한다(700을 넘으면 게이지가 끊길 수 있다).
4. **Wi-Fi 도달 확인:** 터미널에 `U:<번호>:<설치한 버전 숫자>`를 보낸다(예: v1이면 `U:120902:1`).
   - `RO:<번호>:A:…` 다음 `RO:<번호>:S:…`가 오면 정상이다(같은 버전. Wi-Fi 연결과 버전 파일 받기가 성공해야 `S`가 나온다).
   - `RO:<번호>:F:…`면 실패다. 로그가 `[OTA] wifi failed`면 그 자리에서 Wi-Fi에 붙지 못한 것이고, `[OTA] 버전 확인 실패 (HTTP …)`면 버전 파일을 받지 못한 것(인터넷 또는 릴리스)이다. 태그머신 이름과 함께 기록한다.
   - 채널 이름(`prd` 등)은 그 채널의 버전이 설치한 버전과 같을 때만 `S`다. 다르면 **그 버전으로 다시 설치된다.** 확인에는 버전 숫자를 쓴다.

## 되돌리기

태그가 안 되면 그 Beetle에서 처음 만든 덤프를 그대로 쓴다. ZIP을 푼 폴더에서 실행한다.

Mac:

    python3 -m esptool --chip esp32c3 --port <포트> --baud 460800 write_flash --flash_mode keep --flash_freq keep --flash_size keep 0 backup-<이름>.bin

Windows(ZIP 안의 `esptool.exe`):

    esptool.exe --chip esp32c3 --port <포트> --baud 460800 write_flash --flash_mode keep --flash_freq keep --flash_size keep 0 backup-<이름>.bin

## 기록

설치한 태그머신, Beetle(Main/Sub), 버전, Wi-Fi 확인 결과(`S`/`F`), 덤프 파일 이름을 남긴다.
