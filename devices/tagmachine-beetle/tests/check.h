// 호스트 테스트용 작은 확인 매크로. 실패해도 멈추지 않고 모두 센 뒤 main이 결과를 돌려준다.
#ifndef BEETLE_TEST_CHECK_H
#define BEETLE_TEST_CHECK_H

#include <cstdio>
#include <cstring>

static int g_check_failures = 0;

#define CHECK(cond)                                                            \
  do {                                                                         \
    if (!(cond)) {                                                             \
      std::printf("  FAIL %s:%d: %s\n", __FILE__, __LINE__, #cond);            \
      ++g_check_failures;                                                      \
    }                                                                          \
  } while (0)

#define CHECK_STR(a, b)                                                        \
  do {                                                                         \
    const char *check_a_ = (a);                                                \
    const char *check_b_ = (b);                                                \
    if (std::strcmp(check_a_, check_b_) != 0) {                                \
      std::printf("  FAIL %s:%d: \"%s\" != \"%s\"\n", __FILE__, __LINE__,      \
                  check_a_, check_b_);                                         \
      ++g_check_failures;                                                      \
    }                                                                          \
  } while (0)

#define CHECK_DONE() (g_check_failures == 0 ? 0 : 1)

#endif
