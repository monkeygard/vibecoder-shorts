# 우리는 초보 바이브 코더다 — web-vibecoder

> 플레이 영상만 보내면, 무료로 60초 바이럴 쇼츠 만들어 드려요

유튜브 쇼츠 채널 「우리는 초보 바이브 코더다」의 **무료 쇼츠 제작 신청 사이트**입니다. 정적 HTML/CSS/JS만으로 동작하며 서버비가 들지 않습니다(GitHub Pages 무료 호스팅).

## 구조
- `index.html` — 히어로 · 쇼츠 포맷 미리보기(9:16 폰 목업) · 3단계 진행 안내 · 무료 쇼츠 신청 폼
- `about.html` — 채널 소개 · FAQ
- `privacy.html` — 개인정보처리방침
- `terms.html` — 이용약관
- `css/style.css` — 전체 스타일 (외부 폰트/CDN 없음)
- `js/config.js` — **`FORM_ENDPOINT`** 설정 상수 (접수 엔드포인트) · `CHANNEL_URL`(선택)
- `js/app.js` — 폼 검증 · 접수 내용 확인 모달 · 완료 안내 배너 · 엔드포인트 전송
- `favicon.svg`, `og-image.png`
- `sitemap.xml`, `robots.txt`, `site.config.json`, `scripts/set-base-url.py`

## 접수 흐름
1. 신청자가 6개 항목(앱 이름 / 서비스 링크 / 스토리 / 플레이 영상·스크린샷 링크 / 연락처 / 동의)을 채우고 **무료 쇼츠 신청하기** 클릭
2. 빈 항목·형식 오류는 각 칸 아래에 빨간 안내 문구로 표시 (첫 오류 칸으로 스크롤 + 포커스)
3. 통과하면 **접수 내용 확인 모달**에 입력값을 그대로 보여줌
4. **[접수하기]** →
   - `FORM_ENDPOINT`가 설정되어 있으면: JSON POST 전송 → 성공 시 "접수 완료!" 모달 + 완료 배너 (실패 시 "다시 접수하기" 안내)
   - 비어 있으면(미리보기 모드): 실제 전송 없이 "접수 완료 화면 미리보기" 모달 + 완료 배너
5. `alert / confirm / prompt` 없이 모두 커스텀 모달/인라인 배너로 처리

## 실제 접수 켜기 (FORM_ENDPOINT 연결)
`js/config.js`에서 한 줄만 바꾸면 됩니다.

```js
const FORM_ENDPOINT = "https://formspree.io/f/abcdwxyz";
```

전송 본문(JSON):

```json
{
  "app_name": "모닝체크",
  "service_url": "https://morningcheck.app",
  "story": "코딩 몰라서 클로드로 3일 만에 만들었어요",
  "media_url": "https://drive.google.com/...",
  "contact": "dev@morningcheck.app",
  "consent": true,
  "source": "vibecoder-shorts",
  "submitted_at": "2026-12-20T08:00:00.000Z",
  "page_url": "https://.../"
}
```

- **Formspree** (가장 간단): 무료 플랜으로 폼 생성 → 받은 `https://formspree.io/f/xxxxxxxx` 주소를 `FORM_ENDPOINT`에 붙여넣기. 이메일로 접수 내용이 옵니다.
- **Google Apps Script 웹앱**: `doPost(e)`에서 `JSON.parse(e.postData.contents)`로 받아 시트에 저장. 웹앱 배포 시 "모든 사용자" 접근으로 설정해야 합니다. (앱스 스크립트는 CORS 응답 헤더가 없어 브라우저 전송이 막힐 수 있으므로 Formspree를 권장합니다.)
- 비워 두면 **미리보기(데모) 모드**로 동작하며, 화면에 "미리보기 모드" 안내가 표시됩니다.

## 배포 (GitHub Pages)
1. 이 폴더를 새 저장소(예: `monkeygard/vibecoder-shorts`)에 push
2. 저장소 Settings → Pages → Branch: `main` / `/(root)` 선택
3. 저장소 이름이 `vibecoder-shorts`가 아니면: `python3 scripts/set-base-url.py https://<user>.github.io/<repo>`
4. 주소: `https://monkeygard.github.io/vibecoder-shorts/`
5. 채널을 개설한 뒤 `js/config.js`의 `CHANNEL_URL`에 유튜브 채널 주소를 넣으면 푸터에 채널 링크가 나타납니다.

모든 페이지 링크는 상대경로(`css/style.css`, `index.html#apply` 등)라 루트 도메인이든 `/vibecoder-shorts/` 하위 경로든 그대로 동작합니다.
