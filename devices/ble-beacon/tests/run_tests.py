"""Run the portable configuration tests with a C++17 compiler (CI: g++)."""
from pathlib import Path
import os
import subprocess
import tempfile

here = Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as tmp:
    exe = Path(tmp) / ("host_tests.exe" if os.name == "nt" else "host_tests")
    subprocess.run([os.environ.get("CXX", "g++"), "-std=c++17", "-Wall", "-Wextra",
                    "-Werror", "-DHAS_PROFILE_STORE1_ORIGIN", str(here / "host_tests.cpp"), "-o", str(exe)], check=True)
    subprocess.run([str(exe)], check=True)
    # 프로필 없이 빌드하면 컴파일 오류여야 한다
    bad = subprocess.run([os.environ.get("CXX", "g++"), "-std=c++17", "-fsyntax-only", str(here / "host_tests.cpp")],
                         capture_output=True, text=True)
    if bad.returncode == 0 or "빌드 프로필이 없습니다" not in bad.stderr:
        raise SystemExit("프로필 없는 빌드가 막히지 않습니다")
print("BLE beacon configuration tests passed")
