"""릴리스 태그와 파일 이름 규칙. 장치 펌웨어(ota.ino)의 주소 조립과 같아야 한다."""
from __future__ import annotations

CHANNELS = ("dev", "rc", "prd")


def version_tag(device: str, version: int) -> str:
    return f"{device}-v{version}"


def channel_tag(device: str, channel: str) -> str:
    return f"{device}-{channel}"


def asset_names(profile: str) -> tuple:
    """채널로 복사하는 순서: 바이너리 → 서명 → 버전 파일(마지막)."""
    return (f"{profile}.bin", f"{profile}.sig", f"{profile}.version.txt")


def usb_zip_name(device: str, version: int, profile: str) -> str:
    return f"{device}-v{version}-{profile}-usb.zip"
