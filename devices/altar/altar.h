#ifndef _UPDATED_TEMPLE_H_
#define _UPDATED_TEMPLE_H_

#ifndef FIRMWARE_VER
#define FIRMWARE_VER 0   // 로컬 빌드. 릴리스는 build.py --version N 이 -D FIRMWARE_VER=N 으로 넣는다
#endif
#define HAS_STR_(x) #x
#define HAS_STR(x) HAS_STR_(x)   // 숫자 매크로를 문자열 리터럴로 (부팅 표식용)
#define HAS_DEVICE "altar"

#include <has_profile.h>    // HAS_PROFILE, HAS_WIFI_THEME, HAS_SERVER (빌드 플래그로 매장 선택)
#include <HASOta.h>         // OTA 요청 처리 (ota.ino)
#include <HASPartition.h>   // 파티션 표 이전 (HASOta가 부름), 부팅 표식

#include "library_and_pin.h"
#include "location_protocol.h"

//============================ Global Variable ============================
void NeoNo();
void (*NeoFunc)() = NeoNo;

//============================ Hardware Serial ============================
// HardwareSerial MySerial1(1); // 사용X
HardwareSerial MySerial2(2); // Display

//================================ Wifi ==================================
void TelnetInit();
void TelnetLoop();

HAS2_Wifi has2wifi(HAS_SERVER);   // 실제 서버는 Setup(HAS_WIFI_THEME)이 정한다

bool activate_bool;

void SettingFunc();
void ReadyFunc();
void ActionFunc();
void DataChange();
void CrashReportInit();
void CrashReportSend(const char *device_name);

//=============================== Display ================================
int nextion_language = 1;  // 0=EN, 1=KO (기본값 KO)
void DisplayCheck();
void NextionReceived(String *nextion_string);
int NextionGetNum(const char *cmd);
void NextionInit();
void SyncLanguage();
void SendCmd(String command);

//* =============================== Sensor =============================== *
/**
 * @brief Temple에 사용되는 센서, 모듈 세팅
 */
void SensorInit();
void BleAdvertiserInit();
void BleAdvertiserUpdateFromDeviceName(const char *device_name);
void BleAdvertiserMaintain();
void LogMemoryStats(const char *stage);

//================================ RFID ==================================
Adafruit_PN532 nfc(PN532_SCK, PN532_MISO, PN532_MOSI, PN532_SS);

bool rfid_tag = false;
byte rfid_tag_count = 0; // 몇번 태그 됐는지 (= 덕트를 몇 번 사용했는지) 확인하는 변수

bool send_nfc_err = false;

void RfidInit(void);
void RfidLoop(void);
void CardChecking(uint8_t rfidData[32]);

//=============================== Neopixel ===============================
// TODO 네오픽셀 개수 확인
#define NUMPIXELS_SQUARE 15
#define NUMPIXELS_ROUND 24
#define NUMPIXELS_SIDE 96
Adafruit_NeoPixel pixels_square(NUMPIXELS_SQUARE, NEOPIXEL_PIN_SQUARE, NEO_GRB + NEO_KHZ800);
Adafruit_NeoPixel pixels_round(NUMPIXELS_ROUND, NEOPIXEL_PIN_ROUND, NEO_GRB + NEO_KHZ800);
Adafruit_NeoPixel pixels_side(NUMPIXELS_SIDE, NEOPIXEL_PIN_SIDE, NEO_GRB + NEO_KHZ800);

// Neopixel 색상정보
int black[3] = {0, 0, 0};
// 색은 풀 밝기(255)로 두고 실제 밝기는 setBrightness()로만 조절한다 (소제단과 같은 방식)
#define DEFAULT_BRIGHTNESS 20 // 0~255. 서버 brightness(%)가 없을 때 쓰는 밝기
int white[3] = {255, 255, 255};
int red[3] = {255, 0, 0};
int yellow[3] = {255, 255, 0};
int green[3] = {0, 255, 0};
int purple[3] = {255, 0, 255};
int blue[3] = {0, 0, 255};

int *current_neopixel_color = white;

void NeopixelSet(int color[3]);
void NeoBlink();

void applyBrightness();
void lightColor(Adafruit_NeoPixel &pixels, int color[3]);
void lightColor(Adafruit_NeoPixel &pixels, int color[3], int index);
void lightRgb(Adafruit_NeoPixel &pixels, int r, int g, int b);

void NeoTaggerTag();
void NeoAfterTagger();
void NeoTakenChip();
void NeoWin();
void NeoLose();

//================================ Timer =================================
// 1초마다 RFID 가 인식되게 타이머 설정
SimpleTimer rfid_timer;
SimpleTimer nsec_tag_timer;
SimpleTimer wifi_timer;

int rfid_timer_id;
int nsec_tag_timer_id;
int wifi_timer_id;

int nsec_tag_num;
bool nsec_tag_bool;

void TimerInit();
void TimerRun();
void RfidTimerAssess();
void RfidTagTimerFunc();
void WifiTimerFunc();
void NsecTagTimerFailFunc();
void NsecTagTimerSuccessFunc();

//==================== 함수 선언 (Arduino IDE 자동 선언 대신, 2차 이전) ====================
// ota.ino
bool HandleOtaRequest(const char *state);
void PrintBootMarker();
// altar.ino
void TempleInit();
void setup();
void loop();
// ble_advertiser.ino
static void VhciSendAvailable();
static int VhciReceive(uint8_t *data, uint16_t len);
static void BuildAdvName(const char *device_name);
void LogMemoryStats(const char *stage);
static bool SendHciCommand(const uint8_t *packet, uint16_t length, uint16_t opcode);
static bool BuildRawAdvData(uint8_t *buffer, uint8_t *length);
static bool BuildRawScanResponseData(uint8_t *buffer, uint8_t *length);
static bool SetAdvertisingEnabled(bool enabled);
static bool ConfigureAdvertisingParams();
static bool ConfigureAdvertisingData();
static bool ConfigureScanResponseData();
void BleAdvertiserInit();
static void StopAdvertising(bool clear_name);
static bool StartAdvertising();
void BleAdvertiserUpdateFromDeviceName(const char *device_name);
void BleAdvertiserMaintain();
void BleAdvertiserSuspend();
void BleAdvertiserResume();
// crash.ino
static const char *ResetReasonStr(esp_reset_reason_t r);
void CrashReportInit();
void CrashReportSend(const char *device_name);
void CrashNvsFlush();
// display.ino
void DisplayCheck();
void NextionReceived(String *nextion_string);
int NextionGetNum(const char *cmd);
void SyncLanguage();
void NextionInit();
// game_state.ino
void SettingFunc();
void ReadyFunc();
void ActivateFunc();
void ActivateRunOnce();
void DataChange();
// sensor.ino
void SensorInit();
void RfidInit(void);
void RfidLoop();
void CardChecking(uint8_t rfidData[32]);
bool RfidNsecTag(int sec);
void applyBrightness();
void lightColor(Adafruit_NeoPixel &pixels, int color[3]);
void lightColor(Adafruit_NeoPixel &pixels, int color[3], int index);
void lightRgb(Adafruit_NeoPixel &pixels, int r, int g, int b);
void NeopixelSet(int color[3]);
void NeoBlink();
void NeoNo();
void NeoTaggerTag();
void NeoAfterTagger();
void NeoWin();
void NeoLose();
// telnet.ino
static int telnetVprintf(const char *fmt, va_list args);
void TelnetInit();
void TelnetLoop();
// timer.ino
void TimerInit();
void TimerRun();
void RfidTagTimerFunc();
void WifiTimerFunc();
void NsecTagTimerFailFunc();
void NsecTagTimerSuccessFunc();

#endif