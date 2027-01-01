from __future__ import annotations

import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from firmware_targets import REPO  # noqa: E402

LIB = REPO / "libraries" / "HAS2_Wifi"


def function_body(source: str, signature: str) -> str:
    start = source.index(signature)
    open_brace = source.index("{", start)
    depth = 0
    for i in range(open_brace, len(source)):
        if source[i] == "{":
            depth += 1
        elif source[i] == "}":
            depth -= 1
            if depth == 0:
                return source[open_brace:i + 1]
    raise AssertionError(f"{signature} 본문 끝을 못 찾음")


class Has2WifiTest(unittest.TestCase):
    def test_connect_theme_is_public(self):
        header = (LIB / "HAS2_Wifi.h").read_text(encoding="utf-8")
        public = header.split("public:", 1)[1]
        self.assertRegex(public, r"bool\s+ConnectTheme\(String theme\);")

    def test_connect_theme_never_restarts_or_calls_server(self):
        body = function_body((LIB / "ConnectTheme.cpp").read_text(encoding="utf-8"), "bool HAS2_Wifi::ConnectTheme(String theme)")
        self.assertNotIn("ESP.restart", body)
        self.assertNotIn("ReceiveMine", body)
        self.assertNotIn("HttpRequest", body)
        self.assertIn("TryConnectOrdered()", body)
        library = (LIB / "HAS2_Wifi.cpp").read_text(encoding="utf-8")
        for helper in ("bool HAS2_Wifi::TryConnectSaved()", "bool HAS2_Wifi::TryConnectOrdered()"):
            self.assertNotIn("ESP.restart", function_body(library, helper))

    def test_connect_still_restarts_for_existing_devices(self):
        # 덕트가 쓰는 기존 Connect 동작은 그대로다
        body = function_body((LIB / "HAS2_Wifi.cpp").read_text(encoding="utf-8"), "void HAS2_Wifi::Connect(String theme)")
        self.assertIn("ESP.restart", body)
        self.assertTrue(re.search(r"_theme\s*=\s*theme", body))


if __name__ == "__main__":
    unittest.main()
