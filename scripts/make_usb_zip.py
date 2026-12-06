#!/usr/bin/env python3
"""프로필별 매장 USB 설치 ZIP을 만든다. 매장 PC는 Python, Docker 없이 flash.bat만 실행한다.

  python3 scripts/make_usb_zip.py --device duct --version 34

입력: dist/<장치>/<프로필>/{bootloader,partitions,boot_app0,firmware}.bin (build.py)
출력: dist/release/<장치>-v<N>/<장치>-v<N>-<프로필>-usb.zip
esptool.exe는 toolchain/esptool.txt의 공식 ZIP을 받아 sha256을 확인한 뒤 꺼낸다(.cache/에 보관).
"""
from __future__ import annotations

import argparse
import hashlib
import sys
import urllib.request
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from firmware_targets import REPO, Device, get_device  # noqa: E402
from fwcheck import expect_marker  # noqa: E402
from release_names import usb_zip_name, version_tag  # noqa: E402

FLASH_LAYOUT = (
    ("0x1000", "bootloader.bin"),
    ("0x8000", "partitions.bin"),
    ("0xe000", "boot_app0.bin"),
    ("0x10000", "firmware.bin"),
)


def read_kv(path: Path) -> dict:
    result = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            result[key.strip()] = value.strip()
    return result


def fetch_esptool(cache: Path) -> bytes:
    cfg = read_kv(REPO / "toolchain" / "esptool.txt")
    cache.mkdir(parents=True, exist_ok=True)
    archive = cache / cfg["url"].rsplit("/", 1)[-1]
    if not archive.exists():
        urllib.request.urlretrieve(cfg["url"], archive)
    if hashlib.sha256(archive.read_bytes()).hexdigest() != cfg["sha256"]:
        archive.unlink()
        raise SystemExit("esptool ZIP의 sha256이 toolchain/esptool.txt와 다릅니다.")
    with zipfile.ZipFile(archive) as z:
        names = [n for n in z.namelist() if n == "esptool.exe" or n.endswith("/esptool.exe")]
        if len(names) != 1:
            raise SystemExit(f"esptool ZIP에서 esptool.exe를 하나로 찾지 못했습니다: {names}")
        return z.read(names[0])


def manifest_text(device: str, version: int, profile: str, files: dict) -> str:
    lines = [f"device={device}", f"profile={profile}", f"version={version}", ""]
    for address, name in FLASH_LAYOUT:
        lines.append(f"{address} {name} sha256={hashlib.sha256(files[name]).hexdigest()}")
    return "\n".join(lines) + "\n"


def make_zip(device: Device, version: int, profile: str, dist: Path, esptool_exe: bytes) -> Path:
    source = dist / device.name / profile
    files = {name: (source / name).read_bytes() for _, name in FLASH_LAYOUT}
    expect_marker(files["firmware.bin"], profile, version)
    out_dir = dist / "release" / version_tag(device.name, version)
    out_dir.mkdir(parents=True, exist_ok=True)
    out = out_dir / usb_zip_name(device.name, version, profile)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for name, data in files.items():
            z.writestr(name, data)
        z.writestr("manifest.txt", manifest_text(device.name, version, profile, files))
        z.writestr("esptool.exe", esptool_exe)
        z.writestr("flash.bat", (REPO / "usb" / "flash.bat").read_bytes())
        sh = zipfile.ZipInfo("flash.sh")
        sh.external_attr = 0o755 << 16
        z.writestr(sh, (REPO / "usb" / "flash.sh").read_bytes())
    return out


def main(argv: list | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--device", required=True)
    parser.add_argument("--version", type=int, required=True)
    parser.add_argument("--dist", default=str(REPO / "dist"))
    parser.add_argument("--cache", default=str(REPO / ".cache"))
    args = parser.parse_args(argv)
    device = get_device(args.device)
    exe = fetch_esptool(Path(args.cache))
    for profile in device.profiles:
        print(make_zip(device, args.version, profile, Path(args.dist), exe).relative_to(REPO))
    return 0


if __name__ == "__main__":
    sys.exit(main())
