#!/usr/bin/env python3
"""빌드 결과물에 서명하고 버전 릴리스(<장치>-v<N>)를 만든다. 버전 릴리스는 덮어쓰지 않는다.

  HMAC_SECRET=... python3 scripts/publish.py --device duct --version 34 --commit <sha>

입력: dist/<장치>/<프로필>/firmware.bin (build.py), dist/release/<장치>-v<N>/*-usb.zip (make_usb_zip.py)
출력: dist/release/<장치>-v<N>/ 에 <프로필>.bin/.sig/.version.txt, build-info.json 을 만들고 폴더 전체를 올린다.
"""
from __future__ import annotations

import argparse
import hashlib
import hmac
import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from docker_build import read_image, source_date_epoch  # noqa: E402
from firmware_targets import REPO, REPO_SLUG, Device, get_device  # noqa: E402
from fwcheck import expect_marker, read_platform  # noqa: E402
from gh import Gh  # noqa: E402
from lib_versions import read_rows  # noqa: E402
from release_names import asset_names, version_tag  # noqa: E402
from write_secrets import PLACEHOLDER  # noqa: E402


def sign(data: bytes, secret: str) -> bytes:
    """SecureOTA가 검증하는 서명: HMAC-SHA256(키, 바이너리)."""
    return hmac.new(secret.encode("utf-8"), data, hashlib.sha256).digest()


def require_secret(env) -> str:
    secret = env.get("HMAC_SECRET", "")
    if not secret or secret == PLACEHOLDER:
        raise SystemExit("HMAC_SECRET이 없거나 예제 값입니다. 릴리스를 중단합니다.")
    return secret


def _sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def expect_signing_key(app: bytes, profile: str, secret: str) -> None:
    """바이너리 안의 검증 키(secrets.h)가 서명할 키와 같은지 확인한다.
    예제 키로 빌드된 바이너리를 실제 키로 서명해 내보내면, 받은 장치는 이후 OTA를 모두 거부해 USB로만 복구된다."""
    if PLACEHOLDER.encode("ascii") in app:
        raise SystemExit(f"{profile}: 바이너리가 예제 키로 빌드됐습니다. write_secrets.py --require-real 후 다시 빌드하세요.")
    if secret.encode("utf-8") not in app:
        raise SystemExit(f"{profile}: 바이너리 안의 검증 키가 서명 키와 다릅니다. 게시하지 않습니다.")


def stage_release(device: Device, version: int, dist: Path, secret: str, commit: str, image: str, epoch: str) -> Path:
    out = dist / "release" / version_tag(device.name, version)
    out.mkdir(parents=True, exist_ok=True)
    info = {
        "device": device.name,
        "version": version,
        "commit": commit,
        "builder_image": image,
        "platform": read_platform(),
        "source_date_epoch": epoch,
        "profiles": {},
        "libraries": read_rows(),
    }
    for profile in device.profiles:
        app = (dist / device.name / profile / "firmware.bin").read_bytes()
        expect_marker(app, profile, version)   # 프로필과 버전이 바이너리에 실제로 들어갔는지
        if device.ota:
            expect_signing_key(app, profile, secret)
        # OTA를 쓰지 않는 장치(USB 전용)도 서명은 붙인다. 채널 파일 구성을 모든 장치가 같게 둔다.
        bin_name, sig_name, version_name = asset_names(profile)
        signature = sign(app, secret)
        (out / bin_name).write_bytes(app)
        (out / sig_name).write_bytes(signature)
        (out / version_name).write_bytes(str(version).encode("ascii"))
        info["profiles"][profile] = {"sha256": _sha(app), "size": len(app), "sig_sha256": _sha(signature)}
    (out / "build-info.json").write_text(json.dumps(info, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return out


def publish(gh, device: Device, version: int, out_dir: Path, commit: str) -> None:
    tag = version_tag(device.name, version)
    if gh.release_exists(tag):
        raise SystemExit(f"{tag}가 이미 있습니다. 버전 릴리스는 덮어쓰지 않습니다.")
    notes = (f"{device.name} v{version}\n\n소스 커밋: {commit}\n프로필: {', '.join(device.profiles)}\n\n"
             f"빌드 정보는 build-info.json, 매장 USB 설치는 *-usb.zip 참고.")
    gh.create_release(tag, f"{device.name} v{version}", notes, commit, sorted(out_dir.iterdir()))


def main(argv: list | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--device", required=True)
    parser.add_argument("--version", type=int, required=True)
    parser.add_argument("--commit", required=True)
    parser.add_argument("--dist", default=str(REPO / "dist"))
    parser.add_argument("--repo", default=os.environ.get("GITHUB_REPOSITORY", REPO_SLUG))
    args = parser.parse_args(argv)
    device = get_device(args.device)
    secret = require_secret(os.environ)
    out = stage_release(device, args.version, Path(args.dist), secret, args.commit, read_image(), source_date_epoch())
    publish(Gh(args.repo), device, args.version, out, args.commit)
    print(f"{version_tag(device.name, args.version)} 게시")
    return 0


if __name__ == "__main__":
    sys.exit(main())
