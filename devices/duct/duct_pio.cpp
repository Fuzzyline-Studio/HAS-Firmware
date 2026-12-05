// PlatformIO와 호스트 테스트용 묶음 파일.
// Arduino IDE처럼 메인 .ino 다음에 나머지 .ino를 이름순으로 이어 붙인다.
// Arduino IDE의 자동 함수 선언이 없으므로, 함수 선언은 duct.h에 둔다.
#if defined(PLATFORMIO) || defined(HAS_HOST_TEST)
#include <Arduino.h>
#include "duct.ino"
#include "duct_function.ino"
#include "game_state.ino"
#include "ota.ino"
#include "sensor.ino"
#include "timer.ino"
#endif
