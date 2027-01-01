#!/usr/bin/env python3
"""장치 프로필을 빌드하고 결과물을 dist/<장치>/<프로필>/에 모은다. 빌드 이미지 안에서 실행한다.

  python scripts/docker_build.py python scripts/build.py --device duct                  # 로컬: 버전 0
  python scripts/docker_build.py python scripts/build.py --device duct --version 34     # 릴리스
  python scripts/docker_build.py python scripts/build.py --device duct --profile store3-error
  python scripts/docker_build.py python scripts/build.py --all

모으는 파일: firmware.bin, bootloader.bin, partitions.bin, boot_app0.bin
확인: 부팅 표식(프로필, 버전), 앱 이미지 헤더(장치별 기대값, 덕트·2차 장치는 DIO/4MB/80m), 앱 크기(슬롯의 95% 이하, 브리지 한도),
      partitions.bin = 장치 표 CSV, 앱 속 목표 표, 옛 채널 문자열·시험 전용 빌드 흔적 없음 (설계 11절)
"""
from __future__ import annotations

import argparse
import hashlib
import os
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from firmware_targets import DEVICES, REPO, Device, get_device  # noqa: E402
from fwcheck import CHIP_IDS, SLOT_LIMIT_RATIO, expect_marker, find_legacy_strings, find_test_hook_strings, image_chip_id, image_header  # noqa: E402
from partition_table import parse_csv, table_bytes, used_length  # noqa: E402


def boot_app0_path() -> Path:
    core = Path(os.environ.get("PLATFORMIO_CORE_DIR", str(Path.home() / ".platformio")))
    return core / "packages" / "framework-arduinoespressif32" / "tools" / "partitions" / "boot_app0.bin"


def check_app(device: Device, app: bytes, partitions: bytes) -> list[str]:
    """빌드한 앱이 장치 규칙(설계 11절)을 지키는지. 문제 목록을 돌려준다(빈 목록 = 통과)."""
    problems = []
    header = image_header(app)
    if header != device.expected_header():
        problems.append(f"앱 이미지 헤더 불일치: {header} (기대 {device.expected_header()})")
    chip_id = image_chip_id(app)
    if chip_id != CHIP_IDS[device.chip]:
        problems.append(f"앱 이미지 칩 ID {chip_id}가 {device.chip}({CHIP_IDS[device.chip]})와 다릅니다")
    limit = int(device.app_slot_bytes * SLOT_LIMIT_RATIO)
    if len(app) > limit:
        problems.append(f"앱 크기 {len(app)}가 슬롯 95%({limit})를 넘습니다")
    if device.bridge_slot_bytes and len(app) > device.bridge_slot_bytes:
        problems.append(f"앱 크기 {len(app)}가 브리지 한도 {device.bridge_slot_bytes}(옛 표 앱 슬롯)를 넘습니다")
    if device.partition_csv:
        table = table_bytes(parse_csv((REPO / device.partition_csv).read_text(encoding="utf-8")))
        if partitions != table:
            problems.append(f"partitions.bin이 {device.partition_csv}와 다릅니다")
        if table[:used_length(table)] not in app:
            problems.append("앱에 목표 파티션 표(HASPartition)가 없습니다. partition_table.py header를 다시 만드세요")
    legacy = find_legacy_strings(app)
    if legacy:
        problems.append("옛 채널 문자열이 남아 있습니다: " + ", ".join(legacy))
    hooks = find_test_hook_strings(app)
    if hooks:
        problems.append("시험 전용 빌드 흔적이 있습니다(릴리스에 못 갑니다): " + ", ".join(hooks))
    return problems


def build_profile(device: Device, profile: str, dist: Path, version: int) -> Path:
    env = dict(os.environ, PLATFORMIO_BUILD_FLAGS=f"-D FIRMWARE_VER={version}")
    subprocess.run(["pio", "run", "-d", device.directory, "-e", profile], cwd=REPO, check=True, env=env)
    build_dir = REPO / device.directory / ".pio" / "build" / profile
    out = dist / device.name / profile
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    for name in ("firmware.bin", "bootloader.bin", "partitions.bin"):
        shutil.copyfile(build_dir / name, out / name)
    shutil.copyfile(boot_app0_path(), out / "boot_app0.bin")

    app = (out / "firmware.bin").read_bytes()
    expect_marker(app, profile, version)
    problems = check_app(device, app, (out / "partitions.bin").read_bytes())
    if problems:
        raise SystemExit(f"{device.name}/{profile}: " + "; ".join(problems))
    percent = len(app) * 100 // device.app_slot_bytes
    bridge = f", 브리지 한도까지 {device.bridge_slot_bytes - len(app)}" if device.bridge_slot_bytes else ""
    print(f"{hashlib.sha256(app).hexdigest()}  {device.name}/{profile}/firmware.bin {len(app)} bytes ({percent}%{bridge})")
    return out


def main(argv: list | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--device")
    group.add_argument("--all", action="store_true")
    parser.add_argument("--profile")
    parser.add_argument("--version", type=int, default=0, help="FIRMWARE_VER (로컬 빌드는 0)")
    parser.add_argument("--dist", default=str(REPO / "dist"))
    args = parser.parse_args(argv)
    devices = list(DEVICES.values()) if args.all else [get_device(args.device)]
    for device in devices:
        profiles = [args.profile] if args.profile else list(device.profiles)
        for profile in profiles:
            if profile not in device.profiles:
                raise SystemExit(f"{device.name}에 없는 프로필: {profile}")
            build_profile(device, profile, Path(args.dist), args.version)
    return 0


if __name__ == "__main__":
    sys.exit(main())
