#include "check.h"
#include "tag_tracker.h"

using namespace beetle;

static const uint8_t kCardA[kTagLength] = {'G', '1', 'P', '4'};
static const uint8_t kCardB[kTagLength] = {'G', '2', 'P', '1'};
static const uint8_t kNone[kTagLength] = {0, 0, 0, 0};

static bool Same(const uint8_t *a, const uint8_t *b) { return std::memcmp(a, b, kTagLength) == 0; }

static void test_first_read_sends_and_holds() {
  TagTracker t;
  uint8_t out[kTagLength] = {0};
  CHECK(!t.holding());
  CHECK(!t.update(0, false, kNone, out));
  CHECK(t.update(100, true, kCardA, out));
  CHECK(Same(out, kCardA));
  CHECK(t.holding());
}

static void test_confirmed_reads_send_every_time() {
  TagTracker t;
  uint8_t out[kTagLength];
  t.update(0, true, kCardA, out);
  CHECK(t.update(60, true, kCardA, out));
  CHECK(t.update(120, true, kCardA, out));
  CHECK(Same(out, kCardA));
}

static void test_grace_resends_locked_card() {
  TagTracker t;
  uint8_t out[kTagLength];
  t.update(1000, true, kCardA, out);
  CHECK(!t.update(1100, false, kNone, out));   // 200ms가 안 됐다
  CHECK(t.update(1300, false, kNone, out));    // 유예 중 재전송
  CHECK(Same(out, kCardA));
  CHECK(t.holding());
  CHECK(!t.update(1450, false, kNone, out));   // 재전송 뒤 200ms가 안 됐다
  CHECK(!t.update(1500, false, kNone, out));   // 마지막으로 본 뒤 500ms → 제거 확정
  CHECK(!t.holding());
}

static void test_other_card_is_never_sent_while_holding() {
  // 3호점 v6 메인 보드는 진행 중 다른 카드 줄 한 번에 실패한다
  TagTracker t;
  uint8_t out[kTagLength];
  t.update(0, true, kCardA, out);
  CHECK(t.update(300, true, kCardB, out));     // 다른 카드는 놓친 것으로 보고, 고정 카드를 재전송
  CHECK(Same(out, kCardA));
  CHECK(!t.update(500, true, kCardB, out));    // 제거 확정, 아무것도 안 보냄
  CHECK(!t.holding());
  CHECK(t.update(560, true, kCardB, out));     // 다음 틱에 새 카드로 잡는다
  CHECK(Same(out, kCardB));
}

static void test_gap_stays_under_700ms_with_300ms_ticks() {
  // 유지 중 한 틱은 최대 약 300ms (감지 대기 250ms + 폴링 50ms)
  TagTracker t;
  uint8_t out[kTagLength];
  uint32_t lastSent = 0;
  uint32_t maxGap = 0;
  t.update(0, true, kCardA, out);
  for (uint32_t now = 300; now <= 6000; now += 300) {
    const bool found = (now / 300) % 3 != 0;   // 세 번에 한 번 놓친다(2~4cm 거리 흉내)
    if (t.update(now, found, found ? kCardA : kNone, out)) {
      if (now - lastSent > maxGap) maxGap = now - lastSent;
      lastSent = now;
    }
    CHECK(t.holding());
  }
  CHECK(maxGap <= 700);
}

static void test_two_misses_in_a_row_with_300ms_ticks() {
  // 두 번 연속 놓치면 유지가 풀렸다가 다시 잡힌다. 메인 보드가 보는 간격은 유지 경계를 넘어 잰다.
  TagTracker t;
  uint8_t out[kTagLength];
  uint32_t lastSent = 0;
  uint32_t maxGap = 0;
  t.update(0, true, kCardA, out);
  for (uint32_t now = 300; now <= 6000; now += 300) {
    const bool found = (now / 300) % 3 == 0;
    if (t.update(now, found, found ? kCardA : kNone, out)) {
      if (now - lastSent > maxGap) maxGap = now - lastSent;
      lastSent = now;
    }
  }
  CHECK(maxGap <= 700);
}

static void test_staff_card_is_sent() {
  // 스태프 카드(MMMM)는 메인 보드가 문을 여는 정상 기능이다
  const uint8_t staff[kTagLength] = {'M', 'M', 'M', 'M'};
  TagTracker t;
  uint8_t out[kTagLength];
  CHECK(t.update(0, true, staff, out));
  CHECK(Same(out, staff));
}

static void test_broken_card_data_is_not_sent() {
  // 빈 카드, 줄바꿈·공백·제어 글자가 섞인 데이터는 카드가 없는 것으로 본다
  const uint8_t broken[][kTagLength] = {
      {0, 0, 0, 0}, {0xFF, 0xFF, 0xFF, 0xFF}, {'G', '\n', 'M', '1'}, {'G', '1', 'P', 0}, {' ', '1', 'P', '4'}};
  for (const auto &data : broken) {
    TagTracker t;
    uint8_t out[kTagLength];
    CHECK(!t.update(0, true, data, out));
    CHECK(!t.holding());
  }
}

static void test_reset_drops_hold() {
  TagTracker t;
  uint8_t out[kTagLength];
  t.update(0, true, kCardA, out);
  t.reset();
  CHECK(!t.holding());
  CHECK(!t.update(100, false, kNone, out));
}

static void test_millis_wrap() {
  TagTracker t;
  uint8_t out[kTagLength];
  t.update(4294967200u, true, kCardA, out);
  CHECK(t.update(4294967200u + 250u, false, kNone, out));   // 넘침 뒤에도 재전송
  CHECK(t.holding());
}

static void test_hold_stats_report_max_gap_once() {
  TagTracker t;
  uint8_t out[kTagLength];
  HoldStats stats{0, 0};
  CHECK(!t.takeReleasedStats(stats));
  t.update(1000, true, kCardA, out);           // 보냄
  t.update(1100, true, kCardA, out);           // 보냄 (간격 100)
  t.update(1400, false, kNone, out);           // 유예 중 재전송 (간격 300)
  CHECK(!t.takeReleasedStats(stats));          // 아직 유지 중
  t.update(1600, false, kNone, out);           // 마지막으로 본 1100 + 500 → 제거 확정
  CHECK(!t.holding());
  CHECK(t.takeReleasedStats(stats));
  CHECK(stats.heldMs == 100);                  // 처음 본 1000 ~ 마지막으로 본 1100
  CHECK(stats.maxGapMs == 300);
  CHECK(!t.takeReleasedStats(stats));          // 한 번만
  t.update(2000, true, kCardB, out);           // 새 유지는 처음부터 다시 센다
  t.update(2050, true, kCardB, out);
  t.update(2600, false, kNone, out);           // 제거 확정 (2050 + 500 이상)
  CHECK(t.takeReleasedStats(stats));
  CHECK(stats.maxGapMs == 50);
}

static void test_reset_does_not_report_stats() {
  TagTracker t;
  uint8_t out[kTagLength];
  HoldStats stats{0, 0};
  t.update(0, true, kCardA, out);
  t.reset();                                   // PN532 재초기화는 카드 제거가 아니다
  CHECK(!t.takeReleasedStats(stats));
}

int main() {
  test_first_read_sends_and_holds();
  test_confirmed_reads_send_every_time();
  test_grace_resends_locked_card();
  test_other_card_is_never_sent_while_holding();
  test_gap_stays_under_700ms_with_300ms_ticks();
  test_two_misses_in_a_row_with_300ms_ticks();
  test_staff_card_is_sent();
  test_broken_card_data_is_not_sent();
  test_reset_drops_hold();
  test_millis_wrap();
  test_hold_stats_report_max_gap_once();
  test_reset_does_not_report_stats();
  return CHECK_DONE();
}
