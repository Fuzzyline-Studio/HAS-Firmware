# 글러브 현장 이전

현장 글러브는 옛 레포(`updated_IoTglove`)의 릴리스만 본다. 옛 레포에 새 펌웨어를 가리키는 manifest 릴리스를 만들어 HAS-Firmware 채널로 한 번 옮긴다.

- **두 단계로 한다.** 옛 메인 보드는 위치 보드 OTA가 실패해도 자기 OTA를 진행한다. 한 번에 올리면 위치 보드만 옛 버전에 남을 수 있다.
- 단계마다 확인받고, 매장마다 한 대를 먼저 한다.
- 브리지 뒤 옛 버전(v1.2.4-dev.x)으로 돌아가려면 USB가 필요하다.
- 옛 레포의 `dev-latest`에 있는 `manifest-dev.json`은 바꾸지 않는다. 모든 매장의 dev.25가 같은 매장용을 받게 된다.

## 0. 시작 조건

1. 벤치 통과: 게임, 화면, 진동, 부저, IR, 방 위치, WiFi 재연결, 배터리로 한 게임 이상
2. dev.25와 dev.29를 USB로 깐 글러브에서 아래 A → B 통과
3. `glove-vN`, `glove-beetle-vN`이 rc를 거쳐 prd에 있다
4. 매장마다 글러브 이름과 `esp_version`(1.2.4-dev.25 / 1.2.4-dev.29)을 적었다

## 1. manifest 만들기

```bash
gh release download glove-vN -p build-info.json -D /tmp/glove
gh release download glove-beetle-vN -p build-info.json -D /tmp/beetle
python3 scripts/glove_bridge.py --glove-info /tmp/glove/build-info.json --beetle-info /tmp/beetle/build-info.json --out dist/glove-bridge
```

`dist/glove-bridge/`의 폴더 이름이 옛 레포에 만들 태그다. 폴더마다 그 이름의 prerelease를 만들고 안의 파일을 올린다.

## 2. 글러브마다

| 설치된 버전 | 매장 | A | B |
|---|---|---|---|
| dev.29 | 모두 | `github_dev@bridge-a-29` | `github_dev@bridge-b-29` |
| dev.25 | 3호점 the error | `github_dev@bridge-a-25-s3` | `github_dev@bridge-b-25-s3` |

**dev.25는 매장을 확인하지 않는다. 다른 매장 태그를 보내면 다른 매장 펌웨어가 깔린다.**
공식 dev.25는 방 목록과 서버가 3호점 것이다. 2호점에 dev.25로 보고하는 글러브가 있으면 로컬 빌드일 수 있으니 멈추고 먼저 확인한다(`-s2b`, `-s2c` 태그는 그때만 쓴다).

1. `telnet <글러브 IP>`를 열고 A를 보낸다.
2. 로그에 `beetle_version=N`이 나오면 위치 보드가 새 버전이다. 메인 보드는 건너뛰고 `setting`이 된다.
   나오지 않으면 `setting`을 보내 글러브가 받은 것을 로그로 확인한 뒤 A를 다시 보낸다(옛 펌웨어는 같은 값이 이어지면 무시할 수 있다). 이미 새 버전이면 `beetle_version=N` 다음에 `beetle_ota_error`가 나오는데 정상이다.
   그래도 `beetle_version` 없이 `beetle_ota_error`만 나오면 위치 보드가 메인 보드와 다른 옛 버전일 수 있다(서버 `esp_version`은 메인 보드 것이다). `setting`을 보낸 뒤 **같은 매장의 다른 A 태그**를 보낸다. 메인 보드는 `ota_error`가 되지만 바뀌지 않는다. B는 메인 보드 버전에 맞춰 고른다.
3. **2를 확인한 글러브에만** B를 보낸다. 새 메인 보드는 브리지 태그를 위치 보드에 넘기지 않으므로, 위치 보드가 옛 버전인 채 메인 보드만 바뀌면 위치 보드에는 USB가 필요하다(B에도 위치 보드 파일이 있어 한 번 더 시도하지만, 그것도 실패하면 메인 보드만 바뀐다). 새 위치 보드는 `beetle_ota_error`로 답하고 메인 보드가 새 버전을 설치한다.
4. 서버 `esp_version`이 `N`인지, 방 위치가 바뀌는지 확인한다.

## 3. 정리

모든 글러브가 옮겨진 것을 확인한 뒤 옛 레포를 archive한다.
