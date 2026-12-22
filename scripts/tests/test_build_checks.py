from __future__ import annotations

import dataclasses
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from build import check_app  # noqa: E402
from firmware_targets import BRIDGE_SLOT, MIN_SPIFFS_APP_SLOT, MIN_SPIFFS_CSV, REPO, Device  # noqa: E402
from partition_table import parse_csv, table_bytes, used_length  # noqa: E402

TABLE = table_bytes(parse_csv((REPO / MIN_SPIFFS_CSV).read_text(encoding="utf-8")))
EMBEDDED = TABLE[:used_length(TABLE)]
WAVE2 = Device(name="x", directory="devices/x", profiles=("store3-error",), version_floor=1,
               app_slot_bytes=MIN_SPIFFS_APP_SLOT, bridge_slot_bytes=BRIDGE_SLOT, partition_csv=MIN_SPIFFS_CSV)
DUCT_LIKE = Device(name="y", directory="devices/y", profiles=("store3-error",), version_floor=1, app_slot_bytes=0x140000)


def app(size: int = 1_000_000, body: bytes = EMBEDDED, mode: int = 2) -> bytes:
    head = bytes([0xE9, 6, mode, 0x2F]) + bytes(20) + body
    return head + bytes(size - len(head))


class CheckAppTest(unittest.TestCase):
    def test_good_app(self):
        self.assertEqual(check_app(WAVE2, app(), TABLE), [])

    def test_bridge_limit_is_exact(self):
        self.assertEqual(check_app(WAVE2, app(size=BRIDGE_SLOT), TABLE), [])
        problems = check_app(WAVE2, app(size=BRIDGE_SLOT + 1), TABLE)
        self.assertEqual(len(problems), 1)
        self.assertIn("브리지 한도", problems[0])

    def test_slot_ratio_without_bridge(self):
        device = dataclasses.replace(WAVE2, bridge_slot_bytes=0)
        self.assertEqual(check_app(device, app(size=1_800_000), TABLE), [])
        self.assertIn("95%", check_app(device, app(size=1_900_000), TABLE)[0])

    def test_partitions_bin_must_match_csv(self):
        other = bytearray(TABLE)
        other[4] ^= 1
        self.assertIn("partitions.bin", check_app(WAVE2, app(), bytes(other))[0])

    def test_embedded_table_required(self):
        self.assertIn("목표 파티션 표", check_app(WAVE2, app(body=b""), TABLE)[0])

    def test_legacy_strings_rejected(self):
        body = EMBEDDED + b"https://raw.githubusercontent.com/Fuzzyline-HAS2/sub-altar/main\0"
        self.assertIn("옛 채널", check_app(WAVE2, app(body=body), TABLE)[0])

    def test_test_hook_rejected(self):
        # 사무실 QA i 전용 define(HAS_PART_TEST_RESTART_AFTER_MARK)이 들어간 빌드는 릴리스·dist에 못 간다
        body = EMBEDDED + b"[PART] test: restart after marker\0"
        problems = check_app(WAVE2, app(body=body), TABLE)
        self.assertEqual(len(problems), 1)
        self.assertIn("시험 전용", problems[0])
        self.assertIn("시험 전용", check_app(DUCT_LIKE, app(body=b"test: restart after marker"), b"")[0])

    def test_header(self):
        self.assertIn("헤더", check_app(WAVE2, app(mode=0), TABLE)[0])

    def test_chip_id_mismatch(self):
        device = dataclasses.replace(DUCT_LIKE, chip="esp32c3")
        self.assertIn("칩 ID", check_app(device, app(size=1_200_000, body=b""), b"")[0])

    def test_duct_like_device_skips_table_and_bridge_checks(self):
        self.assertEqual(check_app(DUCT_LIKE, app(size=1_200_000, body=b""), b""), [])
        self.assertIn("95%", check_app(DUCT_LIKE, app(size=1_250_000, body=b""), b"")[0])
        self.assertIn("옛 채널", check_app(DUCT_LIKE, app(body=b"/partition_version.txt"), b"")[0])


if __name__ == "__main__":
    unittest.main()
