// 글러브 호스트 테스트용 최소 Arduino 스텁 (glove-beetle 테스트도 쓴다). 시간은 테스트가 조작한다.
#pragma once
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <functional>
#include <string>
#include <vector>

class String : public std::string {
public:
  String() {}
  String(const char *s) : std::string(s ? s : "") {}
  String(const std::string &s) : std::string(s) {}
  void trim()
  {
    size_t a = find_first_not_of(" \r\n\t"), b = find_last_not_of(" \r\n\t");
    std::string t = a == npos ? "" : substr(a, b - a + 1);
    assign(t);
  }
};

inline unsigned long g_now_ms = 0;
inline unsigned long millis() { return g_now_ms; }
inline void delay(unsigned long ms) { g_now_ms += ms; }

struct Stream {};
struct HardwareSerial : Stream {
  std::string out, in;
  void print(const char *s) { out += s; }
  void print(const String &s) { out += s; }
  void println(const char *s = "") { out += s; out += "\n"; }
  void println(const String &s) { println(s.c_str()); }
  int available() { return (int)in.size(); }
  String readStringUntil(char end)
  {
    size_t n = in.find(end);
    std::string r = in.substr(0, n);
    in = n == std::string::npos ? "" : in.substr(n + 1);
    return String(r);
  }
};
inline HardwareSerial Serial;

// 다음 OTA의 결과를 테스트가 정한다. 실제 장치는 INSTALLED 뒤 재부팅하므로 check()에서 돌아오지 않는다.
enum OtaOutcome { FAILED, SKIPPED, INSTALLED };
struct Rebooted {};
inline OtaOutcome g_outcome = FAILED;
inline std::vector<std::string> g_ota_urls;   // check()마다 bin, version, sig 주소
class SecureOTA {
  std::function<void()> success, skip;
  std::string bin, version, sig;
public:
  SecureOTA(const char *b, const char *v, const char *s, const char *, int) : bin(b), version(v), sig(s) {}
  void setLogStream(Stream &) {}
  void setOnSuccess(std::function<void()> f) { success = f; }
  void setOnSkip(std::function<void()> f) { skip = f; }
  void check()
  {
    g_ota_urls = {bin, version, sig};
    if (g_outcome == SKIPPED) skip();
    if (g_outcome == INSTALLED) { success(); throw Rebooted(); }
  }
};

inline int g_failed = 0;
#define CHECK(x) do { if (!(x)) { printf("FAIL %s:%d  %s\n", __FILE__, __LINE__, #x); g_failed++; } } while (0)
