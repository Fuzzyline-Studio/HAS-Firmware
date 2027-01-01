// OTA (설계 7절)
// U:<요청>:<대상>을 받으면 기록을 NVS에 남기고, 별도 작업에서 매장 Wi-Fi 연결 → SecureOTA를 실행한다.
// 결과 보고(UART·USB 쓰기)는 메인 루프의 OtaPoll만 한다. 작업은 기록 상태만 바꾼다.
// 받는 파일: OTA_BASE_URL<태그>/<프로필>.version.txt, .bin, .sig (덕트와 같은 규칙)
#include <atomic>

static constexpr const char *kOtaNamespace = "beetle-ota";
static constexpr const char *kRecordKey = "rec";
static constexpr const char *kBootKey = "boot";
static constexpr uint32_t kOtaTaskStack = 12288;

static beetle::OtaRecord otaRecord;
static uint32_t bootId = 0;
static volatile bool otaRunning = false;
static std::atomic<bool> otaFinished{false};   // 작업이 otaRecord를 다 쓴 뒤 마지막에 켠다
static uint32_t otaStartedMs = 0;
static bool bootReportPending = false;
static HAS2_Wifi otaWifi;

static bool SaveRecord(const beetle::OtaRecord &record) {
  Preferences prefs;
  if (!prefs.begin(kOtaNamespace, false)) return false;
  const bool ok = prefs.putBytes(kRecordKey, &record, sizeof(record)) == sizeof(record);
  prefs.end();
  return ok;
}

static void LoadRecord() {
  Preferences prefs;
  if (!prefs.begin(kOtaNamespace, true)) return;   // 처음 켜면 이름공간이 없다
  if (prefs.getBytesLength(kRecordKey) == sizeof(otaRecord)) prefs.getBytes(kRecordKey, &otaRecord, sizeof(otaRecord));
  prefs.end();
}

// 부팅할 때마다 1씩 올리는 부팅 ID (0은 쓰지 않는다)
static uint32_t NextBootId() {
  Preferences prefs;
  if (!prefs.begin(kOtaNamespace, false)) return 1;
  uint32_t id = prefs.getUInt(kBootKey, 0) + 1;
  if (id == 0) id = 1;
  prefs.putUInt(kBootKey, id);
  prefs.end();
  return id;
}

static void SendOutcome(beetle::Port port, uint32_t request, char code) {
  char line[48];
  if (beetle::FormatOutcome(line, sizeof(line), request, code, FIRMWARE_VER, bootId)) SendLine(port, line);
}

static beetle::Port RecordPort() { return static_cast<beetle::Port>(otaRecord.port); }

void OtaInit() {
  bootId = NextBootId();
  LoadRecord();
  if (beetle::ResolveAfterBoot(otaRecord, FIRMWARE_VER, bootId)) {
    SaveRecord(otaRecord);
    bootReportPending = true;
  }
  Serial.print("[OTA] boot=");
  Serial.println(bootId);
}

static void OtaTask(void *) {
  beetle::OtaState result = beetle::OtaState::Failed;
  otaWifi.SetDebugPrint(&Serial);
  char tag[beetle::kTagBufferSize];
  if (!beetle::TargetToTag(otaRecord.target, tag, sizeof(tag))) {
    Serial.println("[OTA] invalid target");
  } else if (!otaWifi.ConnectTheme(HAS_WIFI_THEME)) {
    Serial.println("[OTA] wifi failed");
  } else {
    const String base = String(OTA_BASE_URL) + tag + "/" + HAS_PROFILE;
    const String firmwareUrl = base + ".bin";
    const String versionUrl = base + ".version.txt";
    const String signatureUrl = base + ".sig";
    Serial.print("[OTA] ");
    Serial.println(firmwareUrl);
    // SecureOTA는 로그를 항상 Serial(USB)에 쓴다. setLogStream(Serial)을 하면 두 번 찍힌다.
    SecureOTA ota(firmwareUrl.c_str(), versionUrl.c_str(), signatureUrl.c_str(), HMAC_SECRET, FIRMWARE_VER);
    bool skipped = false;
    ota.setOnSkip([&skipped]() { skipped = true; });
    ota.setOnSuccess([]() {
      // 서명 확인과 커밋이 끝났고 곧 재부팅한다. 재부팅 뒤 OtaInit이 U/F를 판정한다.
      beetle::SetState(otaRecord, beetle::OtaState::Installed);
      SaveRecord(otaRecord);
    });
    ota.check();   // 설치에 성공하면 재부팅되어 여기로 돌아오지 않는다
    result = skipped ? beetle::OtaState::Skipped : beetle::OtaState::Failed;
  }
  WiFi.disconnect(true, true);
  WiFi.mode(WIFI_OFF);
  beetle::SetState(otaRecord, result);
  SaveRecord(otaRecord);
  otaFinished = true;
  vTaskDelete(nullptr);
}

void OtaPoll() {
  if (bootReportPending) {
    bootReportPending = false;
    SendOutcome(RecordPort(), otaRecord.request, beetle::OutcomeCode(otaRecord));
  }
  if (otaRunning && otaFinished) {
    otaRunning = false;
    SendOutcome(RecordPort(), otaRecord.request, beetle::OutcomeCode(otaRecord));
    RequestRfidReinit(false);   // Wi-Fi를 쓴 뒤 PN532를 처음부터 다시 맞추고 폴링을 재개한다
  }
  // 워치독을 켜지 못한 보드에서도 멈춘 OTA를 끝낸다. 워치독이 켜져 있으면 그쪽이 먼저 재부팅한다.
  if (otaRunning && static_cast<uint32_t>(millis() - otaStartedMs) >= BEETLE_OTA_TIMEOUT_MS + 2 * BEETLE_WATCHDOG_TIMEOUT_MS) {
    ESP.restart();
  }
}

bool OtaBusy() { return otaRunning; }

// OTA 작업이 제한 시간을 넘기면 false → 메인 루프가 워치독 먹이를 끊어 12초 뒤 재부팅(부팅 때 F)
bool OtaHealthy(uint32_t now) {
  return !otaRunning || static_cast<uint32_t>(now - otaStartedMs) < BEETLE_OTA_TIMEOUT_MS;
}

void OtaHandleQuery(beetle::Port port, uint32_t request) {
  char line[48];
  if (beetle::FormatVersion(line, sizeof(line), request, FIRMWARE_VER, bootId)) SendLine(port, line);
  if (beetle::RecordValid(otaRecord) && !otaRunning) {
    SendOutcome(port, otaRecord.request, beetle::OutcomeCode(otaRecord));
  }
}

void OtaHandleUpdate(beetle::Port port, const beetle::Command &command) {
  if (!command.valid) {
    SendOutcome(port, command.request, 'F');
    return;
  }
  if (otaRunning) {
    SendOutcome(port, command.request, 'B');
    return;
  }
  if (beetle::IsReplay(otaRecord, command.request)) {
    SendOutcome(port, command.request, beetle::OutcomeCode(otaRecord));
    return;
  }
  const beetle::OtaRecord next = beetle::MakeAccepted(command.request, command.target, port, FIRMWARE_VER, bootId);
  if (!SaveRecord(next)) {
    SendOutcome(port, command.request, 'F');
    return;
  }
  otaRecord = next;
  SendOutcome(port, command.request, 'A');
  tagTracker.reset();
  otaFinished = false;
  otaStartedMs = millis();
  otaRunning = true;
  if (xTaskCreate(OtaTask, "beetle-ota", kOtaTaskStack, nullptr, 1, nullptr) != pdPASS) {
    otaRunning = false;
    beetle::SetState(otaRecord, beetle::OtaState::Failed);
    SaveRecord(otaRecord);
    SendOutcome(port, command.request, 'F');
  }
}
