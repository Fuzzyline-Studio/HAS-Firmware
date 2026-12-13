#!/usr/bin/env python3
"""ESP32 파티션 표 도구. ESP-IDF gen_esp32part.py와 같은 바이트를 만든다(md5 항목 포함, 0xC00 길이).

  python3 scripts/partition_table.py bin partitions/min_spiffs.csv out.bin   # CSV → 표 바이너리
  python3 scripts/partition_table.py header      # libraries/HASPartition/src/has_min_spiffs_table.h 다시 만들기
  python3 scripts/partition_table.py check       # 그 헤더가 CSV와 같은지 (다르면 exit 1)
  python3 scripts/partition_table.py show pt.bin           # 장치에서 읽은 표(0x8000, 0xC00): 항목과 판정
  python3 scripts/partition_table.py otadata otadata.bin   # 장치에서 읽은 otadata(0xE000, 0x2000): 부팅 슬롯
  python3 scripts/partition_table.py otadata-make 1 out.bin   # app1로 부팅하는 otadata (사무실 QA 준비)

표 형식: 항목마다 32바이트(AA 50, 종류, 하위 종류, 위치 u32, 크기 u32, 이름 16바이트, 플래그 u32).
그다음 md5 항목(EB EB, FF×14, 앞 항목들의 md5), 나머지는 0xC00까지 FF.
판정 규칙은 libraries/HASPartition의 HasPartClassify와 같다(설계 10.2).
"""
from __future__ import annotations

import argparse
import hashlib
import struct
import sys
import zlib
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
MIN_SPIFFS_CSV = REPO / "partitions" / "min_spiffs.csv"
MIN_SPIFFS_HEADER = REPO / "libraries" / "HASPartition" / "src" / "has_min_spiffs_table.h"
TABLE_LEN = 0xC00
FLASH_SIZE = 0x400000
_ENTRY = struct.Struct("<2sBBII16sI")
_MD5_PREFIX = b"\xEB\xEB" + b"\xFF" * 14
_OTA_RECORD = struct.Struct("<I20sII")   # ota_seq, seq_label, ota_state, crc
TYPES = {"app": 0x00, "data": 0x01}
SUBTYPES = {
    "app": {"factory": 0x00, "ota_0": 0x10, "ota_1": 0x11, "ota_2": 0x12, "test": 0x20},
    "data": {"ota": 0x00, "phy": 0x01, "nvs": 0x02, "coredump": 0x03, "nvs_keys": 0x04,
             "efuse": 0x05, "fat": 0x81, "spiffs": 0x82, "littlefs": 0x83},
}


def parse_csv(text: str) -> list[tuple[str, int, int, int, int]]:
    """(이름, 종류, 하위 종류, 위치, 크기) 목록. 위치·크기를 적지 않은 줄(자동 배치)과 플래그는 지원하지 않는다."""
    rows = []
    for raw in text.splitlines():
        line = raw.split("#", 1)[0].strip()
        if not line:
            continue
        cells = [c.strip() for c in line.split(",")]
        cells += [""] * (6 - len(cells))
        name, ptype, subtype, offset, size, flags = cells[:6]
        if not offset or not size or flags:
            raise SystemExit(f"위치·크기가 없거나 플래그가 있는 줄은 지원하지 않습니다: {raw}")
        rows.append((name, TYPES[ptype], SUBTYPES[ptype][subtype], int(offset, 0), int(size, 0)))
    return rows


def table_bytes(rows, md5: bool = True) -> bytes:
    body = b"".join(
        _ENTRY.pack(b"\xAA\x50", ptype, subtype, offset, size, name.encode("ascii").ljust(16, b"\0"), 0)
        for name, ptype, subtype, offset, size in rows
    )
    if md5:
        body += _MD5_PREFIX + hashlib.md5(body).digest()
    if len(body) > TABLE_LEN:
        raise SystemExit("표가 0xC00을 넘습니다")
    return body + b"\xFF" * (TABLE_LEN - len(body))


def used_length(table: bytes) -> int:
    """항목과 md5 항목이 차지하는 길이 (첫 FF FF 항목 위치)."""
    for pos in range(0, TABLE_LEN, 32):
        if table[pos:pos + 2] == b"\xFF\xFF":
            return pos
    return TABLE_LEN


def _entries(table: bytes):
    """(항목 목록, 문제). 항목: (종류, 하위, 위치, 크기, 이름). 문제가 있으면 판정은 unknown."""
    rows = []
    for pos in range(0, TABLE_LEN, 32):
        rec = table[pos:pos + 32]
        if rec[:2] == b"\xFF\xFF":
            break
        if rec[:2] == b"\xEB\xEB":
            if rec[2:16] != b"\xFF" * 14 or rec[16:32] != hashlib.md5(table[:pos]).digest():
                return rows, "md5 불일치"
            break
        if rec[:2] != b"\xAA\x50":
            return rows, f"0x{pos:03x}: 매직 없음"
        if len(rows) == 16:
            return rows, "항목이 16개를 넘음"
        _magic, ptype, subtype, offset, size, name, _flags = _ENTRY.unpack(rec)
        rows.append((ptype, subtype, offset, size, name.rstrip(b"\0").decode("ascii", "replace")))
        if size == 0 or offset < 0x9000 or offset > FLASH_SIZE or size > FLASH_SIZE - offset:
            return rows, f"{rows[-1][4]}: 위치·크기가 플래시 밖"
    if not rows:
        return rows, "항목 없음"
    for i, a in enumerate(rows):
        for b in rows[i + 1:]:
            if a[2] < b[2] + b[3] and b[2] < a[2] + a[3]:
                return rows, f"{a[4]}와 {b[4]}가 겹침"
    return rows, ""


def classify(table: bytes) -> str:
    if len(table) < TABLE_LEN:
        return "unknown"
    rows, problem = _entries(table)
    if problem:
        return "unknown"
    apps = [r for r in rows if r[0] == 0x00]
    app0 = [r[2:4] for r in apps if r[1] == 0x10]
    app1 = [r[2:4] for r in apps if r[1] == 0x11]
    if len(apps) != 2 or len(app0) != 1 or len(app1) != 1:
        return "unknown"
    if app0[0] == (0x10000, 0x1E0000) and app1[0] == (0x1F0000, 0x1E0000):
        return "min_spiffs"
    nvs = [r[2:4] for r in rows if r[:2] == (0x01, 0x02)]
    otadata = [r[2:4] for r in rows if r[:2] == (0x01, 0x00)]
    if (app0[0] == (0x10000, 0x140000) and app1[0] == (0x150000, 0x140000)
            and (0x9000, 0x5000) in nvs and (0xE000, 0x2000) in otadata):
        return "default"
    return "unknown"


def _ota_crc(seq: int) -> int:
    # 부트로더: esp_rom_crc32_le(UINT32_MAX, &seq, 4). 현장 백업으로 확인한 공식.
    return zlib.crc32(struct.pack("<I", seq), 0xFFFFFFFF) & 0xFFFFFFFF


def otadata_slot(data: bytes) -> str:
    """부트로더가 고를 앱 슬롯. 유효한 기록이 없으면 'none'(부트로더는 첫 앱 슬롯으로 부팅)."""
    best = 0
    for base in (0, 0x1000):
        seq, _label, _state, crc = _OTA_RECORD.unpack_from(data, base)
        if seq not in (0, 0xFFFFFFFF) and crc == _ota_crc(seq):
            best = max(best, seq)
    return "none" if best == 0 else f"app{(best - 1) % 2}"


def otadata_bytes(slot: int) -> bytes:
    seq = slot + 1
    record = _OTA_RECORD.pack(seq, b"\xFF" * 20, 0xFFFFFFFF, _ota_crc(seq))
    return record + b"\xFF" * (0x2000 - len(record))


def header_text(table: bytes, source: str) -> str:
    used = used_length(table)
    lines = [
        "// 자동 생성 파일. 고치지 말 것. 다시 만들기: python3 scripts/partition_table.py header",
        f"// 원본: {source}. 0xC00까지 나머지는 0xFF(gen_esp32part.py와 같음).",
        "#pragma once",
        "#include <stdint.h>",
        "",
        f"#define HAS_MIN_SPIFFS_TABLE_USED {used}",
        "static const uint8_t HAS_MIN_SPIFFS_TABLE[HAS_MIN_SPIFFS_TABLE_USED] = {",
    ]
    for pos in range(0, used, 16):
        lines.append("    " + ", ".join(f"0x{b:02X}" for b in table[pos:pos + 16]) + ",")
    lines.append("};")
    return "\n".join(lines) + "\n"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="cmd", required=True)
    p_bin = sub.add_parser("bin")
    p_bin.add_argument("csv")
    p_bin.add_argument("out")
    sub.add_parser("header")
    sub.add_parser("check")
    p_show = sub.add_parser("show")
    p_show.add_argument("table")
    p_ota = sub.add_parser("otadata")
    p_ota.add_argument("file")
    p_make = sub.add_parser("otadata-make")
    p_make.add_argument("slot", type=int, choices=(0, 1))
    p_make.add_argument("out")
    args = parser.parse_args(argv)

    if args.cmd == "bin":
        Path(args.out).write_bytes(table_bytes(parse_csv(Path(args.csv).read_text(encoding="utf-8"))))
        return 0
    if args.cmd == "show":
        table = Path(args.table).read_bytes()
        rows, problem = _entries(table)
        for ptype, subtype, offset, size, name in rows:
            print(f"  {name:16s} type={ptype} sub=0x{subtype:02x} 0x{offset:06x} 0x{size:06x}")
        print(f"판정: {classify(table)}" + (f" ({problem})" if problem else ""))
        return 0
    if args.cmd == "otadata":
        print(otadata_slot(Path(args.file).read_bytes()))
        return 0
    if args.cmd == "otadata-make":
        Path(args.out).write_bytes(otadata_bytes(args.slot))
        return 0
    text = header_text(table_bytes(parse_csv(MIN_SPIFFS_CSV.read_text(encoding="utf-8"))), "partitions/min_spiffs.csv")
    if args.cmd == "header":
        MIN_SPIFFS_HEADER.write_text(text, encoding="utf-8")
        print(f"{MIN_SPIFFS_HEADER.relative_to(REPO)} 작성")
        return 0
    if not MIN_SPIFFS_HEADER.exists() or MIN_SPIFFS_HEADER.read_text(encoding="utf-8") != text:
        print(f"{MIN_SPIFFS_HEADER.relative_to(REPO)}가 partitions/min_spiffs.csv와 다릅니다. header로 다시 만드세요.")
        return 1
    print("OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
