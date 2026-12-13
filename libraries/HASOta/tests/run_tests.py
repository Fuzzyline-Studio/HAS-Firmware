#!/usr/bin/env python3
"""HASOta 호스트 테스트. HASPartition의 단계 논리와 가짜 장치를 함께 컴파일한다.

  python3 libraries/HASOta/tests/run_tests.py
  python scripts/docker_build.py python libraries/HASOta/tests/run_tests.py   # Windows
"""
from __future__ import annotations

import os
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
LIBS = HERE.parents[1]
PART = LIBS / "HASPartition"
CXX = os.environ.get("CXX", "c++")


def main() -> int:
    sources = [HERE / "host_tests.cpp", LIBS / "HASOta" / "src" / "HASOta.cpp",
               PART / "src" / "has_partition.cpp", PART / "tests" / "md5_host.cpp"]
    includes = [HERE / "stubs", PART / "tests" / "stubs", PART / "tests", PART / "src", LIBS / "HASOta" / "src"]
    with tempfile.TemporaryDirectory() as d:
        out = Path(d) / "host_tests"
        cmd = [CXX, "-std=c++17", "-Wall", f'-DFIXTURES_DIR="{PART / "tests" / "fixtures"}"']
        for inc in includes:
            cmd += ["-I", str(inc)]
        cmd += [*map(str, sources), "-o", str(out)]
        result = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
        if result.returncode != 0:
            print(result.stderr)
            print("FAIL  host_tests 컴파일")
            return 1
        ok = subprocess.run([str(out)]).returncode == 0
    print(f"{'PASS' if ok else 'FAIL'}  host_tests")
    print("\nHASOta 호스트 테스트 " + ("모두 통과" if ok else "실패"))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
