#!/usr/bin/env python3
"""보드 시리얼에 한 글자 명령을 보내고 출력을 듣는다. PlatformIO 파이썬(pyserial 포함)으로 실행한다.

  ~/.platformio/penv/bin/python tools/partition_spike/send.py --port /dev/cu.usbserial-XXXX r
  ~/.platformio/penv/bin/python tools/partition_spike/send.py --port … --listen 120 > qa.log   # 명령 없이 듣기
"""
import argparse
import codecs
import sys
import time

import serial


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--port", required=True)
    parser.add_argument("--listen", type=float, default=3.0, help="듣는 시간(초)")
    parser.add_argument("command", nargs="?", default="")
    args = parser.parse_args()
    s = serial.Serial()
    s.port, s.baudrate, s.timeout = args.port, 115200, 0.2
    s.dtr = False   # 포트를 열 때 보드가 재부팅되지 않게 (열기 전에 정한다)
    s.rts = False
    s.open()
    decoder = codecs.getincrementaldecoder("utf-8")(errors="replace")   # 청크 경계에 걸린 한글을 이어 붙인다
    try:
        time.sleep(0.2)
        s.reset_input_buffer()
        if args.command:
            s.write(args.command.encode("ascii"))
        end = time.time() + args.listen
        while time.time() < end:
            data = s.read(256)
            if data:
                sys.stdout.write(decoder.decode(data))
                sys.stdout.flush()
    finally:
        s.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
