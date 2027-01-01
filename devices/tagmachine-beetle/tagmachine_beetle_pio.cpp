// PlatformIO용 묶음 파일. 메인 .ino 다음에 나머지 .ino를 이름순으로 이어 붙인다.
// Arduino IDE의 자동 함수 선언이 없으므로, 함수 선언은 tagmachine_beetle.h에 둔다.
#if defined(PLATFORMIO)
#include <Arduino.h>
#include "tagmachine_beetle.ino"
#include "link.ino"
#include "ota.ino"
#include "rfid.ino"
#endif
