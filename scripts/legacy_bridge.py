#!/usr/bin/env python3
"""현장 브리지 도구 (docs/duct-migration.md, docs/wave2-migration.md).

  # 1) 옛 펌웨어 키 확인: 키 값은 출력하지 않고 MATCH/MISMATCH만
  #    키는 환경변수 HMAC_SECRET, 없으면 devices/<장치>/secrets.h(git이 무시하는 파일)에서 읽는다.
  python3 scripts/legacy_bridge.py check-key --device altar --bin update.bin --sig update.sig

  # 2) 버전 릴리스 파일을 옛 레포 작업 폴더에 update.bin/update.sig/version.txt로 놓기 (git 작업은 하지 않음)
  #    --drop-partition-files: 옛 파티션 OTA 파일(partitions.bin, partitions.sig, partition_version.txt)도 지운다
  python3 scripts/legacy_bridge.py stage --version 28 --profile store3-error --release-dir <받은 altar-v28> \\
      --legacy-dir ../updated_temple --drop-partition-files

  # 3) push 5분 넘게 뒤, 장치가 실제로 받는 주소의 파일이 그 프로필과 같은지 (파티션 파일 세 개는 404여야 한다)
  python3 scripts/legacy_bridge.py check-live --device altar --version 28 --profile store3-error --build-info <altar-v28>/build-info.json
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
import urllib.error
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from firmware_targets import REPO  # noqa: E402
from publish import sign  # noqa: E402
from release_names import asset_names  # noqa: E402
from write_secrets import PLACEHOLDER  # noqa: E402

_RAW = "https://raw.githubusercontent.com/Fuzzyline-HAS2/"
# 장치에 고정된 옛 채널 주소 (그 레포·브랜치 루트)
LEGACY_CHANNELS = {
    "duct": _RAW + "updated_duct/main",
    "itembox": _RAW + "updated_itembox/third_store",
    "generator": _RAW + "generator/third_store",
    "altar": _RAW + "updated_temple/main",
    "subaltar": _RAW + "sub-altar/main",
}
LEGACY_BASE_URL = LEGACY_CHANNELS["duct"]
# 옛 파티션 OTA 파일. 채널에 있으면 옛 펌웨어가 표 쓰기를 시도한다(설계 13.3: 지우기 필수).
PARTITION_FILES = ("partitions.bin", "partitions.sig", "partition_version.txt")


def default_secrets_h(device: str) -> Path:
    return REPO / "devices" / device / "secrets.h"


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


def stage(version: int, profile: str, release_dir: Path, legacy_dir: Path, drop_partition_files: bool = False) -> dict:
    bin_name, sig_name, version_name = asset_names(profile)
    published = (release_dir / version_name).read_text(encoding="ascii").strip()
    if published != str(version):
        raise SystemExit(f"{version_name}가 {published}입니다. v{version} 파일이 아닙니다.")
    shutil.copyfile(release_dir / bin_name, legacy_dir / "update.bin")
    shutil.copyfile(release_dir / sig_name, legacy_dir / "update.sig")
    (legacy_dir / "version.txt").write_bytes(str(version).encode("ascii"))
    result = {name: _sha((legacy_dir / name).read_bytes()) for name in ("update.bin", "update.sig", "version.txt")}
    if drop_partition_files:
        for name in PARTITION_FILES:
            (legacy_dir / name).unlink(missing_ok=True)
            result[name] = "deleted"
    return result


def _missing(fetch, url: str) -> bool:
    try:
        fetch(url)
    except urllib.error.HTTPError as error:
        return error.code == 404
    return False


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
    for name in PARTITION_FILES:
        if not _missing(fetch, f"{base_url}/{name}"):
            problems.append(f"{name}이 아직 있습니다 (stage --drop-partition-files 뒤 push했는지, 캐시인지 확인)")
    return problems


def _fetch(url: str) -> bytes:
    with urllib.request.urlopen(url, timeout=30) as response:
        return response.read()


def main(argv: list | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="cmd", required=True)
    p_key = sub.add_parser("check-key")
    p_key.add_argument("--device", default="duct", choices=sorted(LEGACY_CHANNELS))
    p_key.add_argument("--bin", required=True)
    p_key.add_argument("--sig", required=True)
    p_key.add_argument("--secrets-h", help="HMAC_SECRET 환경변수가 없을 때 읽을 파일 (기본: devices/<장치>/secrets.h)")
    p_stage = sub.add_parser("stage")
    p_stage.add_argument("--version", type=int, required=True)
    p_stage.add_argument("--profile", required=True)
    p_stage.add_argument("--release-dir", required=True)
    p_stage.add_argument("--legacy-dir", required=True)
    p_stage.add_argument("--drop-partition-files", action="store_true",
                         help="partitions.bin, partitions.sig, partition_version.txt를 지운다 (2차 이전 장치는 필수)")
    p_live = sub.add_parser("check-live")
    p_live.add_argument("--device", default="duct", choices=sorted(LEGACY_CHANNELS))
    p_live.add_argument("--version", type=int, required=True)
    p_live.add_argument("--profile", required=True)
    p_live.add_argument("--build-info", required=True)
    p_live.add_argument("--base-url", help="기본: 장치의 옛 채널 주소")
    args = parser.parse_args(argv)

    if args.cmd == "check-key":
        secrets_h = args.secrets_h or str(default_secrets_h(args.device))
        secret, source = os.environ.get("HMAC_SECRET", ""), "환경변수 HMAC_SECRET"
        if not secret:
            secret, source = read_header_secret(Path(secrets_h)) or "", secrets_h
        if not secret:
            print(f"키가 없습니다. {secrets_h}에 #define HMAC_SECRET \"...\"을 넣거나, "
                  "같은 터미널에서 read -rs HMAC_SECRET && export HMAC_SECRET 를 먼저 실행하세요.")
            return 2
        if secret == PLACEHOLDER:
            print(f"{source}의 키가 아직 예제 키(CHANGE_THIS_TO_YOUR_SECRET)입니다. 현장 키로 바꾼 뒤 다시 실행하세요.")
            return 2
        ok = check_key(Path(args.bin).read_bytes(), Path(args.sig).read_bytes(), secret)
        print(f"{'MATCH' if ok else 'MISMATCH'}  (키 출처: {source}, 키 값은 출력하지 않음)")
        return 0 if ok else 1
    if args.cmd == "stage":
        result = stage(args.version, args.profile, Path(args.release_dir), Path(args.legacy_dir), args.drop_partition_files)
        for name, digest in result.items():
            print(f"{digest}  {name}")
        return 0
    info = json.loads(Path(args.build_info).read_text(encoding="utf-8"))
    problems = check_live(_fetch, args.base_url or LEGACY_CHANNELS[args.device], args.version, args.profile, info)
    for problem in problems:
        print(f"FAIL  {problem}")
    if problems:
        print("카나리를 보내지 마세요. 10분 더 기다린 뒤 다시 확인합니다.")
        return 1
    print(f"OK  옛 채널이 {args.profile} v{args.version}과 같습니다")
    return 0


if __name__ == "__main__":
    sys.exit(main())
