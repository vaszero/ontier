# 예약 후기 폴더 (홈페이지에 보이지 않음)

후기 하나 = 폴더 하나: `_scheduled/<주소>/`
- `index.html` : 후기 페이지 (review/ 아래 다른 후기와 같은 틀)
- `img/` : `<주소>.jpg`(대표 사진), `<주소>-2.jpg`… , 영상 `<주소>.mp4`
- `post.json` :
```json
{"publish": "2026-12-23", "category": "ai", "tags": ["생성형 AI", "25명"],
 "card_text": "목록 카드에 보일 2~3문장", "by": "충북 한 자원봉사센터",
 "img_alt": "대표 사진 설명(검색 키워드 포함)", "field_pages": ["ai/index.html"]}
```
category: cs, org, lead, heal, care, career, ai, biz(소상공인·창업)
매일 한국 시간 오전 9시에 날짜가 된 것을 자동으로 게시한다(.github/workflows/publish-scheduled.yml).
