from __future__ import annotations

import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from firmware_targets import (BRIDGE_SLOT, DEVICES, HAS_PROFILE_H, MIN_SPIFFS_APP_SLOT, REPO,  # noqa: E402
                              devices_from_paths, get_device, profile_define)
from fwcheck import EXPECTED_HEADER  # noqa: E402


class FirmwareTargetsTest(unittest.TestCase):
    def test_duct_entry(self):
        duct = get_device("duct")
        self.assertEqual(duct.directory, "devices/duct")
        self.assertEqual(duct.profiles, ("store2-badland", "store2-city", "store3-error"))
        self.assertEqual(duct.version_floor, 33)
        self.assertEqual(duct.app_slot_bytes, 0x140000)
        # 덕트는 기존 ESP32(TTGO) 값 그대로
        self.assertEqual(duct.chip, "esp32")
        self.assertEqual(duct.flash_layout[0], ("0x1000", "bootloader.bin"))
        self.assertEqual(duct.expected_header(), EXPECTED_HEADER)
        self.assertTrue(duct.ota)

    def test_flash_layouts_share_app_addresses(self):
        for device in DEVICES.values():
            with self.subTest(device.name):
                self.assertEqual([name for _, name in device.flash_layout],
                                 ["bootloader.bin", "partitions.bin", "boot_app0.bin", "firmware.bin"])
                self.assertEqual(device.flash_layout[-1], ("0x10000", "firmware.bin"))

    def test_unknown_device_exits(self):
        with self.assertRaises(SystemExit):
            get_device("nope")

    def test_profile_define(self):
        self.assertEqual(profile_define("store3-error"), "HAS_PROFILE_STORE3_ERROR")
        self.assertEqual(profile_define("store2-badland"), "HAS_PROFILE_STORE2_BADLAND")

    def test_ble_beacon_entry(self):
        beacon = get_device("ble-beacon")
        self.assertEqual(beacon.profiles, ("store1-origin",))
        self.assertEqual(beacon.chip, "esp32s3")
        self.assertEqual(beacon.flash_layout[0], ("0x0", "bootloader.bin"))
        self.assertEqual(beacon.expected_header(), {"mode": "DIO", "size": "16MB", "freq": "80m"})
        self.assertEqual(beacon.app_slot_bytes, 0x640000)
        self.assertFalse(beacon.ota)

    def test_profiles_match_store_profile_h(self):
        for device in DEVICES.values():
            header = device.profile_header_path().read_text(encoding="utf-8")
            names = tuple(re.findall(r'#define HAS_PROFILE\s+"([a-z0-9-]+)"', header))
            defines = re.findall(r"#(?:el)?if defined\((HAS_PROFILE_[A-Z0-9_]+)\)", header)
            with self.subTest(device.name):
                self.assertEqual(names, device.profiles)
                self.assertEqual(defines, [profile_define(p) for p in device.profiles])

    def test_new_fields_default_to_duct_behaviour(self):
        duct = get_device("duct")
        self.assertEqual((duct.profile_header, duct.bridge_slot_bytes, duct.partition_csv), ("", 0, ""))
        self.assertEqual(duct.profile_header_path(), REPO / "devices" / "duct" / "store_profile.h")
        for device in DEVICES.values():
            if device.partition_csv:
                with self.subTest(device.name):
                    self.assertTrue((REPO / device.partition_csv).is_file())
                    self.assertEqual(device.app_slot_bytes, MIN_SPIFFS_APP_SLOT)
                    self.assertEqual(device.bridge_slot_bytes, BRIDGE_SLOT)
        self.assertFalse(duct.usb_backup)
        for device in DEVICES.values():
            with self.subTest(device=device.name):
                self.assertIn(device.chip, ("esp32", "esp32c3", "esp32s3"))

    def test_tagmachine_beetle_entry(self):
        beetle = get_device("tagmachine-beetle")
        self.assertEqual(beetle.directory, "devices/tagmachine-beetle")
        self.assertEqual(beetle.profiles, ("store2-badland", "store2-city", "store3-error"))
        self.assertEqual(beetle.version_floor, 0)
        self.assertEqual(beetle.app_slot_bytes, MIN_SPIFFS_APP_SLOT)
        # partition_csv를 정하면 build.py가 앱 속 목표 표(HASPartition)를 요구한다. Beetle은 표를 옮기지 않고 USB로 처음부터 쓴다
        self.assertEqual((beetle.partition_csv, beetle.bridge_slot_bytes), ("", 0))
        self.assertEqual(beetle.profile_header, HAS_PROFILE_H)
        self.assertEqual(beetle.chip, "esp32c3")
        self.assertEqual(beetle.flash_layout[0], ("0x0", "bootloader.bin"))
        self.assertEqual(beetle.expected_header(), {"mode": "DIO", "size": "4MB", "freq": "80m"})
        self.assertTrue(beetle.ota)
        self.assertTrue(beetle.usb_backup)

    def test_devices_from_paths_with_hyphen(self):
        self.assertEqual(devices_from_paths(["devices/tagmachine-beetle/rfid.ino"]), ["tagmachine-beetle"])

    def test_devices_from_paths(self):
        paths = ["devices/duct/duct.ino", "scripts/build.py", "devices/unknown/x.ino", "devices/duct/tests/a.cpp"]
        self.assertEqual(devices_from_paths(paths), ["duct"])
        self.assertEqual(devices_from_paths(["README.md"]), [])

    def test_has_profile_also_releases_tagmachine_beetle(self):
        expected = ["altar", "generator", "itembox", "subaltar", "tagmachine-beetle"]
        self.assertEqual(devices_from_paths(["libraries/HASProfile/src/has_profile.h"]), expected)

    def test_shared_wave2_libraries_map_to_wave2_devices_not_duct(self):
        wave2 = ["altar", "generator", "itembox", "subaltar"]
        for library in ("HASOta", "HASPartition"):
            with self.subTest(library):
                self.assertEqual(devices_from_paths([f"libraries/{library}/src/x.cpp"]), wave2)
                self.assertEqual(devices_from_paths([f"libraries/{library}/tests/host_tests.cpp"]), wave2)
        self.assertEqual(devices_from_paths(["libraries/HASPartition/src/x.cpp", "devices/duct/duct.ino"]),
                         ["altar", "duct", "generator", "itembox", "subaltar"])
        self.assertEqual(devices_from_paths(["libraries/Other/src/x.cpp", "libraries/HASPartitionX/a.h"]), [])


if __name__ == "__main__":
    unittest.main()
