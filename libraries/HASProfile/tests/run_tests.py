#!/usr/bin/env python3
"""HASProfile 호스트 테스트.

1. has_profile.h: 프로필 3개 값, 프로필 없음/중복 컴파일 오류
2. 덕트 store_profile.h와 값이 같은지 (덕트는 이번에 옮기지 않으므로 두 파일이 함께 있다)

  python3 libraries/HASProfile/tests/run_tests.py
"""
from __future__ import annotations

import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC = HERE.parent / "src"
REPO = HERE.parents[2]
CXX = os.environ.get("CXX", "c++")
EXPECTED = {
    "store2-badland": ("HAS_PROFILE_STORE2_BADLAND", "badland", "http://172.30.1.43"),
    "store2-city": ("HAS_PROFILE_STORE2_CITY", "city", "http://172.30.1.44"),
    "store3-error": ("HAS_PROFILE_STORE3_ERROR", "badland", "http://172.30.1.43"),
}
_DEFINE = re.compile(r'#define (HAS_PROFILE|HAS_WIFI_THEME|HAS_SERVER)\s+"([^"]*)"')


def compile_cpp(defines, out):
    cmd = [CXX, "-std=c++17", "-Wall", *[f"-D{d}" for d in defines], "-I", str(SRC), str(HERE / "profile_tests.cpp"), "-o", str(out)]
    return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")


def report(ok: bool, name: str) -> int:
    print(f"{'PASS' if ok else 'FAIL'}  {name}")
    return 0 if ok else 1


def check_profiles(tmp: Path) -> int:
    failed = 0
    for name, (define, theme, server) in EXPECTED.items():
        out = tmp / f"profile_{name}"
        result = compile_cpp([define, f'EXPECT_PROFILE="{name}"', f'EXPECT_THEME="{theme}"', f'EXPECT_SERVER="{server}"'], out)
        if result.returncode != 0:
            print(result.stderr)
            failed += report(False, f"has_profile.h [{name}] 컴파일")
            continue
        failed += report(subprocess.run([str(out)]).returncode == 0, f"has_profile.h [{name}] 값")
    return failed


def check_errors(tmp: Path) -> int:
    dummy = ['EXPECT_PROFILE=""', 'EXPECT_THEME=""', 'EXPECT_SERVER=""']
    cases = [
        ("프로필 없음 → 컴파일 오류", [], "빌드 프로필이 없습니다"),
        ("프로필 중복 → 컴파일 오류", ["HAS_PROFILE_STORE2_CITY", "HAS_PROFILE_STORE3_ERROR"], "프로필이 두 개 이상"),
    ]
    failed = 0
    for label, defines, message in cases:
        result = compile_cpp(defines + dummy, tmp / "error_case")
        failed += report(result.returncode != 0 and message in result.stderr, label)
    return failed


def check_same_as_duct() -> int:
    ours = _DEFINE.findall((SRC / "has_profile.h").read_text(encoding="utf-8"))
    duct = _DEFINE.findall((REPO / "devices" / "duct" / "store_profile.h").read_text(encoding="utf-8"))
    return report(ours == duct and len(ours) == 3 * len(EXPECTED), "덕트 store_profile.h와 같은 값")


def main() -> int:
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        failed = check_profiles(tmp) + check_errors(tmp) + check_same_as_duct()
    print("\nHASProfile 호스트 테스트 " + ("모두 통과" if failed == 0 else f"실패 {failed}건"))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
