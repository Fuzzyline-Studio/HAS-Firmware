# 하드웨어

장치 PCB의 회로도·아트웍·핀맵·전원 정보를 둔다. 원본은 EasyEDA Pro에서 관리하고, 여기에는 내보낸 파일을 둔다.

## 구조

```
hardware/
├── README.md             이 파일 (보드 대응표)
├── _template/            새 보드 버전을 만들 때 복사하는 템플릿
└── <장치>/               devices/<장치>와 같은 이름 (펌웨어가 아직 없는 장치도 된다)
    └── <버전>/           v1, v2, … (보드 실크나 EasyEDA 프로젝트 이름과 맞춘다)
        ├── README.md     첫 줄 firmware 표시, 보드 특징, 이전 버전과 다른 점, 설치 매장
        ├── pinmap.md     핀 표 + 전원 표
        ├── source/       EasyEDA Pro 원본 (.epro)
        ├── schematic.pdf 회로도
        ├── netlist.*     넷리스트
        ├── bom.csv       부품 목록
        └── fab/          거버 zip, 드릴, PNP 등 발주 파일
```

`devices/` 밖에 두는 이유: `release.yml`은 `devices/**`가 바뀌면 펌웨어를 게시한다. 하드웨어 파일만 바꾼 커밋이 릴리스를 일으키지 않게 한다.

## 보드 대응표

설치 매장은 이 표가 기준이다. 보드 README의 설치 매장은 이 표와 같게 적는다.

| 장치 | 버전 | 펌웨어 | 설치 매장 | 비고 |
|---|---|---|---|---|

## firmware 표시

보드 README 첫 줄은 둘 중 하나다.

- `firmware: current` — 지금 `devices/<장치>` 펌웨어가 이 보드에서 그대로 돈다. CI가 `pinmap.md` 핀 표를 `library_and_pin.h`와 대조한다.
- `firmware: unsupported` — 핀이 달라 지금 펌웨어가 대응하지 않는다. 검사에서 빠진다. 대응표 펌웨어 칸에 "미대응"으로 적는다.

펌웨어가 아직 레포에 없는 장치(`devices/<장치>` 없음)는 `current`로 둔다. 검사는 건너뛰고, `devices/<장치>`가 생기는 PR부터 대조한다.

`hardware/<장치>/` 아래 폴더는 모두 보드 버전으로 본다. `_`로 시작하는 폴더(`_template`)만 빠진다.

한 장치에 핀이 다른 `current` 버전이 둘 생기면 검사가 실패한다. 그때 펌웨어에서 보드 버전을 구분하는 방법을 설계한다.

## 새 보드 버전 추가

1. `cp -R hardware/_template hardware/<장치>/<버전>`
2. EasyEDA Pro에서 파일을 내보내 위 구조대로 넣는다.
3. 회로도를 보고 `pinmap.md`의 핀 표와 전원 표를 채운다. 값은 회로도에서만 옮긴다.
4. 위 대응표에 한 줄 추가한다.
5. `python3 scripts/check_pinmap.py`로 확인한다.

## 핀을 바꾸는 펌웨어 수정

`library_and_pin.h`를 바꾸면 `firmware: current`인 보드의 `pinmap.md`도 같이 고친다. 안 고치면 CI가 실패한다.
