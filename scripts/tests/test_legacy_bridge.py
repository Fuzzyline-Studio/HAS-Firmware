from __future__ import annotations

import hashlib
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from legacy_bridge import LEGACY_BASE_URL, check_key, check_live, stage  # noqa: E402
from publish import sign  # noqa: E402


def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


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
        self.assertEqual(check_live(good.__getitem__, LEGACY_BASE_URL, 34, "store2-city", info), [])
        stale = dict(good)
        stale[f"{LEGACY_BASE_URL}/update.bin"] = b"OLD"
        problems = check_live(stale.__getitem__, LEGACY_BASE_URL, 34, "store2-city", info)
        self.assertEqual(len(problems), 1)
        self.assertIn("update.bin", problems[0])


if __name__ == "__main__":
    unittest.main()
