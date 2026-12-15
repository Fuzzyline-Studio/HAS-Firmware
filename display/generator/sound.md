# generator 소리

- `audio/01/` 한국어, `audio/02/` 영어 (옛 `audios/V1/generator_MP3`)
- `wav-legacy/`: 2호점 legacy HMI용 소리. Nextion이 HMI 안에서 재생한다(펌웨어 호출 없음).
- 펌웨어(`devices/generator`)는 소리를 직접 재생하지 않는다(DFPlayer 없음).
- `audio/`의 MP3가 HMI 소리의 원본인지, 다른 곳(SD 카드 등)에 쓰이는지: 확인 필요.
