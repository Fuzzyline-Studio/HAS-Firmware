// 파티션 표 쓰기 경로 확인 (2차 이전 설계 10.8). 매장 장치에 올리지 않는다.
// 시리얼 115200에서 한 글자 명령:
//   r  지금 표 판정·항목·슬롯      s  지금 표를 같은 바이트로 다시 쓰기
//   e  새 spiffs 자리 지우기·확인   m  min_spiffs 표 쓰기 (기본 표 + app0 실행일 때만)
//   b  재부팅
#include <Arduino.h>
#include <HASPartition.h>
#include "has_min_spiffs_table.h"

static uint8_t g_table[HAS_PART_TABLE_LEN];
static uint8_t g_check[HAS_PART_TABLE_LEN];
static uint8_t g_target[HAS_PART_TABLE_LEN];

static uint32_t U32(const uint8_t *p) { return p[0] | (p[1] << 8) | (p[2] << 16) | ((uint32_t)p[3] << 24); }

static void PrintTable()
{
    const HasPartPort &port = HasPartDevicePort();
    if (!port.read_table(g_table)) {
        Serial.println("read failed");
        return;
    }
    Serial.printf("kind=%s running=%s boot=%s confirmed=%d\n", HasPartKindName(HasPartClassify(g_table, sizeof(g_table))),
                  HasPartSlotName(port.running_slot()), HasPartSlotName(port.boot_slot()), port.running_confirmed());
    for (int pos = 0; pos < HAS_PART_TABLE_LEN; pos += 32) {
        const uint8_t *p = g_table + pos;
        if (p[0] != 0xAA || p[1] != 0x50) break;
        Serial.printf("  %-16.16s type=%u sub=0x%02x 0x%06x 0x%06x\n", (const char *)p + 12, p[2], p[3],
                      (unsigned)U32(p + 4), (unsigned)U32(p + 8));
    }
}

static void WriteAndCheck(const uint8_t *table)
{
    const HasPartPort &port = HasPartDevicePort();
    unsigned long t0 = millis();
    bool ok = port.write_table(table);
    unsigned long ms = millis() - t0;
    bool same = ok && port.read_table(g_check) && memcmp(g_check, table, HAS_PART_TABLE_LEN) == 0;
    if (ok)
        Serial.printf("write=ESP_OK readback=%s %lums\n", same ? "same" : "DIFF", ms);
    else
        Serial.printf("write=FAIL err=0x%x readback=%s %lums\n", port.last_error ? (unsigned)port.last_error() : 0u,
                      same ? "same" : "DIFF", ms);
}

void setup()
{
    Serial.begin(115200);
    delay(300);
    Serial.println("\n[SPIKE] partition write path (r s e m b)");
    PrintTable();
}

void loop()
{
    if (!Serial.available()) return;
    char c = Serial.read();
    const HasPartPort &port = HasPartDevicePort();
    if (c == 'r') {
        PrintTable();
    } else if (c == 's') {
        if (port.read_table(g_table)) WriteAndCheck(g_table);
    } else if (c == 'e') {
        Serial.printf("spiffs_new erase=%s\n", port.erase_spiffs_new() ? "ok (all FF)" : "FAIL");
    } else if (c == 'm') {
        port.read_table(g_table);
        if (HasPartClassify(g_table, sizeof(g_table)) != HAS_PART_DEFAULT || port.running_slot() != HAS_PART_SLOT_APP0) {
            Serial.println("m: 기본 표 + app0 실행일 때만");
            return;
        }
        memset(g_target, 0xFF, sizeof(g_target));
        memcpy(g_target, HAS_MIN_SPIFFS_TABLE, HAS_MIN_SPIFFS_TABLE_USED);
        WriteAndCheck(g_target);
        Serial.println("b로 재부팅한 뒤 r로 확인");
    } else if (c == 'b') {
        Serial.println("restart");
        delay(100);
        esp_restart();
    }
}
