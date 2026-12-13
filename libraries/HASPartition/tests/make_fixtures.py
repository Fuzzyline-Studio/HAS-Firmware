#!/usr/bin/env python3
"""HASPartition 판정 시험용 표를 만든다. 실제 빌드에서 가져온 arduino3_*.bin 두 파일은 만들지 않는다.

  python3 libraries/HASPartition/tests/make_fixtures.py     # tests/fixtures/에 쓴다
"""
from __future__ import annotations

import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[2] / "scripts"))
from partition_table import TABLE_LEN, parse_csv, table_bytes  # noqa: E402

NVS_OTADATA = "nvs, data, nvs, 0x9000, 0x5000,\notadata, data, ota, 0xE000, 0x2000,\n"
DEFAULT_APPS = "app0, app, ota_0, 0x10000, 0x140000,\napp1, app, ota_1, 0x150000, 0x140000,\n"
MIN_SPIFFS_APPS = "app0, app, ota_0, 0x10000, 0x1E0000,\napp1, app, ota_1, 0x1F0000, 0x1E0000,\n"
DEFAULT_TAIL = "spiffs, data, spiffs, 0x290000, 0x160000,\ncoredump, data, coredump, 0x3F0000, 0x10000,\n"


def _table(csv: str, md5: bool = True) -> bytes:
    return table_bytes(parse_csv(csv), md5=md5)


def generated_fixtures() -> dict[str, bytes]:
    default3 = (HERE / "fixtures" / "arduino3_default.bin").read_bytes()
    bad_magic = bytearray(default3)
    bad_magic[0] = 0x00
    bad_md5 = bytearray(default3)
    bad_md5[6 * 32 + 16] ^= 0xFF          # 항목 6개 뒤 md5 항목의 해시 첫 바이트
    return {
        # Arduino 2.x 기본 표: coredump 없이 spiffs가 끝까지
        "arduino2_default.bin": _table(NVS_OTADATA + DEFAULT_APPS + "spiffs, data, spiffs, 0x290000, 0x170000,\n"),
        # Arduino 2.x min_spiffs: spiffs 192K, coredump 없음
        "arduino2_min_spiffs.bin": _table(NVS_OTADATA + MIN_SPIFFS_APPS + "spiffs, data, spiffs, 0x3D0000, 0x30000,\n"),
        # md5 항목이 없는 옛 표 (md5 검사는 항목이 있을 때만)
        "default_no_md5.bin": _table(NVS_OTADATA + DEFAULT_APPS + DEFAULT_TAIL, md5=False),
        "huge_app.bin": _table(NVS_OTADATA + "app0, app, ota_0, 0x10000, 0x300000,\n"
                               "spiffs, data, spiffs, 0x310000, 0xE0000,\ncoredump, data, coredump, 0x3F0000, 0x10000,\n"),
        # nvs 크기가 다르면 교체하면 nvs가 깨지므로 모르는 표
        "nvs_moved.bin": _table("nvs, data, nvs, 0x9000, 0x4000,\notadata, data, ota, 0xE000, 0x2000,\n" + DEFAULT_APPS + DEFAULT_TAIL),
        # 앱 자리는 기본 표와 같지만 spiffs가 app1과 겹침
        "overlap.bin": _table(NVS_OTADATA + DEFAULT_APPS + "spiffs, data, spiffs, 0x200000, 0x160000,\n"),
        "beyond_flash.bin": _table(NVS_OTADATA + DEFAULT_APPS + "spiffs, data, spiffs, 0x290000, 0x200000,\n"),
        "three_ota.bin": _table(NVS_OTADATA + DEFAULT_APPS + "app2, app, ota_2, 0x290000, 0x140000,\n"),
        "bad_magic.bin": bytes(bad_magic),
        "bad_md5.bin": bytes(bad_md5),
        "blank.bin": b"\xFF" * TABLE_LEN,
    }


def main() -> int:
    for name, data in generated_fixtures().items():
        (HERE / "fixtures" / name).write_bytes(data)
        print(f"fixtures/{name}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
