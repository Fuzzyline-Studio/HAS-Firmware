#ifndef _DONE_ITEMBOX_CODE_
#define _DONE_ITEMBOX_CODE_

#ifndef FIRMWARE_VER
#define FIRMWARE_VER 0   // 로컬 빌드. 릴리스는 build.py --version N 이 -D FIRMWARE_VER=N 으로 넣는다
#endif
#define HAS_STR_(x) #x
#define HAS_STR(x) HAS_STR_(x)   // 숫자 매크로를 문자열 리터럴로 (부팅 표식용)
#define HAS_DEVICE "generator"

#include <has_profile.h>    // HAS_PROFILE, HAS_WIFI_THEME, HAS_SERVER (빌드 플래그로 매장 선택)
#include <HASOta.h>         // OTA 요청 처리 (ota.ino)
#include <HASPartition.h>   // 파티션 표 이전 (HASOta가 부름), 부팅 표식

#include "Library_and_pin.h"
const int rfid_num = 1; // 설치된 pn532의 개수

//****************************************WIFI****************************************************************
HAS2_Wifi has2wifi(HAS_SERVER);   // 실제 서버는 Setup(HAS_WIFI_THEME)이 정한다
void DataChanged();
void SettingFunc(void);
void ActivateFunc(void);
void ReadyFunc(void);

bool receiveMineOn = false;
//****************************************Game System****************************************************************
void (*ptrCurrentMode)();   //현재모드 저장용 포인터 함수
void (*ptrRfidMode)();      //rfid모드 저장용 포인터 함수

void WaitFunc();
void StarterActivate();
const unsigned long starterNeoDivider = 15000*7.5;
int starterEncoderUnit = 4000;        // 게이지 1칸당 필요한 엔코더 값
int starterDecreaseAmount = 1125;     // 2초마다 감소하는 엔코더 양
bool blinkOn = false;
//****************************************Timer System****************************************************************
SimpleTimer GameTimer;
SimpleTimer WifiTimer;

SimpleTimer BlinkTimer;

void TimerInit();
void WifiIntervalFunc();
void GameTimerFunc();


void BlinkTimerFunc();
void BlinkTimerStart(int Neo, int NeoColor);
int blinkNeo = 0;
int blinkColor = 0;

int wifiTimerId;
int gameTimerId;

int blinkTimerId;

unsigned long wifiTime = 2000;    // 1sec

unsigned long gameTime = 400;    // 3sec
unsigned long blinkTime = 1800;   // 1sec
const unsigned long batteryAnimationTime = 2000;


volatile unsigned int gameTimerCnt;
//****************************************Nextion SETUP****************************************************************
HardwareSerial nexHwSerial(2);
String nextion_str = "";
int currner_page_num;
void NextionInit();
void DisplayCheck();
void NextionReceived();
void LeftGenerator();
void BatteryPackSend();
enum { PG_UNLOCKED = 0, PG_STARTER, PG_FIXED, PG_LOCKED, PG_BEFORE_TAGGER, PG_PRE_TAGGER, PG_PLAYER_WIN, PG_PLAYER_LOSE, PG_ESCAPE_OPEN };
const String NEXTION_PAGES[] = {
    "page pgUnlocked",
    "page pgStarter",
    "page pgFixed",
    "page pgLocked",
    "page pgBeforeTagger",
    "page pgPreTagger",
    "page pgPlayerWin",
    "page pgPlayerLose",
    "page pgEscapeOpen"
};
//****************************************Neopixel SETUP****************************************************************
#define DEFAULT_BRIGHTNESS 50
int ledBrightness = DEFAULT_BRIGHTNESS;
void NeopixelInit();
void UpdateBrightness();
void EncoderNeopixelOn();
void NeoBlink(int neo, int neoColor, int cnt, int blinkTime);
const int NumPixels[4] = {28,4,16,10};
const int NeopixelNum = 4;
enum {GAUGE = 0, STARTER, DEVICESTATE, CIRCUIT};
enum {WHITE = 0, RED, YELLOW, GREEN, BLUE, PURPLE, BLACK, BLUE0, BLUE1, BLUE2, BLUE3};
// Neopixel 색상정보
int color[11][3] = {    {255, 255, 255}, //WHITE
                        {255, 0,   0},   //RED
                        {255, 255, 0},   //YELLOW
                        {0,   255, 0},   //GREEN
                        {0,   0,   255}, //BLUE
                        {255, 0,   255}, //PURPLE
                        {0,   0,   0},   //BLACK
                        {0,   0,   64},  //ENCODERBLUE0
                        {0,   0,   128}, //ENCODERBLUE1
                        {0,   0,   192}, //ENCODERBLUE2
                        {0,   0,   255}}; //ENCODERBLUE3

const int neopixel_num = 4; // 설치된 네오픽셀의 개수

Adafruit_NeoPixel pixels[NeopixelNum] = {Adafruit_NeoPixel(NumPixels[GAUGE], PN532_NEOPIXEL_PIN, NEO_GRB + NEO_KHZ800),
                                         Adafruit_NeoPixel(NumPixels[STARTER], ENCODER_NEOPIXEL_PIN, NEO_GRB + NEO_KHZ800),
                                         Adafruit_NeoPixel(NumPixels[DEVICESTATE], INNER_NEOPIXEL_PIN, NEO_GRB + NEO_KHZ800),
                                         Adafruit_NeoPixel(NumPixels[CIRCUIT], CIRCUIT_NEOPIXEL_PIN, NEO_GRB + NEO_KHZ800)
                                         };
                                         
//****************************************RFID SETUP****************************************************************
enum {MAINPN532 = 0};

Adafruit_PN532 nfc[rfid_num] = {Adafruit_PN532(PN532_SCK, PN532_MISO, PN532_MOSI, PN532_SS1)};

bool rfid_tag;
bool rfid_timer_assess;

bool rfid_init_complete[rfid_num];
void RfidInit(void);
void RfidLoop(void);
void CheckingPlayers(uint8_t user, uint8_t user_num, uint8_t rfid_num);


//****************************************MOTOR SETUP****************************************************************
const int MotorFreq = 5000;
const int MotorResolution = 8;
const int MotorLedChannel = 3;
const int MotorMAX_DUTY_CYCLE = (int)(pow(2, MotorResolution) - 1);
void MotorInit();
void EngineSpeeed(int enginePwm);
void EngineStop();

//****************************************ENCODER SETUP****************************************************************
// 인터럽트(ISR) 대신 ESP32 하드웨어 펄스 카운터(PCNT) 사용
void EncoderInit();
void EncoderAttach();   // 카운팅 시작
void EncoderDetach();   // 카운팅 정지
void EncoderLoop();     // 매 loop마다 하드웨어 카운터 → encoderValue 반영
bool encoderAttached = false; // EncoderInit()에서 true로 전환

long encoderValue = 0;     //현재 엔코더 값

//==================== 함수 선언 (Arduino IDE 자동 선언 대신, 2차 이전) ====================
// ota.ino
bool HandleOtaRequest(const char *state);
void PrintBootMarker();
// Game_system.ino
void StarterActivate();
// Wifi.ino
void DataChanged();
void WaitFunc();
void SettingFunc(void);
void ActivateFunc(void);
void ReadyFunc(void);
// encoder.ino
void EncoderInit();
void EncoderAttach();
void EncoderDetach();
void EncoderLoop();
// generator.ino
void setup();
void loop();
// motor.ino
void MotorInit();
void EngineSpeeed(int enginePwm);
void EngineStop();
// neopixel.ino
void NeoLightColor(int neoIdx, int* rgb);
void NeopixelInit();
void UpdateBrightness();
void EncoderNeopixelOn(int neoNum);
void NeoBlink(int neo, int neoColor, int cnt, int blinkTime);
void AllNeoOn(int neoColor);
// nextion.ino
static void nxSend(const char* cmd);
void NextionInit();
void DisplayCheck();
void NextionReceived(String *nextion_string);
void SendCmd(String command);
void LeftGenerator();
void BatteryPackSend();
// rfid.ino
void RfidInit();
void RfidLoopMain();
void CheckingPlayers(uint8_t rfidData[32]);
void BatteryPackCharge();
void BatteryFinish();
void StartFinish();
// timer.ino
void TimerInit();
void WifiIntervalFunc();
void GameTimerFunc();
void BlinkTimerFunc();
void BlinkTimerStart(int Neo, int NeoColor);
void TimerRun();

#endif
