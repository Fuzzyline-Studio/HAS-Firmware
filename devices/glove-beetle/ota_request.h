// device_state의 OTA 요청 해석. devices/glove와 devices/glove-beetle에 같은 파일을 둔다(tests/run_tests.py가 비교).
//
//   github, github_prd → <장치>-prd     github_rc → <장치>-rc     github_dev → <장치>-dev
//   github@35          → <장치>-v35 (버전 고정)
//   그 밖의 github_… / github@… → 잘못된 요청
//   githubx 처럼 github 뒤가 '_'나 '@'가 아니면 OTA 요청이 아니다.
#ifndef GLOVE_OTA_REQUEST_H
#define GLOVE_OTA_REQUEST_H

#include <stdio.h>
#include <string.h>

// 릴리스 주소 앞부분. 받는 파일: OTA_BASE_URL<태그>/<프로필>.version.txt, .bin, .sig
#define OTA_BASE_URL "https://github.com/Fuzzyline-Studio/HAS-Firmware/releases/download/"
#define OTA_TAG_SIZE 32

enum OtaRequest { OTA_NOT_REQUEST, OTA_CHANNEL, OTA_PINNED, OTA_INVALID };

inline OtaRequest ParseOtaRequest(const char *device, const char *state, char *tag, size_t tag_size)
{
  if (state == nullptr || strncmp(state, "github", 6) != 0) return OTA_NOT_REQUEST;
  const char *rest = state + 6;
  if (*rest != '\0' && *rest != '_' && *rest != '@') return OTA_NOT_REQUEST;

  const char *channel = nullptr;
  if (*rest == '\0' || strcmp(rest, "_prd") == 0) channel = "prd";
  else if (strcmp(rest, "_rc") == 0) channel = "rc";
  else if (strcmp(rest, "_dev") == 0) channel = "dev";
  if (channel != nullptr)
  {
    snprintf(tag, tag_size, "%s-%s", device, channel);
    return OTA_CHANNEL;
  }

  if (*rest != '@') return OTA_INVALID;
  const char *version = rest + 1;
  size_t len = strlen(version);
  if (len < 1 || len > 6 || version[0] == '0') return OTA_INVALID;
  for (size_t i = 0; i < len; i++)
  {
    if (version[i] < '0' || version[i] > '9') return OTA_INVALID;
  }
  snprintf(tag, tag_size, "%s-v%s", device, version);
  return OTA_PINNED;
}

#endif
