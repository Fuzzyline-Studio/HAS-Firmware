#ifndef WIFI_LOCATION_H
#define WIFI_LOCATION_H

#include <Arduino.h>
#include <WiFi.h>
#include <BLEDevice.h>
#include <BLEUtils.h>
#include <BLEScan.h>
#include <BLEAdvertisedDevice.h>

#include <SecureOTA.h>

#ifndef FIRMWARE_VER
#define FIRMWARE_VER 0   // 로컬 빌드. 릴리스는 build.py --version N 이 -D FIRMWARE_VER=N 으로 넣는다
#endif
#define HAS_STR_(x) #x
#define HAS_STR(x) HAS_STR_(x)   // 숫자 매크로를 문자열 리터럴로
#define HAS_DEVICE "glove-beetle"

#include "store_profile.h"
#include "location_protocol.h"
#include "ota_request.h"
#include "secrets.h"

#define SERIAL1_RX_PIN 6
#define SERIAL1_TX_PIN 5
#define BEETLE_LED_PIN 10

#define BLE_SCAN_SECONDS 1
#define BLE_SCAN_INTERVAL 100
#define BLE_SCAN_WINDOW 100
#define BLE_MAX_SAMPLES 96
#define BLE_MAX_DEVICES 24
#define BLE_SAMPLE_WINDOW_MS 1500
#define BLE_DEVICE_EMA_KEEP_MS 5000
#define BLE_EVAL_INTERVAL_MS 200
#define BLE_SWITCH_HOLD_MS 1200
#define BLE_UNKNOWN_TIMEOUT_MS 5000
#define BLE_ROOM_REPEAT_MS 1000
#define BLE_MIN_DEVICE_SAMPLES 2

#define WIFI_CONNECT_TIMEOUT_MS 15000

// 비밀번호는 scripts/pio_wifi_pass.py가 공용 HAS2_Wifi에서 읽어 빌드 플래그로 넣는다.
#ifndef GLOVE_WIFI_PASS
#error "GLOVE_WIFI_PASS가 없습니다. platformio.ini의 extra_scripts를 확인하세요."
#endif

enum GameState
{
  setting,
  ready,
  activate
};

struct BleSample
{
  char device_name[HAS3_DEVICE_NAME_BUFFER_SIZE];
  uint8_t room_index;
  int8_t rssi;
  unsigned long timestamp_ms;
};

struct BleDeviceState
{
  char device_name[HAS3_DEVICE_NAME_BUFFER_SIZE];
  uint8_t room_index;
  bool has_ema;
  float ema;
  unsigned long last_seen_ms;
};

struct BleRoomScore
{
  bool active;
  float score;
  uint8_t devices;
};

extern const char BEETLE_BUILD_ID[];
extern HardwareSerial MySerial1;
extern GameState game_state;
extern BLEScan *ble_scan;
extern BleSample ble_samples[BLE_MAX_SAMPLES];
extern uint8_t ble_sample_count;
extern BleDeviceState ble_devices[BLE_MAX_DEVICES];
extern int8_t stable_room_index;
extern int8_t candidate_room_index;
extern unsigned long candidate_started_ms;
extern unsigned long last_room_sent_ms;
extern unsigned long last_valid_has3_ms;
extern unsigned long ble_location_started_ms;
extern unsigned long last_ble_eval_ms;
extern bool ble_scan_segment_done;

bool TextEquals(const char *value, const char *expected);

void InitBleScanner();
void ResetBleLocationState();
void AddBleSample(const char *device_name, const char *room, int rssi, unsigned long timestamp_ms);
void ScanBleLocation();

void StopBeetleWifi();
bool EnsureWifiConnected();
void SendBeetleVersion();
bool HandleOtaCommand(const String &command);

void HandleTtgoCommand(const String &command);
void ReadTtgoCommands();

#endif
