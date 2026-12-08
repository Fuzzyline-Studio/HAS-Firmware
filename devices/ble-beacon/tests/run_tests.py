"""Run the portable configuration tests with a C++17 compiler (CI: g++)."""
from pathlib import Path
import os
import subprocess
import tempfile

here = Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as tmp:
    exe = Path(tmp) / ("host_tests.exe" if os.name == "nt" else "host_tests")
    subprocess.run([os.environ.get("CXX", "g++"), "-std=c++17", "-Wall", "-Wextra",
                    "-Werror", str(here / "host_tests.cpp"), "-o", str(exe)], check=True)
    subprocess.run([str(exe)], check=True)
print("BLE beacon configuration tests passed")
