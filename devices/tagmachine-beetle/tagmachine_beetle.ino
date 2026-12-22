// 태그머신 리더 보드 (DFRobot Beetle ESP32-C3)
// 뼈대: 이후 쓸 라이브러리를 링크해 앱 크기를 잰다. Task 8에서 실제 loop로 바꾼다.
#include "tagmachine_beetle.h"

HardwareSerial LinkSerial(1);
Adafruit_PN532 nfc(PN532_SCK, PN532_MISO, PN532_MOSI, PN532_SS);
static HAS2_Wifi sizeProbeWifi;

void setup() {
  Serial.begin(115200);
  LinkSerial.begin(LINK_BAUD, SERIAL_8N1, LINK_RX_PIN, LINK_TX_PIN);
  delay(100);
  Serial.println("[BOOT] profile=" HAS_PROFILE " fw=" HAS_STR(FIRMWARE_VER));
  nfc.begin();
  if (LinkSerial.available() > 0 && LinkSerial.read() == 'U') {
    // 크기 측정용: 실제로 실행되지 않지만 링커가 Wi-Fi·HTTPS·OTA 코드를 남기게 한다.
    sizeProbeWifi.Connect(HAS_WIFI_THEME);
    SecureOTA ota(OTA_BASE_URL "a.bin", OTA_BASE_URL "a.version.txt", OTA_BASE_URL "a.sig", HMAC_SECRET, FIRMWARE_VER);
    ota.check();
  }
}

void loop() {
  delay(10);
}
