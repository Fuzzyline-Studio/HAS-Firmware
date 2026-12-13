#include "HASOta.h"
#include <HASPartition.h>
#include <SecureOTA.h>
#include <string.h>

HasOtaRequest HasOtaParse(const char *device, const char *state, char *tag, size_t tag_size)
{
    if (state == nullptr || strncmp(state, "github", 6) != 0) return HAS_OTA_NOT_REQUEST;
    const char *rest = state + 6;
    if (*rest != '\0' && *rest != '_' && *rest != '@') return HAS_OTA_NOT_REQUEST;

    const char *channel = nullptr;
    if (*rest == '\0' || strcmp(rest, "_prd") == 0) channel = "prd";
    else if (strcmp(rest, "_rc") == 0) channel = "rc";
    else if (strcmp(rest, "_dev") == 0) channel = "dev";
    if (channel != nullptr) {
        snprintf(tag, tag_size, "%s-%s", device, channel);
        return HAS_OTA_VALID;
    }
    if (*rest == '@') {
        const char *version = rest + 1;
        size_t len = strlen(version);
        if (len < 1 || len > 6 || version[0] == '0') return HAS_OTA_INVALID;
        for (size_t i = 0; i < len; i++)
            if (version[i] < '0' || version[i] > '9') return HAS_OTA_INVALID;
        snprintf(tag, tag_size, "%s-v%s", device, version);
        return HAS_OTA_VALID;
    }
    return HAS_OTA_INVALID;
}

String HasOtaAssetUrl(const char *tag, const char *profile, const char *suffix)
{
    String url = HAS_OTA_BASE_URL;
    url += tag;
    url += "/";
    url += profile;
    url += suffix;
    return url;
}

bool HasOtaHandle(const HasOtaConfig &config, const char *state, Stream &log)
{
    char tag[HAS_OTA_TAG_SIZE];
    HasOtaRequest request = HasOtaParse(config.device, state, tag, sizeof(tag));
    if (request == HAS_OTA_NOT_REQUEST) return false;
    if (request == HAS_OTA_INVALID) {
        log.println("[OTA] 잘못된 요청");
        config.report("ota_error");
        return true;
    }
    // 표가 min_spiffs가 아니면 여기서 자기 복사·표 교체 뒤 재부팅한다(돌아오지 않음).
    if (HasPartPrepareForOta(HasPartDevicePort(), log) != HAS_PART_CONTINUE) {
        config.report("ota_error");
        return true;
    }

    String firmware_url = HasOtaAssetUrl(tag, config.profile, ".bin");
    String version_url = HasOtaAssetUrl(tag, config.profile, ".version.txt");
    String signature_url = HasOtaAssetUrl(tag, config.profile, ".sig");
    log.print("[OTA] ");
    log.println(firmware_url);

    SecureOTA ota(firmware_url.c_str(), version_url.c_str(), signature_url.c_str(), config.hmac_secret, config.version);
    ota.setLogStream(log);
    bool skipped = false;
    ota.setOnSuccess([&config]() {
        if (config.on_installed != nullptr) config.on_installed();
        config.report("setting");
    });
    ota.setOnSkip([&config, &skipped]() {
        skipped = true;
        config.report("setting");
    });
    ota.check();   // 설치에 성공하면 재부팅되어 여기로 돌아오지 않는다
    if (!skipped) config.report("ota_error");
    return true;
}
