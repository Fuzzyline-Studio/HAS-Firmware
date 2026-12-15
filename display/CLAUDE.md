# display — Claude 안내

ESP32에 연결된 Nextion 화면과 DFPlayer 소리. 펌웨어 짝은 `devices/<장치>/`, 보드는 `hardware/<장치>/`. 구조와 사용법은 [README.md](README.md).

## 어디를 보나

- 이 화면은 어느 코드가 띄우나, 이 컴포넌트는 누가 바꾸나: `<장치>/contract.md`
- 이 소리는 어느 코드가 재생하나, SD 카드 폴더 번호: `<장치>/sound.md`
- 어느 매장에 어느 TFT·소리가 있나: [deployment.md](deployment.md). "확인 필요" 칸은 추측해서 채우지 않는다.
- 화면 디자인 소스: `designs/v6/<장치>/*.html`, 공통 컴포넌트 `designs/v6/_design-src/has3/`

## 규칙

- `.HMI`·`.tft`는 Windows Nextion Editor에서만 편집한다. Claude는 HMI 안(page·컴포넌트·스크립트)을 볼 수 없다. HMI 내용은 `contract.md`와 펌웨어 코드로만 판단하고, 거기 없는 것은 모른다고 말한다.
- 펌웨어에서 page·컴포넌트 이름이나 `get`·`recv` 문자열을 바꾸면 `<장치>/contract.md`도 고친다. 확인: `python3 scripts/check_display_contract.py` (레포 루트). 위치(파일:줄)도 검사한다. 펌웨어 줄이 바뀌면 `--draft <장치>`로 위치를 갱신한다.
- DFPlayer 폴더·파일 번호(`01/`, `0001.mp3`)를 바꾸면 펌웨어 호출도 고친다(`sound.md`). 파일 이름·순서를 함부로 바꾸지 않는다.
- 화면 디자인은 `designs/`를 고치고 exporter로 다시 만든다. `exports/`는 직접 고치지 않는다.
- HMI·TFT 이름: `<장치>_<game|train>[_<v1|legacy2>]`. 장치 폴더 이름은 펌웨어 `devices/`와 같다.
- 이 레포는 public이다. WiFi·서버 주소·키를 화면 자료에 넣지 않는다.

## exporter

`display/`에서 실행한다.

- 결과를 사용자가 봐야 하면 `npm run export -- --ui` (반복 수정은 `--ui --watch`, 비교는 `--ui --compare`). `--ui`는 빌드 뒤에도 서버가 떠 있으므로 `run_in_background`로 띄우고, 시작하자마자 대시보드 주소(`http://127.0.0.1:5175`)를 사용자에게 알린다. 사용자가 멈추라고 할 때까지 둔다.
- 짧게 확인만 할 때는 `--ui` 없이 `npm run export -- --path=v6`.
- 포트가 겹치면 `--port=5176`.
- 인스펙터(태깅 리뷰, Playground, 소스 편집): `npm run inspect` → `http://127.0.0.1:5178`, 역시 백그라운드로.
- 산출물은 대시보드에 보인다. `exports/NEXTION_SETUP.md`와 `<stem>_SETUP.md`가 Nextion Editor 작업자용 안내다.

## 옛 이력

옮기기 전 이력과 옛 디자인(v2·v3·v5)은 `Fuzzyline-Studio/HAS2-Nextion`(archive, 커밋 5474d9d). 필요할 때만 본다.
