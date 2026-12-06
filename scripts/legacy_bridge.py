#!/usr/bin/env python3
"""현장 덕트 브리지 도구 (docs/duct-migration.md).

  # 1) 옛 펌웨어 키 확인: 키 값은 출력하지 않고 MATCH/MISMATCH만
  #    키는 환경변수 HMAC_SECRET, 없으면 devices/duct/secrets.h(git이 무시하는 파일)에서 읽는다.
  python3 scripts/legacy_bridge.py check-key --bin update.bin --sig update.sig

  # 2) 버전 릴리스 파일을 옛 레포 작업 폴더에 update.bin/update.sig/version.txt로 놓기 (git 작업은 하지 않음)
  python3 scripts/legacy_bridge.py stage --version 34 --profile store3-error --release-dir <받은 duct-v34> --legacy-dir ../updated_duct

  # 3) push 10분 뒤, 장치가 실제로 받는 주소의 파일이 그 프로필과 같은지
  python3 scripts/legacy_bridge.py check-live --version 34 --profile store3-error --build-info <duct-v34>/build-info.json
"""
from __future__ import annotations

import argparse
import hashlib
import hmac
import json
import os
import re
import shutil
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from firmware_targets import REPO  # noqa: E402
from publish import sign  # noqa: E402
from release_names import asset_names  # noqa: E402
from write_secrets import PLACEHOLDER  # noqa: E402

LEGACY_BASE_URL = "https://raw.githubusercontent.com/Fuzzyline-HAS2/updated_duct/main"
DEFAULT_SECRETS_H = REPO / "devices" / "duct" / "secrets.h"


def read_header_secret(path: Path) -> str | None:
    """secrets.h의 #define HMAC_SECRET "..." 값을 읽는다. 파일이나 정의가 없으면 None."""
    if not path.is_file():
        return None
    match = re.search(r'#define\s+HMAC_SECRET\s+"([^"]*)"', path.read_text(encoding="utf-8", errors="replace"))
    return match.group(1) if match else None


def _sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def check_key(bin_bytes: bytes, sig_bytes: bytes, secret: str) -> bool:
    return hmac.compare_digest(sign(bin_bytes, secret), sig_bytes)


def stage(version: int, profile: str, release_dir: Path, legacy_dir: Path) -> dict:
    bin_name, sig_name, version_name = asset_names(profile)
    published = (release_dir / version_name).read_text(encoding="ascii").strip()
    if published != str(version):
        raise SystemExit(f"{version_name}가 {published}입니다. v{version} 파일이 아닙니다.")
    shutil.copyfile(release_dir / bin_name, legacy_dir / "update.bin")
    shutil.copyfile(release_dir / sig_name, legacy_dir / "update.sig")
    (legacy_dir / "version.txt").write_bytes(str(version).encode("ascii"))
    return {name: _sha((legacy_dir / name).read_bytes()) for name in ("update.bin", "update.sig", "version.txt")}


def check_live(fetch, base_url: str, version: int, profile: str, build_info: dict) -> list:
    """장치가 쓰는 주소 그대로 받는다. 캐시를 피하는 쿼리를 붙이지 않는다(장치도 안 붙인다)."""
    expected = build_info["profiles"][profile]
    problems = []
    live_version = fetch(f"{base_url}/version.txt").decode("ascii").strip()
    if live_version != str(version):
        problems.append(f"version.txt = {live_version} (기대 {version})")
    if _sha(fetch(f"{base_url}/update.bin")) != expected["sha256"]:
        problems.append(f"update.bin이 {profile} v{version}과 다릅니다 (캐시가 남았을 수 있음)")
    if _sha(fetch(f"{base_url}/update.sig")) != expected["sig_sha256"]:
        problems.append(f"update.sig가 {profile} v{version}과 다릅니다 (캐시가 남았을 수 있음)")
    return problems


def _fetch(url: str) -> bytes:
    with urllib.request.urlopen(url, timeout=30) as response:
        return response.read()


def main(argv: list | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="cmd", required=True)
    p_key = sub.add_parser("check-key")
    p_key.add_argument("--bin", required=True)
    p_key.add_argument("--sig", required=True)
    p_key.add_argument("--secrets-h", default=str(DEFAULT_SECRETS_H), help="HMAC_SECRET 환경변수가 없을 때 읽을 파일")
    p_stage = sub.add_parser("stage")
    p_stage.add_argument("--version", type=int, required=True)
    p_stage.add_argument("--profile", required=True)
    p_stage.add_argument("--release-dir", required=True)
    p_stage.add_argument("--legacy-dir", required=True)
    p_live = sub.add_parser("check-live")
    p_live.add_argument("--version", type=int, required=True)
    p_live.add_argument("--profile", required=True)
    p_live.add_argument("--build-info", required=True)
    p_live.add_argument("--base-url", default=LEGACY_BASE_URL)
    args = parser.parse_args(argv)

    if args.cmd == "check-key":
        secret, source = os.environ.get("HMAC_SECRET", ""), "환경변수 HMAC_SECRET"
        if not secret:
            secret, source = read_header_secret(Path(args.secrets_h)) or "", args.secrets_h
        if not secret:
            print(f"키가 없습니다. {args.secrets_h}에 #define HMAC_SECRET \"...\"을 넣거나, "
                  "같은 터미널에서 read -rs HMAC_SECRET && export HMAC_SECRET 를 먼저 실행하세요.")
            return 2
        if secret == PLACEHOLDER:
            print(f"{source}의 키가 아직 예제 키(CHANGE_THIS_TO_YOUR_SECRET)입니다. 현장 키로 바꾼 뒤 다시 실행하세요.")
            return 2
        ok = check_key(Path(args.bin).read_bytes(), Path(args.sig).read_bytes(), secret)
        print(f"{'MATCH' if ok else 'MISMATCH'}  (키 출처: {source}, 키 값은 출력하지 않음)")
        return 0 if ok else 1
    if args.cmd == "stage":
        for name, digest in stage(args.version, args.profile, Path(args.release_dir), Path(args.legacy_dir)).items():
            print(f"{digest}  {name}")
        return 0
    info = json.loads(Path(args.build_info).read_text(encoding="utf-8"))
    problems = check_live(_fetch, args.base_url, args.version, args.profile, info)
    for problem in problems:
        print(f"FAIL  {problem}")
    if problems:
        print("카나리를 보내지 마세요. 10분 더 기다린 뒤 다시 확인합니다.")
        return 1
    print(f"OK  옛 채널이 {args.profile} v{args.version}과 같습니다")
    return 0


if __name__ == "__main__":
    sys.exit(main())
