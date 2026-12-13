// 가짜 장치: 플래시의 표, 실행·부팅 슬롯, 재부팅, 시도 표시(RTC 메모리)를 흉내 낸다.
// restart()는 FakeRestart를 던지고, 재부팅 뒤처럼 실행 슬롯 = 부팅 슬롯으로 바꾼다(시도 표시는 남는다).
// 시험 파일 하나에서 FakeDevice g_dev; 를 정의한다.
#pragma once
#include <Arduino.h>
#include <cstring>
#include <vector>
#include "HASPartition.h"

struct FakeRestart {};

struct FakeDevice {
    uint8_t table[HAS_PART_TABLE_LEN];
    HasPartSlot running = HAS_PART_SLOT_APP0;
    HasPartSlot boot = HAS_PART_SLOT_APP0;
    bool confirmed = true;
    bool marker = false;
    bool copy_ok = true;
    bool spiffs_ok = true;
    int fail_writes = 0;   // 앞으로 이만큼의 write_table은 false를 돌려주고 last_error가 0x105가 된다
    bool erase_fail_err = false;
    int bad_writes = 0;   // 앞으로 이만큼의 write_table은 ESP_OK인데 한 바이트가 틀리게 써진다
    int writes = 0, reads = 0, copies = 0, restarts = 0, spiffs_erases = 0;
};
extern FakeDevice g_dev;

inline void FakeLoadTable(const std::vector<uint8_t> &t) { memcpy(g_dev.table, t.data(), HAS_PART_TABLE_LEN); }

inline bool FakeRead(uint8_t *out)
{
    g_dev.reads++;
    memcpy(out, g_dev.table, HAS_PART_TABLE_LEN);
    return true;
}
inline bool FakeWrite(const uint8_t *t)
{
    g_dev.writes++;
    if (g_dev.fail_writes > 0) {
        g_dev.fail_writes--;
        return false;
    }
    memcpy(g_dev.table, t, HAS_PART_TABLE_LEN);
    if (g_dev.bad_writes > 0) {
        g_dev.bad_writes--;
        g_dev.table[40] ^= 0x01;
    }
    return true;
}
inline bool FakeEraseSpiffs() { g_dev.spiffs_erases++; return g_dev.spiffs_ok; }
inline int FakeLastError() { return 0x105; }
inline HasPartSlot FakeRunning() { return g_dev.running; }
inline HasPartSlot FakeBoot() { return g_dev.boot; }
inline bool FakeConfirmed() { return g_dev.confirmed; }
inline bool FakeCopy(Print &)
{
    g_dev.copies++;
    if (!g_dev.copy_ok) return false;
    g_dev.boot = HAS_PART_SLOT_APP0;
    return true;
}
inline void FakeRestartFn()
{
    g_dev.restarts++;
    g_dev.running = g_dev.boot;
    throw FakeRestart{};
}
inline bool FakeMarkerGet() { return g_dev.marker; }
inline void FakeMarkerSet(bool on) { g_dev.marker = on; }

inline const HasPartPort &FakePort()
{
    static const HasPartPort port = {FakeRead, FakeWrite, FakeEraseSpiffs, FakeRunning, FakeBoot,
                                     FakeConfirmed, FakeCopy, FakeRestartFn, FakeMarkerGet, FakeMarkerSet, FakeLastError};
    return port;
}
