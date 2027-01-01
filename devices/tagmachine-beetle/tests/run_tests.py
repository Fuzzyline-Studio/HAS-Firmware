#!/usr/bin/env python3
"""태그머신 Beetle 호스트 테스트.

1. 공용 프로필 헤더(libraries/HASProfile/src/has_profile.h): 프로필 3개의 프로필 이름·Wi-Fi 테마
2. tests/*_tests.cpp: Arduino에 의존하지 않는 헤더(줄 형식, 태그 유지, OTA 기록, 재초기화 정책)
   릴리스 태그 이름은 scripts/release_names.py에서 계산해 넘긴다(펌웨어와 릴리스 스크립트가 같은지 확인).

POSIX 전용. Windows에서는 빌드 이미지로 실행한다:
  python scripts/docker_build.py python devices/tagmachine-beetle/tests/run_tests.py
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
PROFILE_DIR = REPO / "libraries" / "HASProfile" / "src"
sys.path.insert(0, str(REPO / "scripts"))
from release_names import channel_tag, version_tag  # noqa: E402

CXX = os.environ.get("CXX", "c++")
DEVICE = "tagmachine-beetle"

# 기대값. has_profile.h와 따로 적고 서로 비교한다.
EXPECTED = {
    "store2-badland": ("HAS_PROFILE_STORE2_BADLAND", "badland"),
    "store2-city": ("HAS_PROFILE_STORE2_CITY", "city"),
    "store3-error": ("HAS_PROFILE_STORE3_ERROR", "badland"),
}


def compile_cpp(sources, defines, out):
    cmd = [CXX, "-std=c++17", "-Wall", "-Wextra", "-Werror",
           "-I", str(DEVICE_DIR), "-I", str(HERE), "-I", str(PROFILE_DIR)]
    cmd += [f"-D{d}" for d in defines]
    cmd += [str(s) for s in sources] + ["-o", str(out)]
    return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")


def report(ok: bool, name: str) -> int:
    print(f"{'PASS' if ok else 'FAIL'}  {name}")
    return 0 if ok else 1


def check_profiles(tmp: Path) -> int:
    failed = 0
    for name, (define, theme) in EXPECTED.items():
        out = tmp / f"profile_{name}"
        result = compile_cpp([HERE / "profile_check.cpp"], [define, f'EXPECT_PROFILE="{name}"', f'EXPECT_THEME="{theme}"'], out)
        if result.returncode != 0:
            print(result.stderr)
            failed += report(False, f"has_profile.h [{name}] 컴파일")
            continue
        failed += report(subprocess.run([str(out)]).returncode == 0, f"has_profile.h [{name}] 값")
    return failed


def tag_defines() -> list:
    return [
        f'EXPECT_TAG_PRD="{channel_tag(DEVICE, "prd")}"',
        f'EXPECT_TAG_RC="{channel_tag(DEVICE, "rc")}"',
        f'EXPECT_TAG_DEV="{channel_tag(DEVICE, "dev")}"',
        f'EXPECT_TAG_V5="{version_tag(DEVICE, 5)}"',
        f'EXPECT_TAG_V123456="{version_tag(DEVICE, 123456)}"',
    ]


def run_unit_tests(tmp: Path) -> int:
    failed = 0
    for source in sorted(HERE.glob("*_tests.cpp")):
        out = tmp / source.stem
        result = compile_cpp([source], tag_defines(), out)
        if result.returncode != 0:
            print(result.stderr)
            failed += report(False, f"{source.name} 컴파일")
            continue
        failed += report(subprocess.run([str(out)]).returncode == 0, source.name)
    return failed


def main() -> int:
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        failed = check_profiles(tmp) + run_unit_tests(tmp)
    print("\nBeetle 호스트 테스트 " + ("모두 통과" if failed == 0 else f"실패 {failed}건"))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
