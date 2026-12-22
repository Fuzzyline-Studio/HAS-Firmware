// 카드 읽기와 PN532 재초기화 (설계 9절)
// 출처: Fuzzyline-HAS2/New_HAS1 devices/HAS1_tagmachine_sub/rfid.ino, HAS1_tagmachine_sub.ino (Beetle v4, 897c624·f72a955)
// 1호점과 다른 점: 유지 판단은 TagTracker가 한다. 유지 중에는 한 틱에 한 번만 읽고, 놓치면 다음 틱에
// 반대 감도로 읽는다(한 틱 최대 약 300ms → 태그 줄 간격 700ms 이하, 설계 5절).

enum GainMode : uint8_t { GAIN_NEAR, GAIN_FAR };

static GainMode currentGain = GAIN_NEAR;
static uint32_t nextPollMs = 0;
static RfidRecoveryPolicy rfidRecovery;

// RFConfiguration(0x32) CfgItem 0x0A(Type A 106kbps Analog Setting)로 RxGain을 바꾼다.
// 23dB(0x19)는 근거리(~2cm), 33dB(0x49)는 중거리(2~4cm). PN532는 저장하지 않으므로 초기화마다 다시 적용한다.
static bool ApplyGain(GainMode mode) {
  uint8_t command[] = {
      0x32, 0x0A,
      static_cast<uint8_t>(mode == GAIN_NEAR ? 0x19 : 0x49),
      0xF4, 0x3F, 0x11, 0x4D, 0x85, 0x61, 0x6F, 0x26, 0x62, 0x87,
  };
  return nfc.sendCommandCheckAck(command, sizeof(command), 1000);
}

static bool SetGain(GainMode mode) {
  if (!ApplyGain(mode)) {
    Serial.println("[RFID] gain command failed; reinit");
    RequestRfidReinit(false);
    return false;
  }
  currentGain = mode;
  return true;
}

static bool SwitchGain() { return SetGain(currentGain == GAIN_NEAR ? GAIN_FAR : GAIN_NEAR); }

// 감지 응답까지 읽은 뒤(readPassiveTargetID) page 7의 4바이트를 읽는다.
static bool DetectAndRead(uint8_t out[beetle::kTagLength]) {
  uint8_t uid[7];
  uint8_t uidLength = 0;
  if (!nfc.readPassiveTargetID(PN532_MIFARE_ISO14443A, uid, &uidLength, RFID_DETECT_TIMEOUT_MS)) return false;
  uint8_t page[32];
  if (nfc.ntag2xx_ReadPage(7, page) == 0) return false;
  memcpy(out, page, beetle::kTagLength);
  return true;
}

bool RfidInit() {
  nfc.begin();
  if (!nfc.getFirmwareVersion()) {
    Serial.println("[RFID] PN532 firmware query failed");
    return false;
  }
  if (!nfc.SAMConfig()) {
    Serial.println("[RFID] SAMConfig failed");
    return false;
  }
  // 기본 0xFF는 카드가 올 때까지 무한히 기다린다. 유한하게 해야 timeout 뒤에도 다음 명령을 받는다.
  if (!nfc.setPassiveActivationRetries(RFID_ACTIVATION_RETRIES)) {
    Serial.println("[RFID] activation retry setup failed");
    return false;
  }
  if (!ApplyGain(GAIN_NEAR)) {
    Serial.println("[RFID] gain setup failed");
    return false;
  }
  currentGain = GAIN_NEAR;
  return true;
}

void RequestRfidReinit(bool ackRequired) {
  const uint32_t now = millis();
  rfid_init_complete = false;
  tagTracker.reset();
  rfidRecovery.request(now, ackRequired);
  nextPollMs = now;
}

void ServiceRfidInitialization(uint32_t now) {
  if (!rfidRecovery.attemptDue(now)) return;
  Serial.println("[RFID] init");
  if (!RfidInit()) {
    rfidRecovery.recordFailure(millis());
    rfid_init_complete = false;
    SendRfidStatus('E', false);
    Serial.print("[RFID] retry in ms: ");
    Serial.println(RfidRecoveryPolicy::retryDelayMs(rfidRecovery.failureCount()));
    return;
  }
  rfidRecovery.recordSuccess();
  rfid_init_complete = true;
  nextPollMs = millis();
  // 요청받은 재초기화면 먼저 R을 보내고 A를 보낸다(옛 메인 보드가 A를 버려도 R은 보이게).
  const bool acknowledged = rfidRecovery.takeRecoveryAck();
  if (acknowledged) SendReinitAck();
  SendRfidStatus('A', acknowledged);
  Serial.println("[RFID] ready");
}

void RfidPoll(uint32_t now) {
  if (!rfid_init_complete || !RfidRecoveryPolicy::deadlineReached(now, nextPollMs)) return;
  nextPollMs = now + RFID_POLL_INTERVAL_MS;

  uint8_t data[beetle::kTagLength] = {0, 0, 0, 0};
  bool found = DetectAndRead(data);
  if (!found) {
    if (!SwitchGain()) return;
    // 탐색 중에는 반대 감도로 한 번 더 읽는다(1호점과 같음). 유지 중에는 다음 틱에 읽는다.
    if (!tagTracker.holding()) found = DetectAndRead(data);
  }

  const bool wasHolding = tagTracker.holding();
  uint8_t out[beetle::kTagLength];
  if (tagTracker.update(millis(), found, data, out)) SendTag(out);
  beetle::HoldStats stats{0, 0};
  if (tagTracker.takeReleasedStats(stats)) {
    // 벤치·현장에서 태그 줄 간격(700ms 이하, 설계 5절)을 확인하는 한 줄
    Serial.printf("[TAG] held=%lu maxgap=%lu\n", static_cast<unsigned long>(stats.heldMs),
                  static_cast<unsigned long>(stats.maxGapMs));
  }
  if (wasHolding && !tagTracker.holding() && currentGain != GAIN_NEAR) {
    // 제거 확정: 근거리 감도로 돌아가 탐색한다
    SetGain(GAIN_NEAR);
  }
}
