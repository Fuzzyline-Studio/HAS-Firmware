#!/usr/bin/env python3
"""디스플레이 화면 명령 검사 (display/CLAUDE.md 참고). CI가 부른다.

  python3 scripts/check_display_contract.py              검사
  python3 scripts/check_display_contract.py --draft altar   contract.md 표 초안 출력

devices/<장치>/의 .ino·.h·.cpp(tests/ 제외)에서 Nextion에 보내는 명령 키를 뽑아
display/<장치>/contract.md 표 첫 칸의 키와 대조하고, 각 키의 위치(`devices/<장치>/<파일>:<줄>`)가
둘째 칸에 모두 들어 있는지도 본다(손으로 더 적은 위치는 허용). git을 쓰지 않는다.

키: `page <이름>`, `<a>.<b>=`, `<a>.<b>.<c>=`, `get <이름>`, `recv <문자열>`.
표 첫 칸이 `(동적)`인 행은 무시한다.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
SOURCE_SUFFIX = {".ino", ".h", ".cpp"}
LITERAL = re.compile(r'"((?:[^"\\]|\\.)*)"')
PAGE = re.compile(r"page\s+(\w+)")
ASSIGN = re.compile(r"(\w+(?:\.\w+){1,2})=")
GET = re.compile(r"get\s+([\w.]+)")
RECV = re.compile(r'nextion_string\s*==\s*"((?:[^"\\]|\\.)*)"')
KEY_CELL = re.compile(r"^`([^`]+)`$")


def strip_comments(text: str) -> list[str]:
    """줄 번호를 유지한 채 // 와 /* */ 주석을 지운다 (문자열 안은 그대로)."""
    out: list[str] = []
    in_block = False
    for line in text.splitlines():
        buf: list[str] = []
        i, in_str = 0, False
        while i < len(line):
            two = line[i:i + 2]
            if in_block:
                if two == "*/":
                    in_block, i = False, i + 2
                else:
                    i += 1
                continue
            ch = line[i]
            if in_str:
                buf.append(ch)
                if ch == "\\" and i + 1 < len(line):
                    buf.append(line[i + 1])
                    i += 2
                    continue
                if ch == '"':
                    in_str = False
                i += 1
                continue
            if two == "//":
                break
            if two == "/*":
                in_block, i = True, i + 2
                continue
            if ch == '"':
                in_str = True
            buf.append(ch)
            i += 1
        out.append("".join(buf))
    return out


def line_keys(line: str) -> list[str]:
    keys = [f"recv {m.group(1)}" for m in RECV.finditer(line)]
    for m in LITERAL.finditer(line):
        lit = m.group(1)
        if (p := PAGE.fullmatch(lit)):
            # "page E" + 변수 처럼 이름을 이어 붙이면 키가 아니다 (contract.md에 (동적) 행)
            if not line[m.end():].lstrip().startswith("+"):
                keys.append(f"page {p.group(1)}")
        elif (a := ASSIGN.match(lit)):
            keys.append(a.group(1) + "=")
        elif (g := GET.fullmatch(lit)):
            keys.append(f"get {g.group(1)}")
    return keys


def firmware_keys(device_dir: Path) -> dict[str, list[str]]:
    keys: dict[str, list[str]] = {}
    for path in sorted(device_dir.rglob("*")):
        rel = path.relative_to(device_dir)
        if path.suffix not in SOURCE_SUFFIX or rel.parts[0] in ("tests", ".pio"):
            continue
        text = path.read_text(encoding="utf-8", errors="replace")
        for n, line in enumerate(strip_comments(text), start=1):
            for key in line_keys(line):
                keys.setdefault(key, []).append(f"{rel.as_posix()}:{n}")
    return keys


def contract_rows(text: str) -> dict[str, str]:
    """표 첫 칸 키 -> 둘째 칸 문자열."""
    rows: dict[str, str] = {}
    for line in text.splitlines():
        s = line.strip()
        if not s.startswith("|"):
            continue
        cells = [c.strip() for c in s.strip("|").split("|")]
        m = KEY_CELL.match(cells[0])
        if m:
            rows[m.group(1)] = cells[1] if len(cells) > 1 else ""
    return rows


def contract_keys(text: str) -> set[str]:
    return set(contract_rows(text))


def collect_problems(repo: Path) -> list[str]:
    problems: list[str] = []
    devices = repo / "devices"
    if not devices.is_dir():
        return problems
    for device_dir in sorted(p for p in devices.iterdir() if p.is_dir()):
        name = device_dir.name
        fw = firmware_keys(device_dir)
        contract = repo / "display" / name / "contract.md"
        if not contract.is_file():
            if fw:
                problems.append(f"{name}: 펌웨어가 Nextion 명령을 보내는데 display/{name}/contract.md가 없다")
            continue
        rows = contract_rows(contract.read_text(encoding="utf-8"))
        table = set(rows)
        for key in sorted(fw.keys() - table):
            problems.append(f"{name}: `{key}`가 펌웨어({', '.join(fw[key])})에만 있다")
        for key in sorted(table - fw.keys()):
            problems.append(f"{name}: `{key}`가 contract.md에만 있다")
        for key in sorted(fw.keys() & table):
            cell = {t.strip("`") for t in re.split(r"[,\s]+", rows[key]) if t}
            want = [f"devices/{name}/{loc}" for loc in fw[key]]
            if not all(w in cell for w in want):
                problems.append(f"{name}: `{key}` 위치가 표와 다르다 (펌웨어 {', '.join(want)})")
    return problems


def draft(repo: Path, device: str) -> str:
    fw = firmware_keys(repo / "devices" / device)
    groups = {
        "page": [k for k in fw if k.startswith("page ")],
        "컴포넌트": [k for k in fw if k.endswith("=")],
        "받는 메시지": [k for k in fw if k.startswith(("get ", "recv "))],
    }
    lines = [f"# {device} 화면 명령", ""]
    for title, keys in groups.items():
        col = "받는 곳" if title == "받는 메시지" else "보내는 곳"
        lines += [f"## {title}", "", f"| 키 | {col} | 뜻 |", "|---|---|---|"]
        lines += [f"| `{k}` | {', '.join(f'devices/{device}/{loc}' for loc in fw[k])} | |" for k in sorted(keys)]
        lines.append("")
    return "\n".join(lines)


def main(argv: list[str]) -> int:
    if "--draft" in argv[1:]:
        if len(argv) != 3 or argv[1] != "--draft":
            print("사용법: check_display_contract.py --draft <장치>")
            return 2
        print(draft(REPO, argv[2]))
        return 0
    problems = collect_problems(REPO)
    for p in problems:
        print(p)
    if problems:
        print(f"디스플레이 명령 검사 실패 {len(problems)}건")
        return 1
    print("디스플레이 명령 검사 통과")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
