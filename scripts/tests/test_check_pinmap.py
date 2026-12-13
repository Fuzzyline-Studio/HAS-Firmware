from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from check_pinmap import collect_problems, parse_pinmap  # noqa: E402

HEADER = (
    "#ifndef _LIBRARY_AND_PIN_H_\n"
    "#define _LIBRARY_AND_PIN_H_\n"
    "// #define SERIAL1_RX_PIN 36    // 사용X\n"
    "#define SERIAL2_RX_PIN 39   // MP3 Player RX\n"
    "#define PN532_SS                        (5)\n"
    "#define Serial SerialMirror\n"
    "#endif\n"
)

PINMAP = (
    "# 덕트 v1 핀맵\n"
    "\n"
    "## 핀\n"
    "\n"
    "| define | GPIO | 신호 | 커넥터 | 부품 | 비고 |\n"
    "|---|---|---|---|---|---|\n"
    "| `SERIAL2_RX_PIN` | 39 | MP3 RX | J2-1 | DFPlayer | |\n"
    "| `PN532_SS` | 5 | PN532 CS | J5-4 | PN532 | |\n"
    "| - | 0 | 부트 버튼 | - | TTGO | 펌웨어 미사용 |\n"
    "\n"
    "## 전원 — 보드 입력\n"
    "\n"
    "| 입력 | 전압 | 커넥터 | 비고 |\n"
    "|---|---|---|---|\n"
    "| 외부 SMPS | 12 | J1 | |\n"
)


def make_repo(root: Path, *, device: str = "duct", header_name: str = "library_and_pin.h",
              header: str | None = HEADER, firmware_line: str | None = "firmware: current",
              pinmap: str | None = PINMAP, with_device: bool = True) -> None:
    if with_device:
        device_dir = root / "devices" / device
        device_dir.mkdir(parents=True)
        if header is not None:
            (device_dir / header_name).write_text(header, encoding="utf-8")
    board = root / "hardware" / device / "v1"
    board.mkdir(parents=True)
    if firmware_line is not None:
        (board / "README.md").write_text(firmware_line + "\n\n# 덕트 보드 v1\n", encoding="utf-8")
    if pinmap is not None:
        (board / "pinmap.md").write_text(pinmap, encoding="utf-8")


def problems(**kwargs) -> list[str]:
    with tempfile.TemporaryDirectory() as d:
        root = Path(d)
        make_repo(root, **kwargs)
        return collect_problems(root)


class ParsePinmapTest(unittest.TestCase):
    def test_reads_pin_table_only(self):
        self.assertEqual(parse_pinmap(PINMAP), {"SERIAL2_RX_PIN": 39, "PN532_SS": 5})

    def test_missing_pin_section(self):
        with self.assertRaisesRegex(ValueError, "## 핀"):
            parse_pinmap("# 핀맵\n\n## 전원 — 보드 입력\n")

    def test_section_without_table(self):
        with self.assertRaisesRegex(ValueError, "표가 없다"):
            parse_pinmap("## 핀\n\n## 전원 — 보드 입력\n")

    def test_non_numeric_gpio(self):
        text = PINMAP.replace("| `PN532_SS` | 5 |", "| `PN532_SS` | GPIO5 |")
        with self.assertRaisesRegex(ValueError, "PN532_SS"):
            parse_pinmap(text)

    def test_duplicate_define(self):
        text = PINMAP.replace("| - | 0 |", "| `PN532_SS` | 5 |")
        with self.assertRaisesRegex(ValueError, "두 번"):
            parse_pinmap(text)

    def test_empty_define_cell(self):
        text = PINMAP.replace("| - | 0 |", "|  | 0 |")
        with self.assertRaisesRegex(ValueError, "define 칸"):
            parse_pinmap(text)


class CollectProblemsTest(unittest.TestCase):
    def test_match_passes(self):
        # 주석 처리된 define, include guard, 숫자가 아닌 define, 괄호 값, '-' 행을 모두 포함한다
        self.assertEqual(problems(), [])

    def test_gpio_mismatch(self):
        found = problems(pinmap=PINMAP.replace("| `PN532_SS` | 5 |", "| `PN532_SS` | 15 |"))
        self.assertEqual(len(found), 1)
        self.assertIn("duct/v1", found[0])
        self.assertIn("PN532_SS", found[0])
        self.assertIn("GPIO가 다르다", found[0])

    def test_header_only(self):
        found = problems(header=HEADER.replace("#endif", "#define NEO_LINE 25\n#endif"))
        self.assertEqual(len(found), 1)
        self.assertIn("NEO_LINE", found[0])
        self.assertIn("library_and_pin.h에만", found[0])

    def test_pinmap_only(self):
        found = problems(header=HEADER.replace("#define PN532_SS                        (5)\n", ""))
        self.assertEqual(len(found), 1)
        self.assertIn("PN532_SS", found[0])
        self.assertIn("pinmap.md에만", found[0])

    def test_uppercase_header_filename(self):
        self.assertEqual(problems(header_name="Library_and_pin.h"), [])

    def test_unsupported_board_skipped(self):
        self.assertEqual(problems(firmware_line="firmware: unsupported", pinmap="엉망"), [])

    def test_hardware_without_device_skipped(self):
        self.assertEqual(problems(device="tagmachine", with_device=False, pinmap="엉망"), [])

    def test_missing_firmware_line(self):
        found = problems(firmware_line="# 덕트 보드 v1")
        self.assertEqual(len(found), 1)
        self.assertIn("firmware: current", found[0])

    def test_missing_readme(self):
        found = problems(firmware_line=None)
        self.assertEqual(len(found), 1)
        self.assertIn("README.md", found[0])

    def test_missing_pinmap(self):
        found = problems(pinmap=None)
        self.assertEqual(len(found), 1)
        self.assertIn("pinmap.md가 없다", found[0])

    def test_missing_header(self):
        found = problems(header=None)
        self.assertEqual(len(found), 1)
        self.assertIn("library_and_pin.h가 없다", found[0])

    def test_bad_pinmap_format_reported(self):
        found = problems(pinmap="# 핀맵\n")
        self.assertEqual(len(found), 1)
        self.assertIn("## 핀", found[0])

    def test_no_hardware_folder(self):
        with tempfile.TemporaryDirectory() as d:
            self.assertEqual(collect_problems(Path(d)), [])

    def test_template_folder_ignored(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            template = root / "hardware" / "_template"
            template.mkdir(parents=True)
            (template / "README.md").write_text("firmware: current\n", encoding="utf-8")
            (template / "pinmap.md").write_text("엉망", encoding="utf-8")
            self.assertEqual(collect_problems(root), [])

    def test_underscore_folder_with_subfolder_ignored(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            (root / "hardware" / "_template" / "source").mkdir(parents=True)
            self.assertEqual(collect_problems(root), [])


if __name__ == "__main__":
    unittest.main()
