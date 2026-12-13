#!/usr/bin/env python3
"""발전기 소스 검사 (scripts/port_checks.py). 게임 동작 호스트 테스트는 없다(원본에 없었음).
OTA 요청과 파티션 표 이전의 동작은 libraries/HASOta, libraries/HASPartition 호스트 테스트가 본다.

  python3 devices/generator/tests/run_tests.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "scripts"))
from port_checks import run_device_checks  # noqa: E402

if __name__ == "__main__":
    sys.exit(run_device_checks("generator", "generator.ino", "generator_pio.cpp"))
