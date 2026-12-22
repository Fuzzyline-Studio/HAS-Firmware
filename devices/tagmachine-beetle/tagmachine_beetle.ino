// 태그머신 리더 보드 (DFRobot Beetle ESP32-C3)
// PN532로 카드를 읽어 4글자를 메인 보드 UART로 보내고, PN532가 멈추면 스스로 다시 초기화한다.
// 메인 보드·USB 명령(W/H/R/Q/U)과 OTA는 link.ino, ota.ino. 설계: HAS-Firmware-docs 2026-12-09 Beetle 설계.
#include "tagmachine_beetle.h"

HardwareSerial LinkSerial(1);
Adafruit_PN532 nfc(PN532_SCK, PN532_MISO, PN532_MOSI, PN532_SS);
bool rfid_init_complete = false;
beetle::TagTracker tagTracker;

static esp_task_wdt_user_handle_t loopWatchdog = nullptr;
static bool watchdogEnabled = false;

// 메인 루프가 12초 멈추면 재부팅한다 (설계 7.3절). OTA 작업이 180초를 넘기면 OtaHealthy가 false가 되어 먹이를 끊는다.
static void WatchdogInit() {
  const esp_task_wdt_config_t config = {
      .timeout_ms = BEETLE_WATCHDOG_TIMEOUT_MS,
      .idle_core_mask = 0,
      .trigger_panic = true,
  };
  esp_err_t result = esp_task_wdt_reconfigure(&config);
  if (result == ESP_ERR_INVALID_STATE) result = esp_task_wdt_init(&config);
  if (result == ESP_OK) result = esp_task_wdt_add_user("beetle-loop", &loopWatchdog);
  watchdogEnabled = (result == ESP_OK);
  Serial.println(watchdogEnabled ? "[WDT] 12s" : "[WDT] unavailable");
}

static void WatchdogFeed() {
  if (watchdogEnabled) esp_task_wdt_reset_user(loopWatchdog);
}

void setup() {
  Serial.begin(115200);
  Serial.setTxTimeoutMs(0);   // USB가 연결돼 있지 않아도 로그 때문에 루프가 멈추지 않게
  LinkSerial.begin(LINK_BAUD, SERIAL_8N1, LINK_RX_PIN, LINK_TX_PIN);
  delay(100);
  Serial.println("[BOOT] profile=" HAS_PROFILE " fw=" HAS_STR(FIRMWARE_VER));
  WatchdogInit();
  OtaInit();
  // 메인 보드 응답과 PN532 초기화를 서로 기다리지 않는다(설계 6.1절)
  RequestRfidReinit(false);
}

void loop() {
  const uint32_t now = millis();
  OtaPoll();
  // 초기화를 먼저 해야 부팅 뒤 첫 생존 신호가 E가 아니라 A로 나간다(1호점과 같은 순서).
  if (!OtaBusy()) ServiceRfidInitialization(now);
  LinkService(now);
  if (!OtaBusy()) RfidPoll(now);
  if (OtaHealthy(now)) WatchdogFeed();
  delay(2);   // idle 작업과 UART 드라이버가 돌 기회를 준다
}
