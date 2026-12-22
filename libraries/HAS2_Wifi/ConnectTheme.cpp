// HAS2_Wifi.cpp에 넣으면 컴파일러가 그 파일의 기존 함수까지 다르게 만들어, 이 함수를 쓰지 않는
// 장치의 펌웨어도 바뀐다. 그래서 따로 둔다.
#include "HAS2_Wifi.h"

bool HAS2_Wifi::ConnectTheme(String theme)
{
  _theme = theme;
  if (WiFi.status() == WL_CONNECTED)
  {
    return true;
  }
  return TryConnectSaved() || TryConnectOrdered();
}
