// OTA 요청 처리. 서버 device_state 값으로 채널(릴리스 태그)을 고르고, 그 주소로 SecureOTA를 실행한다.
//
//   github, github_prd → duct-prd     github_rc → duct-rc     github_dev → duct-dev
//   github@35          → duct-v35 (버전 고정. 롤백, 한 대만 먼저 시험)
//   그 밖의 github_… / github@… → 잘못된 요청: OTA 없이 ota_error 전송
//   githubx 처럼 github 뒤가 '_'나 '@'가 아니면 OTA 요청이 아니다.
//
// 받는 파일: OTA_BASE_URL<태그>/<프로필>.version.txt, .bin, .sig
// 결과 보고: 스킵 → setting, 실패 → ota_error, 성공 → setting 후 재부팅
#include "duct.h"

OtaRequest ParseOtaRequest(const char *state, char *tag, size_t tag_size)
{
  if (state == nullptr || strncmp(state, "github", 6) != 0) return OTA_NOT_REQUEST;
  const char *rest = state + 6;
  if (*rest != '\0' && *rest != '_' && *rest != '@') return OTA_NOT_REQUEST;

  const char *channel = nullptr;
  if (*rest == '\0' || strcmp(rest, "_prd") == 0) channel = "prd";
  else if (strcmp(rest, "_rc") == 0) channel = "rc";
  else if (strcmp(rest, "_dev") == 0) channel = "dev";
  if (channel != nullptr) {
    snprintf(tag, tag_size, "%s-%s", HAS_DEVICE, channel);
    return OTA_VALID;
  }

  if (*rest == '@') {
    const char *version = rest + 1;
    size_t len = strlen(version);
    if (len < 1 || len > 6 || version[0] == '0') return OTA_INVALID;
    for (size_t i = 0; i < len; i++) {
      if (version[i] < '0' || version[i] > '9') return OTA_INVALID;
    }
    snprintf(tag, tag_size, "%s-v%s", HAS_DEVICE, version);
    return OTA_VALID;
  }
  return OTA_INVALID;
}

String OtaAssetUrl(const char *tag, const char *suffix)
{
  String url = OTA_BASE_URL;
  url += tag;
  url += "/";
  url += HAS_PROFILE;
  url += suffix;
  return url;
}

static bool ota_skipped = false;

// 결과를 서버에 보내고 기기의 my에도 같은 값을 적는다. DataChange가 cur = my로 이 값을 기억해야
// 서버가 보고를 다시 내려주지 않거나 보고 전송이 실패해도, 같은 github… 요청을 다시 받으면 변경으로 감지한다.
static void ReportOtaState(const String &device_name, const char *state)
{
  has2wifi.Send(device_name, "device_state", state);
  my["device_state"] = state;
}

bool HandleOtaRequest(const char *state)
{
  char tag[24];
  OtaRequest request = ParseOtaRequest(state, tag, sizeof(tag));
  if (request == OTA_NOT_REQUEST) return false;

  String device_name = (String)(const char *)my["device_name"];
  if (request == OTA_INVALID) {
    Serial.println("[OTA] 잘못된 요청");
    ReportOtaState(device_name, "ota_error");
    return true;
  }

  String firmware_url = OtaAssetUrl(tag, ".bin");
  String version_url = OtaAssetUrl(tag, ".version.txt");
  String signature_url = OtaAssetUrl(tag, ".sig");
  Serial.print("[OTA] ");
  Serial.println(firmware_url);

  SecureOTA ota(firmware_url.c_str(), version_url.c_str(), signature_url.c_str(), HMAC_SECRET, FIRMWARE_VER);
  ota.setLogStream(Serial);
  ota_skipped = false;
  ota.setOnSuccess([device_name]() {
    ReportOtaState(device_name, "setting");
  });
  ota.setOnSkip([device_name]() {
    ota_skipped = true;
    ReportOtaState(device_name, "setting");
  });
  ota.check();  // 설치에 성공하면 재부팅되어 여기로 돌아오지 않는다
  if (!ota_skipped) {
    ReportOtaState(device_name, "ota_error");
  }
  return true;
}
