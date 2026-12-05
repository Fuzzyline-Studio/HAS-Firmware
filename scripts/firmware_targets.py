#!/usr/bin/env python3
"""장치 목록. 빌드, CI, 릴리스 스크립트가 모두 이 표를 쓴다.

  python3 scripts/firmware_targets.py devices                      # 장치 이름, 한 줄에 하나
  python3 scripts/firmware_targets.py profiles duct                # 프로필, 한 줄에 하나
  python3 scripts/firmware_targets.py changed --base A --head B    # 바뀐 장치 JSON 배열
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
REPO_SLUG = "Fuzzyline-Studio/HAS-Firmware"


@dataclass(frozen=True)
class Device:
    name: str
    directory: str          # 레포 기준 상대 경로. PlatformIO 프로젝트 폴더
    profiles: tuple         # store_profile.h, platformio.ini env 이름과 같아야 한다
    version_floor: int      # 현장에 있는 가장 높은 옛 버전. 첫 릴리스는 이 값 + 1
    app_slot_bytes: int     # 파티션의 앱 슬롯 크기


DEVICES = {
    "duct": Device(
        name="duct",
        directory="devices/duct",
        profiles=("store2-badland", "store2-city", "store3-error"),
        version_floor=33,
        app_slot_bytes=0x140000,
    ),
}


def get_device(name: str) -> Device:
    if name not in DEVICES:
        raise SystemExit(f"모르는 장치: {name} (가능: {', '.join(sorted(DEVICES))})")
    return DEVICES[name]


def profile_define(profile: str) -> str:
    return "HAS_PROFILE_" + profile.upper().replace("-", "_")


def devices_from_paths(paths) -> list[str]:
    found = set()
    for path in paths:
        parts = path.split("/")
        if len(parts) >= 2 and parts[0] == "devices" and parts[1] in DEVICES:
            found.add(parts[1])
    return sorted(found)


def changed_devices(base: str, head: str) -> list[str]:
    if not base or set(base) == {"0"}:
        return sorted(DEVICES)  # 첫 push: 전부
    out = subprocess.run(
        ["git", "diff", "--name-only", base, head],
        cwd=REPO, check=True, capture_output=True, text=True,
    ).stdout
    return devices_from_paths(out.splitlines())


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="cmd", required=True)
    sub.add_parser("devices")
    p_profiles = sub.add_parser("profiles")
    p_profiles.add_argument("device")
    p_changed = sub.add_parser("changed")
    p_changed.add_argument("--base", default="")
    p_changed.add_argument("--head", required=True)
    args = parser.parse_args(argv)
    if args.cmd == "devices":
        print("\n".join(sorted(DEVICES)))
    elif args.cmd == "profiles":
        print("\n".join(get_device(args.device).profiles))
    else:
        print(json.dumps(changed_devices(args.base, args.head)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
