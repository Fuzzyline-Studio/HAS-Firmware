from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))

from fake_gh import FakeGh  # noqa: E402
from firmware_targets import get_device  # noqa: E402
from promote import parse_profiles, promote, read_version  # noqa: E402

DUCT = get_device("duct")


def gh_with_version(version: int) -> FakeGh:
    gh = FakeGh()
    assets = {}
    for profile in DUCT.profiles:
        assets[f"{profile}.bin"] = f"bin-{profile}-{version}".encode()
        assets[f"{profile}.sig"] = f"sig-{profile}-{version}".encode()
        assets[f"{profile}.version.txt"] = str(version).encode()
    gh.releases[f"duct-v{version}"] = {"title": "", "notes": "", "assets": assets}
    return gh


class PromoteTest(unittest.TestCase):
    def test_parse_profiles(self):
        self.assertEqual(parse_profiles(DUCT, "all"), list(DUCT.profiles))
        self.assertEqual(parse_profiles(DUCT, "store3-error, store2-city"), ["store3-error", "store2-city"])
        with self.assertRaises(SystemExit):
            parse_profiles(DUCT, "store9")

    def test_dev_creates_channel_and_copies_in_order(self):
        gh = gh_with_version(34)
        with tempfile.TemporaryDirectory() as d:
            promote(gh, DUCT, 34, "dev", ["store3-error"], False, Path(d), log=lambda *_: None)
            uploads = [c for c in gh.calls if c[0] == "upload"]
            self.assertEqual(uploads, [
                ("upload", "duct-dev", "store3-error.bin"),
                ("upload", "duct-dev", "store3-error.sig"),
                ("upload", "duct-dev", "store3-error.version.txt"),
            ])
            self.assertEqual(read_version(gh, "duct-dev", "store3-error", Path(d)), 34)
            self.assertIn("| store3-error | v34 |", gh.releases["duct-dev"]["notes"])
            self.assertIn("| store2-city | - |", gh.releases["duct-dev"]["notes"])

    def test_prd_requires_rc(self):
        gh = gh_with_version(34)
        with tempfile.TemporaryDirectory() as d:
            with self.assertRaises(SystemExit):
                promote(gh, DUCT, 34, "prd", list(DUCT.profiles), False, Path(d), log=lambda *_: None)
            promote(gh, DUCT, 34, "rc", list(DUCT.profiles), False, Path(d), log=lambda *_: None)
            promote(gh, DUCT, 34, "prd", list(DUCT.profiles), False, Path(d), log=lambda *_: None)
            self.assertEqual(read_version(gh, "duct-prd", "store2-city", Path(d)), 34)

    def test_prd_skip_rc_check_for_rollback(self):
        gh = gh_with_version(34)
        with tempfile.TemporaryDirectory() as d:
            promote(gh, DUCT, 34, "prd", ["store2-city"], True, Path(d), log=lambda *_: None)
            self.assertEqual(read_version(gh, "duct-prd", "store2-city", Path(d)), 34)

    def test_missing_version_release(self):
        gh = FakeGh()
        with tempfile.TemporaryDirectory() as d:
            with self.assertRaises(SystemExit):
                promote(gh, DUCT, 99, "dev", list(DUCT.profiles), False, Path(d), log=lambda *_: None)

    def test_unknown_channel(self):
        gh = gh_with_version(34)
        with tempfile.TemporaryDirectory() as d:
            with self.assertRaises(SystemExit):
                promote(gh, DUCT, 34, "beta", list(DUCT.profiles), False, Path(d), log=lambda *_: None)


if __name__ == "__main__":
    unittest.main()
