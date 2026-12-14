"""gh CLI 얇은 래퍼. 인증은 gh가 처리한다(CI는 GH_TOKEN). 테스트는 tests/fake_gh.py로 바꿔 끼운다."""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path


class Gh:
    def __init__(self, repo: str):
        self.repo = repo

    def _run(self, *args: str) -> str:
        result = subprocess.run(["gh", *args, "--repo", self.repo], capture_output=True, text=True)
        if result.returncode != 0:
            sys.stderr.write(result.stderr)  # gh의 거부 사유를 CI 로그에 남긴다
            result.check_returncode()
        return result.stdout

    def release_tags(self) -> list:
        out = self._run("release", "list", "--limit", "1000", "--json", "tagName")
        return [item["tagName"] for item in json.loads(out)]

    def release_exists(self, tag: str) -> bool:
        result = subprocess.run(["gh", "release", "view", tag, "--repo", self.repo, "--json", "tagName"],
                                capture_output=True, text=True)
        return result.returncode == 0

    def create_release(self, tag: str, title: str, notes: str, target: str, files=()) -> None:
        self._run("release", "create", tag, *[str(f) for f in files],
                  "--title", title, "--notes", notes, "--target", target, "--latest=false")

    def upload(self, tag: str, path: Path) -> None:
        self._run("release", "upload", tag, str(path), "--clobber")

    def download(self, tag: str, asset: str, dest: Path) -> Path | None:
        result = subprocess.run(
            ["gh", "release", "download", tag, "--repo", self.repo, "--pattern", asset, "--dir", str(dest), "--clobber"],
            capture_output=True, text=True)
        path = Path(dest) / asset
        return path if result.returncode == 0 and path.exists() else None

    def edit_notes(self, tag: str, notes: str) -> None:
        self._run("release", "edit", tag, "--notes", notes)
