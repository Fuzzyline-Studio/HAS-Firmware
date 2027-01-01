// 태그머신 리더 보드 펌웨어 공통 헤더. 함수 선언은 여기 둔다(.ino는 tagmachine_beetle_pio.cpp가 묶는다).
#ifndef _TAGMACHINE_BEETLE_H_
#define _TAGMACHINE_BEETLE_H_

#ifndef FIRMWARE_VER
#define FIRMWARE_VER 0   // 로컬 빌드. 릴리스는 build.py --version N 이 -D FIRMWARE_VER=N 으로 넣는다
#endif
#define HAS_STR_(x) #x
#define HAS_STR(x) HAS_STR_(x)   // 숫자 매크로를 문자열 리터럴로 (부팅 표식용)
#define OTA_BASE_URL "https://github.com/Fuzzyline-Studio/HAS-Firmware/releases/download/"

#include <Arduino.h>
#include <Adafruit_PN532.h>
#include <HAS2_Wifi.h>
#include <Preferences.h>
#include <SecureOTA.h>
#include <WiFi.h>
#include <esp_task_wdt.h>
#include <has_profile.h>   // HAS_PROFILE, HAS_WIFI_THEME (빌드 플래그로 매장 선택). HAS_SERVER는 쓰지 않는다
#include "secrets.h"
#include "beetle_protocol.h"
#include "ota_record.h"
#include "recovery_policy.h"
#include "tag_tracker.h"

// 핀 (설계 3절)
#define PN532_SCK   4
#define PN532_MISO  6
#define PN532_MOSI  5
#define PN532_SS    7
#define LINK_RX_PIN 2
#define LINK_TX_PIN 9
#define LINK_BAUD   9600

// 시간 (설계 5·7·9절)
#define RFID_ACTIVATION_RETRIES      10
#define RFID_DETECT_TIMEOUT_MS       250
#define RFID_POLL_INTERVAL_MS        50
#define RFID_REFRESH_INTERVAL_MS     10000   // 카드가 없을 때 PN532를 다시 설정하는 간격
#define BEETLE_WATCHDOG_TIMEOUT_MS   12000
#define BEETLE_HELLO_INTERVAL_MS     1000
#define BEETLE_HEARTBEAT_INTERVAL_MS 2000
#define BEETLE_OTA_TIMEOUT_MS        180000

extern HardwareSerial LinkSerial;   // 메인 보드 UART
extern Adafruit_PN532 nfc;
extern bool rfid_init_complete;
extern beetle::TagTracker tagTracker;

// rfid.ino
bool RfidInit();
void RfidPoll(uint32_t now);
void RequestRfidReinit(bool ackRequired);
void ServiceRfidInitialization(uint32_t now);

// link.ino
void LinkService(uint32_t now);
void SendLine(beetle::Port port, const char *line);
void SendTag(const uint8_t data[beetle::kTagLength]);
void SendRfidStatus(char status, bool force);
void SendReinitAck();

// ota.ino
void OtaInit();
void OtaPoll();
bool OtaBusy();
bool OtaHealthy(uint32_t now);
void OtaHandleQuery(beetle::Port port, uint32_t request);
void OtaHandleUpdate(beetle::Port port, const beetle::Command &command);

#endif
