// 공용 프로필 헤더가 빌드 플래그에 맞는 값을 내는지 확인한다. run_tests.py가 프로필마다 EXPECT_* 값을 넣어 컴파일한다.
#include "check.h"
#include "has_profile.h"

int main() {
  CHECK_STR(HAS_PROFILE, EXPECT_PROFILE);
  CHECK_STR(HAS_WIFI_THEME, EXPECT_THEME);
  return CHECK_DONE();
}
