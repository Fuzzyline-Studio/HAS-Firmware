// HASOta 호스트 테스트용 SecureOTA. 테스트가 g_ota_mode로 결과를 고른다.
// 성공은 실제처럼 돌아오지 않게 OtaRestart를 던진다(설치 뒤 재부팅).
#pragma once
#include <Arduino.h>
#include <functional>
#include <string>
#include <vector>

enum OtaStubMode { OTA_STUB_SKIP, OTA_STUB_FAIL, OTA_STUB_SUCCESS };
extern OtaStubMode g_ota_mode;
extern std::vector<std::string> g_ota_urls;   // firmware, version, signature
extern std::string g_ota_secret;
extern int g_ota_current;
extern int g_ota_checks;
struct OtaRestart {};

class SecureOTA {
public:
    SecureOTA(const char *fw, const char *ver, const char *sig, const char *secret, int current)
    {
        g_ota_urls = {fw, ver, sig};
        g_ota_secret = secret;
        g_ota_current = current;
    }
    void setLogStream(Stream &) {}
    void setOnSuccess(std::function<void()> f) { on_success = f; }
    void setOnSkip(std::function<void()> f) { on_skip = f; }
    void check()
    {
        g_ota_checks++;
        if (g_ota_mode == OTA_STUB_SKIP) {
            if (on_skip) on_skip();
            return;
        }
        if (g_ota_mode == OTA_STUB_SUCCESS) {
            if (on_success) on_success();
            throw OtaRestart{};
        }
    }
    std::function<void()> on_success, on_skip;
};
