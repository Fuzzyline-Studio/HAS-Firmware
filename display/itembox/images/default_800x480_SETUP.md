# Nextion 설정 가이드 — default_800x480.html

> 이 문서는 exporter 가 자동 생성합니다. 디자인 수정 후 `npm run export` 다시 돌리면 갱신됩니다.

- **소스**: `designs/v3/itembox/default_800x480.html`
- **패널 해상도**: 800x480
- **지원 언어**: ko (한국어), en (English)
- **생성 시각**: 2026-05-01T09:03:49.019Z

## 1. Nextion Editor 프로젝트 설정

1. `File → New` 에서 대상 패널 모델을 선택합니다 (Enhanced 시리즈 권장).
2. 해상도를 **800x480** 으로 설정합니다. Editor 에서 리사이즈하면 품질이 떨어지므로 정확히 맞춥니다.
3. 배경색은 이미지에 구워져 있으므로 까만색(#000) 그대로 둬도 무방합니다.

## 2. 배경 페이지 / Picture (상태 스왑)

화면 전체 배경은 Page 당 **Picture 위젯 하나**로 충분합니다. 상태 전환 시 MCU 가 `pic` ID 만 교체합니다.

### 배경 이미지 목록

| # | 슬롯 이름 | 상태 | 언어 | 크기 | 파일 | Picture pic ID |
|---|---|---|---|---|---|---|
| 1 | `03_itembox_ready` | — (instance=1) | ko | 800x480 | `03_itembox_ready_ko_800x480.jpg` | `___` |
| 2 | `03_itembox_opened` | — (instance=2) | ko | 800x480 | `03_itembox_opened_ko_800x480.jpg` | `___` |
| 3 | `03_itembox_05_opened_count` | — (instance=3) | ko | 620x285 | `03_itembox_05_opened_count_ko_1_620x285.jpg` | `___` |
| 4 | `03_itembox_05_opened_count` | — (instance=3) | ko | 620x285 | `03_itembox_05_opened_count_ko_2_620x285.jpg` | `___` |
| 5 | `03_itembox_05_opened_count` | — (instance=3) | ko | 620x285 | `03_itembox_05_opened_count_ko_3_620x285.jpg` | `___` |
| 6 | `03_itembox_05_opened_count` | — (instance=3) | ko | 620x285 | `03_itembox_05_opened_count_ko_4_620x285.jpg` | `___` |
| 7 | `03_itembox_warn` | — (instance=4) | ko | 800x480 | `03_itembox_warn_ko_800x480.jpg` | `___` |
| 8 | `03_itembox_used` | — (instance=5) | ko | 800x480 | `03_itembox_used_ko_800x480.jpg` | `___` |
| 9 | `03_itembox_survivor-victory` | — (instance=6) | ko | 800x480 | `03_itembox_survivor-victory_ko_800x480.jpg` | `___` |
| 10 | `03_itembox_survivor-defeat` | — (instance=7) | ko | 800x480 | `03_itembox_survivor-defeat_ko_800x480.jpg` | `___` |
| 11 | `03_itembox_ready` | — (instance=1) | en | 800x480 | `03_itembox_ready_en_800x480.jpg` | `___` |
| 12 | `03_itembox_opened` | — (instance=2) | en | 800x480 | `03_itembox_opened_en_800x480.jpg` | `___` |
| 13 | `03_itembox_05_opened_count` | — (instance=3) | en | 620x285 | `03_itembox_05_opened_count_en_1_620x285.jpg` | `___` |
| 14 | `03_itembox_05_opened_count` | — (instance=3) | en | 620x285 | `03_itembox_05_opened_count_en_2_620x285.jpg` | `___` |
| 15 | `03_itembox_05_opened_count` | — (instance=3) | en | 620x285 | `03_itembox_05_opened_count_en_3_620x285.jpg` | `___` |
| 16 | `03_itembox_05_opened_count` | — (instance=3) | en | 620x285 | `03_itembox_05_opened_count_en_4_620x285.jpg` | `___` |
| 17 | `03_itembox_warn` | — (instance=4) | en | 800x480 | `03_itembox_warn_en_800x480.jpg` | `___` |
| 18 | `03_itembox_used` | — (instance=5) | en | 800x480 | `03_itembox_used_en_800x480.jpg` | `___` |
| 19 | `03_itembox_survivor-victory` | — (instance=6) | en | 800x480 | `03_itembox_survivor-victory_en_800x480.jpg` | `___` |
| 20 | `03_itembox_survivor-defeat` | — (instance=7) | en | 800x480 | `03_itembox_survivor-defeat_en_800x480.jpg` | `___` |

> `Picture pic ID` 란은 Editor 에서 Picture 를 드래그 앤 드롭으로 추가한 뒤 실제 할당된 ID (0, 1, 2, …) 를 적어 MCU 코드와 매칭시키세요.

**MCU 의사코드:**

```c
// 상태 변경 시
page0.bg.pic = pic_id_for_current_state;
```

> **다국어 — Flash 두 벌 배치.** MCU 가 `lang` 전역 변수에 따라 `pic_id_ko_base + offset` ↔ `pic_id_en_base + offset` 로 스왑합니다.

---

_자동 생성됨. 재생성: `npm run export -- --ui`_
