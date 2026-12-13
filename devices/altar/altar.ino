/**
 * @file updated_temple.ino
 * @author YuBin Kim
 * @brief
 * @version 0.1
 * @date 2022-11-24 ~ 2022-11-26
 *
 * @copyright Copyright (c) 2022
 */

#include "altar.h"

//************************************************ Core1 ********************************************************************
/**
 * @brief Temple Intialize
 */
void TempleInit()
{
  has2wifi.SetDebugPrint(&SerialMirror);  // 라이브러리 내부 로그도 Serial+Telnet 양쪽으로
  has2wifi.Setup(HAS_WIFI_THEME);
  has2wifi.Send((String)(const char *)my["device_name"], "esp_version", String(FIRMWARE_VER));   // 부팅 때 버전 보고 (2차 이전 공통)
  LogMemoryStats("Wi-Fi connected");
  TelnetInit();
  BleAdvertiserInit();
  nexInit();                                                         // 디스플레이 세팅
  MySerial2.begin(9600, SERIAL_8N1, SERIAL2_RX_PIN, SERIAL2_TX_PIN); // 디스플레이 세팅
  SensorInit();                                                      // IoT Glove 사용 센서, 모듈 세팅
  TimerInit();                                                       // 타이머 세팅
  
}

/**
 * @brief 아두이노 기본 문법 (전원이 켜지면 한번만 실행)
 */
void setup()
{
  delay(1000);
  Serial.begin(115200);
  PrintBootMarker();
  CrashReportInit();
  LogMemoryStats("boot");
  TempleInit();
  DataChange();
  NextionInit();
}

/**
 * @brief 아두이노 기본 문법 (전원이 켜져있는동안 Core1에서 계속 실행)
 */
void loop()
{
  TelnetLoop();
  TimerRun();
  NeoFunc();
  if (activate_bool)
  {
    ActivateFunc();
  }
}
