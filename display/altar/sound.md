# altar 소리

- `audio/01/` 한국어, `audio/02/` 영어 (옛 `audios/V1/alter_MP3`)
- `wav/`: HMI 안에 넣은 소리(`kor/`, `en/`, `mix/`). Nextion이 HMI 안에서 재생한다(펌웨어 호출 없음).
- 펌웨어(`devices/altar`)는 소리를 직접 재생하지 않는다(DFPlayer 없음).
- `audio/`의 MP3가 HMI `wav/`의 원본인지, 다른 곳(SD 카드 등)에 쓰이는지: 확인 필요.
- `v1/train_temple_mp3/`는 `audio/`와 내용이 다른 옛 사본. 어느 쪽이 SD 카드 기준인지 확인 필요.
