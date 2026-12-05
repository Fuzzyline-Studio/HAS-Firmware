from __future__ import annotations

import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from firmware_targets import DEVICES, REPO, devices_from_paths, get_device, profile_define  # noqa: E402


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
            header = (REPO / device.directory / "store_profile.h").read_text(encoding="utf-8")
            names = tuple(re.findall(r'#define HAS_PROFILE\s+"([a-z0-9-]+)"', header))
            defines = re.findall(r"#(?:el)?if defined\((HAS_PROFILE_[A-Z0-9_]+)\)", header)
            with self.subTest(device.name):
                self.assertEqual(names, device.profiles)
                self.assertEqual(defines, [profile_define(p) for p in device.profiles])

    def test_devices_from_paths(self):
        paths = ["devices/duct/duct.ino", "scripts/build.py", "devices/unknown/x.ino", "devices/duct/tests/a.cpp"]
        self.assertEqual(devices_from_paths(paths), ["duct"])
        self.assertEqual(devices_from_paths(["README.md"]), [])


if __name__ == "__main__":
    unittest.main()
