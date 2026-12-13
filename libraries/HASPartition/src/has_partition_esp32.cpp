// HasPartPort의 ESP32 구현 (설계 10.4, 10.5, 10.8). 장치 빌드에서만 컴파일된다.
#if defined(ARDUINO_ARCH_ESP32)
#include <Arduino.h>
#include <esp_attr.h>
#include <esp_flash.h>
#include <esp_flash_internal.h>   // esp_flash_set_dangerous_write_protection (IDF 자신의 파티션 표 OTA가 쓰는 함수)
#include <esp_image_format.h>
#include <esp_ota_ops.h>
#include <esp_partition.h>
#include <esp_rom_md5.h>
#include <esp_system.h>
#include <esp_task_wdt.h>
#include "HASPartition.h"

#define HAS_PART_MARKER_MAGIC 0x48505431u   // "HPT1"
RTC_NOINIT_ATTR static uint32_t s_marker;   // 재부팅(패닉·워치독·소프트웨어)에 남고 전원 차단에 지워진다

void HasPartMd5(const uint8_t *data, size_t len, uint8_t out[16])
{
    md5_context_t ctx;
    esp_rom_md5_init(&ctx);
    esp_rom_md5_update(&ctx, data, len);
    esp_rom_md5_final(out, &ctx);
}

static bool ReadTable(uint8_t *out)
{
    return esp_flash_read(esp_flash_default_chip, out, HAS_PART_TABLE_OFFSET, HAS_PART_TABLE_LEN) == ESP_OK;
}

static int s_last_err;   // 직전에 실패한 WriteTable·EraseSpiffsNew의 esp_err_t
static int LastError() { return s_last_err; }

// 위험 영역 보호를 잠시 풀고 쓴 뒤 바로 다시 켠다. 캐시·다른 코어 정지는 일반 esp_flash 경로 그대로.
static bool WriteTable(const uint8_t *table)
{
    s_last_err = ESP_OK;
    esp_flash_t *chip = esp_flash_default_chip;
    esp_err_t err = esp_flash_set_dangerous_write_protection(chip, false);
    if (err != ESP_OK) {
        s_last_err = err;
        return false;
    }
    err = esp_flash_erase_region(chip, HAS_PART_TABLE_OFFSET, HAS_PART_SECTOR);
    if (err == ESP_OK) err = esp_flash_write(chip, table, HAS_PART_TABLE_OFFSET, HAS_PART_TABLE_LEN);
    esp_flash_set_dangerous_write_protection(chip, true);
    if (err != ESP_OK) s_last_err = err;
    return err == ESP_OK;
}

static bool EraseSpiffsNew()
{
    s_last_err = ESP_OK;
    esp_err_t err = esp_flash_erase_region(esp_flash_default_chip, HAS_PART_SPIFFS_NEW_OFFSET, HAS_PART_SPIFFS_NEW_SIZE);
    if (err != ESP_OK) {
        s_last_err = err;
        return false;
    }
    static uint8_t buf[256];
    for (uint32_t off = 0; off < HAS_PART_SPIFFS_NEW_SIZE; off += sizeof(buf)) {
        err = esp_flash_read(esp_flash_default_chip, buf, HAS_PART_SPIFFS_NEW_OFFSET + off, sizeof(buf));
        if (err != ESP_OK) {
            s_last_err = err;
            return false;
        }
        for (size_t i = 0; i < sizeof(buf); i++)
            if (buf[i] != 0xFF) {
                s_last_err = ESP_ERR_INVALID_STATE;
                return false;
            }
    }
    return true;
}

static HasPartSlot SlotOf(const esp_partition_t *p)
{
    if (p == nullptr || p->type != ESP_PARTITION_TYPE_APP) return HAS_PART_SLOT_NONE;
    if (p->subtype == ESP_PARTITION_SUBTYPE_APP_OTA_0) return HAS_PART_SLOT_APP0;
    if (p->subtype == ESP_PARTITION_SUBTYPE_APP_OTA_1) return HAS_PART_SLOT_APP1;
    return HAS_PART_SLOT_NONE;
}
static HasPartSlot RunningSlot() { return SlotOf(esp_ota_get_running_partition()); }
static HasPartSlot BootSlot() { return SlotOf(esp_ota_get_boot_partition()); }

static bool RunningConfirmed()
{
    esp_ota_img_states_t state;
    esp_err_t err = esp_ota_get_state_partition(esp_ota_get_running_partition(), &state);
    if (err == ESP_ERR_NOT_FOUND) return true;   // otadata 기록 없음 (USB 설치 직후)
    return err == ESP_OK && (state == ESP_OTA_IMG_VALID || state == ESP_OTA_IMG_UNDEFINED);
}

// 10.4: 실행 이미지 길이를 이미지 헤더·세그먼트로 구해 app0에 복사한다. 쓰면서 섹터씩 지운다.
static bool CopyRunningToApp0(Print &log)
{
    const esp_partition_t *src = esp_ota_get_running_partition();
    const esp_partition_t *dst = esp_partition_find_first(ESP_PARTITION_TYPE_APP, ESP_PARTITION_SUBTYPE_APP_OTA_0, nullptr);
    if (src == nullptr || dst == nullptr || src == dst) {
        log.printf("[PART] self copy partitions src=%p dst=%p\n", (const void *)src, (const void *)dst);
        return false;
    }
    esp_partition_pos_t pos = {src->address, src->size};
    esp_image_metadata_t meta = {};
    esp_err_t err = esp_image_verify(ESP_IMAGE_VERIFY_SILENT, &pos, &meta);
    if (err != ESP_OK || meta.image_len > dst->size) {
        log.printf("[PART] self copy image_verify err=0x%x len=%u\n", (unsigned)err, (unsigned)meta.image_len);
        return false;
    }
    esp_ota_handle_t ota;
    err = esp_ota_begin(dst, OTA_WITH_SEQUENTIAL_WRITES, &ota);
    if (err != ESP_OK) {
        log.printf("[PART] self copy ota_begin err=0x%x\n", (unsigned)err);
        return false;
    }
    static uint8_t buf[4096];
    bool feed_wdt = esp_task_wdt_status(nullptr) == ESP_OK;   // 이 태스크가 워치독에 등록돼 있으면 (제단: 30초)
    for (uint32_t off = 0; off < meta.image_len; off += sizeof(buf)) {
        uint32_t n = meta.image_len - off < sizeof(buf) ? meta.image_len - off : sizeof(buf);
        err = esp_partition_read(src, off, buf, n);
        if (err == ESP_OK) err = esp_ota_write(ota, buf, n);
        if (err != ESP_OK) {
            log.printf("[PART] self copy write err=0x%x at=%u\n", (unsigned)err, (unsigned)off);
            esp_ota_abort(ota);
            return false;
        }
        if (feed_wdt) esp_task_wdt_reset();
    }
    err = esp_ota_end(ota);   // 이미지 검증
    if (err != ESP_OK) {
        log.printf("[PART] self copy ota_end err=0x%x\n", (unsigned)err);
        return false;
    }
    err = esp_ota_set_boot_partition(dst);
    if (err != ESP_OK) {
        log.printf("[PART] self copy set_boot err=0x%x\n", (unsigned)err);
        return false;
    }
    log.printf("[PART] copied %u bytes\n", (unsigned)meta.image_len);
    return true;
}

static void Restart()
{
    delay(200);   // 로그가 나갈 시간
    esp_restart();
}
static bool MarkerGet() { return s_marker == HAS_PART_MARKER_MAGIC; }
static void MarkerSet(bool on) { s_marker = on ? HAS_PART_MARKER_MAGIC : 0; }

const HasPartPort &HasPartDevicePort()
{
    static const HasPartPort port = {ReadTable, WriteTable, EraseSpiffsNew, RunningSlot, BootSlot,
                                     RunningConfirmed, CopyRunningToApp0, Restart, MarkerGet, MarkerSet, LastError};
    return port;
}
#endif
