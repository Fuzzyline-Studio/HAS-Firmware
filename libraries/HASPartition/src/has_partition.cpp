// 표 판정, 단계 결정, 이전 단계. 장치와 호스트 테스트가 같이 쓴다(장치 접근은 HasPartPort).
#include <Arduino.h>
#include <string.h>
#include "HASPartition.h"
#include "has_min_spiffs_table.h"

#define HAS_PART_MAX_ENTRIES 16
#define HAS_PART_FLASH_SIZE  0x400000u

struct HasPartEntry {
    uint8_t type, subtype;
    uint32_t offset, size;
};

static uint8_t s_table[HAS_PART_TABLE_LEN];   // 지금 표 (3KB씩 정적으로: loop 태스크 스택을 쓰지 않는다)
static uint8_t s_check[HAS_PART_TABLE_LEN];   // 다시 읽은 표
static uint8_t s_target[HAS_PART_TABLE_LEN];  // 쓸 표 (플래시 쓰기 원본은 RAM에 있어야 한다)

static uint32_t ReadU32(const uint8_t *p)
{
    return (uint32_t)p[0] | ((uint32_t)p[1] << 8) | ((uint32_t)p[2] << 16) | ((uint32_t)p[3] << 24);
}

HasPartKind HasPartClassify(const uint8_t *table, size_t len)
{
    if (table == nullptr || len < HAS_PART_TABLE_LEN) return HAS_PART_UNKNOWN;
    HasPartEntry e[HAS_PART_MAX_ENTRIES];
    int n = 0;
    for (size_t pos = 0; pos + 32 <= HAS_PART_TABLE_LEN; pos += 32) {
        const uint8_t *p = table + pos;
        if (p[0] == 0xFF && p[1] == 0xFF) break;   // 항목 끝
        if (p[0] == 0xEB && p[1] == 0xEB) {         // md5 항목: 앞 항목들의 md5
            for (int i = 2; i < 16; i++)
                if (p[i] != 0xFF) return HAS_PART_UNKNOWN;
            uint8_t md5[16];
            HasPartMd5(table, pos, md5);
            if (memcmp(md5, p + 16, 16) != 0) return HAS_PART_UNKNOWN;
            break;
        }
        if (p[0] != 0xAA || p[1] != 0x50 || n == HAS_PART_MAX_ENTRIES) return HAS_PART_UNKNOWN;
        e[n].type = p[2];
        e[n].subtype = p[3];
        e[n].offset = ReadU32(p + 4);
        e[n].size = ReadU32(p + 8);
        if (e[n].size == 0 || e[n].offset < HAS_PART_TABLE_OFFSET + HAS_PART_SECTOR ||
            e[n].offset > HAS_PART_FLASH_SIZE || e[n].size > HAS_PART_FLASH_SIZE - e[n].offset)
            return HAS_PART_UNKNOWN;
        n++;
    }
    if (n == 0) return HAS_PART_UNKNOWN;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (e[i].offset < e[j].offset + e[j].size && e[j].offset < e[i].offset + e[i].size) return HAS_PART_UNKNOWN;

    const HasPartEntry *app0 = nullptr, *app1 = nullptr, *nvs = nullptr, *otadata = nullptr;
    int apps = 0;
    for (int i = 0; i < n; i++) {
        if (e[i].type == 0x00) {
            apps++;
            if (e[i].subtype == 0x10) app0 = &e[i];
            if (e[i].subtype == 0x11) app1 = &e[i];
        } else if (e[i].type == 0x01 && e[i].subtype == 0x02) {
            nvs = &e[i];
        } else if (e[i].type == 0x01 && e[i].subtype == 0x00) {
            otadata = &e[i];
        }
    }
    if (apps != 2 || app0 == nullptr || app1 == nullptr) return HAS_PART_UNKNOWN;
    if (app0->offset == 0x10000 && app0->size == 0x1E0000 && app1->offset == 0x1F0000 && app1->size == 0x1E0000)
        return HAS_PART_MIN_SPIFFS;   // spiffs·coredump 모양은 보지 않는다 (2.x min_spiffs도 목표)
    if (app0->offset == 0x10000 && app0->size == 0x140000 && app1->offset == 0x150000 && app1->size == 0x140000 &&
        nvs != nullptr && nvs->offset == 0x9000 && nvs->size == 0x5000 &&
        otadata != nullptr && otadata->offset == 0xE000 && otadata->size == 0x2000)
        return HAS_PART_DEFAULT;
    return HAS_PART_UNKNOWN;
}

HasPartAction HasPartDecide(HasPartKind kind, HasPartSlot running, HasPartSlot boot, bool running_confirmed)
{
    if (kind == HAS_PART_MIN_SPIFFS) return HAS_PART_GO_OTA;
    if (kind != HAS_PART_DEFAULT) return HAS_PART_REFUSE_UNKNOWN;   // 설계 16절 1: 모르는 표는 앱 OTA도 하지 않는다
    if (running != boot) return HAS_PART_REFUSE_PENDING;
    if (running == HAS_PART_SLOT_APP1) return HAS_PART_SELF_COPY;
    if (running == HAS_PART_SLOT_APP0) return running_confirmed ? HAS_PART_REPLACE_TABLE : HAS_PART_REFUSE_UNCONFIRMED;
    return HAS_PART_REFUSE_UNKNOWN;
}

const char *HasPartKindName(HasPartKind kind)
{
    switch (kind) {
        case HAS_PART_MIN_SPIFFS: return "min_spiffs";
        case HAS_PART_DEFAULT: return "default";
        default: return "unknown";
    }
}

const char *HasPartSlotName(HasPartSlot slot)
{
    switch (slot) {
        case HAS_PART_SLOT_APP0: return "app0";
        case HAS_PART_SLOT_APP1: return "app1";
        default: return "none";
    }
}

HasPartKind HasPartReadKind(const HasPartPort &port)
{
    if (!port.read_table(s_table)) return HAS_PART_UNKNOWN;
    return HasPartClassify(s_table, sizeof(s_table));
}

// 실패한 장치 호출의 오류 코드를 " err=0x.."로 덧붙인다 (last_error가 있는 포트만)
static void LogErr(const HasPartPort &port, Print &log)
{
    if (port.last_error != nullptr) log.printf(" err=0x%x", (unsigned)port.last_error());
}

static bool WriteVerified(const HasPartPort &port, const uint8_t *table, const char *what, Print &log)
{
    for (int attempt = 1; attempt <= HAS_PART_WRITE_TRIES; attempt++) {
        bool wrote = port.write_table(table);
        if (wrote && port.read_table(s_check) && memcmp(s_check, table, HAS_PART_TABLE_LEN) == 0)
            return true;
        log.printf("[PART] %s write attempt %d failed", what, attempt);
        if (!wrote) LogErr(port, log);
        log.println();
    }
    return false;
}

// 10.5 표 교체. s_table에 지금(기본) 표가 들어 있어야 한다.
static HasPartResult ReplaceTable(const HasPartPort &port, Print &log)
{
    if (!port.erase_spiffs_new()) {
        log.print("[PART] spiffs erase failed");
        LogErr(port, log);
        log.println();
        return HAS_PART_FAILED;
    }
    memset(s_target, 0xFF, sizeof(s_target));
    memcpy(s_target, HAS_MIN_SPIFFS_TABLE, HAS_MIN_SPIFFS_TABLE_USED);
    port.marker_set(true);
#ifdef HAS_PART_TEST_RESTART_AFTER_MARK
    log.println("[PART] test: restart after marker");   // 사무실 QA i 전용 빌드
    port.restart();
#endif
    if (WriteVerified(port, s_target, "table", log)) {
        port.marker_set(false);
        log.println("[PART] table replaced, restart");
        port.restart();
        return HAS_PART_FAILED;   // 장치에서는 오지 않는다
    }
    if (WriteVerified(port, s_table, "restore", log))
        log.println("[PART] partition write failed, original table restored");
    else
        log.println("[PART] partition write failed, restore failed - 전원을 끄지 말고 USB로 복구");
    return HAS_PART_FAILED;   // 시도 표시는 남긴다: 전원을 다시 켜야 다시 시도한다
}

HasPartResult HasPartPrepareForOta(const HasPartPort &port, Print &log)
{
    if (!port.read_table(s_table)) {
        log.println("[PART] table read failed");
        return HAS_PART_FAILED;
    }
    HasPartKind kind = HasPartClassify(s_table, sizeof(s_table));
    HasPartSlot running = port.running_slot();
    HasPartSlot boot = port.boot_slot();
    bool confirmed = port.running_confirmed();
    log.printf("[PART] table=%s running=%s boot=%s confirmed=%d\n", HasPartKindName(kind),
               HasPartSlotName(running), HasPartSlotName(boot), confirmed ? 1 : 0);
    if (kind == HAS_PART_MIN_SPIFFS) {
        if (port.marker_get()) port.marker_set(false);
        return HAS_PART_CONTINUE;
    }
    if (kind == HAS_PART_UNKNOWN && port.marker_get()) {
        // 지난 시도의 표 복구가 실패했고 장치는 아직 실행 중이다. 전원·리셋 없이 USB ZIP으로 설치해야 한다
        log.println("[PART] table broken after failed restore - 전원을 끄거나 리셋하지 말고 그 프로필 USB ZIP으로 설치");
        return HAS_PART_FAILED;
    }
    if (kind == HAS_PART_DEFAULT && port.marker_get()) {
        log.println("[PART] partition attempt interrupted - USB로 복구하거나 전원을 다시 켠 뒤 요청");
        return HAS_PART_FAILED;
    }
    switch (HasPartDecide(kind, running, boot, confirmed)) {
        case HAS_PART_GO_OTA:
            return HAS_PART_CONTINUE;
        case HAS_PART_SELF_COPY:
            log.println("[PART] self copy app1 -> app0");
            if (!port.copy_running_to_app0(log)) {
                log.println("[PART] self copy failed");
                return HAS_PART_FAILED;
            }
            log.println("[PART] self copy done, restart");
            port.restart();
            return HAS_PART_FAILED;   // 장치에서는 오지 않는다
        case HAS_PART_REPLACE_TABLE:
            return ReplaceTable(port, log);
        case HAS_PART_REFUSE_PENDING:
            log.println("[PART] pending boot change");
            return HAS_PART_FAILED;
        case HAS_PART_REFUSE_UNCONFIRMED:
            log.println("[PART] app not confirmed");
            return HAS_PART_FAILED;
        case HAS_PART_REFUSE_UNKNOWN:
        default:
            log.println("[PART] unknown partition table");
            return HAS_PART_FAILED;
    }
}
