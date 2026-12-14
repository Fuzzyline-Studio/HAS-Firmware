@echo off
setlocal
cd /d "%~dp0"
echo ==== HAS-Firmware USB install ====
type manifest.txt
echo.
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
esptool.exe --chip @CHIP@ --port %PORT% --baud 460800 --before default_reset --after hard_reset write_flash -z --flash_mode keep --flash_freq keep --flash_size keep @FLASH_ARGS@
if errorlevel 1 (
  echo Upload failed. Hold the BOOT button and try again.
  echo USB stick boards: unplug, hold BOOT while plugging in, then run again.
  pause
  exit /b 1
)
echo Done.
pause
