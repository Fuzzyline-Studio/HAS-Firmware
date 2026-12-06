#!/bin/sh
# HAS-Firmware USB install (Mac/Linux). Needs: python3 -m pip install esptool==4.8.1
set -eu
cd "$(dirname "$0")"
cat manifest.txt
echo
PORT="${1:-}"
if [ -z "$PORT" ]; then
  printf 'Serial port (e.g. /dev/cu.usbserial-0001): '
  read -r PORT
fi
printf 'Type UPLOAD if the device and profile above are correct: '
read -r CONFIRM
[ "$CONFIRM" = "UPLOAD" ] || { echo "Cancelled."; exit 1; }
python3 -m esptool --chip esp32 --port "$PORT" --baud 460800 --before default_reset --after hard_reset write_flash -z --flash_mode keep --flash_freq keep --flash_size keep 0x1000 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x10000 firmware.bin
echo "Done."
