#!/usr/bin/env python3
"""libraries/VERSIONS.md, libraries-pinned/VERSIONS.md 표를 읽고, 라이브러리 폴더의 내용 해시를 계산한다.

  python3 scripts/lib_versions.py           # 외부 라이브러리 해시 확인 (다르면 exit 1)
  python3 scripts/lib_versions.py --write   # 모든 행의 tree-sha256 열을 지금 폴더 내용으로 갱신

libraries-pinned/: 장치 하나만 쓰는, libraries/와 버전이 다른 사본. PlatformIO가 찾지 않으므로
쓰는 장치의 platformio.ini가 lib_deps = symlink://…로 고른다.
"""
from __future__ import annotations

import argparse
import hashlib
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
LIBRARIES = REPO / "libraries"
VERSIONS_MD = LIBRARIES / "VERSIONS.md"
PINNED = REPO / "libraries-pinned"
TABLES = ((LIBRARIES, VERSIONS_MD), (PINNED, PINNED / "VERSIONS.md"))
COLUMNS = ("폴더", "버전", "출처", "tree-sha256", "수정", "관리")
IGNORED = {".DS_Store", "__pycache__"}


def tree_sha256(folder: Path) -> str:
    """파일 경로와 내용이 하나라도 바뀌면 달라지는 해시. OS와 무관하게 같은 값을 낸다."""
    files = [
        p for p in folder.rglob("*")
        if p.is_file() and not (set(p.relative_to(folder).parts) & IGNORED)
    ]
    digest = hashlib.sha256()
    for path in sorted(files, key=lambda p: p.relative_to(folder).as_posix()):
        rel = path.relative_to(folder).as_posix()
        file_hash = hashlib.sha256(path.read_bytes()).hexdigest()
        digest.update(rel.encode("utf-8") + b"\0" + file_hash.encode("ascii") + b"\n")
    return digest.hexdigest()


def _cells(line: str) -> list[str] | None:
    if not line.startswith("|"):
        return None
    cells = [c.strip() for c in line.strip().strip("|").split("|")]
    if len(cells) != len(COLUMNS) or cells[0] == COLUMNS[0] or set(cells[0]) <= set("-: "):
        return None
    return cells


def read_rows(path: Path = VERSIONS_MD) -> list[dict]:
    rows = []
    for line in path.read_text(encoding="utf-8").splitlines():
        cells = _cells(line)
        if cells is not None:
            rows.append(dict(zip(COLUMNS, cells)))
    return rows


def write_hashes(path: Path = VERSIONS_MD, libraries: Path = LIBRARIES) -> None:
    out = []
    for line in path.read_text(encoding="utf-8").splitlines():
        cells = _cells(line)
        if cells is not None:
            cells[3] = tree_sha256(libraries / cells[0])
            line = "| " + " | ".join(cells) + " |"
        out.append(line)
    path.write_text("\n".join(out) + "\n", encoding="utf-8")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--write", action="store_true", help="tree-sha256 열을 갱신한다")
    args = parser.parse_args(argv)
    if args.write:
        for folder, table in TABLES:
            write_hashes(table, folder)
            print(f"{table.relative_to(REPO)} 해시 갱신")
        return 0
    bad = [
        f"{folder.name}/{row['폴더']}"
        for folder, table in TABLES
        for row in read_rows(table)
        if row["관리"] == "외부" and tree_sha256(folder / row["폴더"]) != row["tree-sha256"]
    ]
    for name in bad:
        print(f"해시 불일치: {name}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
