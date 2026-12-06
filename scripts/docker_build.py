#!/usr/bin/env python3
"""빌드 이미지 안에서 명령을 실행한다. Windows, Mac, Linux 로컬과 CI가 같은 명령을 쓴다.

  python scripts/docker_build.py python devices/duct/tests/run_tests.py
  python scripts/docker_build.py python scripts/build.py --device duct
  python scripts/docker_build.py --check-image          # CI용: has_image=true|false 출력

- 이미지: toolchain/builder-image.txt (환경변수 HAS_BUILDER_IMAGE로 바꿀 수 있음)
- 레포를 /work에 붙인다. 모든 PC에서 경로가 같아야 빌드 결과가 같다.
- 네트워크 없이 실행한다. 빌드 중에 패키지를 받지 않는다는 보장이다.
- SOURCE_DATE_EPOCH만 넘긴다(없으면 HEAD 커밋 시각). 버전은 build.py --version 이 넣는다.
- HMAC_SECRET은 넘기지 않는다. secrets.h는 호스트에서 write_secrets.py로 미리 만든다.
"""
from __future__ import annotations

import argparse
import os
import platform
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
IMAGE_FILE = REPO / "toolchain" / "builder-image.txt"
PASS_ENV = ("SOURCE_DATE_EPOCH",)


def read_image(env=os.environ) -> str:
    override = env.get("HAS_BUILDER_IMAGE", "").strip()
    if override:
        return override
    for line in IMAGE_FILE.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#"):
            return line
    return ""


def source_date_epoch(env=os.environ) -> str:
    if env.get("SOURCE_DATE_EPOCH"):
        return env["SOURCE_DATE_EPOCH"]
    return subprocess.run(
        ["git", "log", "-1", "--format=%ct"], cwd=REPO, check=True, capture_output=True, text=True,
    ).stdout.strip()


# Linux에서 컨테이너가 만든 파일을 호출한 사용자에게 돌려준다(Mac/Windows Docker Desktop은 알아서 맞춘다).
_RETURN_OWNERSHIP = (
    'rc=0; "$@" || rc=$?; '
    'chown -R "$HAS_UID_GID" /work/dist /work/devices/*/.pio 2>/dev/null || true; '
    'exit $rc'
)


def docker_command(image: str, command: list, env, system: str, uid_gid: str | None) -> list:
    # 컨테이너는 항상 root로 돈다. PlatformIO 플랫폼이 빌드 끝에 /opt/platformio 안 root 소유 파일
    # (pioarduino-build.py)의 시각·권한을 복사하므로 다른 사용자로 돌리면 실패한다.
    cmd = [
        "docker", "run", "--rm", "--platform", "linux/amd64", "--network", "none",
        "--mount", f"type=bind,source={REPO},target=/work", "-w", "/work",
    ]
    for key in PASS_ENV:
        if env.get(key):
            cmd += ["-e", f"{key}={env[key]}"]
    if system == "Linux" and uid_gid:
        cmd += ["-e", f"HAS_UID_GID={uid_gid}", image, "sh", "-c", _RETURN_OWNERSHIP, "sh"]
        return cmd + list(command)
    return cmd + [image] + list(command)


def main(argv: list | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--check-image", action="store_true")
    parser.add_argument("command", nargs=argparse.REMAINDER)
    args = parser.parse_args(argv)
    image = read_image()
    if args.check_image:
        print(f"has_image={'true' if image else 'false'}")
        print(f"image={image}")
        return 0
    if not image:
        print("빌드 이미지가 아직 없습니다 (toolchain/builder-image.txt).", file=sys.stderr)
        return 3
    if not args.command:
        parser.error("실행할 명령이 없습니다")
    env = dict(os.environ)
    env["SOURCE_DATE_EPOCH"] = source_date_epoch(env)
    uid_gid = f"{os.getuid()}:{os.getgid()}" if hasattr(os, "getuid") else None
    cmd = docker_command(image, args.command, env, platform.system(), uid_gid)
    return subprocess.run(cmd).returncode


if __name__ == "__main__":
    sys.exit(main())
