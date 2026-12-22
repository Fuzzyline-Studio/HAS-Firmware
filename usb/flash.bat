@echo off
setlocal
cd /d "%~dp0"
setlocal EnableDelayedExpansion
echo ==== HAS-Firmware USB install ====
type manifest.txt
echo.
set "BACKUP=@BACKUP@"
set /p PORT=COM port (example COM3): 
if "%PORT%"=="" (
  echo No port given. Cancelled.
  exit /b 1
)
set /p CONFIRM=Type UPLOAD if the device and profile above are correct: 
if /I not "%CONFIRM%"=="UPLOAD" (
  echo Cancelled.
  exit /b 1
)
if /I "%BACKUP%"=="yes" (
  set "NAME="
  set /p NAME=Backup name, letters digits and - only, example store2-prison-main: 
  if "!NAME!"=="" (
    echo No name given. Cancelled.
    exit /b 1
  )
  set NAME | findstr /R /X /C:"NAME=[A-Za-z0-9_-]*" >nul
  if errorlevel 1 (
    echo Bad backup name. Use letters, digits and - only. Nothing was written to the board.
    pause
    exit /b 1
  )
  if exist "backup-!NAME!.bin" (
    echo backup-!NAME!.bin already exists. Nothing was written to the board.
    echo Keep that file, it may be the only rollback image. Use another name or move the file.
    pause
    exit /b 1
  )
  esptool.exe --chip @CHIP@ --port %PORT% --baud 460800 --before default_reset --after no_reset read_flash 0 0x400000 "backup-!NAME!.bin"
  if !errorlevel! neq 0 (
    echo Backup failed. Nothing was written to the board.
    echo Unplug, hold the BOOT button while plugging in, then run again.
    pause
    exit /b 1
  )
  set "SIZE="
  for %%F in ("backup-!NAME!.bin") do set "SIZE=%%~zF"
  if not "!SIZE!"=="4194304" (
    echo Backup file is missing or incomplete. Nothing was written to the board.
    pause
    exit /b 1
  )
  echo Saved backup-!NAME!.bin. Keep the FIRST backup made for this board: it is the rollback image.
)
esptool.exe --chip @CHIP@ --port %PORT% --baud 460800 --before default_reset --after hard_reset write_flash -z --flash_mode keep --flash_freq keep --flash_size keep @FLASH_ARGS@
if !errorlevel! neq 0 (
  echo Upload failed. Hold the BOOT button and try again.
  echo USB stick boards: unplug, hold BOOT while plugging in, then run again.
  pause
  exit /b 1
)
echo Done.
pause
