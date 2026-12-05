// store_profile.h가 빌드 플래그에 맞는 값을 내는지 확인한다.
// run_tests.py가 프로필마다 EXPECT_* 값을 넣어 컴파일한다.
#include <cstdio>
#include <cstring>
#include "../store_profile.h"

static int check(const char *what, const char *actual, const char *expected)
{
    if (strcmp(actual, expected) == 0) return 0;
    printf("    FAIL %s: \"%s\" != \"%s\"\n", what, actual, expected);
    return 1;
}

int main()
{
    int fails = 0;
    fails += check("HAS_PROFILE", HAS_PROFILE, EXPECT_PROFILE);
    fails += check("HAS_WIFI_THEME", HAS_WIFI_THEME, EXPECT_THEME);
    fails += check("HAS_SERVER", HAS_SERVER, EXPECT_SERVER);
    // HAS2_Wifi::Setup(theme) 규칙: city → .44, 그 외 → .43
    const char *rule = strcmp(HAS_WIFI_THEME, "city") == 0 ? "http://172.30.1.44" : "http://172.30.1.43";
    fails += check("HAS_SERVER와 HAS2_Wifi 규칙", HAS_SERVER, rule);
    return fails ? 1 : 0;
}
