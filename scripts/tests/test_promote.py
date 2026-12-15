from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))

from fake_gh import FakeGh  # noqa: E402
from firmware_targets import get_device  # noqa: E402
from promote import git_changes, parse_profiles, preview, promote, read_version  # noqa: E402

DUCT = get_device("duct")


def gh_with_version(version: int, gh: FakeGh | None = None, commit: str | None = None) -> FakeGh:
    gh = gh or FakeGh()
    assets = {}
    for profile in DUCT.profiles:
        assets[f"{profile}.bin"] = f"bin-{profile}-{version}".encode()
        assets[f"{profile}.sig"] = f"sig-{profile}-{version}".encode()
        assets[f"{profile}.version.txt"] = str(version).encode()
    if commit:
        assets["build-info.json"] = json.dumps({"device": "duct", "version": version, "commit": commit}).encode()
    gh.releases[f"duct-v{version}"] = {"title": "", "notes": "", "assets": assets}
    return gh


def two_versions() -> FakeGh:
    return gh_with_version(34, gh_with_version(33, commit="c33"), commit="c34")


class FakeChanges:
    def __init__(self, result):
        self.result = result
        self.calls = []

    def __call__(self, device, base, head):
        self.calls.append((device.name, base, head))
        return self.result


def git(repo: Path, *args: str) -> str:
    return subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", *args],
                          cwd=repo, check=True, capture_output=True, text=True).stdout.strip()


def commit_file(repo: Path, path: str, message: str) -> str:
    (repo / path).parent.mkdir(parents=True, exist_ok=True)
    (repo / path).write_text(message, encoding="utf-8")
    git(repo, "add", path)
    git(repo, "commit", "-q", "-m", message)
    return git(repo, "rev-parse", "HEAD")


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


class PreviewTest(unittest.TestCase):
    def test_preview_lists_changes_since_channel_version(self):
        gh = two_versions()
        changes = FakeChanges(["c34 fix(duct): 무엇 (#1)"])
        with tempfile.TemporaryDirectory() as d:
            promote(gh, DUCT, 33, "dev", ["store2-city"], False, Path(d), log=lambda *_: None, changes=changes)
            text = preview(gh, DUCT, 34, "dev", ["store2-city", "store3-error"], Path(d), changes=changes)
        self.assertIn("duct v34 → dev", text)
        self.assertIn("| store2-city | v33 | v34 |", text)
        self.assertIn("| store3-error | - | v34 |", text)
        self.assertIn("v33 → v34", text)
        self.assertIn("- c34 fix(duct): 무엇 (#1)", text)
        self.assertEqual(changes.calls[-1], ("duct", "c33", "c34"))

    def test_preview_rollback_lists_removed_changes(self):
        gh = two_versions()
        changes = FakeChanges(["c34 fix(duct): 무엇 (#1)"])
        with tempfile.TemporaryDirectory() as d:
            promote(gh, DUCT, 34, "prd", ["store2-city"], True, Path(d), log=lambda *_: None, changes=changes)
            text = preview(gh, DUCT, 33, "prd", ["store2-city"], Path(d), changes=changes)
        self.assertIn("| store2-city | v34 | v33 |", text)
        self.assertIn("되돌림", text)
        self.assertEqual(changes.calls[-1], ("duct", "c33", "c34"))

    def test_preview_without_build_info_or_git_history(self):
        gh = gh_with_version(34, gh_with_version(33), commit="c34")
        with tempfile.TemporaryDirectory() as d:
            promote(gh, DUCT, 33, "dev", ["store2-city"], False, Path(d), log=lambda *_: None)
            text = preview(gh, DUCT, 34, "dev", ["store2-city"], Path(d), changes=FakeChanges(None))
        self.assertIn("| store2-city | v33 | v34 |", text)
        self.assertIn("만들 수 없습니다", text)

    def test_channel_notes_keep_last_promotion(self):
        gh = two_versions()
        changes = FakeChanges(["c34 fix(duct): 무엇 (#1)"])
        with tempfile.TemporaryDirectory() as d:
            promote(gh, DUCT, 33, "dev", ["store2-city"], False, Path(d), log=lambda *_: None, changes=changes)
            promote(gh, DUCT, 34, "dev", ["store2-city"], False, Path(d), log=lambda *_: None, changes=changes)
        notes = gh.releases["duct-dev"]["notes"]
        self.assertIn("| store2-city | v34 |", notes)
        self.assertIn("마지막 승격", notes)
        self.assertIn("| store2-city | v33 | v34 |", notes)
        self.assertIn("- c34 fix(duct): 무엇 (#1)", notes)

    def test_promote_survives_broken_summary(self):
        gh = two_versions()
        gh.releases["duct-v34"]["assets"]["build-info.json"] = b"not json"
        with tempfile.TemporaryDirectory() as d:
            promote(gh, DUCT, 33, "dev", ["store2-city"], False, Path(d), log=lambda *_: None)
            promote(gh, DUCT, 34, "dev", ["store2-city"], False, Path(d), log=lambda *_: None)
            self.assertEqual(read_version(gh, "duct-dev", "store2-city", Path(d)), 34)
        self.assertIn("적용 내용을 만들 수 없습니다", gh.releases["duct-dev"]["notes"])

    def test_git_changes_follows_release_rules(self):
        with tempfile.TemporaryDirectory() as d:
            repo = Path(d)
            git(repo, "init", "-q")
            base = commit_file(repo, "README.md", "처음")
            commit_file(repo, "devices/altar/ota.ino", "fix(altar): 제단")
            commit_file(repo, "libraries/HASOta/src/HASOta.h", "fix(ota): 공유 라이브러리")
            commit_file(repo, "devices/duct/덕트.ino", "fix(duct): 덕트")
            head = commit_file(repo, "scripts/x.py", "chore: 스크립트")
            altar = git_changes(get_device("altar"), base, head, repo=repo)
            duct = git_changes(DUCT, base, head, repo=repo)
            missing = git_changes(DUCT, "0" * 40, head, repo=repo)
        self.assertEqual([c.split(" ", 1)[1] for c in altar], ["fix(ota): 공유 라이브러리", "fix(altar): 제단"])
        self.assertEqual([c.split(" ", 1)[1] for c in duct], ["fix(duct): 덕트"])
        self.assertIsNone(missing)


if __name__ == "__main__":
    unittest.main()
