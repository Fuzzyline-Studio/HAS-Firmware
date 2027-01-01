from __future__ import annotations

import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from firmware_targets import DEVICES, REPO  # noqa: E402

DEVICE_OPTIONS = re.compile(r"\n\s+device:\n(?:\s+\w+:.*\n)*?\s+options: \[([^\]]*)\]")


class WorkflowsTest(unittest.TestCase):
    def test_all_devices_registered(self):
        self.assertEqual(sorted(DEVICES), ["altar", "ble-beacon", "duct", "generator", "glove", "glove-beetle", "itembox", "subaltar", "tagmachine-beetle"])

    def test_wave2_floors_and_tables(self):
        floors = {"altar": 27, "itembox": 34, "generator": 11, "subaltar": 24}   # 옛 채널 최신 (설계 8절)
        for name, floor in floors.items():
            device = DEVICES[name]
            with self.subTest(name):
                self.assertEqual(device.version_floor, floor)
                self.assertEqual(device.profiles, ("store2-badland", "store2-city", "store3-error"))
                self.assertEqual((device.app_slot_bytes, device.bridge_slot_bytes), (0x1E0000, 0x140000))
                self.assertEqual(device.partition_csv, "partitions/min_spiffs.csv")

    def test_device_choices_match_devices(self):
        for name in ("release.yml", "promote.yml"):
            text = (REPO / ".github" / "workflows" / name).read_text(encoding="utf-8")
            match = DEVICE_OPTIONS.search(text)
            with self.subTest(name):
                self.assertIsNotNone(match)
                self.assertEqual(sorted(o.strip() for o in match.group(1).split(",")), sorted(DEVICES))

    def test_release_triggers_on_shared_wave2_libraries(self):
        text = (REPO / ".github" / "workflows" / "release.yml").read_text(encoding="utf-8")
        for path in ("devices/**", "libraries/HASProfile/**", "libraries/HASOta/**", "libraries/HASPartition/**"):
            with self.subTest(path):
                self.assertIn(f"'{path}'", text.split("workflow_dispatch:")[0])

    def test_promote_shows_what_it_applies_before_approval(self):
        # 승인 화면에서 무엇을 올리는지 보이게: 실행 제목, 승인 전 요약 작업, 변경 목록용 git 기록
        text = (REPO / ".github" / "workflows" / "promote.yml").read_text(encoding="utf-8")
        run_name = next(line for line in text.splitlines() if line.startswith("run-name:"))
        for key in ("inputs.device", "inputs.version", "inputs.channel", "inputs.profiles"):
            with self.subTest(key):
                self.assertIn(key, run_name)
        preview, promote = text.split("\n  promote:\n")
        self.assertIn("--preview", preview)
        self.assertIn('>> "$GITHUB_STEP_SUMMARY"', preview)
        self.assertNotIn("environment:", preview)
        self.assertIn("needs: preview", promote)
        self.assertIn("environment:", promote)
        self.assertEqual(text.count("fetch-depth: 0"), text.count("uses: actions/checkout@v4"))

    def test_ci_runs_shared_library_tests(self):
        text = (REPO / ".github" / "workflows" / "ci.yml").read_text(encoding="utf-8")
        self.assertIn("libraries/*/tests/run_tests.py", text)

    def test_ci_runs_pinmap_check(self):
        text = (REPO / ".github" / "workflows" / "ci.yml").read_text(encoding="utf-8")
        self.assertIn("python3 scripts/check_pinmap.py", text)

    def test_hardware_files_are_binary(self):
        text = (REPO / ".gitattributes").read_text(encoding="utf-8")
        for pattern in ("*.epro binary", "*.pdf binary", "*.zip binary"):
            with self.subTest(pattern):
                self.assertIn(pattern, text.splitlines())

    def test_checkouts_skip_display(self):
        # display/ 바이너리(약 840MB)를 CI가 받지 않는다. 대응표만 받는다 (디스플레이 설계 9절)
        for name in ("ci.yml", "release.yml", "promote.yml", "builder-image.yml"):
            text = (REPO / ".github" / "workflows" / name).read_text(encoding="utf-8")
            checkouts = text.count("uses: actions/checkout@v4")
            with self.subTest(name):
                self.assertGreater(checkouts, 0)
                self.assertEqual(text.count("filter: blob:none"), checkouts)
                self.assertEqual(text.count("sparse-checkout-cone-mode: false"), checkouts)
                self.assertEqual(text.count("!/display/"), checkouts)
                self.assertEqual(text.count("/display/*/contract.md"), checkouts)
                self.assertEqual(text.count("/display/*/sound.md"), checkouts)

    def test_display_files_are_binary(self):
        text = (REPO / ".gitattributes").read_text(encoding="utf-8")
        for ext in ("HMI", "hmi", "tft", "zi", "gmov", "wav", "otf", "ttf", "jpg", "jpeg", "png", "gif"):
            with self.subTest(ext):
                self.assertIn(f"*.{ext} binary", text.splitlines())

    def test_ci_runs_display_contract_check(self):
        text = (REPO / ".github" / "workflows" / "ci.yml").read_text(encoding="utf-8")
        self.assertIn("python3 scripts/check_display_contract.py", text)


if __name__ == "__main__":
    unittest.main()
