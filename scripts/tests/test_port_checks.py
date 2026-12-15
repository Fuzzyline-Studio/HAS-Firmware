from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from port_checks import collect_problems  # noqa: E402

GOOD = {
    "x.h": '#define HAS_DEVICE "x"\nHAS2_Wifi has2wifi(HAS_SERVER);\nbool HandleOtaRequest(const char *state);\n',
    "x.ino": '#include "x.h"\nvoid setup() {\n  Serial.begin(115200);\n  PrintBootMarker();\n'
             '  has2wifi.Setup(HAS_WIFI_THEME);\n'
             '  has2wifi.Send((String)(const char *)my["device_name"], "esp_version", String(FIRMWARE_VER));\n}\n',
    "game.ino": 'void DataChange() {\n'
                '  if ((String)(const char *)my["device_state"] != (String)(const char *)cur["device_state"])\n'
                '  {\n'
                '    Serial.println("[DataChange] device_state");\n'
                '    if (HandleOtaRequest((const char *)my["device_state"])) {\n'
                '      // github (ota.ino)\n'
                '    }\n'
                '    else if ((String)(const char *)my["device_state"] == "activate") {\n'
                '    }\n'
                '  }\n}\n',
    "ota.ino": 'void PrintBootMarker() {\n'
               '  Serial.printf("[BOOT] profile=" HAS_PROFILE " fw=" HAS_STR(FIRMWARE_VER) " part=%s slot=%s\\n", a, b);\n}\n',
    "x_pio.cpp": '#if defined(PLATFORMIO)\n#include <Arduino.h>\n#include "x.ino"\n#include "game.ino"\n#include "ota.ino"\n#endif\n',
    "secrets.h.example": '#define HMAC_SECRET "CHANGE_THIS_TO_YOUR_SECRET"\n',
}


def problems_with(changes: dict) -> list[str]:
    with tempfile.TemporaryDirectory() as d:
        root = Path(d) / "x"
        root.mkdir()
        for name, text in {**GOOD, **changes}.items():
            if text is not None:
                (root / name).write_text(text, encoding="utf-8")
        return collect_problems(root, "x.ino", "x_pio.cpp")


class PortChecksTest(unittest.TestCase):
    def test_good_device(self):
        self.assertEqual(problems_with({}), [])

    def assertProblem(self, changes: dict, text: str):
        problems = problems_with(changes)
        self.assertTrue(any(text in p for p in problems), problems)

    def test_forbidden_legacy_code(self):
        cases = [('"https://raw.githubusercontent.com/Fuzzyline-HAS2/x/main/update.bin"', "raw.githubusercontent.com"),
                 ("ota.setPartitionUpdate(", "setPartitionUpdate"), ("#define PARTITION_VER 3", "PARTITION_VER"),
                 ("SecureOTA ota(", "SecureOTA ota"), ("ota.check();", "ota.check()")]
        for snippet, word in cases:
            with self.subTest(snippet):
                self.assertProblem({"extra.h": snippet + "\n"}, f"'{word}'")

    def test_wifi_rules(self):
        self.assertProblem({"x.h": GOOD["x.h"].replace("has2wifi(HAS_SERVER)", 'has2wifi("http://172.30.1.43")')},
                           "HAS2_Wifi has2wifi(HAS_SERVER)")
        self.assertProblem({"x.ino": GOOD["x.ino"] + '  // has2wifi.Setup("city");\n'}, '.Setup("')
        self.assertProblem({"x.ino": GOOD["x.ino"].replace("Setup(HAS_WIFI_THEME)", 'Setup("badland")')},
                           "has2wifi.Setup(HAS_WIFI_THEME)")

    def test_ota_branch(self):
        self.assertProblem({"game.ino": GOOD["game.ino"].replace("HandleOtaRequest", "Other")}, "HandleOtaRequest")
        moved = 'void Loop() {\n  if (HandleOtaRequest((const char *)my["device_state"])) {\n  }\n}\n'
        self.assertProblem({"game.ino": GOOD["game.ino"].replace("HandleOtaRequest", "Other") + moved}, "device_state 변경")
        self.assertProblem({"game.ino": GOOD["game.ino"] + 'else if (s == "github") {}\n'}, '"github"')

    def test_boot_marker_and_version(self):
        self.assertProblem({"x.ino": GOOD["x.ino"].replace("  PrintBootMarker();\n", "")}, "PrintBootMarker")
        self.assertProblem({"x.ino": GOOD["x.ino"].replace('"esp_version"', '"version"')}, "esp_version")
        self.assertProblem({"ota.ino": GOOD["ota.ino"].replace(" part=%s", "")}, "부팅 표식")
        self.assertProblem({"x.h": GOOD["x.h"].replace('"x"', '"y"')}, "HAS_DEVICE")

    def test_watchdog_off_during_ota(self):
        """loop를 워치독에 등록한 장치(제단)는 OTA 다운로드 동안 워치독에서 빼야 한다."""
        timer = 'void TimerInit() {\n  esp_task_wdt_add(NULL);\n}\n'
        self.assertProblem({"timer.ino": timer}, "워치독")
        ota = GOOD["ota.ino"] + 'bool HandleOtaRequest(const char *state) {\n  esp_task_wdt_delete(NULL);\n}\n'
        problems = problems_with({"timer.ino": timer, "ota.ino": ota})
        self.assertFalse(any("워치독" in p for p in problems), problems)

    def test_bundle_order(self):
        self.assertProblem({"x_pio.cpp": GOOD["x_pio.cpp"].replace('#include "game.ino"\n', "")}, "묶음")
        swapped = GOOD["x_pio.cpp"].replace('"game.ino"\n#include "ota.ino"', '"ota.ino"\n#include "game.ino"')
        self.assertProblem({"x_pio.cpp": swapped}, "묶음")

    def test_secrets_example(self):
        self.assertProblem({"secrets.h.example": None}, "secrets.h.example")


if __name__ == "__main__":
    unittest.main()
