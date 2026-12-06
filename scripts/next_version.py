#!/usr/bin/env python3
"""다음 버전 번호: max(기존 <장치>-v<N>, 버전 하한) + 1

  python3 scripts/next_version.py --device duct
"""
from __future__ import annotations

import argparse
import os
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from firmware_targets import REPO_SLUG, get_device  # noqa: E402
from gh import Gh  # noqa: E402


def next_version(tags: list, device: str, floor: int) -> int:
    pattern = re.compile(rf"^{re.escape(device)}-v([1-9][0-9]*)$")
    found = [int(m.group(1)) for m in (pattern.match(t) for t in tags) if m]
    return max(found + [floor]) + 1


def main(argv: list | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--device", required=True)
    parser.add_argument("--repo", default=os.environ.get("GITHUB_REPOSITORY", REPO_SLUG))
    args = parser.parse_args(argv)
    device = get_device(args.device)
    print(next_version(Gh(args.repo).release_tags(), device.name, device.version_floor))
    return 0


if __name__ == "__main__":
    sys.exit(main())
