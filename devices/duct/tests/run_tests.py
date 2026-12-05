#!/usr/bin/env python3
"""덕트 호스트 테스트.

1. HAS2_Wifi 서버 규칙(city → .44, 그 외 → .43)이 라이브러리에 그대로 있는지
2. store_profile.h: 프로필 3개 값, 프로필 없음/중복 컴파일 오류
3. host_tests.cpp: 프로필마다 컴파일해서 실행 (실제 .ino + 하드웨어 스텁)

POSIX 전용(fork 사용). Windows에서는 빌드 이미지로 실행한다:
  python scripts/docker_build.py python devices/duct/tests/run_tests.py
"""
from __future__ import annotations

import os
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
DEVICE_DIR = HERE.parent
REPO = DEVICE_DIR.parents[1]
LIBS = REPO / "libraries"
CXX = os.environ.get("CXX", "c++")

# 기대값. store_profile.h와 따로 적고 서로 비교한다.
EXPECTED = {
    "store2-badland": ("HAS_PROFILE_STORE2_BADLAND", "badland", "http://172.30.1.43"),
    "store2-city": ("HAS_PROFILE_STORE2_CITY", "city", "http://172.30.1.44"),
    "store3-error": ("HAS_PROFILE_STORE3_ERROR", "badland", "http://172.30.1.43"),
}
HAS2_WIFI_RULE = '(_theme == "city") ? "http://172.30.1.44" : "http://172.30.1.43"'


def compile_cpp(sources, defines, out, includes=()):
    cmd = [CXX, "-std=c++17", "-w"]
    cmd += [f"-D{d}" for d in defines]
    cmd += ["-I", str(HERE / "stubs")]
    for inc in includes:
        cmd += ["-I", str(inc)]
    cmd += [str(s) for s in sources] + ["-o", str(out)]
    return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")


def report(ok: bool, name: str) -> int:
    print(f"{'PASS' if ok else 'FAIL'}  {name}")
    return 0 if ok else 1


def check_has2wifi_rule() -> int:
    text = (LIBS / "HAS2_Wifi" / "HAS2_Wifi.cpp").read_text(encoding="utf-8")
    return report(HAS2_WIFI_RULE in text, "HAS2_Wifi 서버 규칙 (city → .44, 그 외 → .43)")


def check_profiles(tmp: Path) -> int:
    failed = 0
    for name, (define, theme, server) in EXPECTED.items():
        out = tmp / f"profile_{name}"
        defines = [define, f'EXPECT_PROFILE="{name}"', f'EXPECT_THEME="{theme}"', f'EXPECT_SERVER="{server}"']
        result = compile_cpp([HERE / "profile_tests.cpp"], defines, out)
        if result.returncode != 0:
            print(result.stderr)
            failed += report(False, f"store_profile.h [{name}] 컴파일")
            continue
        failed += report(subprocess.run([str(out)]).returncode == 0, f"store_profile.h [{name}] 값")
    return failed


def check_profile_errors(tmp: Path) -> int:
    dummy = ['EXPECT_PROFILE=""', 'EXPECT_THEME=""', 'EXPECT_SERVER=""']
    cases = [
        ("프로필 없음 → 컴파일 오류", [], "빌드 프로필이 없습니다"),
        ("프로필 중복 → 컴파일 오류", ["HAS_PROFILE_STORE2_CITY", "HAS_PROFILE_STORE3_ERROR"], "프로필이 두 개 이상"),
    ]
    failed = 0
    for label, defines, message in cases:
        result = compile_cpp([HERE / "profile_tests.cpp"], defines + dummy, tmp / "error_case")
        failed += report(result.returncode != 0 and message in result.stderr, label)
    return failed


def run_host_tests(tmp: Path) -> int:
    failed = 0
    for name, (define, _theme, _server) in EXPECTED.items():
        out = tmp / f"host_{name}"
        result = compile_cpp(
            [HERE / "host_tests.cpp", LIBS / "SimpleTimer" / "SimpleTimer.cpp"],
            ["HAS_HOST_TEST", define],
            out,
            [LIBS / "ArduinoJson" / "src", LIBS / "SimpleTimer"],
        )
        if result.returncode != 0:
            print(result.stderr)
            failed += report(False, f"host_tests [{name}] 컴파일")
            continue
        print(f"--- host_tests [{name}]")
        failed += report(subprocess.run([str(out)]).returncode == 0, f"host_tests [{name}]")
    return failed


def main() -> int:
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        failed = check_has2wifi_rule() + check_profiles(tmp) + check_profile_errors(tmp) + run_host_tests(tmp)
    print("\n덕트 호스트 테스트 " + ("모두 통과" if failed == 0 else f"실패 {failed}건"))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
