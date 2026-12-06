#!/usr/bin/env python3
"""장치 프로필을 빌드하고 결과물을 dist/<장치>/<프로필>/에 모은다. 빌드 이미지 안에서 실행한다.

  python scripts/docker_build.py python scripts/build.py --device duct                  # 로컬: 버전 0
  python scripts/docker_build.py python scripts/build.py --device duct --version 34     # 릴리스
  python scripts/docker_build.py python scripts/build.py --device duct --profile store3-error
  python scripts/docker_build.py python scripts/build.py --all

모으는 파일: firmware.bin, bootloader.bin, partitions.bin, boot_app0.bin
확인: 부팅 표식(프로필, 버전), 앱 이미지 헤더(DIO/4MB/80m), 앱 크기(슬롯의 95% 이하)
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
from fwcheck import EXPECTED_HEADER, SLOT_LIMIT_RATIO, expect_marker, image_header  # noqa: E402


def boot_app0_path() -> Path:
    core = Path(os.environ.get("PLATFORMIO_CORE_DIR", str(Path.home() / ".platformio")))
    return core / "packages" / "framework-arduinoespressif32" / "tools" / "partitions" / "boot_app0.bin"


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
    header = image_header(app)
    if header != EXPECTED_HEADER:
        raise SystemExit(f"앱 이미지 헤더 불일치: {header} (기대 {EXPECTED_HEADER})")
    limit = int(device.app_slot_bytes * SLOT_LIMIT_RATIO)
    if len(app) > limit:
        raise SystemExit(f"앱 크기 {len(app)}가 슬롯 95%({limit})를 넘습니다")
    percent = len(app) * 100 // device.app_slot_bytes
    print(f"{hashlib.sha256(app).hexdigest()}  {device.name}/{profile}/firmware.bin {len(app)} bytes ({percent}%)")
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
