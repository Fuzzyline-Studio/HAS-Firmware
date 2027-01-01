// PlatformIO용 묶음 파일. 메인 .ino 다음에 나머지 .ino를 이름순으로 이어 붙인다.
// Arduino IDE의 자동 함수 선언이 없으므로, 함수 선언은 glove.h에 둔다.
#include <Arduino.h>
#include "glove.ino"
#include "debug.ino"
#include "display.ino"
#include "game_state.ino"
#include "nextion_tft_upload.ino"
#include "ota.ino"
#include "sensor.ino"
#include "timer.ino"
#include "wifi_lowrate.ino"
