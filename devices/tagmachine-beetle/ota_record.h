// OTA 기록 (설계 7절). NVS에 그대로 저장하는 구조체와 상태 전이. Arduino에 의존하지 않는다.
#ifndef BEETLE_OTA_RECORD_H
#define BEETLE_OTA_RECORD_H

#include <stdint.h>
#include <string.h>

#include "beetle_protocol.h"

namespace beetle {

enum class OtaState : uint8_t { Empty = 0, Accepted = 1, Installed = 2, Skipped = 3, Failed = 4, Updated = 5 };

constexpr uint32_t kOtaRecordMagic = 0x31544F42;   // "BOT1" (little endian)

struct OtaRecord {
  uint32_t magic = 0;
  uint32_t request = 0;
  uint32_t oldFirmware = 0;   // 접수할 때의 FIRMWARE_VER
  uint32_t bootId = 0;        // 접수할 때의 부팅 ID
  uint8_t state = 0;          // OtaState
  uint8_t port = 0;           // Port: 결과를 보낼 곳
  char target[8] = {0};
};

inline bool RecordValid(const OtaRecord &r) { return r.magic == kOtaRecordMagic && r.request != 0; }

inline void SetState(OtaRecord &r, OtaState state) { r.state = static_cast<uint8_t>(state); }

inline OtaRecord MakeAccepted(uint32_t request, const char *target, Port port, uint32_t firmware, uint32_t bootId) {
  OtaRecord r;
  r.magic = kOtaRecordMagic;
  r.request = request;
  r.oldFirmware = firmware;
  r.bootId = bootId;
  r.port = static_cast<uint8_t>(port);
  SetState(r, OtaState::Accepted);
  size_t i = 0;
  if (target != nullptr) {
    for (; i + 1 < sizeof(r.target) && target[i] != '\0'; ++i) r.target[i] = target[i];
  }
  r.target[i] = '\0';
  return r;
}

// 부팅 때 판정한다. 상태가 바뀌었으면 true (호출자는 저장하고 결과를 보낸다).
inline bool ResolveAfterBoot(OtaRecord &r, uint32_t currentFirmware, uint32_t currentBootId) {
  if (!RecordValid(r)) return false;
  const OtaState state = static_cast<OtaState>(r.state);
  // Accepted도 버전이 바뀌었으면 성공이다(설치 뒤 Installed를 저장하지 못하고 재부팅한 경우).
  if (state == OtaState::Installed || state == OtaState::Accepted) {
    const bool updated = currentFirmware != r.oldFirmware && currentBootId != r.bootId;
    SetState(r, updated ? OtaState::Updated : OtaState::Failed);
    return true;
  }
  return false;
}

// 보고할 결과 코드. 접수·설치됨(재부팅 전)은 아직 진행 중이라 'A'.
inline char OutcomeCode(const OtaRecord &r) {
  switch (static_cast<OtaState>(r.state)) {
    case OtaState::Accepted:
    case OtaState::Installed: return 'A';
    case OtaState::Updated: return 'U';
    case OtaState::Skipped: return 'S';
    case OtaState::Failed: return 'F';
    case OtaState::Empty: break;
  }
  return 'F';
}

inline bool IsReplay(const OtaRecord &r, uint32_t request) { return RecordValid(r) && r.request == request; }

}  // namespace beetle

#endif
