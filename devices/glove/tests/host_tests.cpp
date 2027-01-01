// 글러브 메인 보드 호스트 테스트: 실제 ota.ino, ota_request.h, location_protocol.h, MineResponse.h
#include <Arduino.h>
#include <map>
#include "../store_profile.h"
#include "../ota_request.h"
#include "../location_protocol.h"
#include "MineResponse.h"

#define _IOTGLOVE_H_   // ota.ino가 부르는 glove.h를 비우고 아래 스텁을 쓴다
#define HAS_DEVICE "glove"
#define HMAC_SECRET "test"
#define FIRMWARE_VER 34
#define BEETLE_OTA_TIMEOUT_MS 180000

static std::vector<std::string> sends;
enum { WL_CONNECTED = 3, WL_DISCONNECTED = 6 };
static struct { int now = WL_CONNECTED; int status() { return now; } } WiFi;
struct { void Send(String d, const char *c, const char *v) { sends.push_back(d + "." + c + "=" + v); } } has2wifi;
static std::map<std::string, const char *> my = {{"device_name", "G1P1"}};
static HardwareSerial MySerial1, telnet;
static bool beetle_ota_pending = false;
static unsigned long beetle_ota_started_ms = 0;
static char pending_ota_tag[OTA_TAG_SIZE] = "";
static Stream *DebugOutput() { return &telnet; }
static void DebugPrint(const char *s) { telnet.print(s); }
static void DebugPrintln(const char *s) { telnet.println(s); }
static void ota_success_blink() {}
bool HandleOtaRequest(const char *device_state);
void CancelBeetleOtaWait();
static std::string seen_state;   // 실제 DataChange()의 cur["device_state"]
static void DataChange()
{
  std::string now = my["device_state"] ? my["device_state"] : "";
  if (now != seen_state) HandleOtaRequest(my["device_state"]);
  seen_state = my["device_state"] ? my["device_state"] : "";
}
#include "../ota.ino"

static void reset(OtaOutcome outcome)
{
  CancelBeetleOtaWait();
  my["device_state"] = nullptr; seen_state.clear();
  g_outcome = outcome; g_now_ms = 1000; g_ota_urls.clear(); sends.clear(); MySerial1.out.clear();
}
static const std::string BASE = "https://github.com/Fuzzyline-Studio/HAS-Firmware/releases/download/";

static void t_channel_goes_to_beetle_first()
{
  const char *cases[][2] = {{"github", "glove-prd"}, {"github_prd", "glove-prd"}, {"github_rc", "glove-rc"}, {"github_dev", "glove-dev"}};
  for (auto &c : cases)
  {
    reset(SKIPPED);
    CHECK(HandleOtaRequest(c[0]));
    CHECK(MySerial1.out == std::string(c[0]) + " ");
    CHECK(g_ota_urls.empty());
    FinishBeetleOtaWaitAndRunTtgoOta("beetle_ota_done");
    CHECK(g_ota_urls.size() == 3);
    CHECK(g_ota_urls[0] == BASE + c[1] + "/" HAS_PROFILE ".bin");
    CHECK(g_ota_urls[1] == BASE + c[1] + "/" HAS_PROFILE ".version.txt");
    CHECK(g_ota_urls[2] == BASE + c[1] + "/" HAS_PROFILE ".sig");
    CHECK(sends == std::vector<std::string>{"G1P1.device_state=setting"});
  }
}
static void t_timeout_runs_ttgo()
{
  reset(FAILED);
  HandleOtaRequest("github_dev");
  g_now_ms += BEETLE_OTA_TIMEOUT_MS - 1; UpdateBeetleOtaFlow(); CHECK(g_ota_urls.empty());
  g_now_ms += 1; UpdateBeetleOtaFlow(); CHECK(g_ota_urls.size() == 3);
  CHECK(sends == std::vector<std::string>{"G1P1.device_state=ota_error"});
  g_ota_urls.clear(); UpdateBeetleOtaFlow(); CHECK(g_ota_urls.empty());
}
static void t_pinned_is_ttgo_only()
{
  reset(INSTALLED);
  bool rebooted = false;
  try { HandleOtaRequest("github@35"); } catch (Rebooted &) { rebooted = true; }
  CHECK(rebooted);
  CHECK(MySerial1.out.empty());
  CHECK(!g_ota_urls.empty() && g_ota_urls[0] == BASE + "glove-v35/" HAS_PROFILE ".bin");
  CHECK(sends == std::vector<std::string>{"G1P1.device_state=setting"});
}
static void t_invalid_and_not_request()
{
  for (const char *s : {"github_x", "github@", "github@035", "github@1234567", "github@3a", "github_dev@v1.2.4-dev.33"})
  {
    reset(SKIPPED);
    CHECK(HandleOtaRequest(s)); CHECK(IsGithubDeviceState(s));
    CHECK(g_ota_urls.empty()); CHECK(MySerial1.out.empty());
    CHECK(sends == std::vector<std::string>{"G1P1.device_state=ota_error"});
  }
  for (const char *s : {"", "setting", "activate", "githubx"})
  {
    reset(SKIPPED);
    CHECK(!HandleOtaRequest(s)); CHECK(!IsGithubDeviceState(s)); CHECK(sends.empty());
  }
  CHECK(!IsGithubDeviceState(nullptr));
}
static void t_repeat_and_cancel()
{
  reset(SKIPPED);
  HandleOtaRequest("github_dev"); HandleOtaRequest("github_dev");
  CHECK(MySerial1.out == "github_dev ");
  CancelBeetleOtaWait();
  FinishBeetleOtaWaitAndRunTtgoOta("beetle_ota_done");
  CHECK(g_ota_urls.empty());
}
static void t_same_request_after_failure_runs_again()
{
  reset(FAILED);
  my["device_state"] = "github_dev"; DataChange();
  FinishBeetleOtaWaitAndRunTtgoOta("beetle_ota_error");
  CHECK(g_ota_urls.size() == 3);
  MySerial1.out.clear();
  my["device_state"] = "github_dev"; DataChange();   // 서버가 같은 값을 다시 보냄
  CHECK(MySerial1.out == "github_dev ");
  CancelBeetleOtaWait(); my["device_state"] = nullptr;
}
static void t_pinned_replaces_pending_channel()
{
  reset(SKIPPED);
  HandleOtaRequest("github_dev"); HandleOtaRequest("github@35");
  CHECK(!g_ota_urls.empty() && g_ota_urls[0] == BASE + "glove-v35/" HAS_PROFILE ".bin");
  g_ota_urls.clear();
  FinishBeetleOtaWaitAndRunTtgoOta("beetle_ota_done");
  CHECK(g_ota_urls.empty());
}
static void t_offline_failure_does_not_restart_by_itself()
{
  reset(FAILED);
  my["device_state"] = "github_dev"; DataChange();
  WiFi.now = WL_DISCONNECTED;                       // ota_error 보고가 서버에 닿지 않는다
  FinishBeetleOtaWaitAndRunTtgoOta("timeout");
  CHECK(g_ota_urls.size() == 3);
  WiFi.now = WL_CONNECTED; MySerial1.out.clear();
  my["device_state"] = "github_dev"; DataChange();   // 다시 붙은 뒤 서버에 남은 옛 요청
  CHECK(MySerial1.out.empty());
  CancelBeetleOtaWait(); my["device_state"] = nullptr; DataChange();
}
static void t_invalid_cancels_pending_channel()
{
  reset(SKIPPED);
  HandleOtaRequest("github_dev"); HandleOtaRequest("github_x");
  FinishBeetleOtaWaitAndRunTtgoOta("beetle_ota_done");
  CHECK(g_ota_urls.empty());
}
static void t_rooms()
{
  for (int i = 0; i < HAS3_ROOM_COUNT; i++)
  {
    char initial = HAS3_ROOMS[i][0] - 'a' + 'A';
    CHECK(Has3RoomIndexFromPrefix(initial) == i);   // 첫 글자가 겹치면 앞 방이 나온다
    std::string adv = std::string("HAS3:") + initial + "I1";
    char name[HAS3_DEVICE_NAME_BUFFER_SIZE];
    CHECK(Has3ParseLocalName(adv.c_str(), name, sizeof(name)));
    CHECK(strcmp(Has3RoomFromDeviceName(name), HAS3_ROOMS[i]) == 0);
  }
  CHECK(Has3IsValidRoom("unknown")); CHECK(!Has3IsValidRoom("nowhere")); CHECK(!Has3IsValidDeviceName("ZI1"));
}
static void t_mine_response()
{
  JsonDocument mine;
  deserializeJson(mine, "{\"device_name\":\"G1P5\",\"role\":\"player\"}");
  for (const char *bad : {"", "{}", "{\"error\":\"unreachable\"}", "{\"device_name\":\"G1P5\",\"ro", "{\"device_name\":\"\",\"role\":\"tagger\"}"})
  {
    CHECK(ApplyMineResponse(mine, std::string(bad)) != nullptr);
    CHECK(mine["role"] == "player");
  }
  CHECK(ApplyMineResponse(mine, std::string("{\"device_name\":\"G1P5\",\"role\":\"revival\"}")) == nullptr);
  CHECK(mine["role"] == "revival");
}
int main()
{
  t_channel_goes_to_beetle_first(); t_timeout_runs_ttgo(); t_pinned_is_ttgo_only(); t_invalid_and_not_request();
  t_repeat_and_cancel(); t_same_request_after_failure_runs_again(); t_pinned_replaces_pending_channel();
  t_offline_failure_does_not_restart_by_itself(); t_invalid_cancels_pending_channel(); t_rooms(); t_mine_response();
  CHECK(strcmp(HAS_PROFILE, EXPECT_PROFILE) == 0); CHECK(strcmp(HAS_SERVER, EXPECT_SERVER) == 0);
  CHECK(strcmp(GLOVE_WIFI_SSID, EXPECT_SSID) == 0);
  std::string rooms; for (auto r : HAS3_ROOMS) { rooms += r; rooms += " "; }
  CHECK(rooms == EXPECT_ROOMS " ");
  return g_failed ? 1 : 0;
}
