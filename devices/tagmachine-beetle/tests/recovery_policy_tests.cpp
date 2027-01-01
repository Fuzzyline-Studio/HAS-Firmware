#include <stdint.h>

#include "check.h"
#include "recovery_policy.h"

static void test_exponential_backoff_is_bounded() {
  CHECK(RfidRecoveryPolicy::retryDelayMs(0) == 0);
  CHECK(RfidRecoveryPolicy::retryDelayMs(1) == 1000);
  CHECK(RfidRecoveryPolicy::retryDelayMs(2) == 2000);
  CHECK(RfidRecoveryPolicy::retryDelayMs(3) == 4000);
  CHECK(RfidRecoveryPolicy::retryDelayMs(4) == 8000);
  CHECK(RfidRecoveryPolicy::retryDelayMs(5) == 10000);
  CHECK(RfidRecoveryPolicy::retryDelayMs(UINT8_MAX) == 10000);
}

static void test_failure_waits_and_success_stops_retries() {
  RfidRecoveryPolicy policy;
  policy.request(500, false);
  CHECK(policy.attemptDue(500));
  policy.recordFailure(500);
  CHECK(!policy.attemptDue(1499));
  CHECK(policy.attemptDue(1500));
  CHECK(policy.failureCount() == 1);
  policy.recordSuccess();
  CHECK(policy.ready());
  CHECK(!policy.attemptDue(UINT32_MAX));
}

static void test_force_request_preserves_ack_until_taken() {
  RfidRecoveryPolicy policy;
  policy.recordSuccess();
  policy.request(42, true);
  CHECK(!policy.ready());
  CHECK(policy.attemptDue(42));
  CHECK(policy.recoveryAckPending());
  policy.recordFailure(42);
  CHECK(policy.recoveryAckPending());
  policy.recordSuccess();
  CHECK(policy.takeRecoveryAck());
  CHECK(!policy.takeRecoveryAck());
}

static void test_deadline_check_handles_millis_rollover() {
  const uint32_t beforeWrap = UINT32_MAX - 50;
  const uint32_t afterWrapDeadline = beforeWrap + 100;
  CHECK(!RfidRecoveryPolicy::deadlineReached(beforeWrap + 40, afterWrapDeadline));
  CHECK(RfidRecoveryPolicy::deadlineReached(beforeWrap + 100, afterWrapDeadline));
  CHECK(RfidRecoveryPolicy::deadlineReached(beforeWrap + 101, afterWrapDeadline));
}

static void test_immediate_deadline_uses_current_long_uptime() {
  const uint32_t longUptime = 0x80000010u;
  CHECK(!RfidRecoveryPolicy::deadlineReached(longUptime, 0));
  CHECK(RfidRecoveryPolicy::deadlineReached(longUptime, longUptime));
  RfidRecoveryPolicy policy;
  policy.request(longUptime, false);
  CHECK(policy.attemptDue(longUptime));
}

int main() {
  test_exponential_backoff_is_bounded();
  test_failure_waits_and_success_stops_retries();
  test_force_request_preserves_ack_until_taken();
  test_deadline_check_handles_millis_rollover();
  test_immediate_deadline_uses_current_long_uptime();
  return CHECK_DONE();
}
