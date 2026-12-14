#pragma once
// 매장 프로필. 빌드 플래그 하나(-D HAS_PROFILE_...)로 고른다. env 이름 = 프로필 이름.
// 지금은 1호점만 지원한다. 2호점은 글러브 호환 규칙(복도 ID 범위)이 정해진 뒤 추가한다.
#if defined(HAS_PROFILE_STORE1_ORIGIN)
  #define HAS_PROFILE "store1-origin"
#else
  #error "빌드 프로필이 없습니다. pio run -e store1-origin 으로 빌드하세요."
#endif

namespace beacon {
struct Store { const char* key; const char* label; char prefix; };
constexpr Store origin{HAS_PROFILE, "The Origin", 'H'};
constexpr const char* cityLabel = "City (glove update pending)";
constexpr const char* badlandLabel = "Badland (glove update pending)";
}
