// Waveshare ESP32-S3-GEEK v1.1, ST7789 landscape, 240 x 135 visible area.
#include "display.h"
#include <Arduino.h>
#include <SPI.h>
#include <cstring>

namespace {
constexpr int dc=8, rst=9, cs=10, bl=7;
constexpr int width=240, height=135, xOffset=40, yOffset=53;
uint16_t row[width];
void cmd(uint8_t v) { digitalWrite(dc,LOW); SPI.transfer(v); digitalWrite(dc,HIGH); }
void window(int y) {
  cmd(0x2a); SPI.transfer16(xOffset); SPI.transfer16(xOffset+width-1);
  cmd(0x2b); SPI.transfer16(y+yOffset); SPI.transfer16(y+yOffset);
  cmd(0x2c);
}
// Hand-coded 3x5 glyphs. Each nibble is one row, most significant row first.
uint32_t glyph(char c) {
  static const char keys[]="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.:/-_ ";
  static constexpr uint32_t g[]={
    0x75557,0x26227,0x71747,0x71717,0x55711,0x74717,0x74757,0x71111,0x75757,0x75717,
    0x25755,0x65656,0x34443,0x65556,0x74647,0x74644,0x34553,0x55755,0x72227,
    0x11152,0x55655,0x44447,0x57755,0x57775,0x25552,0x65644,0x25573,0x65655,
    0x34216,0x72222,0x55557,0x55552,0x55775,0x55255,0x55222,0x71247,
    0x03177,0x44656,0x00343,0x11353,0x02563,0x32722,0x03517,0x44655,0x20223,
    0x10152,0x44565,0x62227,0x00775,0x00655,0x00252,0x06564,0x03531,0x00644,
    0x00326,0x27223,0x00553,0x00552,0x00577,0x00525,0x05517,0x00727,
    0x00002,0x02020,0x11244,0x00700,0x00007,0};
  static_assert(sizeof(keys)-1 == sizeof(g)/sizeof(*g), "glyph table");
  const char* pos=std::strchr(keys,c);
  return pos && c ? g[pos-keys] : 0;
}
}
void panelInit() {
  pinMode(dc,OUTPUT); pinMode(cs,OUTPUT); pinMode(rst,OUTPUT); pinMode(bl,OUTPUT);
  digitalWrite(bl,LOW); digitalWrite(cs,HIGH);
  SPI.begin(12,-1,11,cs); digitalWrite(rst,LOW); delay(20); digitalWrite(rst,HIGH); delay(120);
  SPI.beginTransaction(SPISettings(20000000,MSBFIRST,SPI_MODE0));
  digitalWrite(cs,LOW); cmd(0x11); delay(120); cmd(0x3a); SPI.transfer(0x55);
  cmd(0x36); SPI.transfer(0x60); cmd(0x21); cmd(0x13); cmd(0x29);
  digitalWrite(cs,HIGH); SPI.endTransaction(); digitalWrite(bl,HIGH);
}
void panelShow(const char* title,const char* a,const char* b,const char* c) {
  const char* lines[]={title,a,b,c};
  SPI.beginTransaction(SPISettings(20000000,MSBFIRST,SPI_MODE0)); digitalWrite(cs,LOW);
  for(int y=0;y<height;++y) {
    for(auto &pixel:row) pixel=0;
    int n=y/32, dy=(y%32)-6;
    if(n<4 && dy>=0 && dy<10) {
      for(int k=0;k<29 && lines[n][k];++k) {
        uint32_t mask=(glyph(lines[n][k]) >> (4*(4-dy/2))) & 7;
        for(int x=0;x<6;++x) if(mask & (4>>(x/2))) row[4+k*8+x]= n==0 ? 0x07ff : 0xffff;
      }
    }
    window(y); SPI.writePixels(row,sizeof(row));
  }
  digitalWrite(cs,HIGH); SPI.endTransaction();
}
