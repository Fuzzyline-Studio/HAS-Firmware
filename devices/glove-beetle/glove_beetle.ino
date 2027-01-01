#include "glove_beetle.h"

// 부팅 표식. build.py가 바이너리에서 이 문자열로 프로필과 버전을 확인한다.
const char BEETLE_BUILD_ID[] = "[BOOT] profile=" HAS_PROFILE " fw=" HAS_STR(FIRMWARE_VER);

HardwareSerial MySerial1(1);
GameState game_state = setting;

BLEScan *ble_scan = nullptr;
BleSample ble_samples[BLE_MAX_SAMPLES];
uint8_t ble_sample_count = 0;
BleDeviceState ble_devices[BLE_MAX_DEVICES];
int8_t stable_room_index = -1;
int8_t candidate_room_index = -1;
unsigned long candidate_started_ms = 0;
unsigned long last_room_sent_ms = 0;
unsigned long last_valid_has3_ms = 0;
unsigned long ble_location_started_ms = 0;
unsigned long last_ble_eval_ms = 0;
bool ble_scan_segment_done = false;

void setup()
{
  Serial.begin(115200);
  MySerial1.begin(115200, SERIAL_8N1, SERIAL1_RX_PIN, SERIAL1_TX_PIN);
  MySerial1.setTimeout(20);

  pinMode(BEETLE_LED_PIN, OUTPUT);
  digitalWrite(BEETLE_LED_PIN, LOW);

  WiFi.mode(WIFI_OFF);
  InitBleScanner();
  ResetBleLocationState();

  Serial.println(BEETLE_BUILD_ID);
  SendBeetleVersion();
  MySerial1.print("reset\n");
}

void loop()
{
  ReadTtgoCommands();
  ScanBleLocation();
}
