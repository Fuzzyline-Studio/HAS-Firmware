from __future__ import annotations

import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from dataclasses import replace  # noqa: E402

from firmware_targets import ESP32S3_FLASH_LAYOUT, REPO, get_device  # noqa: E402
from make_usb_zip import flash_args, make_zip, manifest_text, read_kv, render_flash_script  # noqa: E402

DUCT = get_device("duct")
FLASH_LAYOUT = DUCT.flash_layout
# S3 장치 흉내: 이름·칩·부트로더 주소만 다르다
S3 = replace(DUCT, name="s3dev", chip="esp32s3", flash_layout=ESP32S3_FLASH_LAYOUT)


def make_dist(root: Path, profile: str, marker: str | None = None, fw: int = 34, device: str = "duct") -> Path:
    dist = root / "dist"
    out = dist / device / profile
    out.mkdir(parents=True)
    for _, name in FLASH_LAYOUT:
        (out / name).write_bytes(name.encode())
    app = bytes([0xE9, 6, 2, 0x2F]) + bytes(20) + f"[BOOT] profile={marker or profile} fw={fw}".encode()
    (out / "firmware.bin").write_bytes(app)
    return dist


class MakeUsbZipTest(unittest.TestCase):
    def test_zip_contents(self):
        with tempfile.TemporaryDirectory() as d:
            dist = make_dist(Path(d), "store3-error")
            out = make_zip(DUCT, 34, "store3-error", dist, b"EXE")
            self.assertEqual(out.name, "duct-v34-store3-error-usb.zip")
            with zipfile.ZipFile(out) as z:
                names = set(z.namelist())
                self.assertEqual(names, {"bootloader.bin", "partitions.bin", "boot_app0.bin", "firmware.bin",
                                         "manifest.txt", "esptool.exe", "flash.bat", "flash.sh"})
                self.assertEqual(z.read("esptool.exe"), b"EXE")
                manifest = z.read("manifest.txt").decode()
                self.assertIn("profile=store3-error", manifest)
                self.assertIn("version=34", manifest)
                self.assertIn("0x10000 firmware.bin sha256=", manifest)
                self.assertIn("chip=esp32\n", manifest)
                bat = z.read("flash.bat")
                self.assertIn(b"--chip esp32 ", bat)
                self.assertIn(b"0x1000 bootloader.bin 0x8000 partitions.bin", bat)
                self.assertNotIn(b"@CHIP@", bat)

    def test_zip_for_esp32s3_device(self):
        with tempfile.TemporaryDirectory() as d:
            dist = make_dist(Path(d), "store3-error", device="s3dev")
            out = make_zip(S3, 34, "store3-error", dist, b"EXE")
            with zipfile.ZipFile(out) as z:
                manifest = z.read("manifest.txt").decode()
                self.assertIn("chip=esp32s3", manifest)
                self.assertIn("0x0 bootloader.bin sha256=", manifest)
                for script in ("flash.bat", "flash.sh"):
                    text = z.read(script)
                    self.assertIn(b"--chip esp32s3 ", text)
                    self.assertIn(b"0x0 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x10000 firmware.bin", text)
                    self.assertNotIn(b"0x1000 bootloader", text)

    def test_refuses_wrong_marker(self):
        with tempfile.TemporaryDirectory() as d:
            dist = make_dist(Path(d), "store2-city", marker="store3-error")
            with self.assertRaises(SystemExit):
                make_zip(DUCT, 34, "store2-city", dist, b"EXE")

    def test_refuses_wrong_version(self):
        with tempfile.TemporaryDirectory() as d:
            dist = make_dist(Path(d), "store2-city", fw=0)
            with self.assertRaises(SystemExit):
                make_zip(DUCT, 34, "store2-city", dist, b"EXE")

    def test_manifest_lists_layout_in_order(self):
        files = {name: name.encode() for _, name in FLASH_LAYOUT}
        lines = manifest_text(DUCT, 34, "store2-city", files).splitlines()
        self.assertEqual([line.split()[0] for line in lines[5:9]], ["0x1000", "0x8000", "0xe000", "0x10000"])

    def test_flash_scripts_match_layout(self):
        for device in (DUCT, S3):
            args = " ".join(f"{addr} {name}" for addr, name in device.flash_layout)
            self.assertEqual(flash_args(device), args)
            bat = render_flash_script((REPO / "usb" / "flash.bat").read_bytes(), device)
            sh = render_flash_script((REPO / "usb" / "flash.sh").read_bytes(), device).decode()
            with self.subTest(device.name):
                self.assertIn(args.encode(), bat)
                self.assertIn(args, sh)
                self.assertIn(f"--chip {device.chip} ".encode(), bat)
                self.assertNotIn(b"\n", bat.replace(b"\r\n", b""), "flash.bat은 CRLF 줄바꿈이어야 한다")
                self.assertTrue(all(b < 128 for b in bat), "flash.bat은 ASCII만 쓴다(cmd 인코딩 문제 방지)")

    def test_render_refuses_template_without_placeholders(self):
        with self.assertRaises(SystemExit):
            render_flash_script(b"esptool --chip esp32 0x1000 bootloader.bin", DUCT)

    def test_esptool_pin(self):
        kv = read_kv(REPO / "toolchain" / "esptool.txt")
        self.assertEqual(kv["version"], "4.8.1")
        self.assertRegex(kv["sha256"], r"^[0-9a-f]{64}$")
        self.assertTrue(kv["url"].startswith("https://github.com/espressif/esptool/releases/download/v4.8.1/"))


if __name__ == "__main__":
    unittest.main()
