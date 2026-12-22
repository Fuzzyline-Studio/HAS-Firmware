from __future__ import annotations

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from fwcheck import (CHIP_IDS, EXPECTED_HEADER, LEGACY_STRINGS, expect_marker, find_boot_marker,  # noqa: E402
                     find_legacy_strings, find_profile_marker, image_chip_id, image_header, read_platform)


def fake_app(mode: int = 2, size_freq: int = 0x2F, body: bytes = b"") -> bytes:
    return bytes([0xE9, 6, mode, size_freq]) + bytes(20) + body


class FwcheckTest(unittest.TestCase):
    def test_legacy_strings(self):
        self.assertEqual(find_legacy_strings(fake_app(body=b"https://github.com/Fuzzyline-Studio/x")), [])
        app = fake_app(body=b"https://raw.githubusercontent.com/Fuzzyline-HAS2/generator/third_store/update.bin\0"
                            b"/partition_version.txt\0")
        self.assertEqual(find_legacy_strings(app), [s.decode("ascii") for s in LEGACY_STRINGS])

    def test_header_of_field_firmware(self):
        # 현장 v32·v33: DIO, 4MB, 80m
        self.assertEqual(image_header(fake_app()), EXPECTED_HEADER)

    def test_header_other_values(self):
        self.assertEqual(image_header(fake_app(mode=0, size_freq=0x20)), {"mode": "QIO", "size": "4MB", "freq": "40m"})

    def test_header_rejects_non_image(self):
        with self.assertRaises(ValueError):
            image_header(b"\x00" * 24)

    def test_chip_id(self):
        app = bytes([0xE9, 6, 2, 0x2F]) + bytes(20)
        self.assertEqual(image_chip_id(app), 0)
        c3 = bytearray(app)
        c3[12] = 5
        self.assertEqual(image_chip_id(bytes(c3)), 5)
        self.assertEqual(CHIP_IDS, {"esp32": 0, "esp32c3": 5, "esp32s3": 9})
        with self.assertRaises(ValueError):
            image_chip_id(b"\x00" * 24)

    def test_marker(self):
        app = fake_app(body=b"..[BOOT] profile=store3-error fw=34\x00..")
        self.assertEqual(find_boot_marker(app), ("store3-error", 34))
        self.assertEqual(find_profile_marker(app), "store3-error")

    def test_marker_missing_or_ambiguous(self):
        self.assertIsNone(find_boot_marker(fake_app()))
        both = fake_app(body=b"[BOOT] profile=store3-error fw=34\x00[BOOT] profile=store2-city fw=34\x00")
        self.assertIsNone(find_boot_marker(both))
        self.assertIsNone(find_profile_marker(both))

    def test_expect_marker(self):
        app = fake_app(body=b"[BOOT] profile=store3-error fw=34\x00")
        expect_marker(app, "store3-error", 34)
        for profile, version in (("store3-error", 0), ("store2-city", 34)):
            with self.subTest(profile=profile, version=version):
                with self.assertRaises(SystemExit):
                    expect_marker(app, profile, version)

    def test_read_platform(self):
        self.assertEqual(read_platform(), "https://github.com/pioarduino/platform-espressif32.git#55.03.311")


if __name__ == "__main__":
    unittest.main()
