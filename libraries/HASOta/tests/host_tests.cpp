// HASOta 호스트 테스트: 요청 해석, 채널 주소, 결과 보고, 파티션 단계와의 연결(가짜 장치로 재부팅 이어가기).
// 실행: python3 libraries/HASOta/tests/run_tests.py
#include <Arduino.h>
#include <fstream>
#include <iterator>
#include <string>
#include <vector>
#include "HASOta.h"
#include "HASPartition.h"
#include "SecureOTA.h"
#include "fake_port.h"

FakeDevice g_dev;
const HasPartPort &HasPartDevicePort() { return FakePort(); }

OtaStubMode g_ota_mode = OTA_STUB_SKIP;
std::vector<std::string> g_ota_urls;
std::string g_ota_secret;
int g_ota_current = -1;
int g_ota_checks = 0;

static std::vector<std::string> g_events;   // "report:<state>", "installed"
static void Report(const char *state) { g_events.push_back(std::string("report:") + state); }
static void Installed() { g_events.push_back("installed"); }
static const HasOtaConfig kConfig = {"altar", "store3-error", "test-secret", 27, Report, Installed};

static int g_fails = 0;
#define CHECK(cond)                                                \
    do {                                                           \
        if (!(cond)) {                                             \
            printf("    FAIL line %d: %s\n", __LINE__, #cond);     \
            g_fails++;                                             \
        }                                                          \
    } while (0)

static std::vector<uint8_t> Fixture(const char *name)
{
    std::ifstream f(std::string(FIXTURES_DIR) + "/" + name, std::ios::binary);
    return std::vector<uint8_t>((std::istreambuf_iterator<char>(f)), std::istreambuf_iterator<char>());
}
static std::vector<uint8_t> DeviceTable() { return std::vector<uint8_t>(g_dev.table, g_dev.table + HAS_PART_TABLE_LEN); }

static void Reset(const char *fixture, HasPartSlot running, HasPartSlot boot, OtaStubMode mode)
{
    g_dev = FakeDevice();
    FakeLoadTable(Fixture(fixture));
    g_dev.running = running;
    g_dev.boot = boot;
    g_ota_mode = mode;
    g_ota_urls.clear();
    g_ota_secret.clear();
    g_ota_current = -1;
    g_ota_checks = 0;
    g_events.clear();
}

enum Step { STEP_RETURNED, STEP_NOT_REQUEST, STEP_RESTART, STEP_OTA_RESTART };
static Step Call(const char *state)
{
    Stream log;
    try {
        return HasOtaHandle(kConfig, state, log) ? STEP_RETURNED : STEP_NOT_REQUEST;
    } catch (const FakeRestart &) {
        return STEP_RESTART;
    } catch (const OtaRestart &) {
        return STEP_OTA_RESTART;
    }
}
static const HasPartSlot A0 = HAS_PART_SLOT_APP0, A1 = HAS_PART_SLOT_APP1;
static const std::vector<std::string> kSetting = {"report:setting"};
static const std::vector<std::string> kError = {"report:ota_error"};

static void t_parse()
{
    struct { const char *state; HasOtaRequest expect; const char *tag; } cases[] = {
        {"github", HAS_OTA_VALID, "altar-prd"},        {"github_prd", HAS_OTA_VALID, "altar-prd"},
        {"github_rc", HAS_OTA_VALID, "altar-rc"},      {"github_dev", HAS_OTA_VALID, "altar-dev"},
        {"github@35", HAS_OTA_VALID, "altar-v35"},     {"github@123456", HAS_OTA_VALID, "altar-v123456"},
        {"github_x", HAS_OTA_INVALID, ""},             {"github_", HAS_OTA_INVALID, ""},
        {"github@", HAS_OTA_INVALID, ""},              {"github@0", HAS_OTA_INVALID, ""},
        {"github@012", HAS_OTA_INVALID, ""},           {"github@1234567", HAS_OTA_INVALID, ""},
        {"github@3a", HAS_OTA_INVALID, ""},            {"github_dev ", HAS_OTA_INVALID, ""},
        {"githubx", HAS_OTA_NOT_REQUEST, ""},          {"setting", HAS_OTA_NOT_REQUEST, ""},
        {"", HAS_OTA_NOT_REQUEST, ""},                 {nullptr, HAS_OTA_NOT_REQUEST, ""},
    };
    for (auto &c : cases) {
        char tag[HAS_OTA_TAG_SIZE] = "";
        HasOtaRequest r = HasOtaParse("altar", c.state, tag, sizeof(tag));
        if (r != c.expect || (r == HAS_OTA_VALID && strcmp(tag, c.tag) != 0)) {
            printf("    FAIL parse %s: %d tag=%s\n", c.state ? c.state : "(null)", r, tag);
            g_fails++;
        }
    }
    CHECK(HasOtaAssetUrl("subaltar-dev", "store2-city", ".bin") ==
          "https://github.com/Fuzzyline-Studio/HAS-Firmware/releases/download/subaltar-dev/store2-city.bin");
}

static void t_not_request_touches_nothing()
{
    Reset("arduino3_default.bin", A0, A0, OTA_STUB_SUCCESS);
    CHECK(Call("setting") == STEP_NOT_REQUEST);
    CHECK(Call("githubx") == STEP_NOT_REQUEST);
    CHECK(g_events.empty() && g_dev.reads == 0 && g_ota_checks == 0);
}

static void t_invalid_skips_partition()
{
    Reset("arduino3_default.bin", A0, A0, OTA_STUB_SUCCESS);
    CHECK(Call("github_x") == STEP_RETURNED);
    CHECK(g_events == kError);
    CHECK(g_dev.reads == 0 && g_dev.writes == 0 && g_ota_checks == 0);
}

static void t_channels_and_urls()
{
    Reset("arduino3_min_spiffs.bin", A1, A1, OTA_STUB_SKIP);
    CHECK(Call("github_rc") == STEP_RETURNED);
    CHECK(g_ota_urls.size() == 3);
    if (g_ota_urls.size() == 3) {
        CHECK(g_ota_urls[0] == HAS_OTA_BASE_URL "altar-rc/store3-error.bin");
        CHECK(g_ota_urls[1] == HAS_OTA_BASE_URL "altar-rc/store3-error.version.txt");
        CHECK(g_ota_urls[2] == HAS_OTA_BASE_URL "altar-rc/store3-error.sig");
    }
    CHECK(g_ota_secret == "test-secret" && g_ota_current == 27);
    CHECK(g_events == kSetting);
    CHECK(g_dev.writes == 0);
}

static void t_fail_reports_error()
{
    Reset("arduino3_min_spiffs.bin", A0, A0, OTA_STUB_FAIL);
    CHECK(Call("github") == STEP_RETURNED);
    CHECK(g_events == kError && g_ota_checks == 1);
}

static void t_success_order()
{
    Reset("arduino3_min_spiffs.bin", A0, A0, OTA_STUB_SUCCESS);
    CHECK(Call("github_dev") == STEP_OTA_RESTART);
    std::vector<std::string> expect = {"installed", "report:setting"};
    CHECK(g_events == expect);
}

static void t_unknown_table_refused()
{
    Reset("huge_app.bin", A0, A0, OTA_STUB_SUCCESS);
    CHECK(Call("github") == STEP_RETURNED);
    CHECK(g_events == kError && g_ota_checks == 0 && g_dev.writes == 0);
}

// 설계 12.2 h: app1·기본 표에서 github_dev 한 번 → 자기 복사, 표 교체, 앱 OTA가 재전송 없이 이어지고 보고는 한 번
static void t_one_request_chain()
{
    Reset("arduino3_default.bin", A1, A1, OTA_STUB_SUCCESS);
    CHECK(Call("github_dev") == STEP_RESTART);       // 자기 복사 (보고 없음)
    CHECK(g_events.empty() && g_dev.running == A0);
    CHECK(Call("github_dev") == STEP_RESTART);       // 재부팅 뒤 같은 요청: 표 교체 (보고 없음)
    CHECK(g_events.empty() && DeviceTable() == Fixture("arduino3_min_spiffs.bin"));
    CHECK(Call("github_dev") == STEP_OTA_RESTART);   // 재부팅 뒤 같은 요청: 앱 OTA
    std::vector<std::string> expect = {"installed", "report:setting"};
    CHECK(g_events == expect && g_ota_checks == 1);
}

// 설계 13.3 5단계: 브리지된 새 펌웨어(기본 표)에 github를 한 번 더 → 같은 버전이라 앱 OTA는 건너뛰고 표만 이전
static void t_second_github_after_bridge()
{
    Reset("arduino3_default.bin", A1, A1, OTA_STUB_SKIP);
    CHECK(Call("github") == STEP_RESTART);
    CHECK(Call("github") == STEP_RESTART);
    CHECK(Call("github") == STEP_RETURNED);
    CHECK(g_events == kSetting);
    CHECK(DeviceTable() == Fixture("arduino3_min_spiffs.bin"));
}

int main()
{
    t_parse();
    t_not_request_touches_nothing();
    t_invalid_skips_partition();
    t_channels_and_urls();
    t_fail_reports_error();
    t_success_order();
    t_unknown_table_refused();
    t_one_request_chain();
    t_second_github_after_bridge();
    if (g_fails) printf("    실패 %d건\n", g_fails);
    return g_fails ? 1 : 0;
}
