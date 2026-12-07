from __future__ import annotations

import json
import sys
import threading
import unittest
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools"))

from mock_store_server import StoreState, make_server  # noqa: E402

MAC = "AA:BB:CC:DD:EE:FF"


class MockStoreServerTest(unittest.TestCase):
    def start(self, echo_own_sends: bool = False):
        self.state = StoreState(device_name="DT_TEST", echo_own_sends=echo_own_sends)
        self.server = make_server("127.0.0.1", 0, self.state, quiet=True)
        self.port = self.server.server_address[1]
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.server.shutdown)

    def get(self, path: str) -> str:
        with urllib.request.urlopen(f"http://127.0.0.1:{self.port}{path}", timeout=5) as response:
            return response.read().decode("utf-8")

    def device(self, request: str, **params) -> str:
        query = "&".join([f"request={request}", "table=device"] + [f"{k}={v}" for k, v in params.items()])
        return self.get(f"/has2.php?{query}")

    def test_receive_mine_registers_device_with_defaults(self):
        self.start()
        my = json.loads(self.device("ReceiveMine", mac=MAC))
        self.assertEqual(my["device_name"], "DT_TEST")
        self.assertEqual(my["device_state"], "setting")
        self.assertEqual(my["game_state"], "setting")

    def test_loop_flag_raised_by_control_then_cleared(self):
        self.start()
        self.device("ReceiveMine", mac=MAC)
        self.assertEqual(json.loads(self.device("Loop", mac=MAC))["shift_machine"], 0)
        self.get("/control/set?column=device_state&value=github_dev")
        self.assertEqual(json.loads(self.device("Loop", mac=MAC))["shift_machine"], 1)
        self.assertEqual(json.loads(self.device("Loop", mac=MAC))["shift_machine"], 0)
        self.assertEqual(json.loads(self.device("ReceiveMine", mac=MAC))["device_state"], "github_dev")

    def test_send_updates_value_and_is_logged(self):
        self.start()
        self.device("ReceiveMine", mac=MAC)
        self.device("Send", key="DT_TEST", column="device_state", value="ota_error")
        state = json.loads(self.get("/control/state"))
        self.assertEqual(state["devices"][MAC]["device_state"], "ota_error")
        self.assertEqual(state["sends"][-1]["value"], "ota_error")
        # 기본값: 장치 자신의 보고로는 Loop 표시가 올라가지 않는다(가장 까다로운 서버 동작)
        self.assertEqual(json.loads(self.device("Loop", mac=MAC))["shift_machine"], 0)

    def test_echo_own_sends_option_raises_flag(self):
        self.start(echo_own_sends=True)
        self.device("ReceiveMine", mac=MAC)
        self.device("Send", key="DT_TEST", column="device_state", value="setting")
        self.assertEqual(json.loads(self.device("Loop", mac=MAC))["shift_machine"], 1)

    def test_receive_card_returns_role(self):
        self.start()
        self.assertEqual(json.loads(self.device("Receive", key="G1P1"))["role"], "player")


if __name__ == "__main__":
    unittest.main()
