from __future__ import annotations

import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from firmware_targets import (BRIDGE_SLOT, DEVICES, MIN_SPIFFS_APP_SLOT, REPO, devices_from_paths,  # noqa: E402
                              get_device, profile_define)


class FirmwareTargetsTest(unittest.TestCase):
    def test_duct_entry(self):
        duct = get_device("duct")
        self.assertEqual(duct.directory, "devices/duct")
        self.assertEqual(duct.profiles, ("store2-badland", "store2-city", "store3-error"))
        self.assertEqual(duct.version_floor, 33)
        self.assertEqual(duct.app_slot_bytes, 0x140000)

    def test_unknown_device_exits(self):
        with self.assertRaises(SystemExit):
            get_device("nope")

    def test_profile_define(self):
        self.assertEqual(profile_define("store3-error"), "HAS_PROFILE_STORE3_ERROR")
        self.assertEqual(profile_define("store2-badland"), "HAS_PROFILE_STORE2_BADLAND")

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

    def test_devices_from_paths(self):
        paths = ["devices/duct/duct.ino", "scripts/build.py", "devices/unknown/x.ino", "devices/duct/tests/a.cpp"]
        self.assertEqual(devices_from_paths(paths), ["duct"])
        self.assertEqual(devices_from_paths(["README.md"]), [])


if __name__ == "__main__":
    unittest.main()
