from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from lib_versions import LIBRARIES, TABLES, read_rows, tree_sha256  # noqa: E402


class TreeHashTest(unittest.TestCase):
    def test_hash_changes_with_content_and_path(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            (root / "a.h").write_bytes(b"int a;\n")
            first = tree_sha256(root)
            (root / "a.h").write_bytes(b"int a; \n")
            self.assertNotEqual(first, tree_sha256(root))
            (root / "a.h").write_bytes(b"int a;\n")
            self.assertEqual(first, tree_sha256(root))
            (root / "a.h").rename(root / "b.h")
            self.assertNotEqual(first, tree_sha256(root))

    def test_ds_store_is_ignored(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            (root / "a.h").write_bytes(b"x")
            before = tree_sha256(root)
            (root / ".DS_Store").write_bytes(b"junk")
            self.assertEqual(before, tree_sha256(root))


class LibrariesTest(unittest.TestCase):
    def test_every_library_folder_is_listed(self):
        for folder, table in TABLES:
            with self.subTest(folder.name):
                names = sorted(p.name for p in folder.iterdir() if p.is_dir())
                self.assertEqual(names, sorted(row["폴더"] for row in read_rows(table)))

    def test_rows_are_well_formed(self):
        for folder, table in TABLES:
            for row in read_rows(table):
                with self.subTest(f"{folder.name}/{row['폴더']}"):
                    self.assertIn(row["수정"], ("예", "아니오"))
                    self.assertIn(row["관리"], ("우리", "외부"))
                    self.assertRegex(row["tree-sha256"], r"^[0-9a-f]{64}$")

    def test_external_libraries_match_recorded_hash(self):
        for folder, table in TABLES:
            for row in read_rows(table):
                if row["관리"] != "외부":
                    continue
                with self.subTest(f"{folder.name}/{row['폴더']}"):
                    self.assertEqual(
                        tree_sha256(folder / row["폴더"]), row["tree-sha256"],
                        "외부 라이브러리가 바뀌었다. 고친 것이면 VERSIONS.md 수정 기록을 남기고 "
                        "python3 scripts/lib_versions.py --write 로 해시를 갱신한다.")

    def test_pinned_versions_stay_out_of_library_search_path(self):
        # PlatformIO는 libraries/만 찾는다(lib_extra_dirs). 고정 버전 사본이 libraries/에 들어가면
        # 같은 헤더를 가진 라이브러리가 둘이 되어 덕트 빌드가 바뀔 수 있다.
        pinned = {p.name for p in TABLES[1][0].iterdir() if p.is_dir()}
        self.assertFalse(pinned & {p.name for p in LIBRARIES.iterdir() if p.is_dir()})


if __name__ == "__main__":
    unittest.main()
