#!/usr/bin/env python3
"""HASPartition 호스트 테스트 (판정, 결정, 이전 단계). 장치 코드(has_partition_esp32.cpp)는 넣지 않는다.

  python3 libraries/HASPartition/tests/run_tests.py
  python scripts/docker_build.py python libraries/HASPartition/tests/run_tests.py   # Windows
"""
from __future__ import annotations

import os
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC = HERE.parent / "src"
CXX = os.environ.get("CXX", "c++")
SOURCES = [HERE / "host_tests.cpp", HERE / "md5_host.cpp", SRC / "has_partition.cpp"]


def build_and_run(tmp: Path, name: str, defines: list[str]) -> bool:
    out = tmp / name
    cmd = [CXX, "-std=c++17", "-Wall", f'-DFIXTURES_DIR="{HERE / "fixtures"}"', *[f"-D{d}" for d in defines],
           "-I", str(HERE / "stubs"), "-I", str(SRC), "-I", str(HERE), *map(str, SOURCES), "-o", str(out)]
    result = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if result.returncode != 0:
        print(result.stderr)
        print(f"FAIL  {name} 컴파일")
        return False
    ok = subprocess.run([str(out)]).returncode == 0
    print(f"{'PASS' if ok else 'FAIL'}  {name}")
    return ok


def main() -> int:
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        results = [
            build_and_run(tmp, "host_tests", []),
            build_and_run(tmp, "host_tests_restart_after_mark", ["HAS_PART_TEST_RESTART_AFTER_MARK"]),
        ]
    print("\nHASPartition 호스트 테스트 " + ("모두 통과" if all(results) else "실패"))
    return 0 if all(results) else 1


if __name__ == "__main__":
    sys.exit(main())
