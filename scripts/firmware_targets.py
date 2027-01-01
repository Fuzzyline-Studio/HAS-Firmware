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

# 2차 이전 장치 공통 (설계 9절, 11절)
HAS_PROFILE_H = "libraries/HASProfile/src/has_profile.h"
MIN_SPIFFS_CSV = "partitions/min_spiffs.csv"
MIN_SPIFFS_APP_SLOT = 0x1E0000
BRIDGE_SLOT = 0x140000      # 옛 기본 표의 앱 슬롯. 옛 펌웨어가 이 크기까지만 받는다


# USB 설치 때 쓰는 (주소, 파일) 순서. 칩마다 부트로더 주소가 다르다(ESP32 0x1000, S3·C3 0x0).
ESP32_FLASH_LAYOUT = (
    ("0x1000", "bootloader.bin"),
    ("0x8000", "partitions.bin"),
    ("0xe000", "boot_app0.bin"),
    ("0x10000", "firmware.bin"),
)
ESP32S3_FLASH_LAYOUT = (
    ("0x0", "bootloader.bin"),
    ("0x8000", "partitions.bin"),
    ("0xe000", "boot_app0.bin"),
    ("0x10000", "firmware.bin"),
)


@dataclass(frozen=True)
class Device:
    name: str
    directory: str          # 레포 기준 상대 경로. PlatformIO 프로젝트 폴더
    profiles: tuple         # 프로필 헤더, platformio.ini env 이름과 같아야 한다
    version_floor: int      # 현장에 있는 가장 높은 옛 버전. 첫 릴리스는 이 값 + 1
    app_slot_bytes: int     # 파티션의 앱 슬롯 크기
    profile_header: str = ""     # 매장 값 헤더(레포 기준). 빈 값이면 <directory>/store_profile.h
    bridge_slot_bytes: int = 0   # 0이 아니면 앱이 이 크기 이하여야 한다(옛 펌웨어가 옛 표로 브리지를 받음)
    partition_csv: str = ""      # 레포 기준 파티션 CSV. 정하면 빌드한 partitions.bin과 앱 속 목표 표를 확인
    chip: str = "esp32"                     # esptool --chip 값
    flash_layout: tuple = ESP32_FLASH_LAYOUT
    flash_mode: str = "DIO"                 # 앱 이미지 헤더 기대값 (fwcheck.image_header)
    flash_size: str = "4MB"
    flash_freq: str = "80m"
    ota: bool = True                        # False면 secrets.h(HMAC 키)를 쓰지 않는다. USB로만 업데이트
    usb_backup: bool = False                # True면 USB 설치 전에 플래시 전체를 읽어 되돌림 이미지로 남긴다

    def profile_header_path(self) -> Path:
        return REPO / (self.profile_header or f"{self.directory}/store_profile.h")

    def expected_header(self) -> dict:
        return {"mode": self.flash_mode, "size": self.flash_size, "freq": self.flash_freq}


DEVICES = {
    "duct": Device(
        name="duct",
        directory="devices/duct",
        profiles=("store2-badland", "store2-city", "store3-error"),
        version_floor=33,
        app_slot_bytes=0x140000,
    ),
    "itembox": Device(
        name="itembox",
        directory="devices/itembox",
        profiles=("store2-badland", "store2-city", "store3-error"),
        version_floor=34,
        app_slot_bytes=MIN_SPIFFS_APP_SLOT,
        profile_header=HAS_PROFILE_H,
        bridge_slot_bytes=BRIDGE_SLOT,
        partition_csv=MIN_SPIFFS_CSV,
    ),
    "altar": Device(
        name="altar",
        directory="devices/altar",
        profiles=("store2-badland", "store2-city", "store3-error"),
        version_floor=27,
        app_slot_bytes=MIN_SPIFFS_APP_SLOT,
        profile_header=HAS_PROFILE_H,
        bridge_slot_bytes=BRIDGE_SLOT,
        partition_csv=MIN_SPIFFS_CSV,
    ),
    "generator": Device(
        name="generator",
        directory="devices/generator",
        profiles=("store2-badland", "store2-city", "store3-error"),
        version_floor=11,
        app_slot_bytes=MIN_SPIFFS_APP_SLOT,
        profile_header=HAS_PROFILE_H,
        bridge_slot_bytes=BRIDGE_SLOT,
        partition_csv=MIN_SPIFFS_CSV,
    ),
    # 복도 BLE 동글 (Waveshare ESP32-S3-GEEK). 매장 WiFi에 붙지 않아 OTA가 없다. USB ZIP으로만 설치한다.
    "ble-beacon": Device(
        name="ble-beacon",
        directory="devices/ble-beacon",
        profiles=("store1-origin",),
        version_floor=0,            # 현장에 옛 버전 없음. 첫 릴리스 ble-beacon-v1
        app_slot_bytes=0x640000,    # default_16MB.csv
        chip="esp32s3",
        flash_layout=ESP32S3_FLASH_LAYOUT,
        flash_size="16MB",
        ota=False,
    ),
    # 글러브는 보드가 둘이다. 위치 보드(Beetle)는 메인 보드가 넘긴 요청으로 OTA한다. 버전 번호는 따로 올라간다.
    "glove": Device(
        name="glove",
        directory="devices/glove",
        profiles=("store2-badland", "store2-city", "store3-error"),
        version_floor=33,           # 옛 레포 updated_IoTglove v1.2.4-dev.33
        app_slot_bytes=0x140000,
        flash_freq="40m",           # 원본과 같음
    ),
    "glove-beetle": Device(
        name="glove-beetle",
        directory="devices/glove-beetle",
        profiles=("store2-badland", "store2-city", "store3-error"),
        version_floor=33,
        app_slot_bytes=MIN_SPIFFS_APP_SLOT,   # partition_csv는 비운다: 현장 보드가 이미 이 표라 HASPartition을 쓰지 않는다
        chip="esp32c3",
        flash_layout=ESP32S3_FLASH_LAYOUT,    # C3도 부트로더가 0x0
    ),
    "subaltar": Device(
        name="subaltar",
        directory="devices/subaltar",
        profiles=("store2-badland", "store2-city", "store3-error"),
        version_floor=24,
        app_slot_bytes=MIN_SPIFFS_APP_SLOT,
        profile_header=HAS_PROFILE_H,
        bridge_slot_bytes=BRIDGE_SLOT,
        partition_csv=MIN_SPIFFS_CSV,
    ),
    # 태그머신 리더 보드 (DFRobot Beetle ESP32-C3). 서버와 통신하지 않고, OTA는 메인 보드나 USB의 U 명령으로 한다.
    "tagmachine-beetle": Device(
        name="tagmachine-beetle",
        directory="devices/tagmachine-beetle",
        profiles=("store2-badland", "store2-city", "store3-error"),
        version_floor=0,            # 현장 Beetle(2023년 코드)에는 버전이 없다. 첫 릴리스 tagmachine-beetle-v1
        app_slot_bytes=MIN_SPIFFS_APP_SLOT,   # partition_csv는 비운다: 표를 USB로 처음부터 쓰므로 앱에 목표 표가 없다
        profile_header=HAS_PROFILE_H,
        chip="esp32c3",
        flash_layout=ESP32S3_FLASH_LAYOUT,   # C3도 부트로더가 0x0
        usb_backup=True,
    ),
}


def get_device(name: str) -> Device:
    if name not in DEVICES:
        raise SystemExit(f"모르는 장치: {name} (가능: {', '.join(sorted(DEVICES))})")
    return DEVICES[name]


def profile_define(profile: str) -> str:
    return "HAS_PROFILE_" + profile.upper().replace("-", "_")


# 공유 라이브러리. 바뀌면 쓰는 장치만 다시 게시한다(덕트는 쓰지 않는다). release.yml의 paths와 같게 둔다.
WAVE2_SHARED_LIBRARIES = ("HASProfile", "HASOta", "HASPartition")
WAVE2_DEVICES = ("altar", "itembox", "generator", "subaltar")
# 태그머신 Beetle은 HASOta·HASPartition을 쓰지 않아 WAVE2_DEVICES가 아니지만, 매장 값(HASProfile)은 같이 쓴다.
HAS_PROFILE_DEVICES = WAVE2_DEVICES + ("tagmachine-beetle",)


def devices_from_paths(paths) -> list[str]:
    found = set()
    for path in paths:
        parts = path.split("/")
        if len(parts) >= 2 and parts[0] == "devices" and parts[1] in DEVICES:
            found.add(parts[1])
        elif len(parts) >= 2 and parts[0] == "libraries" and parts[1] in WAVE2_SHARED_LIBRARIES:
            found.update(HAS_PROFILE_DEVICES if parts[1] == "HASProfile" else WAVE2_DEVICES)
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
