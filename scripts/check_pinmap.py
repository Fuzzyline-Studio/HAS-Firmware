#!/usr/bin/env python3
"""하드웨어 핀맵 검사 (하드웨어 자료 설계 7절). CI가 부른다.

  python3 scripts/check_pinmap.py

hardware/<장치>/<버전>/README.md 첫 줄이 `firmware: current`인 보드 버전만 검사한다.
pinmap.md의 `## 핀` 표와 devices/<장치>/library_and_pin.h(파일명 대소문자 무시)의
숫자 define을 이름 단위로 대조한다. devices/<장치>가 없는 하드웨어 폴더는 건너뛴다.
git을 쓰지 않는다.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
HEADER_NAME = "library_and_pin.h"
FIRMWARE_LINE = re.compile(r"^firmware:\s*(current|unsupported)\s*$")
# `#define 이름 25`, `#define 이름 (25)` 뒤에 공백·주석·줄끝. `// #define`은 맨 앞이 #가 아니라 빠진다.
DEFINE = re.compile(r"^#define\s+(\w+)\s+\(?\s*(\d+)\s*\)?(?=\s|//|$)")
PIN_SECTION = "## 핀"


def parse_pinmap(text: str) -> dict[str, int]:
    lines = text.splitlines()
    start = next((i for i, line in enumerate(lines) if line.strip() == PIN_SECTION), None)
    if start is None:
        raise ValueError(f"pinmap.md에 '{PIN_SECTION}' 절이 없다")
    rows: list[str] = []
    for line in lines[start + 1:]:
        s = line.strip()
        if s.startswith("|"):
            rows.append(s)
        elif rows or s.startswith("#"):
            break
    if len(rows) < 2:
        raise ValueError(f"'{PIN_SECTION}' 절에 표가 없다")
    pins: dict[str, int] = {}
    for row in rows[2:]:   # 머리 줄과 구분 줄을 건너뛴다
        cells = [c.strip() for c in row.strip("|").split("|")]
        name = cells[0].strip("`").strip()
        if not name:
            raise ValueError("define 칸이 비었다 (펌웨어에 없는 핀은 '-')")
        if name == "-":
            continue
        gpio = cells[1] if len(cells) > 1 else ""
        if not gpio.isdigit():
            raise ValueError(f"{name}의 GPIO '{gpio}'가 숫자가 아니다")
        if name in pins:
            raise ValueError(f"{name}이 핀 표에 두 번 나온다")
        pins[name] = int(gpio)
    return pins


def header_pins(device_dir: Path) -> dict[str, int] | None:
    for path in sorted(device_dir.iterdir()):
        if path.name.lower() == HEADER_NAME:
            pins: dict[str, int] = {}
            for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
                m = DEFINE.match(line.strip())
                if m:
                    pins[m.group(1)] = int(m.group(2))
            return pins
    return None


def collect_problems(repo: Path) -> list[str]:
    problems: list[str] = []
    hardware = repo / "hardware"
    if not hardware.is_dir():
        return problems
    # `_`로 시작하는 폴더(_template 등)는 보드가 아니다
    for board in sorted(p for p in hardware.glob("*/*") if p.is_dir() and not p.parent.name.startswith("_")):
        device = board.parent.name
        label = f"{device}/{board.name}"
        readme = board / "README.md"
        if not readme.is_file():
            problems.append(f"{label}: README.md가 없다")
            continue
        first = (readme.read_text(encoding="utf-8").splitlines() or [""])[0].strip()
        m = FIRMWARE_LINE.match(first)
        if not m:
            problems.append(f"{label}: README.md 첫 줄이 'firmware: current' 또는 'firmware: unsupported'가 아니다")
            continue
        if m.group(1) != "current":
            continue
        device_dir = repo / "devices" / device
        if not device_dir.is_dir():
            continue
        header = header_pins(device_dir)
        if header is None:
            problems.append(f"{label}: devices/{device}/에 library_and_pin.h가 없다")
            continue
        pinmap = board / "pinmap.md"
        if not pinmap.is_file():
            problems.append(f"{label}: pinmap.md가 없다")
            continue
        try:
            table = parse_pinmap(pinmap.read_text(encoding="utf-8"))
        except ValueError as e:
            problems.append(f"{label}: {e}")
            continue
        for name in sorted(header.keys() | table.keys()):
            h, t = header.get(name), table.get(name)
            if t is None:
                problems.append(f"{label}: {name}={h}가 library_and_pin.h에만 있다")
            elif h is None:
                problems.append(f"{label}: {name}={t}가 pinmap.md에만 있다")
            elif h != t:
                problems.append(f"{label}: {name} GPIO가 다르다 (library_and_pin.h {h}, pinmap.md {t})")
    return problems


def main() -> int:
    problems = collect_problems(REPO)
    for p in problems:
        print(p)
    if problems:
        print(f"핀맵 검사 실패 {len(problems)}건")
        return 1
    print("핀맵 검사 통과")
    return 0


if __name__ == "__main__":
    sys.exit(main())
