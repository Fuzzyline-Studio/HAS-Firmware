// HAS 장치 파티션 표 이전 (2차 이전 설계 10절). 기본 표(앱 1280K)를 min_spiffs(앱 1920K)로 바꾼다.
//
//   HasPartPrepareForOta(HasPartDevicePort(), log)   // 올바른 OTA 요청마다 앱 OTA 전에 부른다
//     HAS_PART_CONTINUE: 표가 min_spiffs. 앱 OTA를 이어서 한다
//     HAS_PART_FAILED:   ota_error를 보고한다 (이유는 log에)
//     돌아오지 않음:       자기 복사·표 교체 뒤 재부팅. 재부팅 뒤 같은 요청으로 다시 들어온다
//
// 단계 논리(has_partition.cpp)는 장치 접근을 HasPartPort로 받아 호스트에서 시험한다(tests/).
// ESP32 구현은 has_partition_esp32.cpp.
#pragma once
#include <stddef.h>
#include <stdint.h>

class Print;

#define HAS_PART_TABLE_OFFSET      0x8000
#define HAS_PART_TABLE_LEN         0xC00
#define HAS_PART_SECTOR            0x1000
#define HAS_PART_SPIFFS_NEW_OFFSET 0x3D0000
#define HAS_PART_SPIFFS_NEW_SIZE   0x20000
#define HAS_PART_WRITE_TRIES       3

enum HasPartKind { HAS_PART_MIN_SPIFFS, HAS_PART_DEFAULT, HAS_PART_UNKNOWN };
enum HasPartSlot { HAS_PART_SLOT_NONE = -1, HAS_PART_SLOT_APP0 = 0, HAS_PART_SLOT_APP1 = 1 };
enum HasPartAction {
    HAS_PART_GO_OTA,              // 표가 목표 → 앱 OTA
    HAS_PART_SELF_COPY,           // 기본 표, app1 실행 → app0으로 복사 후 재부팅 (10.4)
    HAS_PART_REPLACE_TABLE,       // 기본 표, app0 실행·확인됨 → 표 교체 후 재부팅 (10.5)
    HAS_PART_REFUSE_UNKNOWN,      // 모르는 표, 또는 실행 슬롯을 모름
    HAS_PART_REFUSE_PENDING,      // 실행 슬롯 ≠ 다음 부팅 슬롯
    HAS_PART_REFUSE_UNCONFIRMED,  // app0이 롤백 대기 (표를 바꾼 뒤 롤백되면 새 표 app1에 앱이 없다)
};
enum HasPartResult { HAS_PART_CONTINUE, HAS_PART_FAILED };

// 장치 접근. 모든 함수가 있어야 한다.
struct HasPartPort {
    bool (*read_table)(uint8_t *out);           // 0x8000에서 HAS_PART_TABLE_LEN 바이트
    bool (*write_table)(const uint8_t *table);  // 0x8000 섹터를 지우고 HAS_PART_TABLE_LEN 바이트를 쓴다. table은 RAM
    bool (*erase_spiffs_new)();                 // 0x3D0000/0x20000을 지우고 모두 0xFF인지 확인
    HasPartSlot (*running_slot)();
    HasPartSlot (*boot_slot)();
    bool (*running_confirmed)();                // 실행 앱이 롤백 대기가 아님 (otadata 없음도 참)
    bool (*copy_running_to_app0)(Print &log);   // 실행 이미지를 app0에 쓰고 검증, 부팅 슬롯을 app0으로
    void (*restart)();                          // 장치에서는 돌아오지 않는다
    bool (*marker_get)();                       // 표 교체 시도 표시 (RTC 메모리: 재부팅에 남고 전원 차단에 지워짐)
    void (*marker_set)(bool on);
    int (*last_error)();                        // 선택(null 가능): 직전에 실패한 write_table·erase_spiffs_new의 플랫폼 오류 코드 (ESP32: esp_err_t)
};

HasPartKind HasPartClassify(const uint8_t *table, size_t len);
HasPartAction HasPartDecide(HasPartKind kind, HasPartSlot running, HasPartSlot boot, bool running_confirmed);
const char *HasPartKindName(HasPartKind kind);   // "min_spiffs" | "default" | "unknown"
const char *HasPartSlotName(HasPartSlot slot);   // "app0" | "app1" | "none"
HasPartKind HasPartReadKind(const HasPartPort &port);   // 부팅 표식용. 읽기 실패는 unknown
HasPartResult HasPartPrepareForOta(const HasPartPort &port, Print &log);

// 장치: has_partition_esp32.cpp (ROM md5, ESP32 포트). 호스트 테스트: 시험 파일이 정의한다.
void HasPartMd5(const uint8_t *data, size_t len, uint8_t out[16]);
const HasPartPort &HasPartDevicePort();
