#include <string>

#include "check.h"
#include "beetle_protocol.h"

using namespace beetle;

static Command Parse(const char *line) {
  Command command;
  command.type = CommandType::None;
  ParseCommand(line, command);
  return command;
}

static void test_single_char_commands() {
  CHECK(Parse("W").type == CommandType::Hello);
  CHECK(Parse("H").type == CommandType::Heartbeat);
  CHECK(Parse("R").type == CommandType::Reinit);
  Command c;
  CHECK(!ParseCommand("X", c));
  CHECK(!ParseCommand("WW", c));
  CHECK(!ParseCommand("", c));
}

static void test_query() {
  Command c = Parse("Q:42");
  CHECK(c.type == CommandType::Query);
  CHECK(c.request == 42);
  CHECK(c.valid);
  CHECK(Parse("Q:4294967295").request == 4294967295u);
  Command bad;
  CHECK(!ParseCommand("Q:0", bad));            // 요청 번호 0은 답할 수 없다 → 무시
  CHECK(!ParseCommand("Q:", bad));
  CHECK(!ParseCommand("Q:4294967296", bad));   // 32비트 초과
  CHECK(!ParseCommand("Q:12a", bad));
}

static void test_update_valid_targets() {
  const char *targets[] = {"prd", "rc", "dev", "5", "123456"};
  for (const char *target : targets) {
    char line[32];
    std::snprintf(line, sizeof(line), "U:7:%s", target);
    Command c = Parse(line);
    CHECK(c.type == CommandType::Update);
    CHECK(c.request == 7);
    CHECK(c.valid);
    CHECK_STR(c.target, target);
  }
}

static void test_update_invalid_target_keeps_request() {
  // 대상이 틀려도 요청 번호를 읽을 수 있으면 F로 답해야 하므로 Update + valid=false
  const char *lines[] = {"U:9:x", "U:9:0", "U:9:05", "U:9:1234567", "U:9:", "U:9", "U:9:prd2"};
  for (const char *line : lines) {
    Command c = Parse(line);
    CHECK(c.type == CommandType::Update);
    CHECK(c.request == 9);
    CHECK(!c.valid);
  }
  Command bad;
  CHECK(!ParseCommand("U:0:prd", bad));   // 요청 번호를 못 읽으면 무시
  CHECK(!ParseCommand("U:x:prd", bad));
}

static void test_target_to_tag_matches_release_names() {
  char tag[kTagBufferSize];
  CHECK(TargetToTag("prd", tag, sizeof(tag)));
  CHECK_STR(tag, EXPECT_TAG_PRD);
  CHECK(TargetToTag("rc", tag, sizeof(tag)));
  CHECK_STR(tag, EXPECT_TAG_RC);
  CHECK(TargetToTag("dev", tag, sizeof(tag)));
  CHECK_STR(tag, EXPECT_TAG_DEV);
  CHECK(TargetToTag("5", tag, sizeof(tag)));
  CHECK_STR(tag, EXPECT_TAG_V5);
  CHECK(TargetToTag("123456", tag, sizeof(tag)));
  CHECK_STR(tag, EXPECT_TAG_V123456);
  CHECK(!TargetToTag("x", tag, sizeof(tag)));
  char small[8];
  CHECK(!TargetToTag("prd", small, sizeof(small)));   // 버퍼가 작으면 실패
}

static void test_format_and_safety() {
  char line[48];
  CHECK(FormatVersion(line, sizeof(line), 3, 1, 9) > 0);
  CHECK_STR(line, "RV:3:1:1:9");
  CHECK(IsSafeControlLine(line));
  CHECK(FormatOutcome(line, sizeof(line), 4294967295u, 'U', 123456, 4294967295u) > 0);
  CHECK_STR(line, "RO:4294967295:U:123456:4294967295");
  CHECK(IsSafeControlLine(line));
  const char codes[] = {'A', 'U', 'S', 'F', 'B'};
  for (char code : codes) {
    CHECK(FormatOutcome(line, sizeof(line), 1, code, 0, 1) > 0);
    CHECK(IsSafeControlLine(line));
  }
  CHECK(FormatOutcome(line, sizeof(line), 1, 'M', 0, 1) == 0);   // 모르는 코드는 만들지 않는다
  char tiny[8];
  CHECK(FormatVersion(tiny, sizeof(tiny), 3, 1, 9) == 0);        // 잘리면 실패
  const char *safe[] = {"W", "H", "A", "E", "R"};
  for (const char *s : safe) CHECK(IsSafeControlLine(s));
  const char *unsafe[] = {"M", "MMMM", "D:NOACK", "G1P4", "X", "", "RX:1", "R:"};
  for (const char *s : unsafe) CHECK(!IsSafeControlLine(s));
}

static void test_cut_tag_line_is_never_another_tag() {
  // 메인 보드는 '\n'까지 읽고 4글자 이상이면 태그로 본다. 줄 앞이 잘린 조각이 4글자가 되면 안 된다
  const std::string line = std::string("G1P4") + kTagLineEnd;
  CHECK(line.substr(0, line.find('\n')).size() == 4);
  for (size_t cut = 1; cut < line.size(); ++cut) {
    const std::string rest = line.substr(cut);
    CHECK(rest.substr(0, rest.find('\n')).size() < 4);
  }
}

static void test_heartbeat_due() {
  CHECK(HeartbeatDue(10, 0, false, 2000));        // 처음
  CHECK(!HeartbeatDue(10, 0, true, 2000));        // 카드 유지 중에는 보내지 않는다
  CHECK(!HeartbeatDue(1999, 1, false, 2000));
  CHECK(HeartbeatDue(2001, 1, false, 2000));
  CHECK(!HeartbeatDue(5000, 1, true, 2000));
  CHECK(HeartbeatDue(5, 4294965000u, false, 2000));   // millis 넘침 (5 - 4294965000 = 2301)
  CHECK(!HeartbeatDue(5, 4294967000u, false, 2000));  // 넘침 뒤 301ms
}

static void test_line_reader() {
  LineReader r;
  const char *input = "Q:1\r\nH\n";
  int lines = 0;
  for (const char *p = input; *p; ++p) {
    if (r.feed(*p)) {
      ++lines;
      if (lines == 1) CHECK_STR(r.line(), "Q:1");
      if (lines == 2) CHECK_STR(r.line(), "H");
    }
  }
  CHECK(lines == 2);
  // 빈 줄은 무시
  CHECK(!r.feed('\n'));
  // 32바이트를 넘는 줄은 다음 줄바꿈까지 버린다
  for (int i = 0; i < 40; ++i) CHECK(!r.feed('A'));
  CHECK(!r.feed('\n'));
  CHECK(!r.feed('W'));
  CHECK(r.feed('\n'));
  CHECK_STR(r.line(), "W");
  // 정확히 32바이트는 받는다
  for (int i = 0; i < 32; ++i) CHECK(!r.feed('B'));
  CHECK(r.feed('\n'));
  CHECK(std::strlen(r.line()) == 32);
}

int main() {
  test_single_char_commands();
  test_query();
  test_update_valid_targets();
  test_update_invalid_target_keeps_request();
  test_target_to_tag_matches_release_names();
  test_format_and_safety();
  test_cut_tag_line_is_never_another_tag();
  test_heartbeat_due();
  test_line_reader();
  return CHECK_DONE();
}
