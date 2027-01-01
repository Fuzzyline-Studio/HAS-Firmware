#!/usr/bin/env python3
"""글러브 위치 보드 호스트 테스트. 내용은 devices/glove/tests/run_tests.py와 같이 쓴다.

  python3 devices/glove-beetle/tests/run_tests.py
"""
import runpy
import sys
from pathlib import Path

if __name__ == "__main__":
    shared = runpy.run_path(str(Path(__file__).resolve().parents[2] / "glove/tests/run_tests.py"))
    sys.exit(shared["run"]("glove-beetle"))
