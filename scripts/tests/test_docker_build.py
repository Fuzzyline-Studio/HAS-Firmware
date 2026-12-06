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

    def test_linux_runs_as_caller(self):
        cmd = docker_build.docker_command("img", ["true"], {}, "Linux", "1000:1000")
        self.assertEqual(cmd[cmd.index("--user") + 1], "1000:1000")

    def test_image_override(self):
        self.assertEqual(docker_build.read_image({"HAS_BUILDER_IMAGE": "local:tag"}), "local:tag")

    def test_epoch_from_env(self):
        self.assertEqual(docker_build.source_date_epoch({"SOURCE_DATE_EPOCH": "42"}), "42")


if __name__ == "__main__":
    unittest.main()
