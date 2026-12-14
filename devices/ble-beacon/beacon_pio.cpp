#include <Arduino.h>
#include <BLEDevice.h>
#include <Preferences.h>
#include <WebServer.h>
#include <WiFi.h>
#include <esp_random.h>
#include "beacon_config.h"
#include "display.h"

#if !defined(HAS_PROFILE_STORE1_ORIGIN) || !defined(CONFIG_IDF_TARGET_ESP32S3)
#error Select the ESP32-S3 store1-origin environment
#endif

#ifndef FIRMWARE_VER
#define FIRMWARE_VER 0   // 로컬 빌드. 릴리스는 build.py --version N 이 -D FIRMWARE_VER=N 으로 넣는다
#endif
#define HAS_STR_(x) #x
#define HAS_STR(x) HAS_STR_(x)

namespace {
WebServer web(80);
Preferences prefs;
BLEAdvertising* radio = nullptr;
std::string id;
bool setupMode=false, broadcasting=false, storageReady=false, finishing=false;
uint32_t openedAt=0, responseAt=0;
String sessionToken;
constexpr uint32_t setupMs=5*60*1000;

String randomHex() {
  char buf[17];
  snprintf(buf,sizeof(buf),"%08lx%08lx",(unsigned long)esp_random(),(unsigned long)esp_random());
  return String(buf);
}
bool advertise(const std::string& next) {
  if (!radio) return false;
  if (broadcasting && !radio->stop()) return false;
  broadcasting=false;
  if (next.empty()) return true;
  BLEAdvertisementData payload;
  payload.setFlags(0x06);
  payload.setName(String(beacon::fullName(next).c_str()));
  if (!radio->setAdvertisementData(payload)) return false;
  broadcasting=radio->start();
  return broadcasting;
}
void statusPanel() {
  if (!storageReady) panelShow("STORAGE ERROR","Check NVS","Power cycle","");
  else if (id.empty()) panelShow("NOT CONFIGURED","Hold BOOT 3s","to open setup","");
  else panelShow(broadcasting?"ON AIR":"BLE ERROR",beacon::fullName(id).c_str(),"hallway","Hold BOOT 3s");
}
void closeSetup() {
  web.stop(); WiFi.softAPdisconnect(true); WiFi.mode(WIFI_OFF);
  sessionToken=""; setupMode=false; finishing=false;
  statusPanel();
}
void openSetup() {
  if (setupMode || !storageReady) return;
  const auto serial=ESP.getEfuseMac();
  char name[20]; snprintf(name,sizeof(name),"HAS-SET-%06lX",(unsigned long)(serial & 0xffffff));
  const String password=randomHex();
  WiFi.mode(WIFI_AP);
  if (!WiFi.softAP(name,password.c_str(),1,false,1)) {
    WiFi.mode(WIFI_OFF); panelShow("WIFI ERROR","Hold BOOT again","",""); return;
  }
  sessionToken=randomHex();
  web.begin(); openedAt=millis(); setupMode=true;
  panelShow("SETUP 5 MIN",name,password.c_str(),WiFi.softAPIP().toString().c_str());
}
void home() {
  String page=F("<!doctype html><html lang=ko><meta charset=utf-8><meta name=viewport content='width=device-width, initial-scale=1'><title>복도 동글 설정</title><h1>복도 동글 설정</h1><p>현재 광고 ");
  page+=id.empty()?String("미설정"):String(beacon::fullName(id).c_str());
  page+=F("</p><form method=post action=/save><label>매장 <select name=store><option value='");
  page+=beacon::origin.key; page+=F("'>"); page+=beacon::origin.label;
  page+=F("</option><option disabled>"); page+=beacon::cityLabel;
  page+=F("</option><option disabled>"); page+=beacon::badlandLabel;
  page+=F("</option></select></label><p><label>장치 ID <input required maxlength=18 pattern='H[A-Za-z0-9_\\-]{1,17}' name=id id=dev placeholder=H01></label></p><p>예상 방 <b>hallway</b> / 광고 <output id=preview></output></p><script>dev.oninput=()=>preview.textContent='HAS3:'+dev.value</script><p>설치대장과 대조 후 저장하세요.</p><input type=hidden name=token value='");
  page+=sessionToken; page+=F("'><button>저장</button></form><form method=post action=/cancel><input type=hidden name=token value='");
  page+=sessionToken; page+=F("'><button>취소</button></form></html>");
  web.sendHeader("Cache-Control","no-store"); web.send(200,"text/html; charset=utf-8",page);
}
bool authorized() {
  if (setupMode && !finishing && sessionToken.length() && web.arg("token")==sessionToken) return true;
  web.send(403,"text/plain","Reopen the setup page"); return false;
}
void finish(const char* message) {
  web.send(200,"text/plain; charset=utf-8",message);
  responseAt=millis(); finishing=true;
}
void save() {
  if (!authorized()) return;
  String next=web.arg("id"), store=web.arg("store");
  if (store!=beacon::origin.key || next.length()!=strlen(next.c_str()) ||
      !beacon::validId(store.c_str(),next.c_str())) {
    web.send(400,"text/plain; charset=utf-8","지원하지 않는 매장 또는 장치 ID입니다."); return;
  }
  if (!advertise(next.c_str())) {
    advertise(id); web.send(503,"text/plain","BLE failed. Check device."); return;
  }
  const auto record=beacon::encode(next.c_str());
  if (prefs.putString("config",record.c_str())!=record.size()) {
    advertise(id); web.send(500,"text/plain","Storage failed. Check device."); return;
  }
  id=next.c_str(); finish("저장했습니다. 동글 화면에서 광고 이름을 확인하세요.");
}
}

void setup() {
  Serial.begin(115200);
  Serial.println("[BOOT] profile=" HAS_PROFILE " fw=" HAS_STR(FIRMWARE_VER));  // 릴리스 검사(fwcheck)가 찾는 표식
  pinMode(0,INPUT_PULLUP); panelInit();
  storageReady=prefs.begin("hall-beacon",false);
  if (storageReady) id=beacon::decode(prefs.getString("config","").c_str());
  WiFi.mode(WIFI_OFF); BLEDevice::init("HAS");
  radio=BLEDevice::getAdvertising();
  if (radio) {
#ifdef CONFIG_NIMBLE_ENABLED
    radio->setAdvertisementType(BLE_GAP_CONN_MODE_NON);
#else
    radio->setAdvertisementType(ADV_TYPE_NONCONN_IND);
#endif
    radio->setScanResponse(false);
    radio->setMinInterval(320); radio->setMaxInterval(320); // 200 ms
    advertise(id);
  }
  web.on("/",HTTP_GET,home); web.on("/save",HTTP_POST,save);
  web.on("/cancel",HTTP_POST,[](){if(authorized()) finish("변경을 취소했습니다.");});
  statusPanel();
}
void loop() {
  static bool down=false, handled=false;
  static uint32_t pressedAt=0;
  uint32_t now=millis();
  if (digitalRead(0)==LOW) {
    if (!down) {down=true; handled=false; pressedAt=now;}
    if (!handled && now-pressedAt>=3000) {handled=true; openSetup();}
  } else down=false;
  if (setupMode) {
    web.handleClient();
    now=millis();
    if ((finishing && now-responseAt>=500) || now-openedAt>=setupMs) closeSetup();
  }
  delay(2);
}
