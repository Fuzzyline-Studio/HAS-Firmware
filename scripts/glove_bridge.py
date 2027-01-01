#!/usr/bin/env python3
"""글러브 현장 브리지 manifest (docs/glove-migration.md). 파일만 만든다. 게시는 하지 않는다.

  python3 scripts/glove_bridge.py --glove-info <glove-vN>/build-info.json \\
      --beetle-info <glove-beetle-vN>/build-info.json --out dist/glove-bridge

옛 글러브(updated_IoTglove)는 옛 레포 릴리스의 manifest를 읽어 OTA한다. 그 manifest가 HAS-Firmware 릴리스를 가리키게 한다.
폴더 하나 = 옛 레포에 만들 릴리스 태그 하나:

  bridge-a-29          dev.29, 세 매장   새 Beetle. TTGO는 설치된 버전 코드를 적어 건너뛰게 한다
  bridge-b-29          dev.29, 세 매장   새 TTGO. A를 놓친 옛 Beetle이 한 번 더 받도록 새 Beetle도 넣는다
  bridge-a-25-<매장>   dev.25, 매장 하나  dev.25는 manifest의 프로필을 확인하지 않아 매장마다 태그가 다르다
  bridge-b-25-<매장>
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from firmware_targets import REPO_SLUG, get_device  # noqa: E402
from release_names import asset_names, version_tag  # noqa: E402

OLD_CODES = {"25": 10204125, "29": 10204129}
STORE_TAGS = {"store2-badland": "s2b", "store2-city": "s2c", "store3-error": "s3"}


def install(info: dict, profile: str) -> dict:
    """새 릴리스를 설치하게 하는 manifest."""
    base = f"https://github.com/{REPO_SLUG}/releases/download/{version_tag(info['device'], info['version'])}/"
    bin_name, sig_name, _ = asset_names(profile)
    return {"channel": "dev", "wifi_profile": profile, "version": str(info["version"]), "version_code": info["version"],
            "firmware_url": base + bin_name, "signature_url": base + sig_name, "size": info["profiles"][profile]["size"]}


def skip(old: str, profile: str) -> dict:
    """dev.<old>가 '이미 설치됨'으로 건너뛰는 manifest. 다른 버전은 주소가 없어 설치하지 못하고 ota_error가 된다."""
    return {"channel": "dev", "wifi_profile": profile, "version": f"1.2.4-dev.{old}", "version_code": OLD_CODES[old],
            "firmware_url": "", "signature_url": "", "size": 0}


def manifests(glove: dict, beetle: dict) -> dict:
    """{태그: {파일 이름: manifest}}"""
    out = {"bridge-a-29": {}, "bridge-b-29": {}}
    for profile, store in STORE_TAGS.items():
        out["bridge-a-29"][f"beetle-manifest-dev-{profile}.json"] = install(beetle, profile)
        out["bridge-a-29"][f"manifest-dev-{profile}.json"] = skip("29", profile)
        out["bridge-b-29"][f"beetle-manifest-dev-{profile}.json"] = install(beetle, profile)
        out["bridge-b-29"][f"manifest-dev-{profile}.json"] = install(glove, profile)
        out[f"bridge-a-25-{store}"] = {"beetle-manifest-dev.json": install(beetle, profile),
                                       "manifest-dev.json": skip("25", profile)}
        out[f"bridge-b-25-{store}"] = {"beetle-manifest-dev.json": install(beetle, profile),
                                       "manifest-dev.json": install(glove, profile)}
    return out


def load(path: str, device: str) -> dict:
    info = json.loads(Path(path).read_text(encoding="utf-8"))
    if info.get("device") != device or set(info["profiles"]) != set(get_device(device).profiles):
        raise SystemExit(f"{path}: {device} 세 프로필의 build-info.json이 아닙니다")
    return info


def main(argv: list | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--glove-info", required=True)
    parser.add_argument("--beetle-info", required=True)
    parser.add_argument("--out", required=True)
    args = parser.parse_args(argv)
    for tag, files in manifests(load(args.glove_info, "glove"), load(args.beetle_info, "glove-beetle")).items():
        folder = Path(args.out) / tag
        folder.mkdir(parents=True, exist_ok=True)
        for name, manifest in files.items():
            (folder / name).write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
            print(f"{tag}/{name}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
