from __future__ import annotations

import contextlib
import io
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from check_display_contract import collect_problems, contract_keys, draft, firmware_keys, main  # noqa: E402

CODE = (
    '#include "altar.h"\n'
    'void a() {\n'
    '    sendCommand("page pgReady");\n'
    '    nxSend("page pgWin"); // 끝 주석\n'
    '    // sendCommand("page pgOld");\n'
    '    /* sendCommand("page pgBlock");\n'
    '       여러 줄 주석 */\n'
    '    cmd = "page E" + command.substring(5);\n'
    '    cmd = "pgChipCount.vMaxChip.val=" + (String)n;\n'
    '    sendCommand("tBattery0.en=1");\n'
    '    NextionGetNum("get pgSetting.vLanguage.val");\n'
    '    if (*nextion_string == "test") {}\n'
    '    Serial.println("hello world");\n'
    '    url = "http://x/y";\n'
    '}\n'
)

CONTRACT = (
    "# altar 화면 명령\n\n"
    "## page\n\n"
    "| 키 | 보내는 곳 | 언제 |\n|---|---|---|\n"
    "| `page pgReady` | devices/altar/a.ino:3 | 대기 |\n"
    "| `page pgWin` | devices/altar/a.ino:4 | |\n\n"
    "## 컴포넌트\n\n"
    "| 키 | 보내는 곳 | 뜻 |\n|---|---|---|\n"
    "| `pgChipCount.vMaxChip.val=` | devices/altar/a.ino:9 | |\n"
    "| `tBattery0.en=` | devices/altar/a.ino:10 | |\n"
    "| (동적) | devices/altar/a.ino:8 | `\"page E\" + …` |\n\n"
    "## 받는 메시지\n\n"
    "| 키 | 받는 곳 | 뜻 |\n|---|---|---|\n"
    "| `get pgSetting.vLanguage.val` | devices/altar/a.ino:11 | |\n"
    "| `recv test` | devices/altar/a.ino:12 | |\n"
)

ALL_KEYS = {
    "page pgReady", "page pgWin", "pgChipCount.vMaxChip.val=", "tBattery0.en=",
    "get pgSetting.vLanguage.val", "recv test",
}


def make_repo(root: Path, *, code: str = CODE, contract: str | None = CONTRACT, device: str = "altar") -> None:
    d = root / "devices" / device
    d.mkdir(parents=True)
    (d / "a.ino").write_text(code, encoding="utf-8")
    (d / "tests").mkdir()
    (d / "tests" / "host_tests.cpp").write_text('sendCommand("page pgTestOnly");\n', encoding="utf-8")
    if contract is not None:
        c = root / "display" / device
        c.mkdir(parents=True)
        (c / "contract.md").write_text(contract, encoding="utf-8")


class FirmwareKeysTest(unittest.TestCase):
    def test_extracts_keys_and_locations(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_repo(Path(tmp))
            keys = firmware_keys(Path(tmp) / "devices" / "altar")
        self.assertEqual(set(keys), ALL_KEYS)
        self.assertEqual(keys["page pgReady"], ["a.ino:3"])


class ContractKeysTest(unittest.TestCase):
    def test_reads_first_cell_keys(self):
        self.assertEqual(contract_keys(CONTRACT), ALL_KEYS)


class CollectProblemsTest(unittest.TestCase):
    def test_match_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_repo(Path(tmp))
            self.assertEqual(collect_problems(Path(tmp)), [])

    def test_missing_row_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_repo(Path(tmp), contract=CONTRACT.replace("| `page pgWin` | devices/altar/a.ino:4 | |\n", ""))
            problems = collect_problems(Path(tmp))
        self.assertEqual(problems, ["altar: `page pgWin`가 펌웨어(a.ino:4)에만 있다"])

    def test_extra_row_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_repo(Path(tmp), contract=CONTRACT + "| `page pgGone` | x | |\n")
            problems = collect_problems(Path(tmp))
        self.assertEqual(problems, ["altar: `page pgGone`가 contract.md에만 있다"])

    def test_missing_contract_fails_when_firmware_talks_to_nextion(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_repo(Path(tmp), contract=None)
            problems = collect_problems(Path(tmp))
        self.assertEqual(problems, ["altar: 펌웨어가 Nextion 명령을 보내는데 display/altar/contract.md가 없다"])

    def test_device_without_nextion_needs_no_contract(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_repo(Path(tmp), code='void a() { Serial.println("x"); }\n', contract=None, device="duct")
            self.assertEqual(collect_problems(Path(tmp)), [])

    def test_contract_without_firmware_is_skipped(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_repo(Path(tmp))
            g = Path(tmp) / "display" / "glove"
            g.mkdir()
            (g / "contract.md").write_text("# glove\n\n펌웨어 없음, 검사 제외\n", encoding="utf-8")
            self.assertEqual(collect_problems(Path(tmp)), [])

    def test_shifted_line_fails_with_new_location(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_repo(Path(tmp), code="\n" + CODE)
            problems = collect_problems(Path(tmp))
        self.assertIn("altar: `page pgReady` 위치가 표와 다르다 (펌웨어 devices/altar/a.ino:4)", problems)

    def test_extra_hand_written_location_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_repo(Path(tmp), contract=CONTRACT.replace(
                "devices/altar/a.ino:3", "devices/altar/a.ino:3, devices/altar/b.ino:9"))
            self.assertEqual(collect_problems(Path(tmp)), [])


class DraftTest(unittest.TestCase):
    def test_draft_has_keys_and_locations(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_repo(Path(tmp))
            out = draft(Path(tmp), "altar")
        self.assertIn("| `page pgReady` | devices/altar/a.ino:3 |", out)

    def test_draft_without_device_exits_2(self):
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            code = main(["x", "--draft"])
        self.assertEqual(code, 2)
        self.assertIn("--draft", buf.getvalue())


if __name__ == "__main__":
    unittest.main()
