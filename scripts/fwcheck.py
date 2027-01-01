#!/usr/bin/env python3
"""펌웨어 바이너리 검사.

  python3 scripts/fwcheck.py dist/duct/store3-error/firmware.bin ...
"""
from __future__ import annotations

import configparser
import hashlib
import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
SLOT_LIMIT_RATIO = 0.95
EXPECTED_HEADER = {"mode": "DIO", "size": "4MB", "freq": "80m"}  # 덕트(현장 v32·v33) 앱 헤더. 장치별 값은 firmware_targets.Device

_MARKER = re.compile(rb"\[BOOT\] profile=([a-z0-9-]+) fw=([0-9]+)")
_MODES = {0: "QIO", 1: "QOUT", 2: "DIO", 3: "DOUT"}
_SIZES = {0: "1MB", 1: "2MB", 2: "4MB", 3: "8MB", 4: "16MB"}
_FREQS = {0: "40m", 1: "26m", 2: "20m", 0xF: "80m"}
# 옛 채널(Fuzzyline-HAS2 레포)과 옛 파티션 OTA의 흔적. 새 펌웨어 바이너리에 있으면 안 된다(설계 11절).
LEGACY_STRINGS = (b"raw.githubusercontent.com/Fuzzyline-HAS2", b"partition_version.txt")
# 사무실 QA i 전용 빌드(-D HAS_PART_TEST_RESTART_AFTER_MARK)의 로그. 이 빌드는 표시를 남기고 매번 재부팅하므로 릴리스에 가면 안 된다.
TEST_HOOK_STRINGS = (b"test: restart after marker",)


def find_boot_marker(app: bytes) -> tuple | None:
    """duct.ino가 부팅 때 찍는 '[BOOT] profile=<프로필> fw=<버전>' 리터럴에서 (프로필, 버전)을 꺼낸다.
    없거나 서로 다른 값이 여러 개면 None."""
    found = {(m.group(1).decode("ascii"), int(m.group(2))) for m in _MARKER.finditer(app)}
    return found.pop() if len(found) == 1 else None


def find_profile_marker(app: bytes) -> str | None:
    marker = find_boot_marker(app)
    return marker[0] if marker else None


def expect_marker(app: bytes, profile: str, version: int) -> None:
    """빌드 플래그가 실제로 바이너리에 들어갔는지 확인한다. 다르면 중단."""
    marker = find_boot_marker(app)
    if marker != (profile, version):
        raise SystemExit(f"부팅 표식 불일치: 기대 ({profile}, fw={version}), 바이너리 {marker!r}")


def image_header(app: bytes) -> dict:
    """ESP32 앱 이미지 헤더의 플래시 설정."""
    if len(app) < 24 or app[0] != 0xE9:
        raise ValueError("ESP32 앱 이미지가 아닙니다")
    return {
        "mode": _MODES.get(app[2], str(app[2])),
        "size": _SIZES.get(app[3] >> 4, str(app[3] >> 4)),
        "freq": _FREQS.get(app[3] & 0xF, str(app[3] & 0xF)),
    }


CHIP_IDS = {"esp32": 0, "esp32c3": 5, "esp32s3": 9}   # esp_image_header_t.chip_id


def image_chip_id(app: bytes) -> int:
    """앱 이미지 헤더의 칩 ID (12~13번째 바이트, little endian)."""
    if len(app) < 24 or app[0] != 0xE9:
        raise ValueError("ESP32 앱 이미지가 아닙니다")
    return app[12] | (app[13] << 8)


def find_legacy_strings(app: bytes) -> list[str]:
    return [s.decode("ascii") for s in LEGACY_STRINGS if s in app]


def find_test_hook_strings(app: bytes) -> list[str]:
    return [s.decode("ascii") for s in TEST_HOOK_STRINGS if s in app]


def read_platform() -> str:
    parser = configparser.ConfigParser(interpolation=None)
    parser.read(REPO / "platformio-common.ini", encoding="utf-8")
    return parser.get("common", "platform")


def main(argv: list[str] | None = None) -> int:
    for arg in (argv if argv is not None else sys.argv[1:]):
        app = Path(arg).read_bytes()
        print(f"{arg}: marker={find_boot_marker(app)} chip_id={image_chip_id(app)} header={image_header(app)} "
              f"size={len(app)} sha256={hashlib.sha256(app).hexdigest()}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
