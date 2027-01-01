// OTA 진행. 요청 해석은 ota_request.h.
//
//   채널 요청(github, github_rc, github_dev): 같은 요청을 Beetle에 먼저 넘기고, Beetle의
//     beetle_ota_done / skip / error 또는 BEETLE_OTA_TIMEOUT_MS 뒤에 TTGO OTA를 한다.
//   버전 고정(github@35): TTGO만 한다. Beetle은 버전 번호가 따로라서 같은 번호를 넘기면 안 된다.
//   잘못된 요청: ota_error
// 결과 보고: 스킵 → setting, 실패 → ota_error, 성공 → setting 후 재부팅
#include "glove.h"

static bool ota_skipped = false;

static void ReportOtaState(const char *state)
{
  has2wifi.Send((String)(const char *)my["device_name"], "device_state", state);
  // 안 바꾸면 같은 github… 재전송을 변화로 보지 못한다.
  // 끊겨 있으면 보고가 서버에 닿지 않는다. 그때 바꾸면 다시 붙자마자 서버에 남은 요청으로 OTA가 다시 돈다(재부팅하면 원본처럼 한 번 더 돈다).
  if (WiFi.status() == WL_CONNECTED)
  {
    my["device_state"] = state;
  }
}

static String OtaAssetUrl(const char *tag, const char *suffix)
{
  return String(OTA_BASE_URL) + tag + "/" HAS_PROFILE + suffix;
}

static void RunTtgoOta(const char *tag)
{
  String firmware_url = OtaAssetUrl(tag, ".bin");
  String version_url = OtaAssetUrl(tag, ".version.txt");
  String signature_url = OtaAssetUrl(tag, ".sig");

  SecureOTA ota(firmware_url.c_str(), version_url.c_str(), signature_url.c_str(), HMAC_SECRET, FIRMWARE_VER);
  ota.setLogStream(*DebugOutput());
  ota_skipped = false;
  ota.setOnSuccess([]() {
    ota_success_blink();
    ReportOtaState("setting");
  });
  ota.setOnSkip([]() {
    ota_skipped = true;
    ReportOtaState("setting");
  });
  ota.check(); // 설치에 성공하면 재부팅되어 여기로 돌아오지 않는다
  if (!ota_skipped)
  {
    ReportOtaState("ota_error");
  }
}

bool IsGithubDeviceState(const char *device_state)
{
  char tag[OTA_TAG_SIZE];
  return ParseOtaRequest(HAS_DEVICE, device_state, tag, sizeof(tag)) != OTA_NOT_REQUEST;
}

bool HandleOtaRequest(const char *device_state)
{
  char tag[OTA_TAG_SIZE];
  switch (ParseOtaRequest(HAS_DEVICE, device_state, tag, sizeof(tag)))
  {
  case OTA_NOT_REQUEST:
    return false;
  case OTA_INVALID:
    CancelBeetleOtaWait();
    DebugPrintln("[OTA] 잘못된 요청");
    ReportOtaState("ota_error");
    return true;
  case OTA_PINNED:
    CancelBeetleOtaWait();
    RunTtgoOta(tag);
    return true;
  case OTA_CHANNEL:
    break;
  }

  if (beetle_ota_pending)
  {
    return true;
  }
  strncpy(pending_ota_tag, tag, sizeof(pending_ota_tag));
  beetle_ota_pending = true;
  beetle_ota_started_ms = millis();
  DebugPrintln("[OTA] request Beetle OTA");
  MySerial1.print(device_state);
  MySerial1.print(" ");
  return true;
}

void FinishBeetleOtaWaitAndRunTtgoOta(const char *reason)
{
  if (!beetle_ota_pending)
  {
    return;
  }

  beetle_ota_pending = false;
  beetle_ota_started_ms = 0;
  DebugPrint("[OTA] Beetle wait finished: ");
  DebugPrintln(reason);
  RunTtgoOta(pending_ota_tag);
  DataChange(); // DataChange() 밖에서 끝났으므로 바뀐 device_state를 비교 기준에 반영한다
}

void UpdateBeetleOtaFlow()
{
  if (!beetle_ota_pending)
  {
    return;
  }

  if (millis() - beetle_ota_started_ms >= BEETLE_OTA_TIMEOUT_MS)
  {
    FinishBeetleOtaWaitAndRunTtgoOta("timeout");
  }
}

void CancelBeetleOtaWait()
{
  beetle_ota_pending = false;
  beetle_ota_started_ms = 0;
  pending_ota_tag[0] = '\0';
}
