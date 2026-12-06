from __future__ import annotations

import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from firmware_targets import REPO, REPO_SLUG  # noqa: E402
from release_names import CHANNELS, asset_names, channel_tag, usb_zip_name, version_tag  # noqa: E402


class ReleaseNamesTest(unittest.TestCase):
    def test_names(self):
        self.assertEqual(CHANNELS, ("dev", "rc", "prd"))
        self.assertEqual(version_tag("duct", 34), "duct-v34")
        self.assertEqual(channel_tag("duct", "prd"), "duct-prd")
        self.assertEqual(asset_names("store3-error"), ("store3-error.bin", "store3-error.sig", "store3-error.version.txt"))
        self.assertEqual(usb_zip_name("duct", 34, "store2-city"), "duct-v34-store2-city-usb.zip")

    def test_device_base_url_matches_repo(self):
        header = (REPO / "devices" / "duct" / "duct.h").read_text(encoding="utf-8")
        url = re.search(r'#define OTA_BASE_URL "([^"]+)"', header).group(1)
        self.assertEqual(url, f"https://github.com/{REPO_SLUG}/releases/download/")

    def test_device_suffixes_match_asset_names(self):
        ota = (REPO / "devices" / "duct" / "ota.ino").read_text(encoding="utf-8")
        for suffix in (".bin", ".sig", ".version.txt"):
            self.assertIn(f'OtaAssetUrl(tag, "{suffix}")', ota)


if __name__ == "__main__":
    unittest.main()
