#!/usr/bin/env python3
"""이전한 장치 소스 검사 (2차 이전 설계 5·9절, 계획 부록 P). 장치 tests/run_tests.py가 부른다.

  python3 scripts/port_checks.py altar altar.ino altar_pio.cpp

확인: 옛 OTA 코드와 주소가 없다, 프로필 값으로 WiFi를 연다, OTA 요청을 device_state 변경 분기의 첫 갈래에서
HandleOtaRequest로 넘긴다, loop를 워치독에 등록했으면 OTA 동안 뺀다, 부팅 표식과 esp_version 보고, 묶음 파일 순서(메인 다음 이름순), secrets.h.example.
git을 쓰지 않는다(빌드 이미지 안에서도 돈다).
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
FORBIDDEN = ("raw.githubusercontent.com", "setPartitionUpdate", "PARTITION_VER", "SecureOTA ota", "ota.check()")
WIFI_OBJECT = "HAS2_Wifi has2wifi(HAS_SERVER)"
WIFI_SETUP = "has2wifi.Setup(HAS_WIFI_THEME)"
OTA_CALL = 'HandleOtaRequest((const char *)my["device_state"])'
STATE_CHANGED = re.compile(r'my\["device_state"\].*!=.*cur\["device_state"\]')
GITHUB_BRANCH = re.compile(r'==\s*"github"')
BOOT_MARKER = '"[BOOT] profile=" HAS_PROFILE " fw=" HAS_STR(FIRMWARE_VER) " part=%s slot=%s\\n"'
EXAMPLE_KEY = '#define HMAC_SECRET "CHANGE_THIS_TO_YOUR_SECRET"'
WDT_ADD = "esp_task_wdt_add(NULL)"
WDT_DELETE = "esp_task_wdt_delete(NULL)"
STATE_WINDOW = 8   # OTA 분기 위로 device_state 변경 조건을 찾는 줄 수 (제단은 로그 몇 줄 뒤에 분기가 시작한다)


def collect_problems(device_dir: Path, main_ino: str, bundle: str) -> list[str]:
    device = device_dir.name
    files = {p.name: p.read_text(encoding="utf-8", errors="replace")
             for p in sorted(device_dir.iterdir()) if p.suffix in (".ino", ".h", ".cpp")}
    everything = "\n".join(files.values())
    problems = []

    for name, text in files.items():
        for word in FORBIDDEN:
            if word in text:
                problems.append(f"{name}: 옛 OTA 코드 '{word}'가 남아 있습니다")
        if '.Setup("' in text:
            problems.append(f'{name}: 테마를 직접 적은 .Setup("…")이 남아 있습니다 (주석 포함)')
        if GITHUB_BRANCH.search(text):
            problems.append(f'{name}: == "github" 분기가 남아 있습니다 (HandleOtaRequest가 처리)')
    for needle in (WIFI_OBJECT, WIFI_SETUP):
        if everything.count(needle) != 1:
            problems.append(f"{needle}가 정확히 한 번 있어야 합니다 ({everything.count(needle)}번)")

    calls = [(name, i) for name, text in files.items() for i, line in enumerate(text.splitlines()) if OTA_CALL in line]
    if len(calls) != 1:
        problems.append(f"{OTA_CALL}가 정확히 한 번 있어야 합니다 ({len(calls)}번)")
    else:
        name, index = calls[0]
        lines = files[name].splitlines()
        if not lines[index].strip().startswith("if ("):
            problems.append(f"{name}:{index + 1}: HandleOtaRequest는 분기의 첫 if여야 합니다")
        if not any(STATE_CHANGED.search(line) for line in lines[max(0, index - STATE_WINDOW):index]):
            problems.append(f"{name}:{index + 1}: HandleOtaRequest가 device_state 변경 분기 안에 없습니다")

    main = files.get(main_ino, "")
    if "PrintBootMarker();" not in main:
        problems.append(f"{main_ino}: setup에서 PrintBootMarker();를 부르지 않습니다")
    if '"esp_version"' not in main:
        problems.append(f'{main_ino}: 부팅 때 "esp_version"을 보고하지 않습니다')
    if WDT_ADD in everything and WDT_DELETE not in files.get("ota.ino", ""):
        problems.append(f"ota.ino: loop를 워치독에 등록한 장치는 OTA 동안 워치독에서 빼야 합니다 ({WDT_DELETE})")
    if BOOT_MARKER not in files.get("ota.ino", ""):
        problems.append("ota.ino: 부팅 표식 리터럴이 설계 10.7과 다릅니다")
    if f'#define HAS_DEVICE "{device}"' not in everything:
        problems.append(f'#define HAS_DEVICE "{device}"가 없습니다')

    others = sorted(n for n in files if n.endswith(".ino") and n != main_ino)
    included = re.findall(r'#include "([^"]+\.ino)"', files.get(bundle, ""))
    if included != [main_ino] + others:
        problems.append(f"{bundle}: 묶음 순서는 {[main_ino] + others}여야 합니다 (지금 {included})")

    example = device_dir / "secrets.h.example"
    if not example.is_file() or EXAMPLE_KEY not in example.read_text(encoding="utf-8"):
        problems.append("secrets.h.example이 없거나 예제 키가 아닙니다")
    return problems


def run_device_checks(device: str, main_ino: str, bundle: str) -> int:
    problems = collect_problems(REPO / "devices" / device, main_ino, bundle)
    for problem in problems:
        print(f"FAIL  {problem}")
    print(f"\n{device} 소스 검사 " + ("모두 통과" if not problems else f"실패 {len(problems)}건"))
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(run_device_checks(*sys.argv[1:4]))
