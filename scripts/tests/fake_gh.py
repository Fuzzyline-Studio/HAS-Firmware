"""gh.Gh 대신 쓰는 메모리 안 가짜. 호출 순서를 calls에 남긴다."""
from __future__ import annotations

from pathlib import Path


class FakeGh:
    def __init__(self):
        self.releases: dict = {}
        self.calls: list = []

    def release_tags(self):
        return list(self.releases)

    def release_exists(self, tag):
        return tag in self.releases

    def create_release(self, tag, title, notes, target, files=()):
        self.calls.append(("create", tag, target))
        self.releases[tag] = {"title": title, "notes": notes, "assets": {Path(f).name: Path(f).read_bytes() for f in files}}

    def upload(self, tag, path):
        self.calls.append(("upload", tag, Path(path).name))
        self.releases[tag]["assets"][Path(path).name] = Path(path).read_bytes()

    def download(self, tag, asset, dest):
        data = self.releases.get(tag, {}).get("assets", {}).get(asset)
        if data is None:
            return None
        path = Path(dest) / asset
        path.write_bytes(data)
        return path

    def edit_notes(self, tag, notes):
        self.releases[tag]["notes"] = notes
