# QA 공간 요구사항

QA 공간은 아직 없다. 만들 때는 아래를 지킨다. rc 채널 버전을 여기서 시험하고, 통과한 바로 그 바이너리를 prd로 올린다.

- 매장용 바이너리를 그대로 시험하려면, QA 네트워크가 시험할 프로필의 매장과 **같은 WiFi 이름, 같은 비밀번호, 같은 서버 IP**를 써야 한다. 매장 설정은 빌드할 때 바이너리에 들어간다.
  - badland 계열(`store2-badland`, `store3-error`): SSID는 `badland_ruins`, `badland_auto`, `badland_shoot` 중 하나, 서버는 `172.30.1.43`.
  - city(`store2-city`): SSID는 `bar`, `office`, `gun` 중 하나, 서버는 `172.30.1.44`.
- 매장과 IP가 같으므로 QA 네트워크는 매장 네트워크와 분리한다.
- QA 서버 DB에 QA 장치를 등록한다. 장치는 MAC으로 자기 행을 찾는다.
- badland와 city를 동시에 시험하려면 공유기 두 대(SSID 두 개)와 서버 두 대(.43, .44)가 필요하다.
- QA 장치에는 `github_rc`를 보낸다. 시험이 끝나면 Actions → Promote에서 그 버전을 prd로 올린다.
