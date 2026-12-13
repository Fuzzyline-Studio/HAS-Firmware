from __future__ import annotations

import hashlib
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import struct  # noqa: E402

from partition_table import (MIN_SPIFFS_CSV, TABLE_LEN, classify, main, otadata_bytes,  # noqa: E402
                             otadata_slot, parse_csv, table_bytes, used_length)

REPO = Path(__file__).resolve().parents[2]
FIXTURES = REPO / "libraries" / "HASPartition" / "tests" / "fixtures"
ARDUINO3_DEFAULT_CSV = """# Name,   Type, SubType, Offset,  Size, Flags
nvs,      data, nvs,     0x9000,  0x5000,
otadata,  data, ota,     0xe000,  0x2000,
app0,     app,  ota_0,   0x10000, 0x140000,
app1,     app,  ota_1,   0x150000,0x140000,
spiffs,   data, spiffs,  0x290000,0x160000,
coredump, data, coredump,0x3F0000,0x10000,
"""
# HASPartition host_tests.cpp의 t_classify와 같은 기대값
EXPECTED_KINDS = {
    "arduino3_default.bin": "default", "arduino2_default.bin": "default", "default_no_md5.bin": "default",
    "arduino3_min_spiffs.bin": "min_spiffs", "arduino2_min_spiffs.bin": "min_spiffs",
    "huge_app.bin": "unknown", "nvs_moved.bin": "unknown", "overlap.bin": "unknown", "beyond_flash.bin": "unknown",
    "three_ota.bin": "unknown", "bad_magic.bin": "unknown", "bad_md5.bin": "unknown", "blank.bin": "unknown",
}


def min_spiffs() -> bytes:
    return table_bytes(parse_csv(MIN_SPIFFS_CSV.read_text(encoding="utf-8")))


class PartitionTableTest(unittest.TestCase):
    def test_min_spiffs_csv_matches_real_build(self):
        self.assertEqual(min_spiffs(), (FIXTURES / "arduino3_min_spiffs.bin").read_bytes())

    def test_default_csv_matches_real_build(self):
        self.assertEqual(table_bytes(parse_csv(ARDUINO3_DEFAULT_CSV)), (FIXTURES / "arduino3_default.bin").read_bytes())

    def test_length_and_md5_entry(self):
        table = min_spiffs()
        self.assertEqual(len(table), TABLE_LEN)
        self.assertEqual(used_length(table), 224)
        self.assertEqual(table[192:208], b"\xEB\xEB" + b"\xFF" * 14)
        self.assertEqual(table[208:224], hashlib.md5(table[:192]).digest())
        self.assertEqual(table[224:], b"\xFF" * (TABLE_LEN - 224))

    def test_rejects_missing_offset_and_flags(self):
        with self.assertRaises(SystemExit):
            parse_csv("nvs, data, nvs, , 0x5000,\n")
        with self.assertRaises(SystemExit):
            parse_csv("nvs, data, nvs, 0x9000, 0x5000, encrypted\n")

    def test_header_is_current(self):
        self.assertEqual(main(["check"]), 0)

    def test_fixtures_match_generator(self):
        sys.path.insert(0, str(FIXTURES.parent))
        from make_fixtures import generated_fixtures
        for name, data in generated_fixtures().items():
            with self.subTest(name):
                self.assertEqual((FIXTURES / name).read_bytes(), data)

    def test_classify_fixtures(self):
        self.assertEqual(sorted(p.name for p in FIXTURES.glob("*.bin")), sorted(EXPECTED_KINDS))
        for name, kind in EXPECTED_KINDS.items():
            with self.subTest(name):
                self.assertEqual(classify((FIXTURES / name).read_bytes()), kind)

    def test_otadata_roundtrip(self):
        self.assertEqual(otadata_slot(otadata_bytes(0)), "app0")
        self.assertEqual(otadata_slot(otadata_bytes(1)), "app1")
        self.assertEqual(otadata_slot(b"\xFF" * 0x2000), "none")
        self.assertEqual(len(otadata_bytes(1)), 0x2000)

    def test_otadata_crc_matches_field_record(self):
        # 2호점 덕트 현장 백업 세 개의 otadata 첫 기록: seq 1, crc 0x4743989a (2026-12-13 확인)
        seq, _label, _state, crc = struct.unpack_from("<I20sII", otadata_bytes(0), 0)
        self.assertEqual((seq, crc), (1, 0x4743989A))
        field = struct.pack("<I20sII", 1, b"\xFF" * 20, 0xFFFFFFFF, 0x4743989A) + b"\xFF" * (0x2000 - 32)
        self.assertEqual(otadata_slot(field), "app0")


if __name__ == "__main__":
    unittest.main()
