// HASPartition 호스트 테스트: 표 판정(실제 표 + 만든 표), 단계 결정 전체 조합, 이전 단계(가짜 장치).
// 실행: python3 libraries/HASPartition/tests/run_tests.py
#include <Arduino.h>
#include <fstream>
#include <iterator>
#include <string>
#include <vector>
#include "HASPartition.h"
#include "has_min_spiffs_table.h"
#include "fake_port.h"

FakeDevice g_dev;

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
    std::vector<uint8_t> data((std::istreambuf_iterator<char>(f)), std::istreambuf_iterator<char>());
    if (data.size() != HAS_PART_TABLE_LEN) {
        printf("    FAIL fixture %s: %zu bytes\n", name, data.size());
        g_fails++;
        data.resize(HAS_PART_TABLE_LEN, 0xFF);
    }
    return data;
}

static std::vector<uint8_t> DeviceTable() { return std::vector<uint8_t>(g_dev.table, g_dev.table + HAS_PART_TABLE_LEN); }
static bool Has(const Print &log, const char *text) { return log.text.find(text) != std::string::npos; }

enum Outcome { OUT_CONTINUE, OUT_FAILED, OUT_RESTART };
static Outcome Run(Print &log)
{
    try {
        return HasPartPrepareForOta(FakePort(), log) == HAS_PART_CONTINUE ? OUT_CONTINUE : OUT_FAILED;
    } catch (const FakeRestart &) {
        return OUT_RESTART;
    }
}
static void Reset(const char *fixture, HasPartSlot running, HasPartSlot boot)
{
    g_dev = FakeDevice();
    FakeLoadTable(Fixture(fixture));
    g_dev.running = running;
    g_dev.boot = boot;
}
static const HasPartSlot A0 = HAS_PART_SLOT_APP0, A1 = HAS_PART_SLOT_APP1, NO = HAS_PART_SLOT_NONE;

//------------------------------------------------------------------ 판정
static void t_md5()
{
    uint8_t out[16];
    const uint8_t abc[16] = {0x90, 0x01, 0x50, 0x98, 0x3c, 0xd2, 0x4f, 0xb0, 0xd6, 0x96, 0x3f, 0x7d, 0x28, 0xe1, 0x7f, 0x72};
    HasPartMd5((const uint8_t *)"abc", 3, out);
    CHECK(memcmp(out, abc, 16) == 0);
    const uint8_t empty[16] = {0xd4, 0x1d, 0x8c, 0xd9, 0x8f, 0x00, 0xb2, 0x04, 0xe9, 0x80, 0x09, 0x98, 0xec, 0xf8, 0x42, 0x7e};
    HasPartMd5((const uint8_t *)"", 0, out);
    CHECK(memcmp(out, empty, 16) == 0);
}

static void t_classify()
{
    // scripts/tests/test_partition_table.py의 EXPECTED_KINDS와 같은 기대값
    struct { const char *file; HasPartKind kind; } cases[] = {
        {"arduino3_default.bin", HAS_PART_DEFAULT},     {"arduino2_default.bin", HAS_PART_DEFAULT},
        {"default_no_md5.bin", HAS_PART_DEFAULT},       {"arduino3_min_spiffs.bin", HAS_PART_MIN_SPIFFS},
        {"arduino2_min_spiffs.bin", HAS_PART_MIN_SPIFFS}, {"huge_app.bin", HAS_PART_UNKNOWN},
        {"nvs_moved.bin", HAS_PART_UNKNOWN},            {"overlap.bin", HAS_PART_UNKNOWN},
        {"beyond_flash.bin", HAS_PART_UNKNOWN},         {"three_ota.bin", HAS_PART_UNKNOWN},
        {"bad_magic.bin", HAS_PART_UNKNOWN},            {"bad_md5.bin", HAS_PART_UNKNOWN},
        {"blank.bin", HAS_PART_UNKNOWN},
    };
    for (auto &c : cases) {
        std::vector<uint8_t> t = Fixture(c.file);
        HasPartKind k = HasPartClassify(t.data(), t.size());
        if (k != c.kind) {
            printf("    FAIL classify %s: %s\n", c.file, HasPartKindName(k));
            g_fails++;
        }
    }
    std::vector<uint8_t> t = Fixture("arduino3_default.bin");
    CHECK(HasPartClassify(t.data(), 100) == HAS_PART_UNKNOWN);
    CHECK(HasPartClassify(nullptr, HAS_PART_TABLE_LEN) == HAS_PART_UNKNOWN);
}

static void t_embedded_table()
{
    // 펌웨어에 넣은 목표 표 + FF = 실제 min_spiffs 빌드 표
    std::vector<uint8_t> mine(HAS_PART_TABLE_LEN, 0xFF);
    memcpy(mine.data(), HAS_MIN_SPIFFS_TABLE, HAS_MIN_SPIFFS_TABLE_USED);
    CHECK(mine == Fixture("arduino3_min_spiffs.bin"));
}

static void t_names()
{
    CHECK(strcmp(HasPartKindName(HAS_PART_MIN_SPIFFS), "min_spiffs") == 0);
    CHECK(strcmp(HasPartKindName(HAS_PART_DEFAULT), "default") == 0);
    CHECK(strcmp(HasPartKindName(HAS_PART_UNKNOWN), "unknown") == 0);
    CHECK(strcmp(HasPartSlotName(A0), "app0") == 0);
    CHECK(strcmp(HasPartSlotName(A1), "app1") == 0);
    CHECK(strcmp(HasPartSlotName(NO), "none") == 0);
}

//------------------------------------------------------------------ 결정 (설계 10.3 표 전체)
static void t_decide()
{
    struct { HasPartKind kind; HasPartSlot running, boot; bool confirmed; HasPartAction expect; } cases[] = {
        {HAS_PART_MIN_SPIFFS, A0, A0, true, HAS_PART_GO_OTA},
        {HAS_PART_MIN_SPIFFS, A1, A0, false, HAS_PART_GO_OTA},
        // 설계 16절 1: 모르는 표는 앱 OTA도 하지 않는다 (사용자 확인 대기. 바뀌면 이 두 줄과 HasPartDecide 한 줄만 고친다)
        {HAS_PART_UNKNOWN, A0, A0, true, HAS_PART_REFUSE_UNKNOWN},
        {HAS_PART_UNKNOWN, A1, A1, true, HAS_PART_REFUSE_UNKNOWN},
        {HAS_PART_DEFAULT, A1, A1, true, HAS_PART_SELF_COPY},
        {HAS_PART_DEFAULT, A1, A1, false, HAS_PART_SELF_COPY},
        {HAS_PART_DEFAULT, A0, A0, true, HAS_PART_REPLACE_TABLE},
        {HAS_PART_DEFAULT, A0, A0, false, HAS_PART_REFUSE_UNCONFIRMED},
        {HAS_PART_DEFAULT, A0, A1, true, HAS_PART_REFUSE_PENDING},
        {HAS_PART_DEFAULT, A1, A0, true, HAS_PART_REFUSE_PENDING},
        {HAS_PART_DEFAULT, NO, NO, true, HAS_PART_REFUSE_UNKNOWN},
    };
    for (auto &c : cases) {
        HasPartAction a = HasPartDecide(c.kind, c.running, c.boot, c.confirmed);
        if (a != c.expect) {
            printf("    FAIL decide %s running=%s boot=%s confirmed=%d: %d (기대 %d)\n", HasPartKindName(c.kind),
                   HasPartSlotName(c.running), HasPartSlotName(c.boot), c.confirmed, a, c.expect);
            g_fails++;
        }
    }
}

//------------------------------------------------------------------ 이전 단계
static void t_min_spiffs_continues()
{
    Reset("arduino3_min_spiffs.bin", A1, A1);
    g_dev.marker = true;   // 지난 교체 성공 뒤 남은 표시는 지운다
    Print log;
    CHECK(Run(log) == OUT_CONTINUE);
    CHECK(g_dev.writes == 0 && g_dev.copies == 0 && g_dev.restarts == 0 && g_dev.spiffs_erases == 0);
    CHECK(!g_dev.marker);
    CHECK(Has(log, "[PART] table=min_spiffs running=app1 boot=app1 confirmed=1"));
}

static void t_unknown_refused()
{
    Reset("huge_app.bin", A0, A0);
    Print log;
    CHECK(Run(log) == OUT_FAILED);
    CHECK(g_dev.writes == 0 && g_dev.spiffs_erases == 0 && g_dev.restarts == 0);
    CHECK(Has(log, "unknown partition table"));
}

static void t_self_copy_then_replace()
{
    Reset("arduino3_default.bin", A1, A1);
    Print log;
    CHECK(Run(log) == OUT_RESTART);   // 자기 복사 → 재부팅
    CHECK(g_dev.copies == 1 && g_dev.writes == 0 && g_dev.running == A0);
    CHECK(Run(log) == OUT_RESTART);   // 같은 요청: 표 교체 → 재부팅
    CHECK(g_dev.spiffs_erases == 1 && g_dev.writes == 1 && !g_dev.marker);
    CHECK(DeviceTable() == Fixture("arduino3_min_spiffs.bin"));
    CHECK(Run(log) == OUT_CONTINUE);  // 같은 요청: 앱 OTA로
    CHECK(g_dev.restarts == 2);
    CHECK(Has(log, "self copy app1 -> app0") && Has(log, "table replaced, restart"));
}

static void t_copy_failure()
{
    Reset("arduino3_default.bin", A1, A1);
    g_dev.copy_ok = false;
    Print log;
    CHECK(Run(log) == OUT_FAILED);
    CHECK(g_dev.restarts == 0 && g_dev.boot == A1);
    CHECK(Has(log, "self copy failed"));
}

static void t_refusals()
{
    Print pending;
    Reset("arduino3_default.bin", A0, A1);
    CHECK(Run(pending) == OUT_FAILED);
    CHECK(Has(pending, "pending boot change"));
    Print unconfirmed;
    Reset("arduino3_default.bin", A0, A0);
    g_dev.confirmed = false;
    CHECK(Run(unconfirmed) == OUT_FAILED);
    CHECK(Has(unconfirmed, "app not confirmed"));
    CHECK(g_dev.writes == 0 && g_dev.spiffs_erases == 0);
}

static void t_interrupted_attempt()
{
    Reset("arduino3_default.bin", A0, A0);
    g_dev.marker = true;   // 지난 시도 중 패닉·워치독·재부팅
    Print log;
    CHECK(Run(log) == OUT_FAILED);
    CHECK(g_dev.writes == 0 && g_dev.spiffs_erases == 0 && g_dev.restarts == 0);
    CHECK(Has(log, "partition attempt interrupted"));
}

static void t_write_retry()
{
    Reset("arduino3_default.bin", A0, A0);
    g_dev.bad_writes = HAS_PART_WRITE_TRIES - 1;   // 마지막 시도에서 맞음
    Print log;
    CHECK(Run(log) == OUT_RESTART);
    CHECK(g_dev.writes == HAS_PART_WRITE_TRIES && !g_dev.marker);
    CHECK(DeviceTable() == Fixture("arduino3_min_spiffs.bin"));
}

static void t_write_failure_restores_original()
{
    Reset("arduino3_default.bin", A0, A0);
    g_dev.bad_writes = HAS_PART_WRITE_TRIES;   // 목표 표는 모두 틀리고, 원래 표 복구는 첫 번에 맞음
    Print log;
    CHECK(Run(log) == OUT_FAILED);
    CHECK(g_dev.writes == HAS_PART_WRITE_TRIES + 1 && g_dev.restarts == 0);
    CHECK(DeviceTable() == Fixture("arduino3_default.bin"));
    CHECK(g_dev.marker);   // 전원을 다시 켜야 다시 시도한다
    CHECK(Has(log, "partition write failed, original table restored"));
    Print again;
    CHECK(Run(again) == OUT_FAILED);   // 같은 요청 재전송: 다시 쓰지 않는다
    CHECK(Has(again, "partition attempt interrupted"));
    CHECK(g_dev.writes == HAS_PART_WRITE_TRIES + 1);
}

static void t_restore_failure()
{
    Reset("arduino3_default.bin", A0, A0);
    g_dev.bad_writes = 2 * HAS_PART_WRITE_TRIES;
    Print log;
    CHECK(Run(log) == OUT_FAILED);
    CHECK(g_dev.writes == 2 * HAS_PART_WRITE_TRIES && g_dev.restarts == 0);
    CHECK(Has(log, "partition write failed, restore failed"));
    CHECK(g_dev.marker);
    CHECK(HasPartReadKind(FakePort()) == HAS_PART_UNKNOWN);   // 복구 쓰기가 틀어진 표
    int writes = g_dev.writes;
    Print again;   // 장치는 계속 실행 중: 같은 요청 재전송
    CHECK(Run(again) == OUT_FAILED);
    CHECK(Has(again, "[PART] table broken after failed restore"));
    CHECK(!Has(again, "unknown partition table") && !Has(again, "interrupted"));
    CHECK(g_dev.writes == writes && g_dev.spiffs_erases == 1 && g_dev.restarts == 0);
}

static void t_spiffs_erase_failure()
{
    Reset("arduino3_default.bin", A0, A0);
    g_dev.spiffs_ok = false;
    Print log;
    CHECK(Run(log) == OUT_FAILED);
    CHECK(g_dev.writes == 0 && !g_dev.marker);   // 표를 건드리기 전이라 표시를 남기지 않는다
    CHECK(Has(log, "spiffs erase failed"));
}

static void t_error_codes_logged()
{
    Reset("arduino3_default.bin", A0, A0);
    g_dev.fail_writes = 1;   // 첫 쓰기만 장치 오류(0x105)
    Print log;
    CHECK(Run(log) == OUT_RESTART);   // 재시도에서 성공
    CHECK(Has(log, "table write attempt 1 failed err=0x105"));
    CHECK(!Has(log, "attempt 2 failed"));

    Reset("arduino3_default.bin", A0, A0);
    g_dev.bad_writes = 1;   // 쓰기는 OK인데 읽기 확인이 틀림: 장치 오류 코드가 없다
    Print mismatch;
    CHECK(Run(mismatch) == OUT_RESTART);
    CHECK(Has(mismatch, "table write attempt 1 failed\n"));

    Reset("arduino3_default.bin", A0, A0);
    g_dev.spiffs_ok = false;
    Print erase;
    CHECK(Run(erase) == OUT_FAILED);
    CHECK(Has(erase, "spiffs erase failed err=0x105\n"));

    Reset("arduino3_default.bin", A0, A0);   // last_error가 없는 포트: 줄이 그대로
    g_dev.spiffs_ok = false;
    HasPartPort bare = FakePort();
    bare.last_error = nullptr;
    Print none;
    CHECK(HasPartPrepareForOta(bare, none) == HAS_PART_FAILED);
    CHECK(Has(none, "spiffs erase failed\n") && !Has(none, "err="));
}

static void t_read_kind()
{
    Reset("arduino2_default.bin", A0, A0);
    CHECK(HasPartReadKind(FakePort()) == HAS_PART_DEFAULT);
}

#ifdef HAS_PART_TEST_RESTART_AFTER_MARK
// 사무실 QA i 빌드: 시도 표시를 남긴 직후 재부팅 → 다음 요청은 다시 시도하지 않는다
static void t_restart_after_mark()
{
    Reset("arduino3_default.bin", A0, A0);
    Print first;
    CHECK(Run(first) == OUT_RESTART);
    CHECK(g_dev.marker && g_dev.writes == 0 && DeviceTable() == Fixture("arduino3_default.bin"));
    Print second;
    CHECK(Run(second) == OUT_FAILED);
    CHECK(Has(second, "partition attempt interrupted") && g_dev.restarts == 1);
}
#endif

int main()
{
#ifdef HAS_PART_TEST_RESTART_AFTER_MARK
    t_restart_after_mark();
#else
    t_md5();
    t_classify();
    t_embedded_table();
    t_names();
    t_decide();
    t_min_spiffs_continues();
    t_unknown_refused();
    t_self_copy_then_replace();
    t_copy_failure();
    t_refusals();
    t_interrupted_attempt();
    t_write_retry();
    t_write_failure_restores_original();
    t_restore_failure();
    t_spiffs_erase_failure();
    t_error_codes_logged();
    t_read_kind();
#endif
    if (g_fails) printf("    실패 %d건\n", g_fails);
    return g_fails ? 1 : 0;
}
