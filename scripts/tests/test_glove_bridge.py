from __future__ import annotations

import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from firmware_targets import DEVICES  # noqa: E402
from glove_bridge import OLD_CODES, STORE_TAGS, manifests  # noqa: E402

PROFILES = ("store2-badland", "store2-city", "store3-error")


def info(device: str, version: int) -> dict:
    return {"device": device, "version": version, "profiles": {p: {"size": 1000 + i} for i, p in enumerate(PROFILES)}}


class GloveBridgeTest(unittest.TestCase):
    def setUp(self):
        self.out = manifests(info("glove", 34), info("glove-beetle", 35))

    def test_stores_match_targets(self):
        self.assertEqual(tuple(STORE_TAGS), DEVICES["glove"].profiles)
        self.assertEqual(tuple(STORE_TAGS), DEVICES["glove-beetle"].profiles)

    def test_stage_a_installs_only_beetle(self):
        for tag, files in self.out.items():
            if not tag.startswith("bridge-a-"):
                continue
            old = tag.split("-")[2]
            for name, m in files.items():
                with self.subTest(f"{tag}/{name}"):
                    if name.startswith("beetle-"):
                        self.assertIn(f"/glove-beetle-v35/{m['wifi_profile']}.bin", m["firmware_url"])
                        self.assertEqual(m["version_code"], 35)
                    else:
                        self.assertEqual((m["version_code"], m["firmware_url"]), (OLD_CODES[old], ""))

    def test_stage_b_installs_only_ttgo(self):
        for tag, files in self.out.items():
            if tag.startswith("bridge-b-"):
                for name, m in files.items():
                    with self.subTest(f"{tag}/{name}"):
                        self.assertFalse(name.startswith("beetle-"))
                        self.assertIn(f"/glove-v34/{m['wifi_profile']}.bin", m["firmware_url"])

    def test_dev25_tags_hold_one_store_each(self):
        for profile, store in STORE_TAGS.items():
            for stage in "ab":
                self.assertEqual({m["wifi_profile"] for m in self.out[f"bridge-{stage}-25-{store}"].values()}, {profile})

    def test_tags_are_safe_for_old_firmware_and_old_workflow(self):
        for tag in self.out:
            with self.subTest(tag):
                self.assertRegex(tag, r"^[A-Za-z0-9._-]{1,48}$")              # 옛 펌웨어 IsSafeOtaTag
                self.assertIsNone(re.match(r"^v[0-9]+\.[0-9]+\.[0-9]+", tag))   # 옛 레포 release.yml


if __name__ == "__main__":
    unittest.main()
