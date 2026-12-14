void DataChanged()
{
  static StaticJsonDocument<1000> cur;  //저장되어 있는 cur과 읽어온 my 값과 비교후 실행
  // 서버에서 받은 스타터 설정값 동기화
  if((int)my["starter_encoder_unit"] > 0)  starterEncoderUnit  = (int)my["starter_encoder_unit"];
  if((int)my["starter_decrease_amount"] > 0) starterDecreaseAmount = (int)my["starter_decrease_amount"];
  if(my["brightness"].as<int>() != cur["brightness"].as<int>()) {
    UpdateBrightness();
  }
  bool gameStateChanged = (String)(const char*)my["game_state"] != (String)(const char*)cur["game_state"];
  if(gameStateChanged){
    if((String)(const char*)my["game_state"] == "setting"){
      SettingFunc();
    }
    else if((String)(const char*)my["game_state"] == "ready"){
      ReadyFunc();
    }
    else if((String)(const char*)my["game_state"] == "activate"){
      ActivateFunc();
    }
  } 
  if((String)(const char*)my["left_generator"] != (String)(const char*)cur["left_generator"]){
    if((String)(const char*)my["device_state"] == "repaired"){
      LeftGenerator();
    }
  }
  if(receiveMineOn == false){
    if(gameStateChanged == false && cur.containsKey("battery_pack") && (String)(const char*)my["game_state"] == "activate" && (int)my["battery_pack"] != (int)cur["battery_pack"]){
      unsigned long batteryAnimationStart = millis();
      if((int)my["battery_pack"] == (int)my["max_battery_pack"])
        SendCmd("wBatteryFull.en=1"); // 배터리팩 공급 완료 음성 (rfid.ino BatteryPackCharge와 같음)
      BatteryPackSend();
      if((int)my["battery_pack"] == (int)my["max_battery_pack"]){
        unsigned long elapsed = millis() - batteryAnimationStart;
        if(elapsed < batteryAnimationTime){
          delay(batteryAnimationTime - elapsed);
        }
        receiveMineOn = true;
        BatteryFinish();
      }
    }
    if(receiveMineOn == false && (String)(const char*)my["device_state"] != (String)(const char*)cur["device_state"]){
      if (HandleOtaRequest((const char *)my["device_state"])) {
        // github, github_prd, github_rc, github_dev, github@버전 (ota.ino, libraries/HASOta)
      }
      else if((String)(const char*)my["device_state"] == "repaired_all"){ 
        ptrRfidMode = WaitFunc;
        ptrCurrentMode = WaitFunc;
        EngineStop();
        SendCmd(NEXTION_PAGES[PG_ESCAPE_OPEN]);
        GameTimer.deleteTimer(gameTimerId);

        BlinkTimer.deleteTimer(blinkTimerId);
        AllNeoOn(BLUE);
      }
      else if((String)(const char*)my["device_state"] == "repaired"){
        Serial.println("StartFinish PTRFUNC");

        GameTimer.deleteTimer(gameTimerId);        //게임 타이머 종료
        BlinkTimer.deleteTimer(blinkTimerId);
        Serial.println("Generator Fixed!");
        SendCmd(NEXTION_PAGES[PG_FIXED]);
        LeftGenerator();
        AllNeoOn(BLUE);
        ledcWrite(MOTOR_PWMA_PIN, 250);
        ptrCurrentMode = WaitFunc;
      }
      else if((String)(const char*)my["device_state"] == "battery_max"){
        int maxBattery = (int)my["max_battery_pack"] - (int)my["battery_pack"];
        Serial.println((String)maxBattery);
        has2wifi.Send((String)(const char*)my["device_name"], "battery_pack", ((String)maxBattery));

        GameTimer.deleteTimer(gameTimerId);        //게임 타이머 종료
        ActivateFunc();
      }
      else if((String)(const char*)my["device_state"] == "starter_finish"){

      }
      else if((String)(const char*)my["device_state"] == "player_win"){ 
        ptrRfidMode = WaitFunc;
        ptrCurrentMode = WaitFunc;
        AllNeoOn(BLUE);
        SendCmd(NEXTION_PAGES[PG_PLAYER_WIN]);
      }
      else if((String)(const char*)my["device_state"] == "player_lose"){
        ptrRfidMode = WaitFunc;
        ptrCurrentMode = WaitFunc;
        AllNeoOn(RED);
        SendCmd(NEXTION_PAGES[PG_PLAYER_LOSE]);
      }
    }
  }
  else{
    receiveMineOn = false;
  }
  cur = my; // cur 데이터 그룹에 현재 읽어온 데이터 저장
}
void WaitFunc(){

}
void SettingFunc(void){
    Serial.println("SETTING");
    SendCmd(NEXTION_PAGES[PG_PRE_TAGGER]);
    AllNeoOn(WHITE);
    EngineStop();
    encoderValue = 100;
    EncoderDetach();
    GameTimer.deleteTimer(gameTimerId);

    BlinkTimer.deleteTimer(blinkTimerId);
    ptrRfidMode = WaitFunc;
    ptrCurrentMode = WaitFunc;
    receiveMineOn = false;
}
void ActivateFunc(void){
    Serial.println("ACTIVATE");
    AllNeoOn(YELLOW);
    SendCmd(NEXTION_PAGES[PG_UNLOCKED]);
    BatteryPackSend();
    EncoderDetach();
    GameTimer.deleteTimer(gameTimerId);
    BlinkTimer.deleteTimer(blinkTimerId);
    nfc[MAINPN532].SAMConfig();
    if((String)(const char*)my["device_state"] == "starter_finish"){
        AllNeoOn(GREEN);
        EngineSpeeed(250);
        ptrRfidMode = StartFinish;
        ptrCurrentMode = RfidLoopMain;
        NeoLightColor(GAUGE, color[BLUE]);
        BlinkTimer.deleteTimer(blinkTimerId);
        BlinkTimerStart(CIRCUIT, YELLOW);
    }
    else if((String)(const char*)my["device_state"] == "battery_max"){
        BatteryFinish();
    }
    else{
        ptrRfidMode = BatteryPackCharge;
        ptrCurrentMode = RfidLoopMain;
        if((int)my["battery_pack"] == (int)my["max_battery_pack"]){
            BatteryFinish();
        }
    }
}
void ReadyFunc(void){
    Serial.println("READY");
    AllNeoOn(RED);
    SendCmd(NEXTION_PAGES[PG_PRE_TAGGER]);
    EncoderDetach();
    GameTimer.deleteTimer(gameTimerId);

    BlinkTimer.deleteTimer(blinkTimerId);
    ptrRfidMode = WaitFunc;
    ptrCurrentMode = WaitFunc;

}
