// TTGO가 넘긴 OTA 요청 처리. 요청 해석은 ota_request.h.
//
// TTGO로 보내는 줄: beetle_version=<버전> (부팅 때, OTA 요청을 받을 때마다)
//                   beetle_ota_start, 그다음 beetle_ota_done / beetle_ota_skip / beetle_ota_error 중 하나
// 채널 요청만 처리한다. github@35의 번호는 TTGO 버전이고, github_dev@<태그>는 옛 TTGO의 명령이다.
// 둘 다 바로 beetle_ota_error로 답해 TTGO가 시간 초과까지 기다리지 않게 한다.
#include "glove_beetle.h"

static bool ota_skipped = false;

void SendBeetleVersion()
{
  MySerial1.print("beetle_version=" HAS_STR(FIRMWARE_VER) "\n");
}

void StopBeetleWifi()
{
  WiFi.disconnect(false);
  WiFi.mode(WIFI_OFF);
}

bool EnsureWifiConnected()
{
  if (WiFi.status() == WL_CONNECTED)
  {
    return true;
  }

  Serial.println("[OTA] connecting WiFi");
  WiFi.mode(WIFI_STA);
  WiFi.begin(GLOVE_WIFI_SSID, GLOVE_WIFI_PASS);

  unsigned long started_ms = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - started_ms < WIFI_CONNECT_TIMEOUT_MS)
  {
    delay(250);
    Serial.print(".");
  }
  Serial.println();

  bool connected = WiFi.status() == WL_CONNECTED;
  Serial.println(connected ? "[OTA] WiFi connected" : "[OTA] WiFi connect failed");
  return connected;
}

static String OtaAssetUrl(const char *tag, const char *suffix)
{
  return String(OTA_BASE_URL) + tag + "/" HAS_PROFILE + suffix;
}

static void RunBeetleOta(const char *tag)
{
  MySerial1.print("beetle_ota_start\n");
  if (!EnsureWifiConnected())
  {
    MySerial1.print("beetle_ota_error\n");
    StopBeetleWifi();
    return;
  }

  String firmware_url = OtaAssetUrl(tag, ".bin");
  String version_url = OtaAssetUrl(tag, ".version.txt");
  String signature_url = OtaAssetUrl(tag, ".sig");

  // 로그는 SecureOTA가 Serial에 직접 찍는다
  SecureOTA ota(firmware_url.c_str(), version_url.c_str(), signature_url.c_str(), HMAC_SECRET, FIRMWARE_VER);
  ota_skipped = false;
  ota.setOnSuccess([]() {
    MySerial1.print("beetle_ota_done\n");
  });
  ota.setOnSkip([]() {
    ota_skipped = true;
    MySerial1.print("beetle_ota_skip\n");
  });
  ota.check(); // 설치에 성공하면 재부팅되어 여기로 돌아오지 않는다
  if (!ota_skipped)
  {
    MySerial1.print("beetle_ota_error\n");
  }
  StopBeetleWifi();
}

bool HandleOtaCommand(const String &command)
{
  char tag[OTA_TAG_SIZE];
  OtaRequest request = ParseOtaRequest(HAS_DEVICE, command.c_str(), tag, sizeof(tag));
  if (request == OTA_NOT_REQUEST)
  {
    return false;
  }

  game_state = ready;
  ResetBleLocationState();
  SendBeetleVersion();
  if (request == OTA_CHANNEL)
  {
    RunBeetleOta(tag);
  }
  else
  {
    MySerial1.print("beetle_ota_error\n");
  }
  return true;
}
