#pragma once
#include "store_profile.h"
#include <cstring>
#include <string>

namespace beacon {
inline bool validId(const char* store, const char* id) {
  if (!store || std::strcmp(store, origin.key) || !id || id[0] != origin.prefix) return false;
  const size_t n = std::strlen(id);
  if (n < 2 || n > 18) return false;
  for (size_t i = 1; i < n; ++i) {
    char c = id[i];
    if (!((c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z') ||
          (c >= '0' && c <= '9') || c == '-' || c == '_')) return false;
  }
  return true;
}
inline std::string fullName(const std::string& id) { return "HAS3:" + id; }
inline std::string encode(const std::string& id) { return std::string("v1|") + origin.key + "|" + id; }
inline std::string decode(const std::string& record) {
  const auto prefix = encode("");
  if (record.compare(0, prefix.size(), prefix) != 0) return {};
  const auto id = record.substr(prefix.size());
  return id.find('\0') == std::string::npos && validId(origin.key, id.c_str()) ? id : "";
}
}
