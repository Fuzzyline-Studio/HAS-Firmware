from __future__ import annotations

import io
import subprocess
import sys
import unittest
from contextlib import redirect_stderr
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import gh  # noqa: E402


class GhRunTest(unittest.TestCase):
    def test_failure_prints_gh_stderr(self):
        """gh가 실패하면 거부 사유(stderr)가 CI 로그에 남아야 한다."""
        failed = subprocess.CompletedProcess(args=[], returncode=1, stdout="", stderr="HTTP 422: Validation Failed\n")
        err = io.StringIO()
        with mock.patch.object(gh.subprocess, "run", return_value=failed), redirect_stderr(err):
            with self.assertRaises(subprocess.CalledProcessError):
                gh.Gh("o/r").create_release("dev-v1", "t", "n", "abc")
        self.assertIn("HTTP 422: Validation Failed", err.getvalue())

    def test_success_returns_stdout(self):
        ok = subprocess.CompletedProcess(args=[], returncode=0, stdout="[]", stderr="")
        with mock.patch.object(gh.subprocess, "run", return_value=ok):
            self.assertEqual(gh.Gh("o/r").release_tags(), [])


if __name__ == "__main__":
    unittest.main()
