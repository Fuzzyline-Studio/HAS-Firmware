from __future__ import annotations

import hashlib
import hmac
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))

from fake_gh import FakeGh  # noqa: E402
from firmware_targets import get_device  # noqa: E402
from publish import publish, require_secret, sign, stage_release  # noqa: E402

DUCT = get_device("duct")


def make_dist(root: Path, embedded_key: bytes = b"key") -> Path:
    """가짜 빌드 결과. 실제 펌웨어처럼 secrets.h의 키 문자열이 바이너리에 들어 있다."""
    dist = root / "dist"
    for profile in DUCT.profiles:
        out = dist / "duct" / profile
        out.mkdir(parents=True)
        app = (bytes([0xE9, 6, 2, 0x2F]) + bytes(20) + f"[BOOT] profile={profile} fw=34".encode()
               + b"\x00" + embedded_key + b"\x00")
        (out / "firmware.bin").write_bytes(app)
    return dist


class PublishTest(unittest.TestCase):
    def test_require_secret(self):
        for bad in ({}, {"HMAC_SECRET": ""}, {"HMAC_SECRET": "CHANGE_THIS_TO_YOUR_SECRET"}):
            with self.assertRaises(SystemExit):
                require_secret(bad)
        self.assertEqual(require_secret({"HMAC_SECRET": "k"}), "k")

    def test_sign_matches_hmac_sha256(self):
        self.assertEqual(sign(b"fw", "key"), hmac.new(b"key", b"fw", hashlib.sha256).digest())

    def test_stage_release(self):
        with tempfile.TemporaryDirectory() as d:
            dist = make_dist(Path(d))
            out = stage_release(DUCT, 34, dist, "key", "abc123", "img@sha256:1", "1700000000")
            self.assertEqual(out.name, "duct-v34")
            for profile in DUCT.profiles:
                app = (dist / "duct" / profile / "firmware.bin").read_bytes()
                self.assertEqual((out / f"{profile}.bin").read_bytes(), app)
                self.assertEqual((out / f"{profile}.sig").read_bytes(), sign(app, "key"))
                self.assertEqual((out / f"{profile}.version.txt").read_bytes(), b"34")
            info = json.loads((out / "build-info.json").read_text(encoding="utf-8"))
            self.assertEqual(info["version"], 34)
            self.assertEqual(info["commit"], "abc123")
            self.assertEqual(info["builder_image"], "img@sha256:1")
            self.assertEqual(set(info["profiles"]), set(DUCT.profiles))
            self.assertIn("sig_sha256", info["profiles"]["store3-error"])
            self.assertTrue(any(lib["폴더"] == "HAS2_Wifi" for lib in info["libraries"]))

    def test_stage_refuses_wrong_marker(self):
        with tempfile.TemporaryDirectory() as d:
            dist = make_dist(Path(d))
            (dist / "duct" / "store2-city" / "firmware.bin").write_bytes(
                bytes([0xE9, 6, 2, 0x2F]) + bytes(20) + b"[BOOT] profile=store3-error fw=34")
            with self.assertRaises(SystemExit):
                stage_release(DUCT, 34, dist, "key", "abc", "img", "1")

    def test_stage_refuses_binary_built_with_example_key(self):
        # 예제 키로 빌드된 바이너리를 실제 키로 서명해 내보내면, 받은 장치는 이후 OTA를 모두 거부한다.
        with tempfile.TemporaryDirectory() as d:
            dist = make_dist(Path(d), embedded_key=b"CHANGE_THIS_TO_YOUR_SECRET")
            with self.assertRaises(SystemExit):
                stage_release(DUCT, 34, dist, "key", "abc", "img", "1")

    def test_stage_refuses_binary_without_signing_key(self):
        with tempfile.TemporaryDirectory() as d:
            dist = make_dist(Path(d), embedded_key=b"older-field-secret")
            with self.assertRaises(SystemExit):
                stage_release(DUCT, 34, dist, "new-release-secret", "abc", "img", "1")

    def test_stage_usb_only_device_skips_key_check(self):
        # OTA를 쓰지 않는 장치는 바이너리에 키가 없다. 키 검사 없이 서명만 붙인다.
        from dataclasses import replace
        usb_only = replace(DUCT, ota=False)
        with tempfile.TemporaryDirectory() as d:
            dist = make_dist(Path(d), embedded_key=b"")
            out = stage_release(usb_only, 34, dist, "key", "abc", "img", "1")
            app = (dist / "duct" / "store3-error" / "firmware.bin").read_bytes()
            self.assertEqual((out / "store3-error.sig").read_bytes(), sign(app, "key"))

    def test_stage_refuses_wrong_version(self):
        with tempfile.TemporaryDirectory() as d:
            dist = make_dist(Path(d))   # 바이너리는 fw=34
            with self.assertRaises(SystemExit):
                stage_release(DUCT, 35, dist, "key", "abc", "img", "1")

    def test_publish_creates_once(self):
        with tempfile.TemporaryDirectory() as d:
            dist = make_dist(Path(d))
            out = stage_release(DUCT, 34, dist, "key", "abc", "img", "1")
            gh = FakeGh()
            publish(gh, DUCT, 34, out, "abc")
            self.assertEqual(gh.calls[0], ("create", "duct-v34", "abc"))
            self.assertIn("store3-error.bin", gh.releases["duct-v34"]["assets"])
            with self.assertRaises(SystemExit):
                publish(gh, DUCT, 34, out, "abc")


if __name__ == "__main__":
    unittest.main()
