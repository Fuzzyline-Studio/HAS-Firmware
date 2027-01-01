from __future__ import annotations

import configparser
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from firmware_targets import DEVICES, MIN_SPIFFS_CSV, REPO, profile_define  # noqa: E402


def load(path: Path) -> configparser.ConfigParser:
    parser = configparser.ConfigParser(interpolation=None, strict=False)
    parser.read(path, encoding="utf-8")
    return parser


class PlatformioConfigTest(unittest.TestCase):
    def test_envs_match_profiles(self):
        for device in DEVICES.values():
            ini = load(REPO / device.directory / "platformio.ini")
            envs = tuple(s[len("env:"):] for s in ini.sections() if s.startswith("env:"))
            with self.subTest(device.name):
                self.assertEqual(envs, device.profiles)
                for profile in device.profiles:
                    flags = ini.get(f"env:{profile}", "build_flags")
                    self.assertIn(f"-D {profile_define(profile)}", flags)

    def test_platform_is_defined_only_in_common(self):
        common = load(REPO / "platformio-common.ini")
        self.assertEqual(common.get("common", "platform"),
                         "https://github.com/pioarduino/platform-espressif32.git#55.03.311")
        for ini_path in REPO.glob("devices/*/platformio.ini"):
            with self.subTest(str(ini_path)):
                self.assertNotIn("platform =", ini_path.read_text(encoding="utf-8"))

    def test_common_flash_settings(self):
        common = load(REPO / "platformio-common.ini")
        self.assertEqual(common.get("common", "board"), "ttgo-t1")
        self.assertEqual(common.get("common", "board_build.partitions"), "default.csv")
        self.assertEqual(common.get("common", "board_build.flash_mode"), "qio")
        self.assertEqual(common.get("common", "board_build.f_flash"), "80000000L")

    def test_prefetch_has_c3_env(self):
        # 빌드 이미지는 네트워크 없이 빌드한다. ESP32-C3(RISC-V) 툴체인을 받으려면 C3 보드 env가 있어야 한다.
        prefetch = load(REPO / "docker" / "prefetch" / "platformio.ini")
        boards = {prefetch.get(s, "board") for s in prefetch.sections() if prefetch.has_option(s, "board")}
        self.assertIn("dfrobot_beetle_esp32c3", boards)

    def test_device_partition_settings(self):
        # 파티션 CSV가 정해진 장치: [<장치>] 섹션이 그 표와 슬롯 크기로 빌드한다
        for device in DEVICES.values():
            if not device.partition_csv:
                continue
            ini = load(REPO / device.directory / "platformio.ini")
            with self.subTest(device.name):
                self.assertEqual(ini.get(device.name, "board_build.partitions"), f"../../{device.partition_csv}")
                self.assertEqual(int(ini.get(device.name, "board_upload.maximum_size"), 0), device.app_slot_bytes)

    def test_tagmachine_beetle_partition_settings(self):
        # partition_csv가 비어 있어 위 테스트가 보지 않는다
        ini = load(REPO / "devices" / "tagmachine-beetle" / "platformio.ini")
        self.assertEqual(ini.get("tagmachine-beetle", "board_build.partitions"), f"../../{MIN_SPIFFS_CSV}")
        self.assertEqual(int(ini.get("tagmachine-beetle", "board_upload.maximum_size"), 0),
                         DEVICES["tagmachine-beetle"].app_slot_bytes)


if __name__ == "__main__":
    unittest.main()
