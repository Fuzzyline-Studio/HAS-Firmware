from __future__ import annotations

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from next_version import next_version  # noqa: E402


class NextVersionTest(unittest.TestCase):
    def test_first_release_uses_floor(self):
        self.assertEqual(next_version([], "duct", 33), 34)

    def test_max_plus_one_ignores_other_tags(self):
        tags = ["duct-v34", "duct-v35", "duct-dev", "duct-prd", "other-v99", "duct-v036", "duct-v35x"]
        self.assertEqual(next_version(tags, "duct", 33), 36)

    def test_floor_wins_when_higher(self):
        self.assertEqual(next_version(["duct-v10"], "duct", 33), 34)


if __name__ == "__main__":
    unittest.main()
