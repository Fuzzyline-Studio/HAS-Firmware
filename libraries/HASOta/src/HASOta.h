// HAS 장치 OTA 요청 처리 (2차 이전 장치 공통). 덕트 ota.ino와 같은 규칙에 파티션 단계(HASPartition)를 더했다.
//
//   github, github_prd → <장치>-prd     github_rc → <장치>-rc     github_dev → <장치>-dev
//   github@35          → <장치>-v35 (버전 고정. 롤백, 한 대만 먼저 시험)
//   그 밖의 github_… / github@… → 잘못된 요청: 파티션 단계·OTA 없이 ota_error
//   githubx 처럼 github 뒤가 '_'나 '@'가 아니면 OTA 요청이 아니다.
//
// 올바른 요청: HasPartPrepareForOta → (min_spiffs면) SecureOTA
//   파티션 단계 실패 → ota_error. 자기 복사·표 교체는 재부팅하며, 재부팅 뒤 같은 요청으로 다시 들어온다(보고 없음).
//   앱 OTA: 스킵 → setting, 실패 → ota_error, 성공 → on_installed, setting, 재부팅
// 받는 파일: HAS_OTA_BASE_URL<태그>/<프로필>.version.txt, .bin, .sig
#pragma once
#include <Arduino.h>

#define HAS_OTA_BASE_URL "https://github.com/Fuzzyline-Studio/HAS-Firmware/releases/download/"
#define HAS_OTA_TAG_SIZE 32

enum HasOtaRequest { HAS_OTA_NOT_REQUEST, HAS_OTA_VALID, HAS_OTA_INVALID };

struct HasOtaConfig {
    const char *device;                 // HAS_DEVICE ("altar" 등, 릴리스 태그 앞부분)
    const char *profile;                // HAS_PROFILE
    const char *hmac_secret;            // HMAC_SECRET (secrets.h)
    int version;                        // FIRMWARE_VER
    void (*report)(const char *state);  // 서버 device_state 보고 + 기기 my["device_state"]에도 적기
    void (*on_installed)();             // 앱 설치 성공 직후, 보고 전 (없으면 nullptr)
};

HasOtaRequest HasOtaParse(const char *device, const char *state, char *tag, size_t tag_size);
String HasOtaAssetUrl(const char *tag, const char *profile, const char *suffix);
bool HasOtaHandle(const HasOtaConfig &config, const char *state, Stream &log);   // OTA 요청이 아니면 false
