// 공유 라이브러리 호스트 테스트용 최소 Arduino 스텁. Print는 출력을 text에 모아 시험이 로그를 확인한다.
#pragma once
#include <cstdarg>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <functional>
#include <string>

class String : public std::string {
public:
    String() {}
    String(const char *s) : std::string(s ? s : "") {}
    String(const std::string &s) : std::string(s) {}
    String(int v) : std::string(std::to_string(v)) {}
};

class Print {
public:
    std::string text;
    size_t print(const char *s) { text += s; return strlen(s); }
    size_t print(const String &s) { text += s; return s.size(); }
    size_t println(const char *s = "") { text += s; text += "\n"; return strlen(s) + 1; }
    size_t println(const String &s) { return println(s.c_str()); }
    size_t printf(const char *fmt, ...) __attribute__((format(printf, 2, 3)))
    {
        char buf[512];
        va_list ap;
        va_start(ap, fmt);
        int n = vsnprintf(buf, sizeof(buf), fmt, ap);
        va_end(ap);
        text += buf;
        return n < 0 ? 0 : (size_t)n;
    }
};
class Stream : public Print {};

inline void delay(unsigned long) {}
