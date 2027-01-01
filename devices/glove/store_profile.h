// 매장 프로필. 빌드 플래그 하나(-D HAS_PROFILE_...)로 고른다. env 이름 = 프로필 이름.
// devices/glove와 devices/glove-beetle에 같은 파일을 둔다(tests/run_tests.py가 비교). 고칠 때는 둘 다 바꾼다.
// 글러브는 매장 공유기 하나(GLOVE_WIFI_SSID)에 직접 붙는다. 다른 장치처럼 테마의 SSID 후보를 훑지 않는다.
// HAS_SERVER는 "http://"로 시작하고 끝에 '/'가 없어야 한다(HAS2_Wifi가 앞 7글자를 떼어 IP를 얻는다).
// 방 목록: BLE 장치 이름의 첫 글자 = 방 이름의 첫 글자(bar 아이템박스 1 → BI1). 한 프로필 안에서 첫 글자가 겹치면 안 된다.
#ifndef GLOVE_STORE_PROFILE_H
#define GLOVE_STORE_PROFILE_H

#if (defined(HAS_PROFILE_STORE2_BADLAND) + defined(HAS_PROFILE_STORE2_CITY) + defined(HAS_PROFILE_STORE3_ERROR)) > 1
#error "프로필이 두 개 이상 지정됐습니다. -D HAS_PROFILE_... 는 하나만 넣으세요."
#endif

#if defined(HAS_PROFILE_STORE2_BADLAND)
  #define HAS_PROFILE     "store2-badland"
  #define HAS_SERVER      "http://172.30.1.43"
  #define GLOVE_WIFI_SSID "badland_ruins"
  #define GLOVE_ROOMS     "prison", "ruins", "checkpoint", "shoot", "warehouse", "academy"
#elif defined(HAS_PROFILE_STORE2_CITY)
  #define HAS_PROFILE     "store2-city"
  #define HAS_SERVER      "http://172.30.1.44"
  #define GLOVE_WIFI_SSID "bar"
  #define GLOVE_ROOMS     "house", "office", "bar", "gunshop", "foodcourt", "academy"
#elif defined(HAS_PROFILE_STORE3_ERROR)
  #define HAS_PROFILE     "store3-error"
  #define HAS_SERVER      "http://172.30.1.43"
  #define GLOVE_WIFI_SSID "badland_shoot"
  #define GLOVE_ROOMS     "bamboo", "toilet", "sleep", "underground", "hallway", "crack"
#else
  #error "빌드 프로필이 없습니다. pio run -e <프로필> 로 빌드하세요."
#endif

#endif
