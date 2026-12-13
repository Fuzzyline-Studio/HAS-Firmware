// 매장 프로필 (2차 이전 장치 공통). 빌드 플래그 하나(-D HAS_PROFILE_...)로 고른다.
// PlatformIO env 이름 = 프로필 이름 (devices/<장치>/platformio.ini).
// HAS_SERVER는 HAS2_Wifi::Setup(theme) 규칙(city → .44, 그 외 → .43)과 같아야 한다.
// 덕트 devices/duct/store_profile.h와 같은 값이다(tests/run_tests.py가 비교). 매장을 추가할 때는 두 파일과
// HAS2_Wifi의 테마 표, scripts/firmware_targets.py를 같이 바꾼다.
#ifndef HAS_PROFILE_H
#define HAS_PROFILE_H

#if (defined(HAS_PROFILE_STORE2_BADLAND) + defined(HAS_PROFILE_STORE2_CITY) + defined(HAS_PROFILE_STORE3_ERROR)) > 1
#error "프로필이 두 개 이상 지정됐습니다. -D HAS_PROFILE_... 는 하나만 넣으세요."
#endif

#if defined(HAS_PROFILE_STORE2_BADLAND)
  #define HAS_PROFILE    "store2-badland"
  #define HAS_WIFI_THEME "badland"
  #define HAS_SERVER     "http://172.30.1.43"
#elif defined(HAS_PROFILE_STORE2_CITY)
  #define HAS_PROFILE    "store2-city"
  #define HAS_WIFI_THEME "city"
  #define HAS_SERVER     "http://172.30.1.44"
#elif defined(HAS_PROFILE_STORE3_ERROR)
  #define HAS_PROFILE    "store3-error"
  #define HAS_WIFI_THEME "badland"
  #define HAS_SERVER     "http://172.30.1.43"
#else
  #error "빌드 프로필이 없습니다. pio run -e <프로필> 로 빌드하세요."
#endif

#endif
