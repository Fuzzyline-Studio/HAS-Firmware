#!/usr/bin/env python3
"""장치 secrets.h를 만든다.

  HMAC_SECRET=... python3 scripts/write_secrets.py --device duct --require-real   # 릴리스
  python3 scripts/write_secrets.py --device duct                                   # 개발·CI 빌드: 예제 키

키 값은 출력하지 않는다. --require-real 없이 실행하면 이미 있는 secrets.h를 덮어쓰지 않는다.
"""
from __future__ import annotations

import argparse
import os
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from firmware_targets import REPO, get_device  # noqa: E402

PLACEHOLDER = "CHANGE_THIS_TO_YOUR_SECRET"


def render(secret: str) -> str:
    if not secret or any(not (32 <= ord(c) < 127) for c in secret) or '"' in secret or "\\" in secret:
        raise ValueError("HMAC_SECRET은 따옴표와 역슬래시가 없는, 출력 가능한 ASCII여야 합니다.")
    return f'#ifndef SECRETS_H\n#define SECRETS_H\n#define HMAC_SECRET "{secret}"\n#endif\n'


def main(argv: list | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--device", required=True)
    parser.add_argument("--require-real", action="store_true")
    args = parser.parse_args(argv)
    device = get_device(args.device)
    if not device.ota:
        print(f"{device.name}: OTA를 쓰지 않는 장치라 secrets.h가 필요 없습니다.")
        return 0
    device_dir = REPO / device.directory
    target = device_dir / "secrets.h"
    if args.require_real:
        secret = os.environ.get("HMAC_SECRET", "")
        if not secret or secret == PLACEHOLDER:
            raise SystemExit("HMAC_SECRET이 없거나 예제 값입니다. 릴리스를 중단합니다.")
        target.write_bytes(render(secret).encode("ascii"))
        print(f"{target.relative_to(REPO)} 작성 (키 값은 출력하지 않음)")
        return 0
    if target.exists():
        print(f"{target.relative_to(REPO)} 이미 있음, 그대로 사용")
        return 0
    shutil.copyfile(device_dir / "secrets.h.example", target)
    print(f"{target.relative_to(REPO)} 예제 키로 작성 (OTA 서명이 맞지 않는 개발용 빌드)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
