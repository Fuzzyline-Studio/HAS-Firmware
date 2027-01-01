"""PlatformIO extra_script (글러브 두 장치). 매장 WiFi 비밀번호를 GLOVE_WIFI_PASS로 넣는다.

공용 libraries/HAS2_Wifi가 쓰는 값을 그대로 읽는다. 비밀번호를 글러브 코드에 한 벌 더 적지 않기 위해서다.
값은 출력하지 않는다.
"""
import re
from pathlib import Path

Import("env")  # noqa: F821

source = Path(env.subst("$PROJECT_DIR")).parents[1] / "libraries" / "HAS2_Wifi" / "HAS2_Wifi.cpp"  # noqa: F821
found = set(re.findall(r'^\s*\{"[^"]+",\s*"([^"]+)", -127', source.read_text(encoding="utf-8"), re.M))
if len(found) != 1:
    raise SystemExit(f"{source.name}에서 WiFi 비밀번호를 하나로 정할 수 없습니다 ({len(found)}개)")
env.Append(CPPDEFINES=[("GLOVE_WIFI_PASS", env.StringifyMacro(found.pop()))])  # noqa: F821
