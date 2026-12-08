#include "../beacon_config.h"
#include <cassert>
#include <string>

int main() {
  using namespace beacon;
  for (const char* id : {"H01", "H02", "Ha_A-9", "H12345678901234567"})
    assert(validId(origin.key, id));
  for (const char* id : {"", "H", "h01", "Z01", "HAS3:H01", "H a", "H123456789012345678"})
    assert(!validId(origin.key, id));
  assert(!validId("store2-city", "H01"));
  assert(!validId("store2-badland", "Z01"));
  assert(!validId("store3-error", "H01"));
  assert(!validId(nullptr, "H01"));
  assert(!validId(origin.key, nullptr));
  assert(std::string(fullName("H02")) == "HAS3:H02");
  assert(encode("H02") == "v1|store1-origin|H02");
  assert(decode(encode("H02")) == "H02");
  for (const char* bad : {"", "H01", "v2|store1-origin|H01", "v1|store2-city|H01",
                          "v1|store1-origin|H01|x", "v1|store1-origin|Z01"})
    assert(decode(bad).empty());
  assert(decode(std::string("v1|store1-origin|H01\0x", 22)).empty());
}
