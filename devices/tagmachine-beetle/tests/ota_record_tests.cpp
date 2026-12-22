#include "check.h"
#include "ota_record.h"

using namespace beetle;

static void test_empty_record() {
  OtaRecord r;
  CHECK(!RecordValid(r));
  CHECK(!IsReplay(r, 1));
  CHECK(!ResolveAfterBoot(r, 1, 2));
}

static void test_accepted_record() {
  OtaRecord r = MakeAccepted(7, "prd", Port::Usb, 3, 10);
  CHECK(RecordValid(r));
  CHECK(r.request == 7);
  CHECK_STR(r.target, "prd");
  CHECK(r.port == static_cast<uint8_t>(Port::Usb));
  CHECK(r.oldFirmware == 3);
  CHECK(r.bootId == 10);
  CHECK(OutcomeCode(r) == 'A');
  CHECK(IsReplay(r, 7));
  CHECK(!IsReplay(r, 8));
}

static void test_installed_then_new_firmware_is_updated() {
  OtaRecord r = MakeAccepted(7, "5", Port::Uart, 3, 10);
  SetState(r, OtaState::Installed);
  CHECK(OutcomeCode(r) == 'A');               // 재부팅 전에는 아직 진행 중
  CHECK(ResolveAfterBoot(r, 5, 11));
  CHECK(OutcomeCode(r) == 'U');
  CHECK(!ResolveAfterBoot(r, 5, 12));         // 한 번 판정하면 다시 바뀌지 않는다
}

static void test_installed_but_same_firmware_is_failed() {
  OtaRecord r = MakeAccepted(7, "5", Port::Uart, 3, 10);
  SetState(r, OtaState::Installed);
  CHECK(ResolveAfterBoot(r, 3, 11));
  CHECK(OutcomeCode(r) == 'F');
}

static void test_installed_same_boot_is_failed() {
  OtaRecord r = MakeAccepted(7, "5", Port::Uart, 3, 10);
  SetState(r, OtaState::Installed);
  CHECK(ResolveAfterBoot(r, 5, 10));          // 부팅 ID가 그대로면 재부팅이 아니다
  CHECK(OutcomeCode(r) == 'F');
}

static void test_accepted_at_boot_is_failed() {
  // 도중에 전원이 꺼졌거나 워치독이 재부팅했다
  OtaRecord r = MakeAccepted(7, "dev", Port::Uart, 3, 10);
  CHECK(ResolveAfterBoot(r, 3, 11));
  CHECK(OutcomeCode(r) == 'F');
}

static void test_accepted_but_new_firmware_runs_is_updated() {
  // 커밋 뒤 Installed를 저장하기 전에 전원이 꺼졌다. 새 펌웨어가 돌고 있으니 성공이다
  OtaRecord r = MakeAccepted(7, "5", Port::Uart, 3, 10);
  CHECK(ResolveAfterBoot(r, 5, 11));
  CHECK(OutcomeCode(r) == 'U');
}

static void test_terminal_states() {
  OtaRecord r = MakeAccepted(7, "dev", Port::Uart, 3, 10);
  SetState(r, OtaState::Skipped);
  CHECK(OutcomeCode(r) == 'S');
  CHECK(!ResolveAfterBoot(r, 3, 11));
  SetState(r, OtaState::Failed);
  CHECK(OutcomeCode(r) == 'F');
  CHECK(!ResolveAfterBoot(r, 3, 11));
}

static void test_target_is_truncated_safely() {
  OtaRecord r = MakeAccepted(7, "1234567890", Port::Uart, 3, 10);
  CHECK(std::strlen(r.target) < sizeof(r.target));
}

int main() {
  test_empty_record();
  test_accepted_record();
  test_installed_then_new_firmware_is_updated();
  test_installed_but_same_firmware_is_failed();
  test_installed_same_boot_is_failed();
  test_accepted_at_boot_is_failed();
  test_accepted_but_new_firmware_runs_is_updated();
  test_terminal_states();
  test_target_is_truncated_safely();
  return CHECK_DONE();
}
