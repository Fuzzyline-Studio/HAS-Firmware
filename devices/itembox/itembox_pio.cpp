// PlatformIO용 묶음 파일. Arduino IDE처럼 메인 .ino 다음에 나머지 .ino를 이름순(ASCII)으로 이어 붙인다.
// Arduino IDE의 자동 함수 선언이 없으므로 함수 선언은 itembox.h 끝에 둔다.
#if defined(PLATFORMIO)
#include <Arduino.h>
#include "itembox.ino"
#include "Game_system.ino"
#include "Telnet.ino"
#include "Wifi.ino"
#include "ble_advertiser.ino"
#include "encoder.ino"
#include "motor.ino"
#include "neopixel.ino"
#include "nextion.ino"
#include "ota.ino"
#include "rfid.ino"
#include "timer.ino"
#endif
