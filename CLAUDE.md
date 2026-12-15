# HAS-Firmware

HAS 매장 장치 펌웨어 모노레포. 구조와 빌드·릴리스는 [README.md](README.md), 작업 규칙은 [CONTRIBUTING.md](CONTRIBUTING.md)를 본다.

## 하드웨어

장치 PCB 자료는 `hardware/<장치>/<버전>/`에 있다. 보드 버전이 매장마다 다를 수 있다.

- 어느 매장에 어느 보드 버전이 있나: [hardware/README.md](hardware/README.md) 보드 대응표
- 핀·커넥터·연결 부품: 그 버전의 `pinmap.md` 핀 표. 배선을 따라가야 하면 넷리스트, 그래도 모르면 `schematic.pdf`
- 전원(TTGO 출력인지 외부 입력인지): 같은 `pinmap.md`의 전원 표
- 펌웨어 쪽 핀 정의: `devices/<장치>/library_and_pin.h` (generator·itembox는 `Library_and_pin.h`)
- `library_and_pin.h`의 핀을 바꾸면 `firmware: current`인 보드의 `pinmap.md`도 고친다. `python3 scripts/check_pinmap.py`로 확인한다.
- `hardware/`에 자료가 없는 장치는 하드웨어 사실을 추측하지 말고 없다고 말한다.

## 화면·소리

Nextion 화면과 DFPlayer 소리는 `display/<장치>/`에 있다. 작업 규칙은 [display/CLAUDE.md](display/CLAUDE.md).

- 펌웨어가 보내는 화면 명령: `display/<장치>/contract.md`. 바꾸면 `python3 scripts/check_display_contract.py`.
- 어느 매장에 어느 화면·소리: [display/deployment.md](display/deployment.md)
