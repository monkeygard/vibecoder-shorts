/* ─────────────────────────────────────────────────────────────
   「우리는 초보 바이브 코더다」 접수 사이트 설정
   이 파일의 값만 바꾸면 js/app.js 가 그대로 따라갑니다.
   ───────────────────────────────────────────────────────────── */

/* 접수 엔드포인트 (필수 설정값).
   - 비워 두면  : 미리보기(데모) 모드 — 신청 내용 확인 → 접수 완료 화면 미리보기까지만 동작하고 실제 전송은 하지 않습니다.
   - 값을 넣으면: 확인 모달에서 [접수하기]를 누를 때 아래 주소로 신청 내용을 전송하고,
                 성공하면 "접수 완료!" 화면을 보여줍니다.

   현재 연결: Google Forms 응답 주소 (docs.google.com/forms 로 시작하면 app.js 가
             GOOGLE_FORM_ENTRIES 맵을 entry.* 파라미터로 담아 mode: 'no-cors' 로 POST 합니다.)

   예) Google Forms   : "https://docs.google.com/forms/d/e/<FORM_ID>/formResponse"
       Formspree      : "https://formspree.io/f/abcdwxyz"  (JSON POST)
       Google Apps Script 웹앱 : "https://script.google.com/macros/s/AKfycb.../exec" (JSON POST) */
const FORM_ENDPOINT = "https://docs.google.com/forms/d/e/1FAIpQLSczy5yuD7hrBDMkeVK5rHHPKdwtHA50uP63ifWdSVjngZppGQ/formResponse";

/* Google Forms 연동용 질문(entry) ID 맵.
   FORM_ENDPOINT 가 docs.google.com/forms 주소일 때 사용합니다.
   사이트 폼 필드 이름 → Google Forms 응답 양식의 entry.<번호>
   Google Form 질문 순서와 1:1 로 맞춰 두었습니다. */
const GOOGLE_FORM_ENTRIES = {
  app_name:    "entry.921385794",   // 앱/서비스 이름
  service_url: "entry.1800189158",  // 서비스/앱스토어 링크
  story:       "entry.1630026556",  // 한 줄 핵심 포인트 / 개발 스토리
  media_url:   "entry.555070635",   // 플레이 영상·스크린샷 공유 링크
  contact:     "entry.1578290774",  // 개발자 연락처
  consent:     "entry.453730726"    // 업로드 및 링크 삽입 동의
};

/* 유튜브 채널 주소 (선택). 비워 두면 푸터의 채널 링크가 숨겨집니다.
   예) "https://www.youtube.com/@vibecoder_shorts" */
const CHANNEL_URL = "https://www.youtube.com/channel/UCKlDpk-ZwzBAuUv5LhpZXcA";
