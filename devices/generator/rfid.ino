void RfidInit()
{
  RestartPn532:
  nfc[MAINPN532].begin();
  if (!(nfc[MAINPN532].getFirmwareVersion()))
  {
    Serial.println("PN532 FAIL : MAINPN532");
    AllNeoOn(RED);
    //goto RestartPn532;
  }
  else
  {
    nfc[MAINPN532].SAMConfig();
    Serial.println("PN532 SUCC : MAINPN532");
    rfid_init_complete[MAINPN532] = true;
    
  }
  delay(100);
}

void RfidLoopMain()
{
  uint8_t uid[3][7] = {{0, 0, 0, 0, 0, 0, 0},
                       {0, 0, 0, 0, 0, 0, 0},
                       {0, 0, 0, 0, 0, 0, 0}}; // Buffer to store the returned UID
  uint8_t uidLength[] = {0};                   // Length of the UID (4 or 7 bytes depending on ISO14443A card type)
  uint8_t data[32];
  byte pn532_packetbuffer11[64];
  pn532_packetbuffer11[0] = 0x00;

  for (int i = 0; i < rfid_num; ++i)
  {
    if (nfc[MAINPN532].sendCommandCheckAck(pn532_packetbuffer11, 1)){ // rfid 통신 가능한 상태인지 확인
      if (nfc[MAINPN532].startPassiveTargetIDDetection(PN532_MIFARE_ISO14443A)){                                       // rfid에 tag 찍혔는지 확인용 //데이터 들어오면 uid정보 가져오기
        if (nfc[MAINPN532].ntag2xx_ReadPage(7, data)){ // ntag 데이터에 접근해서 불러와서 data행열에 저장
          Serial.println("TAGGGED");
          CheckingPlayers(data);
        }
      }
    }
  }
}
void CheckingPlayers(uint8_t rfidData[32]) //어떤 카드가 들어왔는지 확인용
{ 
  String tagUser = "";
  for(int i = 0; i < 4; i++)    //GxPx 데이터만 배열에서 추출해서 string으로 저장
    tagUser += (char)rfidData[i];
  Serial.println("tag_user_data : " + tagUser);     // 1. 태그한 플레이어의 역할과 생명칩갯수, 최대생명칩갯수 등 읽어오기
  if(tagUser == "MMMM"){  //스태프카드 초기화
    ESP.restart();
  }
  has2wifi.Receive(tagUser);                        // 2. 술래인지, 플레이어인지 구분
  if((String)(const char*)tag["role"] == "player"){ // 3. 태그한 사용자가 플레이어고
    Serial.println("Player Tagged");
    ptrRfidMode();
  }
  else if((String)(const char*)tag["role"] == "tagger"){ // 3. 태그한 사용자가 플레이어고
    Serial.println("Tagger Tagged");
  }
  else if((String)(const char*)tag["role"] == "ghost"){ // 3. 태그한 사용자가 플레이어고
    Serial.println("Ghost Tagged");
  }
  else{
    Serial.println("Wrong TAG");
  }
}


void BatteryPackCharge()
{ 
  Serial.println("BatteryPackCharge PTRFUNC");
  int currentBattery = (int)my["battery_pack"];
  int maxBattery = (int)my["max_battery_pack"];
  if((int)tag["battery_pack"] != 0 && currentBattery < maxBattery){    //발전기에 필요한 배터리팩 개수 > 플레이어가 소지한 배터리팩 개수
    Serial.println("BatteyPack Charge");
    unsigned long batteryAnimationStart = millis();
    my["battery_pack"] = currentBattery + 1;
    if(currentBattery + 1 == maxBattery)
      SendCmd("wBatteryFull.en=1"); // 배터리팩 공급 완료 음성. 공급 중 음성(wBatteryCharge)은 HMI tBattery 타이머가 재생
    BatteryPackSend();
    has2wifi.Send((String)(const char*)tag["device_name"], "battery_pack", ("-1"));
    has2wifi.Send((String)(const char*)my["device_name"], "battery_pack", ("+1"));
    receiveMineOn = true; //ReceieveMine() 하기전에 true로 만들어서 기존데이터바뀌어도 DataChanged()실행 안되게 막음
    has2wifi.ReceiveMine();
    unsigned long elapsed = millis() - batteryAnimationStart;
    if(elapsed < batteryAnimationTime){
      delay(batteryAnimationTime - elapsed);
    }
    if((int)my["battery_pack"] == (int)my["max_battery_pack"]){ //배터리 충전완료 → 바로 스타터로
      Serial.println("Battery Full! → BatteryFinish");
      BatteryFinish();
    }
  }
  else if((int)my["battery_pack"] == (int)my["max_battery_pack"]){
    BatteryFinish();
  }
  else if((int)my["battery_pack"] > (int)my["max_battery_pack"]){
    Serial.println("ERROR: Battery OverCharged!");
  }
  else{
    Serial.println("Not Charged Yet");
  }
}
void BatteryFinish()
{
  has2wifi.Send((String)(const char*)my["device_name"], "device_state", "battery_max"); //메인으로 전송
  SendCmd(NEXTION_PAGES[PG_STARTER]);
  delay(10);
  SendCmd("wStaterOn.en=1");
  delay(10);
  AllNeoOn(GREEN);
  Serial.println("Battery Finish Func!");
  encoderValue = 1;
  GameTimer.deleteTimer(gameTimerId);
  gameTimerCnt = 0;
  gameTimerId = GameTimer.setInterval(gameTime,GameTimerFunc);
  AllNeoOn(BLUE);
  EncoderAttach();
  delay(100);
  ptrCurrentMode = StarterActivate;
}

void StartFinish()
{
  Serial.println("StartFinish PTRFUNC");
  GameTimer.deleteTimer(gameTimerId);        //게임 타이머 종료3
  BlinkTimer.deleteTimer(blinkTimerId);
  Serial.println("Generator Fixed!");
  has2wifi.Send((String)(const char*)my["device_name"], "device_state", "repaired");
  receiveMineOn = true;
  has2wifi.ReceiveMine();
  if ((String)(const char*)my["device_state"] == "repaired_all") {
    ptrRfidMode = WaitFunc;
    ptrCurrentMode = WaitFunc;
    EngineStop();
    SendCmd(NEXTION_PAGES[PG_ESCAPE_OPEN]);
    BlinkTimer.deleteTimer(blinkTimerId);
    AllNeoOn(BLUE);
    return;
  }
  SendCmd(NEXTION_PAGES[PG_FIXED]);
  LeftGenerator();
  AllNeoOn(BLUE);
  ptrCurrentMode = WaitFunc;
}
