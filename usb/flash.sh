#!/bin/sh
# HAS-Firmware USB install (Mac/Linux). Needs: python3 -m pip install esptool==4.8.1
set -eu
cd "$(dirname "$0")"
cat manifest.txt
echo
BACKUP="@BACKUP@"
PORT="${1:-}"
if [ -z "$PORT" ]; then
  printf 'Serial port (e.g. /dev/cu.usbserial-0001): '
  read -r PORT
fi
printf 'Type UPLOAD if the device and profile above are correct: '
read -r CONFIRM
[ "$CONFIRM" = "UPLOAD" ] || { echo "Cancelled."; exit 1; }
if [ "$BACKUP" = "yes" ]; then
  printf 'Backup name, letters digits and - only (e.g. store2-prison-main): '
  read -r NAME
  case "$NAME" in
    ''|*[!A-Za-z0-9_-]*) echo "Bad backup name. Nothing was written to the board."; exit 1 ;;
  esac
  if [ -e "backup-$NAME.bin" ]; then
    echo "backup-$NAME.bin already exists. Nothing was written to the board."
    echo "Keep that file, it may be the only rollback image. Use another name or move the file."
    exit 1
  fi
  python3 -m esptool --chip @CHIP@ --port "$PORT" --baud 460800 --before default_reset --after no_reset read_flash 0 0x400000 "backup-$NAME.bin"
  echo "Saved backup-$NAME.bin. Keep the FIRST backup made for this board: it is the rollback image."
fi
python3 -m esptool --chip @CHIP@ --port "$PORT" --baud 460800 --before default_reset --after hard_reset write_flash -z --flash_mode keep --flash_freq keep --flash_size keep @FLASH_ARGS@
echo "Done."
