// 덕트 봉쇄(tagger_mode) 상태 전이 호스트 테스트.
// 실제 .ino 를 그대로 include 하고 하드웨어/서버만 스텁으로 바꾼다.
// 실행: python3 tests/run_tests.py
#include <Arduino.h>
#include "libs.h"
#include <sys/wait.h>
#include <unistd.h>

unsigned long g_now_ms = 0;
int g_pin[64];
HardwareSerial Serial;
EspClass ESP;
DynamicJsonDocument my(4096), tag(1024), shift_machine(1024);
std::vector<std::string> g_sends;
std::map<std::string, std::string> g_tag_roles;
OtaStubMode g_ota_mode = OTA_STUB_SKIP;
std::vector<std::string> g_ota_urls;
int g_ota_checks = 0;
int g_ota_current = -1;

// PlatformIO와 같은 묶음 파일을 쓴다. 함수 선언은 duct.h에 있어야 한다.
#include "../duct_pio.cpp"

//------------------------------------------------------------------ helpers
static const uint32_t PURPLE = Adafruit_NeoPixel::Color(255, 0, 255);
static const uint32_t RED    = Adafruit_NeoPixel::Color(255, 0, 0);
static const uint32_t YELLOW = Adafruit_NeoPixel::Color(255, 255, 0);

static int g_fails = 0;
#define CHECK(cond)                                                     \
    do {                                                                \
        if (!(cond)) {                                                  \
            printf("    FAIL line %d: %s\n", __LINE__, #cond);          \
            g_fails++;                                                  \
        }                                                               \
    } while (0)

static void step(unsigned long ms)
{
    unsigned long end = g_now_ms + ms;
    while (g_now_ms < end) {
        g_now_ms += 10;
        loop();
    }
}

static void server(const char *key, const char *value)
{
    my[key] = value;
    DataChange();
}

static void boot()
{
    g_now_ms = 1000;
    for (int &p : g_pin) p = HIGH;  // 입력핀은 풀업
    g_pin[RELAY_PIN] = LOW;
    my.clear();
    my["device_name"]   = "DT1";
    my["game_state"]    = "activate";
    my["device_state"]  = "activate";
    my["cool_time"]     = 30;
    my["cool_time_add"] = 30;
    my["brightness"]    = 50;
    g_tag_roles = {{"G1P1", "player"}};
    SensorInit();
    DataChange();
    TimerInit();
    g_sends.clear();
}

static void pressSwitch()
{
    g_pin[SW_PIN] = LOW;
    step(20);
    g_pin[SW_PIN] = HIGH;
}

static void tagCard(const char *id)
{
    uint8_t data[32] = {0};
    memcpy(data, id, 4);
    CardChecking(data);
}

static bool sent(const char *s)
{
    return std::find(g_sends.begin(), g_sends.end(), s) != g_sends.end();
}

static bool sentDeviceState()
{
    for (auto &s : g_sends)
        if (s.rfind("device_state=", 0) == 0) return true;
    return false;
}

static bool relayOpen() { return g_pin[RELAY_PIN] == HIGH; }
static uint32_t roundColor() { return pixels_round.shown[0]; }
static uint32_t switchColor() { return pixels_switch.shown[0]; }
static uint32_t lineColor() { return pixels_line.shown[0]; }

// 쿨타임 중(사용 직후 current_time=5) 상태를 만든다
static void bootInCooldown()
{
    boot();
    tagCard("G1P1");
    step(4500);   // DuctClose
    step(5000);
    g_sends.clear();
}

//------------------------------------------------------------------ tests
static void t_reported_switch_in_lockdown()
{
    boot();
    server("device_state", "tagger");
    CHECK(roundColor() == PURPLE);
    pressSwitch();
    CHECK(relayOpen());
    step(4500);
    CHECK(!relayOpen());
    CHECK(roundColor() == PURPLE);
    CHECK(duct_available);
    CHECK(!sentDeviceState());
    server("device_state", "back");
    CHECK(roundColor() == YELLOW);
    tagCard("G1P1");
    CHECK(relayOpen());
}

static void t_lockdown_starts_within_open_window()
{
    boot();
    tagCard("G1P1");          // cooltime = 30, 도어 열림
    CHECK(relayOpen());
    step(1000);
    server("device_state", "tagger");
    CHECK(roundColor() == PURPLE);
    step(4000);               // 봉쇄 중 DuctClose
    CHECK(!relayOpen());
    CHECK(roundColor() == PURPLE);
    CHECK(switchColor() == PURPLE);
    CHECK(lineColor() == PURPLE);
    CHECK(!sentDeviceState());
    step(60000);              // 봉쇄 중 쿨타임 정지
    CHECK(!duct_available);
    CHECK(!sentDeviceState());
    server("device_state", "back");
    CHECK(sent("device_state=lock"));
    CHECK(roundColor() == RED);
    step(29000);              // 해제 시점부터 30초: 너무 일찍 풀리면 안 된다
    CHECK(!duct_available);
    step(2000);
    CHECK(duct_available);
    CHECK(sent("device_state=activate"));
    CHECK(roundColor() == YELLOW);
}

// 카드를 대고 있으면 RfidLoop 가 500ms 마다 다시 읽는다. 열린 4초 동안은 재실행되면 안 된다.
static void t_mmmm_held_in_lockdown()
{
    boot();
    server("device_state", "tagger");
    tagCard("MMMM");
    for (int i = 0; i < 7; i++) {   // 0.5s ~ 3.5s 반복 읽기
        step(500);
        tagCard("MMMM");
    }
    CHECK(duct_close_timer.getNumTimers() == 1);
    step(700);                      // 첫 열림 후 4.2s
    CHECK(!relayOpen());
    CHECK(duct_close_timer.getNumTimers() == 0);
    CHECK(switch_available);
    CHECK(roundColor() == PURPLE);
}

static void t_mmmm_in_lockdown_available()
{
    boot();
    server("device_state", "tagger");
    tagCard("MMMM");
    CHECK(relayOpen());
    CHECK(roundColor() == PURPLE);
    CHECK(duct_available);
    step(4500);
    CHECK(!relayOpen());
    CHECK(roundColor() == PURPLE);
    CHECK(duct_available);
    CHECK(switch_available);
    CHECK(!sentDeviceState());
    server("device_state", "back");
    CHECK(roundColor() == YELLOW);
}

static void t_mmmm_in_lockdown_cooldown()
{
    bootInCooldown();
    server("device_state", "tagger");
    tagCard("MMMM");
    CHECK(relayOpen());
    step(4500);
    CHECK(!relayOpen());
    CHECK(roundColor() == PURPLE);
    CHECK(!sentDeviceState());
    CHECK(!duct_available);
    CHECK(current_time == 5);
    server("device_state", "back");
    CHECK(roundColor() == RED);
    step(26000);              // 남은 25초
    CHECK(duct_available);
}

static void t_lockdown_starts_within_mmmm_window_cooldown()
{
    bootInCooldown();
    tagCard("MMMM");          // 봉쇄 아님: 이전 상태 기억 후 오픈
    step(1000);
    server("device_state", "tagger");
    step(4000);               // 봉쇄 중 MmmmClose
    CHECK(!relayOpen());
    CHECK(roundColor() == PURPLE);
    CHECK(lineColor() == PURPLE);
    CHECK(!sentDeviceState());
    CHECK(!duct_available);
    server("device_state", "back");
    CHECK(sent("device_state=lock"));
    CHECK(roundColor() == RED);
    step(26000);
    CHECK(duct_available);
}

static void t_lockdown_starts_within_mmmm_window_available()
{
    boot();
    tagCard("MMMM");
    step(1000);
    server("device_state", "tagger");
    step(4000);
    CHECK(!relayOpen());
    CHECK(roundColor() == PURPLE);
    CHECK(duct_available);
    CHECK(!sentDeviceState());
    server("device_state", "back");
    CHECK(roundColor() == YELLOW);
}

static void t_server_open_in_lockdown()
{
    boot();
    server("device_state", "tagger");
    server("device_state", "open");
    CHECK(relayOpen());
    CHECK(roundColor() == PURPLE);
    step(4500);
    CHECK(!relayOpen());
    CHECK(roundColor() == PURPLE);
    CHECK(duct_available);
    CHECK(!sentDeviceState());
    server("device_state", "back");
    CHECK(roundColor() == YELLOW);
    CHECK(sent("device_state=activate"));
}

static void t_server_open_in_lockdown_cooldown()
{
    bootInCooldown();
    server("device_state", "tagger");
    server("device_state", "open");
    CHECK(relayOpen());
    step(4500);
    CHECK(!relayOpen());
    CHECK(roundColor() == PURPLE);
    CHECK(!sentDeviceState());
    CHECK(!duct_available);
    CHECK(current_time == 5);
    server("device_state", "back");
    CHECK(sent("device_state=lock"));
    step(24000);              // 남은 25초
    CHECK(!duct_available);
    step(2000);
    CHECK(duct_available);
}

// ---- 봉쇄가 아닐 때 기존 동작 회귀
static void t_switch_normal()
{
    boot();
    pressSwitch();
    CHECK(relayOpen());
    CHECK(roundColor() == RED);
    step(4500);
    CHECK(!relayOpen());
    CHECK(sent("device_state=lock"));
    CHECK(switchColor() == YELLOW);
    step(2000);               // cooltime 0
    CHECK(duct_available);
    CHECK(sent("device_state=activate"));
    CHECK(roundColor() == YELLOW);
}

static void t_rfid_normal()
{
    boot();
    tagCard("G1P1");
    step(4500);
    CHECK(sent("device_state=lock"));
    CHECK(!duct_available);
    step(31000);
    CHECK(duct_available);
    CHECK(sent("device_state=activate"));
}

static void t_mmmm_normal_cooldown()
{
    bootInCooldown();
    tagCard("MMMM");
    CHECK(roundColor() == RED);
    step(4500);
    CHECK(sent("device_state=lock"));
    CHECK(!duct_available);
    step(26000);
    CHECK(duct_available);
}

static void t_lockdown_during_cooldown_resumes()
{
    bootInCooldown();
    step(5000);               // current_time = 10
    server("device_state", "tagger");
    step(60000);
    CHECK(!duct_available);
    CHECK(current_time == 10);
    server("device_state", "back");
    step(21000);
    CHECK(duct_available);
}

//------------------------------------------------------------------ runner
//------------------------------------------------------------------ OTA
static std::string otaUrl(const char *tag, const char *suffix)
{
    return std::string(OTA_BASE_URL) + tag + "/" + HAS_PROFILE + suffix;
}

static bool otaUrlsAre(const char *tag)
{
    return g_ota_urls.size() == 3 &&
           g_ota_urls[0] == otaUrl(tag, ".bin") &&
           g_ota_urls[1] == otaUrl(tag, ".version.txt") &&
           g_ota_urls[2] == otaUrl(tag, ".sig");
}

static void t_ota_parse()
{
    struct Case { const char *state; OtaRequest expect; const char *tag; };
    const Case cases[] = {
        {"github",         OTA_VALID,       "duct-prd"},
        {"github_prd",     OTA_VALID,       "duct-prd"},
        {"github_rc",      OTA_VALID,       "duct-rc"},
        {"github_dev",     OTA_VALID,       "duct-dev"},
        {"github@35",      OTA_VALID,       "duct-v35"},
        {"github@123456",  OTA_VALID,       "duct-v123456"},
        {"github_x",       OTA_INVALID,     ""},
        {"github_",        OTA_INVALID,     ""},
        {"github@",        OTA_INVALID,     ""},
        {"github@abc",     OTA_INVALID,     ""},
        {"github@1234567", OTA_INVALID,     ""},
        {"github@035",     OTA_INVALID,     ""},
        {"github_rc@35",   OTA_INVALID,     ""},
        {"githubx",        OTA_NOT_REQUEST, ""},
        {"activate",       OTA_NOT_REQUEST, ""},
        {"",               OTA_NOT_REQUEST, ""},
    };
    for (const Case &c : cases) {
        char tag[24] = "";
        OtaRequest r = ParseOtaRequest(c.state, tag, sizeof(tag));
        if (r != c.expect || (r == OTA_VALID && strcmp(tag, c.tag) != 0)) {
            printf("    FAIL \"%s\" -> %d \"%s\"\n", c.state, (int)r, tag);
            g_fails++;
        }
    }
    CHECK(ParseOtaRequest(nullptr, nullptr, 0) == OTA_NOT_REQUEST);
}

static void t_ota_prd_urls()
{
    boot();
    server("device_state", "github");
    CHECK(g_ota_checks == 1);
    CHECK(otaUrlsAre("duct-prd"));
    CHECK(g_ota_current == FIRMWARE_VER);
}

static void t_ota_channels_and_pin()
{
    boot();
    const char *states[] = {"github_rc", "github_dev", "github@35"};
    const char *tags[] = {"duct-rc", "duct-dev", "duct-v35"};
    for (int i = 0; i < 3; i++) {
        server("device_state", "setting");   // 값이 바뀌어야 다시 감지된다
        server("device_state", states[i]);
        CHECK(otaUrlsAre(tags[i]));
    }
    CHECK(g_ota_checks == 3);
}

static void t_ota_skip_reports_setting()
{
    boot();
    g_ota_mode = OTA_STUB_SKIP;
    server("device_state", "github");
    CHECK(sent("device_state=setting"));
    CHECK(!sent("device_state=ota_error"));
}

static void t_ota_failure_reports_error()
{
    boot();
    g_ota_mode = OTA_STUB_FAIL;
    server("device_state", "github_rc");
    CHECK(sent("device_state=ota_error"));
    CHECK(!sent("device_state=setting"));
}

static void t_ota_success_reports_setting_and_restarts()
{
    boot();
    g_ota_mode = OTA_STUB_SUCCESS;
    bool restarted = false;
    try {
        server("device_state", "github_dev");
    } catch (const OtaRestart &) {
        restarted = true;
    }
    CHECK(restarted);
    CHECK(sent("device_state=setting"));
    CHECK(!sent("device_state=ota_error"));
}

// 서버가 기기의 결과 보고를 my에 다시 내려주지 않아도(또는 보고 전송이 실패해도),
// 운영자가 같은 요청을 다시 보내면 OTA가 다시 실행돼야 한다.
static void t_ota_retry_same_request_after_failure()
{
    boot();
    g_ota_mode = OTA_STUB_FAIL;
    server("device_state", "github_rc");
    CHECK(g_ota_checks == 1);
    server("device_state", "github_rc");   // 다른 값을 거치지 않고 같은 요청을 다시 보냄
    CHECK(g_ota_checks == 2);
}

static void t_ota_retry_same_request_after_skip()
{
    boot();
    g_ota_mode = OTA_STUB_SKIP;
    server("device_state", "github");
    server("device_state", "github");
    CHECK(g_ota_checks == 2);
}

static void t_ota_invalid_reports_error_without_download()
{
    boot();
    server("device_state", "github_x");
    CHECK(g_ota_checks == 0);
    CHECK(sent("device_state=ota_error"));
}

static void t_ota_githubx_is_not_a_request()
{
    boot();
    server("device_state", "githubx");
    CHECK(g_ota_checks == 0);
    CHECK(!sentDeviceState());
}

struct Test { const char *name; void (*fn)(); };
static const Test TESTS[] = {
    {"봉쇄 중 내부 스위치 (제보 재현)",            t_reported_switch_in_lockdown},
    {"도어 열림 4초 안에 봉쇄 시작",               t_lockdown_starts_within_open_window},
    {"봉쇄 중 MMMM (사용 가능 상태)",              t_mmmm_in_lockdown_available},
    {"봉쇄 중 MMMM (쿨타임 중)",                   t_mmmm_in_lockdown_cooldown},
    {"MMMM 열림 4초 안에 봉쇄 시작 (쿨타임 중)",    t_lockdown_starts_within_mmmm_window_cooldown},
    {"MMMM 열림 4초 안에 봉쇄 시작 (사용 가능)",    t_lockdown_starts_within_mmmm_window_available},
    {"봉쇄 중 서버 device_state=open",             t_server_open_in_lockdown},
    {"봉쇄 중 서버 device_state=open (쿨타임 중)",  t_server_open_in_lockdown_cooldown},
    {"봉쇄 중 MMMM 카드를 대고 있음 (반복 읽기)",   t_mmmm_held_in_lockdown},
    {"[회귀] 봉쇄 아님: 내부 스위치",               t_switch_normal},
    {"[회귀] 봉쇄 아님: RFID 사용 후 쿨타임 복구",  t_rfid_normal},
    {"[회귀] 봉쇄 아님: 쿨타임 중 MMMM",            t_mmmm_normal_cooldown},
    {"[회귀] 쿨타임 중 봉쇄 → 해제 시 이어서 진행", t_lockdown_during_cooldown_resumes},
    {"OTA 요청 해석 (채널, 버전 고정, 잘못된 값)",  t_ota_parse},
    {"OTA github → prd 주소와 현재 버전",          t_ota_prd_urls},
    {"OTA github_rc / github_dev / github@35 주소", t_ota_channels_and_pin},
    {"OTA 스킵 → setting",                          t_ota_skip_reports_setting},
    {"OTA 실패 → ota_error",                        t_ota_failure_reports_error},
    {"OTA 성공 → setting 후 재부팅",                t_ota_success_reports_setting_and_restarts},
    {"OTA 실패 뒤 같은 요청 다시 → 다시 실행",      t_ota_retry_same_request_after_failure},
    {"OTA 스킵 뒤 같은 요청 다시 → 다시 실행",      t_ota_retry_same_request_after_skip},
    {"OTA 잘못된 요청 → 다운로드 없이 ota_error",   t_ota_invalid_reports_error_without_download},
    {"githubx 는 OTA 요청이 아님",                  t_ota_githubx_is_not_a_request},
};

int main()
{
    int failed = 0;
    for (const Test &t : TESTS) {
        fflush(stdout);
        pid_t pid = fork();  // 전역 상태를 테스트마다 새로 시작
        if (pid == 0) {
            t.fn();
            fflush(stdout);
            _exit(g_fails ? 1 : 0);
        }
        int status = 0;
        waitpid(pid, &status, 0);
        bool ok = WIFEXITED(status) && WEXITSTATUS(status) == 0;
        printf("%s  %s\n", ok ? "PASS" : "FAIL", t.name);
        if (!ok) failed++;
    }
    printf("\n%d/%d passed\n", (int)(sizeof(TESTS) / sizeof(TESTS[0])) - failed,
           (int)(sizeof(TESTS) / sizeof(TESTS[0])));
    return failed ? 1 : 0;
}
