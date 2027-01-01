// 카드 유지 판단 (설계 5·9절). Arduino에 의존하지 않는다(tests/tag_tracker_tests.cpp).
// - 처음 읽은 카드를 고정하고, 같은 카드가 읽힐 때마다 보낸다.
// - 고정 카드를 놓치면 500ms 동안은 유지로 보고, 그동안 200ms마다 고정 카드를 다시 보낸다
//   (메인 보드의 1초 게이지 타이머가 끊기지 않게. 1호점 v4와 다른 점).
// - 유지 중 다른 카드는 놓친 것으로 본다. 다른 카드 데이터는 절대 보내지 않는다.
#ifndef BEETLE_TAG_TRACKER_H
#define BEETLE_TAG_TRACKER_H

#include <stdint.h>
#include <string.h>

#include "beetle_protocol.h"

namespace beetle {

constexpr uint32_t kTagGraceMs = 500;
constexpr uint32_t kGraceResendMs = 200;

// 한 번의 유지가 끝났을 때의 기록. 벤치·현장에서 태그 줄 간격(700ms 이하)을 확인한다.
struct HoldStats {
  uint32_t heldMs;     // 처음 본 때 ~ 마지막으로 본 때
  uint32_t maxGapMs;   // 보낸 태그 줄 사이 최대 간격
};

class TagTracker {
 public:
  bool update(uint32_t now, bool found, const uint8_t data[kTagLength], uint8_t out[kTagLength]) {
    if (found && !IsTagData(data)) found = false;
    if (!holding_) {
      if (!found) return false;
      memcpy(locked_, data, kTagLength);
      holding_ = true;
      firstSeen_ = now;
      lastSeen_ = now;
      lastSent_ = now;
      maxGap_ = 0;
      return Send(now, out);
    }
    if (found && memcmp(data, locked_, kTagLength) == 0) {
      lastSeen_ = now;
      return Send(now, out);
    }
    if (static_cast<uint32_t>(now - lastSeen_) >= kTagGraceMs) {
      holding_ = false;
      stats_.heldMs = static_cast<uint32_t>(lastSeen_ - firstSeen_);
      stats_.maxGapMs = maxGap_;
      statsReady_ = true;
      return false;
    }
    if (static_cast<uint32_t>(now - lastSent_) >= kGraceResendMs) return Send(now, out);
    return false;
  }

  bool holding() const { return holding_; }

  // PN532 재초기화 등으로 유지를 버린다. 카드 제거가 아니므로 기록을 남기지 않는다.
  void reset() {
    holding_ = false;
    statsReady_ = false;
  }

  bool takeReleasedStats(HoldStats &out) {
    if (!statsReady_) return false;
    statsReady_ = false;
    out = stats_;
    return true;
  }

 private:
  bool Send(uint32_t now, uint8_t out[kTagLength]) {
    const uint32_t gap = static_cast<uint32_t>(now - lastSent_);
    if (gap > maxGap_) maxGap_ = gap;
    lastSent_ = now;
    memcpy(out, locked_, kTagLength);
    return true;
  }

  bool holding_ = false;
  bool statsReady_ = false;
  uint8_t locked_[kTagLength] = {0, 0, 0, 0};
  uint32_t firstSeen_ = 0;
  uint32_t lastSeen_ = 0;
  uint32_t lastSent_ = 0;
  uint32_t maxGap_ = 0;
  HoldStats stats_ = {0, 0};
};

}  // namespace beetle

#endif
