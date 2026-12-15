// OTA 요청 연결과 부팅 표식 (2차 이전 공통).
// 요청 규칙·채널은 libraries/HASOta/src/HASOta.h, 파티션 표 이전은 libraries/HASPartition/src/HASPartition.h.
#include "altar.h"

// 결과를 서버에 보내고 기기의 my에도 같은 값을 적는다. DataChange가 cur = my로 이 값을 기억해야
// 서버가 보고를 다시 내려주지 않거나 보고 전송이 실패해도, 같은 github… 요청을 다시 받으면 변경으로 감지한다.
static void ReportOtaState(const char *state)
{
  has2wifi.Send((String)(const char *)my["device_name"], "device_state", state);
  my["device_state"] = state;
}

static const HasOtaConfig kOtaConfig = {HAS_DEVICE, HAS_PROFILE, HMAC_SECRET, FIRMWARE_VER, ReportOtaState, nullptr};

bool HandleOtaRequest(const char *state)
{
  // loop는 30초 패닉 워치독에 등록돼 있다(timer.ino). GitHub 다운로드는 TLS 연결·리디렉트로 30초를 넘길 수 있어
  // OTA 동안만 뺀다. 다운로드는 스스로 끝난다(데이터 5초 없음, HTTP·TLS 30초 → ota_error). 설치 성공 시 재부팅.
  bool watched = esp_task_wdt_status(NULL) == ESP_OK;
  if (watched) esp_task_wdt_delete(NULL);
  bool handled = HasOtaHandle(kOtaConfig, state, Serial);
  if (watched) esp_task_wdt_add(NULL);
  return handled;
}

// [BOOT] profile=<프로필> fw=<버전> part=<min_spiffs|default|unknown> slot=<app0|app1|none> (설계 10.7)
void PrintBootMarker()
{
  const HasPartPort &port = HasPartDevicePort();
  Serial.printf("[BOOT] profile=" HAS_PROFILE " fw=" HAS_STR(FIRMWARE_VER) " part=%s slot=%s\n",
                HasPartKindName(HasPartReadKind(port)), HasPartSlotName(port.running_slot()));
}
