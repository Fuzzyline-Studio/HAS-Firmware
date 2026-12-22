// OTA (설계 7절). Task 9에서 구현한다. 지금은 명령에 F로 답하고 아무것도 하지 않는다.

static uint32_t bootId = 1;

static void SendOutcome(beetle::Port port, uint32_t request, char code) {
  char line[48];
  if (beetle::FormatOutcome(line, sizeof(line), request, code, FIRMWARE_VER, bootId)) SendLine(port, line);
}

void OtaInit() {}
void OtaPoll() {}
bool OtaBusy() { return false; }
bool OtaHealthy(uint32_t) { return true; }

void OtaHandleQuery(beetle::Port port, uint32_t request) {
  char line[48];
  if (beetle::FormatVersion(line, sizeof(line), request, FIRMWARE_VER, bootId)) SendLine(port, line);
}

void OtaHandleUpdate(beetle::Port port, const beetle::Command &command) {
  SendOutcome(port, command.request, 'F');
}
