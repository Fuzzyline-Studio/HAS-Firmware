from __future__ import annotations

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from write_secrets import PLACEHOLDER, render  # noqa: E402


class WriteSecretsTest(unittest.TestCase):
    def test_render(self):
        text = render("abc123!@#")
        self.assertIn('#define HMAC_SECRET "abc123!@#"', text)
        self.assertTrue(text.startswith("#ifndef SECRETS_H"))

    def test_rejects_unsafe_values(self):
        for bad in ("", 'a"b', "a\\b", "한글", "tab\tkey"):
            with self.subTest(bad):
                with self.assertRaises(ValueError):
                    render(bad)

    def test_placeholder_constant(self):
        self.assertEqual(PLACEHOLDER, "CHANGE_THIS_TO_YOUR_SECRET")


if __name__ == "__main__":
    unittest.main()
