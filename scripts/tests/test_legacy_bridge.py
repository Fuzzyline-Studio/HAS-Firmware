from __future__ import annotations

import hashlib
import sys
import tempfile
import unittest
import urllib.error
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from firmware_targets import REPO  # noqa: E402
from legacy_bridge import LEGACY_BASE_URL, LEGACY_CHANNELS, PARTITION_FILES, check_key, check_live, stage  # noqa: E402
from publish import sign  # noqa: E402


def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def fake_fetch(files: dict):
    """없는 주소는 GitHub raw처럼 404를 던진다."""
    def fetch(url):
        if url not in files:
            raise urllib.error.HTTPError(url, 404, "Not Found", None, None)
        return files[url]
    return fetch


class LegacyBridgeTest(unittest.TestCase):
    def test_check_key(self):
        self.assertTrue(check_key(b"fw", sign(b"fw", "k"), "k"))
        self.assertFalse(check_key(b"fw", sign(b"fw", "k"), "other"))

    def test_stage_copies_profile_files(self):
        with tempfile.TemporaryDirectory() as d:
            release = Path(d) / "release"
            legacy = Path(d) / "legacy"
            release.mkdir()
            legacy.mkdir()
            (release / "store2-city.bin").write_bytes(b"BIN")
            (release / "store2-city.sig").write_bytes(b"SIG")
            (release / "store2-city.version.txt").write_bytes(b"34")
            result = stage(34, "store2-city", release, legacy)
            self.assertEqual((legacy / "update.bin").read_bytes(), b"BIN")
            self.assertEqual((legacy / "update.sig").read_bytes(), b"SIG")
            self.assertEqual((legacy / "version.txt").read_bytes(), b"34")
            self.assertEqual(result["update.bin"], sha(b"BIN"))

    def test_stage_refuses_version_mismatch(self):
        with tempfile.TemporaryDirectory() as d:
            release = Path(d)
            (release / "store2-city.bin").write_bytes(b"BIN")
            (release / "store2-city.sig").write_bytes(b"SIG")
            (release / "store2-city.version.txt").write_bytes(b"35")
            with self.assertRaises(SystemExit):
                stage(34, "store2-city", release, release)

    def _run_check_key(self, args, env):
        import io
        import os
        from contextlib import redirect_stdout
        from unittest import mock
        from legacy_bridge import main
        out = io.StringIO()
        with mock.patch.dict(os.environ, env, clear=True), redirect_stdout(out):
            code = main(["check-key"] + args)
        return code, out.getvalue()

    def test_check_key_reads_secrets_h_when_env_missing(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            (root / "fw.bin").write_bytes(b"fw")
            (root / "fw.sig").write_bytes(sign(b"fw", "field-key-1"))
            (root / "secrets.h").write_text('#ifndef SECRETS_H\n#define HMAC_SECRET "field-key-1"\n#endif\n')
            args = ["--bin", str(root / "fw.bin"), "--sig", str(root / "fw.sig"), "--secrets-h", str(root / "secrets.h")]
            code, out = self._run_check_key(args, {})
            self.assertEqual(code, 0)
            self.assertIn("MATCH", out)
            self.assertNotIn("field-key-1", out, "키 값은 출력하지 않는다")

    def test_check_key_refuses_example_secrets_h(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            (root / "secrets.h").write_text('#define HMAC_SECRET "CHANGE_THIS_TO_YOUR_SECRET"\n')
            code, out = self._run_check_key(["--bin", "x", "--sig", "y", "--secrets-h", str(root / "secrets.h")], {})
            self.assertEqual(code, 2)
            self.assertIn("예제 키", out)

    def test_check_key_without_any_secret_explains(self):
        code, out = self._run_check_key(["--bin", "x", "--sig", "y", "--secrets-h", "/nonexistent/secrets.h"], {})
        self.assertEqual(code, 2)
        self.assertIn("secrets.h", out)

    def test_check_live(self):
        info = {"version": 34, "profiles": {"store2-city": {"sha256": sha(b"BIN"), "sig_sha256": sha(b"SIG")}}}
        good = {f"{LEGACY_BASE_URL}/version.txt": b"34", f"{LEGACY_BASE_URL}/update.bin": b"BIN",
                f"{LEGACY_BASE_URL}/update.sig": b"SIG"}
        self.assertEqual(check_live(fake_fetch(good), LEGACY_BASE_URL, 34, "store2-city", info), [])
        stale = dict(good)
        stale[f"{LEGACY_BASE_URL}/update.bin"] = b"OLD"
        problems = check_live(fake_fetch(stale), LEGACY_BASE_URL, 34, "store2-city", info)
        self.assertEqual(len(problems), 1)
        self.assertIn("update.bin", problems[0])

    def test_check_live_requires_partition_files_gone(self):
        base = LEGACY_CHANNELS["subaltar"]
        info = {"version": 25, "profiles": {"store3-error": {"sha256": sha(b"BIN"), "sig_sha256": sha(b"SIG")}}}
        files = {f"{base}/version.txt": b"25", f"{base}/update.bin": b"BIN", f"{base}/update.sig": b"SIG",
                 f"{base}/partition_version.txt": b"5"}
        problems = check_live(fake_fetch(files), base, 25, "store3-error", info)
        self.assertEqual(len(problems), 1)
        self.assertIn("partition_version.txt", problems[0])

    def test_channels(self):
        self.assertEqual(LEGACY_BASE_URL, "https://raw.githubusercontent.com/Fuzzyline-HAS2/updated_duct/main")
        raw = "https://raw.githubusercontent.com/Fuzzyline-HAS2/"
        self.assertEqual(LEGACY_CHANNELS["itembox"], raw + "updated_itembox/third_store")
        self.assertEqual(LEGACY_CHANNELS["generator"], raw + "generator/third_store")
        self.assertEqual(LEGACY_CHANNELS["altar"], raw + "updated_temple/main")
        self.assertEqual(LEGACY_CHANNELS["subaltar"], raw + "sub-altar/main")

    def test_stage_drops_partition_files(self):
        with tempfile.TemporaryDirectory() as d:
            release = Path(d) / "release"
            legacy = Path(d) / "legacy"
            release.mkdir()
            legacy.mkdir()
            (release / "store3-error.bin").write_bytes(b"BIN")
            (release / "store3-error.sig").write_bytes(b"SIG")
            (release / "store3-error.version.txt").write_bytes(b"25")
            for name in PARTITION_FILES:
                (legacy / name).write_bytes(b"old")
            result = stage(25, "store3-error", release, legacy, drop_partition_files=True)
            self.assertFalse(any((legacy / name).exists() for name in PARTITION_FILES))
            self.assertEqual({result[name] for name in PARTITION_FILES}, {"deleted"})
            self.assertEqual((legacy / "update.bin").read_bytes(), b"BIN")

    def test_stage_keeps_partition_files_by_default(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            (root / "store3-error.bin").write_bytes(b"BIN")
            (root / "store3-error.sig").write_bytes(b"SIG")
            (root / "store3-error.version.txt").write_bytes(b"25")
            (root / "partitions.bin").write_bytes(b"old")
            result = stage(25, "store3-error", root, root)
            self.assertTrue((root / "partitions.bin").exists())
            self.assertNotIn("partitions.bin", result)

    def test_check_key_default_secrets_per_device(self):
        from legacy_bridge import default_secrets_h
        self.assertEqual(default_secrets_h("altar"), REPO / "devices" / "altar" / "secrets.h")


if __name__ == "__main__":
    unittest.main()
