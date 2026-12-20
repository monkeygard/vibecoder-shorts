/* ─────────────────────────────────────────────────────────────
   「우리는 초보 바이브 코더다」 접수 사이트 설정
   이 파일의 값만 바꾸면 js/app.js 가 그대로 따라갑니다.
   ───────────────────────────────────────────────────────────── */

/* 접수 엔드포인트 (필수 설정값).
   - 비워 두면  : 미리보기(데모) 모드 — 신청 내용 확인 → 접수 완료 화면 미리보기까지만 동작하고 실제 전송은 하지 않습니다.
   - 값을 넣으면: 확인 모달에서 [접수하기]를 누를 때 아래 주소로 JSON POST 를 보내고,
                 성공하면 "접수 완료!" 화면을 보여줍니다.

   예) Formspree      : "https://formspree.io/f/abcdwxyz"
       Google Apps Script 웹앱 : "https://script.google.com/macros/s/AKfycb.../exec"
         → 단, Apps Script 는 아래 app.js 가 보내는 JSON 본문을 doPost(e) 에서
           JSON.parse(e.postData.contents) 로 읽고, 응답에 Access-Control-Allow-Origin 헤더가 필요합니다.
           (가장 간단한 건 Formspree 같은 폼 서비스 연결입니다.) */
const FORM_ENDPOINT = "";

/* 유튜브 채널 주소 (선택). 비워 두면 푸터의 채널 링크가 숨겨집니다.
   예) "https://www.youtube.com/@vibecoder_shorts" */
const CHANNEL_URL = "";
