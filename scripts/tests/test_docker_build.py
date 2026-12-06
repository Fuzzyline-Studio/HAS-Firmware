from __future__ import annotations

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import docker_build  # noqa: E402
from firmware_targets import REPO  # noqa: E402


class DockerBuildTest(unittest.TestCase):
    def test_command_shape(self):
        env = {"SOURCE_DATE_EPOCH": "1700000000", "PLATFORMIO_BUILD_FLAGS": "-D X=1", "HMAC_SECRET": "x"}
        cmd = docker_build.docker_command("img@sha256:abc", ["python", "scripts/build.py"], env, "Darwin", None)
        self.assertEqual(cmd[:4], ["docker", "run", "--rm", "--platform"])
        self.assertIn("linux/amd64", cmd)
        self.assertIn("--network", cmd)
        self.assertEqual(cmd[cmd.index("--network") + 1], "none")
        self.assertIn(f"type=bind,source={REPO},target=/work", cmd)
        self.assertIn("SOURCE_DATE_EPOCH=1700000000", cmd)
        self.assertFalse(any("PLATFORMIO_BUILD_FLAGS" in part for part in cmd), "버전 플래그는 build.py가 넣는다")
        self.assertFalse(any("HMAC_SECRET" in part for part in cmd), "키는 컨테이너로 넘기지 않는다")
        self.assertNotIn("--user", cmd)
        self.assertEqual(cmd[-3:], ["img@sha256:abc", "python", "scripts/build.py"])

    def test_linux_runs_as_root_then_returns_ownership(self):
        # PlatformIO가 /opt/platformio 안 root 소유 파일의 시각·권한을 바꾸므로 컨테이너는 root로 돈다.
        # 끝나면 만든 파일을 호출한 사용자에게 돌려준다.
        cmd = docker_build.docker_command("img", ["python", "scripts/build.py"], {}, "Linux", "1000:1000")
        self.assertNotIn("--user", cmd)
        self.assertIn("HAS_UID_GID=1000:1000", cmd)
        image_at = cmd.index("img")
        self.assertLess(cmd.index("HAS_UID_GID=1000:1000"), image_at, "환경변수는 이미지 이름 앞에 와야 한다")
        self.assertEqual(cmd[image_at + 1:image_at + 3], ["sh", "-c"])
        self.assertIn("chown -R", cmd[image_at + 3])
        self.assertEqual(cmd[-2:], ["python", "scripts/build.py"])

    def test_image_override(self):
        self.assertEqual(docker_build.read_image({"HAS_BUILDER_IMAGE": "local:tag"}), "local:tag")

    def test_epoch_from_env(self):
        self.assertEqual(docker_build.source_date_epoch({"SOURCE_DATE_EPOCH": "42"}), "42")


if __name__ == "__main__":
    unittest.main()
