#include <HAS2_Wifi.h>
#include <nvs_flash.h>

/**
 * @file Done_Generator_code.ino
 * @author 김병준 (you@domain.com)
 * @brief
 * @version 1.0
 * @date 2022-11-29
 *
 * @copyright Copyright (c) 2022
 *
 */

#include "generator.h"

void setup() {
    Serial.begin(115200);
    PrintBootMarker();
    NeopixelInit();
    RfidInit();
    MotorInit();
    EncoderInit();
    NextionInit();
    TimerInit();
    nvs_flash_erase();
    nvs_flash_init();
    has2wifi.Setup(HAS_WIFI_THEME);
    has2wifi.Send((String)(const char*)my["device_name"], "esp_version", String(FIRMWARE_VER));
    ptrCurrentMode = WaitFunc;
    ptrRfidMode = WaitFunc;
    DataChanged();
}
void loop() {
    EncoderLoop();
    ptrCurrentMode();
    TimerRun();
}
