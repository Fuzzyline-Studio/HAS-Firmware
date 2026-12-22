// 메인 보드 UART와 USB 포트의 줄 처리 (설계 5·6절)
// - 응답은 명령이 들어온 포트로, 태그·주기 생존 신호·W는 UART로만 보낸다.
// - 메인 보드로 보내는 태그가 아닌 줄은 IsSafeControlLine을 통과한 것만 보낸다.

static beetle::LineReader uartReader;
static beetle::LineReader usbReader;
static bool linkAcknowledged = false;
static uint32_t lastHelloMs = 0;
static uint32_t lastHeartbeatMs = 0;
static char lastReportedRfidStatus = '\0';
static beetle::Port reinitAckPort = beetle::Port::Uart;
static bool deferredReinit = false;
static beetle::Port deferredReinitPort = beetle::Port::Uart;

static Stream &PortStream(beetle::Port port) {
  if (port == beetle::Port::Usb) return Serial;
  return LinkSerial;
}

void SendLine(beetle::Port port, const char *line) {
  if (port == beetle::Port::Uart && !beetle::IsSafeControlLine(line)) {
    Serial.print("[LINK] blocked unsafe line: ");
    Serial.println(line);
    return;
  }
  PortStream(port).print(line);
  PortStream(port).print("\r\n");
}

void SendTag(const uint8_t data[beetle::kTagLength]) {
  LinkSerial.write(data, beetle::kTagLength);
  LinkSerial.print(beetle::kTagLineEnd);
}

// UART로 PN532 상태를 알린다. 카드 유지 중에는 보내지 않는다(설계 5절).
void SendRfidStatus(char status, bool force) {
  if (tagTracker.holding()) return;
  if (!force && lastReportedRfidStatus == status) return;
  const char line[2] = {status, '\0'};
  SendLine(beetle::Port::Uart, line);
  lastReportedRfidStatus = status;
}

void SendReinitAck() { SendLine(reinitAckPort, "R"); }

static void HeartbeatReply(beetle::Port port) {
  SendLine(port, "H");
  SendLine(port, rfid_init_complete ? "A" : "E");
}

static void HandleLine(beetle::Port port, const char *line) {
  beetle::Command command;
  if (!beetle::ParseCommand(line, command)) return;
  switch (command.type) {
    case beetle::CommandType::Hello:
      // 메인 보드가 연결 요청에 답했다. 다시 W로 답하지 않는다(무한 응답 방지).
      if (port == beetle::Port::Uart) linkAcknowledged = true;
      break;
    case beetle::CommandType::Heartbeat:
      if (port == beetle::Port::Usb || !tagTracker.holding()) HeartbeatReply(port);
      break;
    case beetle::CommandType::Reinit:
      if (OtaBusy()) {
        deferredReinit = true;
        deferredReinitPort = port;
      } else {
        reinitAckPort = port;
        RequestRfidReinit(true);
      }
      break;
    case beetle::CommandType::Query:
      OtaHandleQuery(port, command.request);
      break;
    case beetle::CommandType::Update:
      OtaHandleUpdate(port, command);
      break;
    case beetle::CommandType::None:
      break;
  }
}

void LinkService(uint32_t now) {
  while (LinkSerial.available() > 0) {
    if (uartReader.feed(static_cast<char>(LinkSerial.read()))) HandleLine(beetle::Port::Uart, uartReader.line());
  }
  while (Serial.available() > 0) {
    if (usbReader.feed(static_cast<char>(Serial.read()))) HandleLine(beetle::Port::Usb, usbReader.line());
  }
  if (!linkAcknowledged && (lastHelloMs == 0 || static_cast<uint32_t>(now - lastHelloMs) >= BEETLE_HELLO_INTERVAL_MS)) {
    SendLine(beetle::Port::Uart, "W");
    lastHelloMs = now;
  }
  if (beetle::HeartbeatDue(now, lastHeartbeatMs, tagTracker.holding(), BEETLE_HEARTBEAT_INTERVAL_MS)) {
    lastHeartbeatMs = now;
    SendLine(beetle::Port::Uart, "H");
    SendRfidStatus(rfid_init_complete ? 'A' : 'E', true);
  }
  if (deferredReinit && !OtaBusy()) {
    deferredReinit = false;
    reinitAckPort = deferredReinitPort;
    RequestRfidReinit(true);
  }
}
