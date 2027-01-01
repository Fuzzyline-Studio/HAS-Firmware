// 메인 보드·노트북과 주고받는 줄 형식 (설계 5·6절). Arduino에 의존하지 않는다(tests/protocol_tests.cpp).
#ifndef BEETLE_PROTOCOL_H
#define BEETLE_PROTOCOL_H

#include <stddef.h>
#include <stdint.h>
#include <stdio.h>
#include <string.h>

namespace beetle {

constexpr uint32_t kProtocolVersion = 1;
constexpr size_t kMaxLine = 32;        // 받는 줄 최대 길이(줄바꿈 제외)
constexpr size_t kTagLength = 4;       // 카드 태그 길이
// 태그 줄 끝. "\r\n"이면 첫 글자가 잘린 "1P4\r"이 4글자라 메인 보드가 다른 태그로 읽는다.
constexpr const char *kTagLineEnd = "\n";
constexpr size_t kTagBufferSize = 32;  // 릴리스 태그 버퍼 ("tagmachine-beetle-v123456" = 25글자)
constexpr const char *kDevice = "tagmachine-beetle";

enum class Port : uint8_t { Uart = 0, Usb = 1 };
enum class CommandType : uint8_t { None, Hello, Heartbeat, Reinit, Query, Update };

struct Command {
  CommandType type = CommandType::None;
  uint32_t request = 0;
  char target[8] = {0};
  bool valid = false;   // Update에서 대상 형식이 맞는지. false면 F로 답한다
};

// "1"~"4294967295"만 받는다. 0, 빈 값, 숫자 아닌 글자, 32비트 초과는 실패.
inline bool ParseRequest(const char *first, const char *last, uint32_t &out) {
  if (first == last) return false;
  uint32_t value = 0;
  for (const char *p = first; p != last; ++p) {
    if (*p < '0' || *p > '9') return false;
    const uint32_t digit = static_cast<uint32_t>(*p - '0');
    if (value > (UINT32_MAX - digit) / 10u) return false;
    value = value * 10u + digit;
  }
  if (value == 0) return false;
  out = value;
  return true;
}

// prd, rc, dev, 또는 0으로 시작하지 않는 1~6자리 숫자
inline bool IsValidTarget(const char *target) {
  if (target == nullptr) return false;
  if (strcmp(target, "prd") == 0 || strcmp(target, "rc") == 0 || strcmp(target, "dev") == 0) return true;
  const size_t length = strlen(target);
  if (length < 1 || length > 6 || target[0] == '0') return false;
  for (size_t i = 0; i < length; ++i) {
    if (target[i] < '0' || target[i] > '9') return false;
  }
  return true;
}

// 처리할 줄이면 true. W/H/R은 정확히 한 글자, Q:<요청>, U:<요청>:<대상>.
// U의 요청 번호를 읽었으나 대상이 틀리면 type=Update, valid=false로 돌려준다(F로 답하기 위해).
inline bool ParseCommand(const char *line, Command &out) {
  out = Command();
  if (line == nullptr) return false;
  const size_t length = strlen(line);
  if (length == 1) {
    if (line[0] == 'W') out.type = CommandType::Hello;
    else if (line[0] == 'H') out.type = CommandType::Heartbeat;
    else if (line[0] == 'R') out.type = CommandType::Reinit;
    else return false;
    out.valid = true;
    return true;
  }
  if (length < 3 || line[1] != ':' || (line[0] != 'Q' && line[0] != 'U')) return false;
  const char *requestFirst = line + 2;
  const char *end = line + length;
  const char *colon = static_cast<const char *>(memchr(requestFirst, ':', static_cast<size_t>(end - requestFirst)));
  const char *requestLast = colon ? colon : end;
  uint32_t request = 0;
  if (!ParseRequest(requestFirst, requestLast, request)) return false;
  out.request = request;
  if (line[0] == 'Q') {
    if (colon) return false;
    out.type = CommandType::Query;
    out.valid = true;
    return true;
  }
  out.type = CommandType::Update;
  if (!colon) return true;   // 대상 없음 → valid=false
  const size_t targetLength = static_cast<size_t>(end - (colon + 1));
  if (targetLength == 0 || targetLength >= sizeof(out.target)) return true;
  memcpy(out.target, colon + 1, targetLength);
  out.target[targetLength] = '\0';
  out.valid = IsValidTarget(out.target);
  return true;
}

// 대상 → 릴리스 태그. scripts/release_names.py의 channel_tag/version_tag와 같아야 한다.
inline bool TargetToTag(const char *target, char *out, size_t size) {
  if (!IsValidTarget(target) || out == nullptr || size == 0) return false;
  const bool channel = target[0] < '0' || target[0] > '9';
  const int written = channel ? snprintf(out, size, "%s-%s", kDevice, target)
                              : snprintf(out, size, "%s-v%s", kDevice, target);
  return written > 0 && static_cast<size_t>(written) < size;
}

inline size_t FormatVersion(char *out, size_t size, uint32_t request, uint32_t firmware, uint32_t boot) {
  const int written = snprintf(out, size, "RV:%lu:%lu:%lu:%lu",
                               static_cast<unsigned long>(request), static_cast<unsigned long>(kProtocolVersion),
                               static_cast<unsigned long>(firmware), static_cast<unsigned long>(boot));
  return (written > 0 && static_cast<size_t>(written) < size) ? static_cast<size_t>(written) : 0;
}

inline bool IsOutcomeCode(char code) {
  return code == 'A' || code == 'U' || code == 'S' || code == 'F' || code == 'B';
}

inline size_t FormatOutcome(char *out, size_t size, uint32_t request, char code, uint32_t firmware, uint32_t boot) {
  if (!IsOutcomeCode(code)) return 0;
  const int written = snprintf(out, size, "RO:%lu:%c:%lu:%lu",
                               static_cast<unsigned long>(request), code,
                               static_cast<unsigned long>(firmware), static_cast<unsigned long>(boot));
  return (written > 0 && static_cast<size_t>(written) < size) ? static_cast<size_t>(written) : 0;
}

// 태그가 아닌 줄로 메인 보드에 보내도 되는가 (설계 5절)
inline bool IsSafeControlLine(const char *line) {
  if (line == nullptr) return false;
  const size_t length = strlen(line);
  if (length == 1) return strchr("WHAER", line[0]) != nullptr;
  return length >= 4 && line[0] == 'R' && (line[1] == 'V' || line[1] == 'O') && line[2] == ':';
}

// 카드에서 읽은 4바이트가 태그인가. 빈 카드나 줄바꿈이 섞인 데이터가 메인 보드에서 다른 줄로 읽히지 않게 한다.
// "MMMM"(스태프 카드, 메인 보드가 문을 연다)은 통과한다.
inline bool IsTagData(const uint8_t data[kTagLength]) {
  for (size_t i = 0; i < kTagLength; ++i) {
    if (data[i] <= ' ' || data[i] > '~') return false;
  }
  return true;
}

// 주기 생존 신호를 보낼 때인가. 카드 유지 중에는 보내지 않는다(설계 5절).
inline bool HeartbeatDue(uint32_t now, uint32_t last, bool holding, uint32_t interval) {
  if (holding) return false;
  return last == 0 || static_cast<uint32_t>(now - last) >= interval;
}

// 바이트를 한 줄씩 모은다. '\r'은 무시, 빈 줄은 무시, kMaxLine을 넘는 줄은 다음 '\n'까지 버린다.
class LineReader {
 public:
  bool feed(char c) {
    if (c == '\r') return false;
    if (c == '\n') {
      const bool complete = !dropping_ && length_ > 0;
      if (complete) {
        buffer_[length_] = '\0';
        memcpy(ready_, buffer_, length_ + 1);
      }
      length_ = 0;
      dropping_ = false;
      return complete;
    }
    if (dropping_) return false;
    if (length_ < kMaxLine) {
      buffer_[length_++] = c;
    } else {
      length_ = 0;
      dropping_ = true;
    }
    return false;
  }
  const char *line() const { return ready_; }

 private:
  char buffer_[kMaxLine + 1] = {0};
  char ready_[kMaxLine + 1] = {0};
  size_t length_ = 0;
  bool dropping_ = false;
};

}  // namespace beetle

#endif
