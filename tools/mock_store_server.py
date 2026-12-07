#!/usr/bin/env python3
"""매장 서버(has2.php)를 흉내 내는 시험용 서버. 사무실·QA 공간에서 매장 없이 장치를 시험한다.

  python3 tools/mock_store_server.py                     # 0.0.0.0:80, 장치 이름 DT_TEST
  python3 tools/mock_store_server.py --echo-own-sends    # 장치 자신의 보고에도 Loop 표시를 올림

장치가 보내는 요청 (HAS2_Wifi):
  /has2.php?request=ReceiveMine&mac=…        → 그 장치의 행(JSON). 처음 보는 MAC이면 기본값으로 등록
  /has2.php?request=Loop&mac=…               → {"shift_machine": 0|1, "watchdog": 0, "selected_language": …}
  /has2.php?request=Send&key=이름&column=…&value=…   → 값 변경
  /has2.php?request=Receive&key=카드             → 카드 주인 정보(JSON)
  /has2.php?request=Situation&…                → 기록만

시험 조종 (사람·스크립트용):
  /control/set?column=device_state&value=github_dev   [&name=장치이름]  → 값을 바꾸고 Loop 표시를 올린다
  /control/state                                    → 모든 장치 행과 최근 Send 기록

장치 펌웨어는 서버 주소를 172.30.1.43(badland 계열) 또는 .44(city)로 쓰므로, 이 서버를 돌리는 PC의
IP를 그 주소로 고정한다. 자세한 준비는 docs/qa-space.md.
"""
from __future__ import annotations

import argparse
import json
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

DEFAULT_ROW = {
    "device_state": "setting",
    "game_state": "setting",
    "manage_state": "",
    "brightness": 50,
    "cool_time": 30,
    "cool_time_add": 30,
    "tag_player": "",
    "esp_version": "",
}


class StoreState:
    """장치 행과 Loop 표시를 메모리에 둔다. 여러 요청이 동시에 올 수 있어 잠금을 쓴다."""

    def __init__(self, device_name: str = "DT_TEST", echo_own_sends: bool = False, language: str = "KO"):
        self.device_name = device_name
        self.echo_own_sends = echo_own_sends
        self.language = language
        self.devices: dict = {}      # mac → 행
        self.pending: set = set()    # Loop 표시를 올린 mac
        self.sends: list = []        # 최근 Send 기록
        self.lock = threading.Lock()

    def _mac_by_name(self, name: str) -> str | None:
        for mac, row in self.devices.items():
            if row.get("device_name") == name:
                return mac
        return None

    def receive_mine(self, mac: str) -> dict:
        with self.lock:
            if mac not in self.devices:
                name = self.device_name if not self.devices else f"{self.device_name}{len(self.devices) + 1}"
                self.devices[mac] = dict(DEFAULT_ROW, device_name=name)
            return dict(self.devices[mac])

    def loop(self, mac: str) -> dict:
        with self.lock:
            raised = mac in self.pending
            self.pending.discard(mac)
        return {"shift_machine": 1 if raised else 0, "watchdog": 0, "selected_language": self.language}

    def send(self, name: str, column: str, value: str) -> None:
        with self.lock:
            self.sends.append({"time": time.strftime("%H:%M:%S"), "key": name, "column": column, "value": value})
            del self.sends[:-200]
            mac = self._mac_by_name(name)
            if mac is not None:
                self.devices[mac][column] = value
                if self.echo_own_sends:
                    self.pending.add(mac)

    def control_set(self, column: str, value: str, name: str | None = None) -> list:
        with self.lock:
            macs = [self._mac_by_name(name)] if name else list(self.devices)
            changed = []
            for mac in macs:
                if mac is None:
                    continue
                self.devices[mac][column] = value
                self.pending.add(mac)
                changed.append(self.devices[mac]["device_name"])
            return changed

    def snapshot(self) -> dict:
        with self.lock:
            return {"devices": json.loads(json.dumps(self.devices)), "sends": list(self.sends)}


def make_server(host: str, port: int, state: StoreState, quiet: bool = False) -> ThreadingHTTPServer:
    class Handler(BaseHTTPRequestHandler):
        def _reply(self, body, content_type: str = "application/json") -> None:
            data = body.encode("utf-8") if isinstance(body, str) else json.dumps(body, ensure_ascii=False).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", f"{content_type}; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def do_GET(self):  # noqa: N802 (http.server 규칙)
            url = urlparse(self.path)
            q = {k: v[0] for k, v in parse_qs(url.query, keep_blank_values=True).items()}
            if url.path == "/has2.php":
                request = q.get("request", "")
                if request == "ReceiveMine":
                    return self._reply(state.receive_mine(q.get("mac", "")))
                if request == "Loop":
                    return self._reply(state.loop(q.get("mac", "")))
                if request == "Send":
                    state.send(q.get("key", ""), q.get("column", ""), q.get("value", ""))
                    return self._reply("ok", "text/plain")
                if request == "Receive":
                    return self._reply({"device_name": q.get("key", ""), "role": "player"})
                return self._reply("ok", "text/plain")
            if url.path == "/control/set":
                changed = state.control_set(q.get("column", "device_state"), q.get("value", ""), q.get("name"))
                return self._reply({"changed": changed})
            if url.path == "/control/state":
                return self._reply(state.snapshot())
            self.send_error(404)

        def log_message(self, fmt, *args):
            if not quiet and "request=Loop" not in (args[0] if args else ""):
                sys.stdout.write(f"[{time.strftime('%H:%M:%S')}] {self.client_address[0]} {fmt % args}\n")
                sys.stdout.flush()

    return ThreadingHTTPServer((host, port), Handler)


def main(argv: list | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--host", default="0.0.0.0")
    parser.add_argument("--port", type=int, default=80)
    parser.add_argument("--device-name", default="DT_TEST")
    parser.add_argument("--echo-own-sends", action="store_true",
                        help="장치가 보낸 값에도 Loop 표시를 올린다(실제 서버가 그렇게 동작한다면)")
    args = parser.parse_args(argv)
    state = StoreState(args.device_name, args.echo_own_sends)
    server = make_server(args.host, args.port, state)
    print(f"시험 서버: http://{args.host}:{args.port}/has2.php  (조종: /control/set, /control/state)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
