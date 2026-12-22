#!/usr/bin/env python3
"""버전 릴리스 파일을 채널 릴리스로 복사한다(다시 빌드하지 않음).

  python3 scripts/promote.py --device duct --version 34 --channel dev --profiles all
  python3 scripts/promote.py --device duct --version 34 --channel prd --profiles store3-error
  python3 scripts/promote.py --device duct --version 34 --channel prd --profiles all --skip-rc-check   # 롤백 (예: v35 → v34)
  python3 scripts/promote.py --device altar --version 30 --channel prd --profiles store2-city --preview  # 적용 내용만 출력

prd 규칙: 그 프로필의 rc 현재 버전이 요청 버전과 같아야 한다(QA를 거친 버전만). 롤백은 --skip-rc-check.
복사 순서: .bin → .sig → .version.txt (장치가 새 번호를 볼 때 새 바이너리가 이미 있도록)
적용 내용: 프로필별 지금 → 새 버전과 그 사이 이 장치를 다시 게시하게 만든 main 커밋. 승인 전 요약과 채널 노트에 쓴다.
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from firmware_targets import REPO, REPO_SLUG, Device, devices_from_paths, get_device  # noqa: E402
from gh import Gh  # noqa: E402
from release_names import CHANNELS, asset_names, channel_tag, version_tag  # noqa: E402


def parse_profiles(device: Device, text: str) -> list:
    if text.strip() == "all":
        return list(device.profiles)
    profiles = [p.strip() for p in text.split(",") if p.strip()]
    unknown = [p for p in profiles if p not in device.profiles]
    if not profiles or unknown:
        raise SystemExit(f"모르는 프로필: {unknown or text} (가능: {', '.join(device.profiles)})")
    return profiles


def read_version(gh, tag: str, profile: str, workdir: Path) -> int | None:
    sub = Path(workdir) / f"read-{tag}"
    sub.mkdir(parents=True, exist_ok=True)
    path = gh.download(tag, f"{profile}.version.txt", sub)
    if path is None:
        return None
    text = path.read_text(encoding="ascii").strip()
    return int(text) if text.isdigit() else None


def source_commit(gh, device: Device, version: int, workdir: Path) -> str | None:
    sub = Path(workdir) / f"info-v{version}"
    sub.mkdir(parents=True, exist_ok=True)
    path = gh.download(version_tag(device.name, version), "build-info.json", sub)
    return json.loads(path.read_text(encoding="utf-8")).get("commit") if path else None


def git_changes(device: Device, base: str, head: str, repo: Path = REPO) -> list | None:
    """base..head의 main 커밋 중 이 장치를 다시 게시하게 만든 것(release.yml과 같은 기준). 기록이 없으면 None."""
    result = subprocess.run(["git", "-c", "core.quotepath=false", "log", "--first-parent", "--name-only",
                             "--format=%x00%h %s", f"{base}..{head}"],
                            cwd=repo, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if result.returncode != 0:
        return None
    changes = []
    for block in result.stdout.split("\0")[1:]:
        lines = [line for line in block.splitlines() if line.strip()]
        if lines and device.name in devices_from_paths(lines[1:]):
            changes.append(lines[0])
    return changes


def preview(gh, device: Device, version: int, channel: str, profiles: list, workdir: Path,
            changes=git_changes) -> str:
    """승격하면 무엇이 바뀌는지: 프로필별 지금 → 새 버전, 그 사이 이 장치의 변경."""
    current = {p: read_version(gh, channel_tag(device.name, channel), p, workdir) for p in profiles}
    lines = [f"### {device.name} v{version} → {channel}", "", "| 프로필 | 지금 | 새 버전 |", "|---|---|---|"]
    lines += [f"| {p} | {'v' + str(v) if v else '-'} | v{version} |" for p, v in current.items()]
    new_commit = source_commit(gh, device, version, workdir)
    for old in sorted({v for v in current.values() if v and v != version}):
        old_commit = source_commit(gh, device, old, workdir)
        if old < version:
            lines += ["", f"v{old} → v{version}: 들어가는 변경"]
            found = changes(device, old_commit, new_commit) if old_commit and new_commit else None
        else:
            lines += ["", f"v{old} → v{version} (되돌림): 빠지는 변경"]
            found = changes(device, new_commit, old_commit) if old_commit and new_commit else None
        if found is None:
            lines.append("- 변경 목록을 만들 수 없습니다(소스 커밋이나 git 기록 없음).")
        else:
            lines += [f"- {c}" for c in found] or ["- 이 장치에 바뀐 파일 없음"]
    if new_commit:
        lines += ["", f"v{version} 소스 커밋: {new_commit}"]
    return "\n".join(lines)


def channel_notes(gh, device: Device, channel: str, workdir: Path) -> str:
    lines = [f"{device.name} {channel} 채널. 프로필별 현재 버전:", "", "| 프로필 | 버전 |", "|---|---|"]
    for profile in device.profiles:
        version = read_version(gh, channel_tag(device.name, channel), profile, workdir)
        lines.append(f"| {profile} | {'v' + str(version) if version else '-'} |")
    lines += ["", "이 릴리스의 태그 커밋에는 의미가 없습니다. 위 표가 기준입니다."]
    return "\n".join(lines)


def check(gh, device: Device, version: int, channel: str, profiles: list, skip_rc_check: bool,
          workdir: Path) -> None:
    if channel not in CHANNELS:
        raise SystemExit(f"모르는 채널: {channel} (가능: {', '.join(CHANNELS)})")
    source = version_tag(device.name, version)
    if not gh.release_exists(source):
        raise SystemExit(f"{source} 릴리스가 없습니다.")
    if channel == "prd" and not skip_rc_check:
        rc = channel_tag(device.name, "rc")
        for profile in profiles:
            current = read_version(gh, rc, profile, workdir)
            if current != version:
                raise SystemExit(f"{profile}: rc 현재 버전({current})이 v{version}이 아닙니다. "
                                 f"QA(rc)를 거친 버전만 prd로 갑니다. 롤백이면 --skip-rc-check.")


def promote(gh, device: Device, version: int, channel: str, profiles: list, skip_rc_check: bool,
            workdir: Path, log=print, changes=git_changes) -> None:
    check(gh, device, version, channel, profiles, skip_rc_check, workdir)
    source = version_tag(device.name, version)
    target = channel_tag(device.name, channel)
    try:  # 노트용 요약이 실패해도 승격(Release의 dev 반영 포함)은 막지 않는다
        summary = preview(gh, device, version, channel, profiles, workdir, changes)
    except Exception as error:  # noqa: BLE001
        summary = f"적용 내용을 만들 수 없습니다: {error!r}"
    if not gh.release_exists(target):
        gh.create_release(target, f"{device.name} {channel}", "(채널 포인터)", "main")
    for profile in profiles:
        for name in asset_names(profile):
            path = gh.download(source, name, workdir)
            if path is None:
                raise SystemExit(f"{source}에 {name}이 없습니다.")
            gh.upload(target, path)
            log(f"{target} ← {source}/{name}")
    gh.edit_notes(target, channel_notes(gh, device, channel, workdir) + "\n\n## 마지막 승격\n\n" + summary)


def main(argv: list | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--device", required=True)
    parser.add_argument("--version", type=int, required=True)
    parser.add_argument("--channel", required=True)
    parser.add_argument("--profiles", default="all")
    parser.add_argument("--skip-rc-check", action="store_true")
    parser.add_argument("--preview", action="store_true", help="복사하지 않고 적용 내용(마크다운)만 출력")
    parser.add_argument("--repo", default=os.environ.get("GITHUB_REPOSITORY", REPO_SLUG))
    args = parser.parse_args(argv)
    device = get_device(args.device)
    profiles = parse_profiles(device, args.profiles)
    with tempfile.TemporaryDirectory() as d:
        if args.preview:
            gh = Gh(args.repo)
            check(gh, device, args.version, args.channel, profiles, args.skip_rc_check, Path(d))
            print(preview(gh, device, args.version, args.channel, profiles, Path(d)))
        else:
            promote(Gh(args.repo), device, args.version, args.channel, profiles, args.skip_rc_check, Path(d))
    return 0


if __name__ == "__main__":
    sys.exit(main())
