#!/usr/bin/env python3
"""글러브 호스트 테스트 (메인 보드, 위치 보드 공용).

  python3 devices/glove/tests/run_tests.py
  python3 devices/glove-beetle/tests/run_tests.py

1. 두 장치가 함께 쓰는 헤더가 같은지
2. 프로필 없음/중복 컴파일 오류
3. host_tests.cpp: 프로필마다 컴파일해서 실행
"""
from __future__ import annotations

import os
import subprocess
import sys
import tempfile
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
DEVICES = REPO / "devices"
CXX = os.environ.get("CXX", "c++")
SHARED = ("store_profile.h", "location_protocol.h", "ota_request.h")
# 기대값. store_profile.h와 따로 적고 서로 비교한다. 방 첫 글자는 BLE 장치 이름의 첫 글자다.
EXPECTED = {
    "store2-badland": ("http://172.30.1.43", "badland_ruins", "prison ruins checkpoint shoot warehouse academy"),
    "store2-city": ("http://172.30.1.44", "bar", "house office bar gunshop foodcourt academy"),
    "store3-error": ("http://172.30.1.43", "badland_shoot", "bamboo toilet sleep underground hallway crack"),
}


def compile_cpp(source: Path, defines: list, out: Path):
    includes = (DEVICES / "glove/tests/stubs", REPO / "libraries-pinned/ArduinoJson-7.4.3/src",
                REPO / "libraries-pinned/HAS2_Wifi-glove")
    cmd = [CXX, "-std=c++17", "-w", *(f"-D{d}" for d in defines), *(f"-I{i}" for i in includes), str(source), "-o", str(out)]
    return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")


def report(ok: bool, name: str) -> int:
    print(f"{'PASS' if ok else 'FAIL'}  {name}")
    return 0 if ok else 1


def run(device: str) -> int:
    failed = 0
    for name in SHARED:
        same = (DEVICES / "glove" / name).read_bytes() == (DEVICES / "glove-beetle" / name).read_bytes()
        failed += report(same, f"{name}: glove = glove-beetle")
    source = DEVICES / device / "tests/host_tests.cpp"
    with tempfile.TemporaryDirectory() as d:
        out = Path(d) / "t"
        for label, defines, message in (
            ("프로필 없음 → 컴파일 오류", [], "빌드 프로필이 없습니다"),
            ("프로필 중복 → 컴파일 오류", ["HAS_PROFILE_STORE2_CITY", "HAS_PROFILE_STORE3_ERROR"], "프로필이 두 개 이상"),
        ):
            result = compile_cpp(source, defines, out)
            failed += report(result.returncode != 0 and message in result.stderr, label)
        for profile, (server, ssid, rooms) in EXPECTED.items():
            defines = ["HAS_PROFILE_" + profile.upper().replace("-", "_"), f'EXPECT_PROFILE="{profile}"',
                       f'EXPECT_SERVER="{server}"', f'EXPECT_SSID="{ssid}"', f'EXPECT_ROOMS="{rooms}"']
            result = compile_cpp(source, defines, out)
            if result.returncode != 0:
                print(result.stderr)
            failed += report(result.returncode == 0 and subprocess.run([str(out)]).returncode == 0,
                             f"host_tests [{profile}]")
    print(f"\n{device} 호스트 테스트 " + ("모두 통과" if failed == 0 else f"실패 {failed}건"))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(run("glove"))
