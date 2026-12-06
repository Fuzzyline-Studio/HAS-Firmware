#!/usr/bin/env python3
"""버전 릴리스 파일을 채널 릴리스로 복사한다(다시 빌드하지 않음).

  python3 scripts/promote.py --device duct --version 34 --channel dev --profiles all
  python3 scripts/promote.py --device duct --version 34 --channel prd --profiles store3-error
  python3 scripts/promote.py --device duct --version 34 --channel prd --profiles all --skip-rc-check   # 롤백 (예: v35 → v34)

prd 규칙: 그 프로필의 rc 현재 버전이 요청 버전과 같아야 한다(QA를 거친 버전만). 롤백은 --skip-rc-check.
복사 순서: .bin → .sig → .version.txt (장치가 새 번호를 볼 때 새 바이너리가 이미 있도록)
"""
from __future__ import annotations

import argparse
import os
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from firmware_targets import REPO_SLUG, Device, get_device  # noqa: E402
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


def channel_notes(gh, device: Device, channel: str, workdir: Path) -> str:
    lines = [f"{device.name} {channel} 채널. 프로필별 현재 버전:", "", "| 프로필 | 버전 |", "|---|---|"]
    for profile in device.profiles:
        version = read_version(gh, channel_tag(device.name, channel), profile, workdir)
        lines.append(f"| {profile} | {'v' + str(version) if version else '-'} |")
    lines += ["", "이 릴리스의 태그 커밋에는 의미가 없습니다. 위 표가 기준입니다."]
    return "\n".join(lines)


def promote(gh, device: Device, version: int, channel: str, profiles: list, skip_rc_check: bool,
            workdir: Path, log=print) -> None:
    if channel not in CHANNELS:
        raise SystemExit(f"모르는 채널: {channel} (가능: {', '.join(CHANNELS)})")
    source = version_tag(device.name, version)
    target = channel_tag(device.name, channel)
    if not gh.release_exists(source):
        raise SystemExit(f"{source} 릴리스가 없습니다.")
    if channel == "prd" and not skip_rc_check:
        rc = channel_tag(device.name, "rc")
        for profile in profiles:
            current = read_version(gh, rc, profile, workdir)
            if current != version:
                raise SystemExit(f"{profile}: rc 현재 버전({current})이 v{version}이 아닙니다. "
                                 f"QA(rc)를 거친 버전만 prd로 갑니다. 롤백이면 --skip-rc-check.")
    if not gh.release_exists(target):
        gh.create_release(target, f"{device.name} {channel}", "(채널 포인터)", "main")
    for profile in profiles:
        for name in asset_names(profile):
            path = gh.download(source, name, workdir)
            if path is None:
                raise SystemExit(f"{source}에 {name}이 없습니다.")
            gh.upload(target, path)
            log(f"{target} ← {source}/{name}")
    gh.edit_notes(target, channel_notes(gh, device, channel, workdir))


def main(argv: list | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--device", required=True)
    parser.add_argument("--version", type=int, required=True)
    parser.add_argument("--channel", required=True)
    parser.add_argument("--profiles", default="all")
    parser.add_argument("--skip-rc-check", action="store_true")
    parser.add_argument("--repo", default=os.environ.get("GITHUB_REPOSITORY", REPO_SLUG))
    args = parser.parse_args(argv)
    device = get_device(args.device)
    with tempfile.TemporaryDirectory() as d:
        promote(Gh(args.repo), device, args.version, args.channel, parse_profiles(device, args.profiles),
                args.skip_rc_check, Path(d))
    return 0


if __name__ == "__main__":
    sys.exit(main())
