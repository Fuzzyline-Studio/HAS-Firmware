// 글러브 위치 보드 호스트 테스트: 실제 ota.ino, protocol.ino, ota_request.h
#include <Arduino.h>
#include "../store_profile.h"
#include "../ota_request.h"

#define WIFI_LOCATION_H   // glove_beetle.h를 비우고 아래 스텁을 쓴다
#define HAS_DEVICE "glove-beetle"
#define HMAC_SECRET "test"
#define GLOVE_WIFI_PASS "test"
#define FIRMWARE_VER 34
#define HAS_STR_(x) #x
#define HAS_STR(x) HAS_STR_(x)
#define WIFI_CONNECT_TIMEOUT_MS 15000
enum { WL_CONNECTED = 3, WL_DISCONNECTED = 6, WIFI_STA, WIFI_OFF };
enum GameState { setting, ready, activate };
static GameState game_state = setting;
static HardwareSerial MySerial1;
static struct {
  bool reachable = true, on = false;
  std::string ssid;
  int status() { return on && reachable ? WL_CONNECTED : WL_DISCONNECTED; }
  void mode(int m) { if (m == WIFI_OFF) on = false; }
  void begin(const char *s, const char *) { ssid = s; on = true; }
  void disconnect(bool) { on = false; }
} WiFi;
static void ResetBleLocationState() {}
bool HandleOtaCommand(const String &command);
#include "../ota.ino"
#include "../protocol.ino"

static std::string send(const char *line, OtaOutcome outcome)
{
  g_outcome = outcome; g_ota_urls.clear(); MySerial1.out.clear(); game_state = activate;
  MySerial1.in = std::string(line) + " ";
  try { ReadTtgoCommands(); } catch (Rebooted &) {}
  return MySerial1.out;
}
int main()
{
  const std::string V = "beetle_version=34\n", START = V + "beetle_ota_start\n";
  const std::string BASE = "https://github.com/Fuzzyline-Studio/HAS-Firmware/releases/download/";
  CHECK(send("github_dev", SKIPPED) == START + "beetle_ota_skip\n");
  CHECK(g_ota_urls[0] == BASE + "glove-beetle-dev/" HAS_PROFILE ".bin");
  CHECK(WiFi.ssid == GLOVE_WIFI_SSID); CHECK(!WiFi.on); CHECK(game_state == ready);
  CHECK(send("github", INSTALLED) == START + "beetle_ota_done\n");
  CHECK(g_ota_urls[1] == BASE + "glove-beetle-prd/" HAS_PROFILE ".version.txt");
  CHECK(send("github_rc", FAILED) == START + "beetle_ota_error\n");
  // 버전 고정과 옛 TTGO의 태그 명령: 받지 않고 바로 error
  for (const char *s : {"github@35", "github_dev@bridge-b-29", "github_x"})
  {
    CHECK(send(s, INSTALLED) == V + "beetle_ota_error\n"); CHECK(g_ota_urls.empty());
  }
  WiFi.reachable = false; WiFi.on = false;
  CHECK(send("github_dev", INSTALLED) == START + "beetle_ota_error\n"); CHECK(g_ota_urls.empty());
  // 게임 상태 명령은 그대로
  CHECK(send("setting", FAILED).empty()); CHECK(game_state == setting);
  CHECK(send("ready", FAILED).empty()); CHECK(game_state == ready);
  CHECK(send("activate", FAILED).empty()); CHECK(game_state == activate);
  CHECK(send("blink", FAILED).empty()); CHECK(game_state == activate);
  // 옛 TTGO의 수신 버퍼(32바이트)에 들어가는 길이
  CHECK(V.size() < 32);
  return g_failed ? 1 : 0;
}
