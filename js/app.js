/* ─────────────────────────────────────────────────────────────
   우리는 초보 바이브 코더다 — 신청 폼 동작
   · js/config.js 의 FORM_ENDPOINT 가 비어 있으면 "미리보기(데모) 모드"
   · 검증 → 접수 내용 확인 모달 → 접수(또는 완료 화면 미리보기) → 완료 안내 배너
   · alert / confirm / prompt 를 쓰지 않습니다.
   ───────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  var ENDPOINT = (typeof FORM_ENDPOINT === 'string') ? FORM_ENDPOINT.trim() : '';
  var CHANNEL = (typeof CHANNEL_URL === 'string') ? CHANNEL_URL.trim() : '';
  var ENTRIES = (typeof GOOGLE_FORM_ENTRIES === 'object' && GOOGLE_FORM_ENTRIES) ? GOOGLE_FORM_ENTRIES : {};
  var IS_DEMO = ENDPOINT === '';
  var IS_GOOGLE_FORM = /^https?:\/\/docs\.google\.com\/forms\//i.test(ENDPOINT);
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ── 공통: 연도 · 채널 링크 ── */
  $$('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
  if (CHANNEL) {
    $$('[data-channel-link]').forEach(function (a) { a.href = CHANNEL; a.hidden = false; });
  }

  var form = $('#apply-form');
  if (!form) return; // 부속 페이지(about/privacy/terms)에는 신청 폼이 없습니다.

  var dialog = $('#apply-dialog');
  var submitBtn = $('#submit-btn');
  var statusEl = $('#form-status');
  var demoNote = $('#demo-note');
  var successBanner = $('#apply-success');
  var sbTitle = $('#sb-title');
  var sbDesc = $('#sb-desc');
  var sbAgain = $('#sb-again');
  var previewList = $('#preview-list');
  var dlgTitle = $('#dlg-title');
  var dlgLead = $('#dlg-lead');
  var dlgNote = $('#dlg-note');
  var dlgError = $('#dlg-error');
  var dlgSubmit = $('#dlg-submit');
  var doneTitle = $('#dlg-done-title');
  var doneDesc = $('#dlg-done-desc');
  var storyEl = form.elements['story'];
  var storyCount = $('#story-count');

  var sending = false;

  if (IS_DEMO && demoNote) demoNote.hidden = false;

  /* ── 표시 순서 / 라벨 (모달 미리보기용) ── */
  var FIELDS = [
    { name: 'app_name',    label: '앱/서비스 이름' },
    { name: 'service_url', label: '서비스/앱스토어 링크' },
    { name: 'story',       label: '한 줄 핵심 포인트 · 개발 스토리' },
    { name: 'media_url',   label: '플레이 영상·스크린샷 공유 링크' },
    { name: 'contact',     label: '개발자 이메일 · SNS · 오픈채팅 연락처' },
    { name: 'consent',     label: '업로드 및 링크 삽입 동의' }
  ];

  /* ── 값 읽기 ── */
  function fieldValue(name) {
    var el = form.elements[name];
    if (!el) return '';
    if (el.type === 'checkbox') return el.checked ? '동의함' : '';
    return String(el.value || '').trim();
  }

  /* ── 형식 검사 ── */
  function isValidLink(raw) {
    var tokens = String(raw || '').trim().split(/[\s,]+/).filter(Boolean);
    if (!tokens.length) return false;
    return tokens.every(function (t) {
      if (t.length < 4 || t.length > 600) return false;
      var cand = /^[a-z][a-z0-9+.-]*:\/\//i.test(t) ? t : 'https://' + t;
      try {
        var u = new URL(cand);
        if (!/^https?:$/.test(u.protocol)) return false;
        return /^[^\s.]+(\.[^\s.]+)+$/.test(u.hostname);
      } catch (e) {
        return false;
      }
    });
  }

  function isValidContact(raw) {
    var v = String(raw || '').trim();
    if (!v) return false;
    if (/^@?[A-Za-z0-9._-]{2,30}$/.test(v)) return true;                 // SNS 아이디 (@myapp)
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;             // 이메일
    if (/\s/.test(v)) return false;
    return isValidLink(v);                                                // 오픈채팅 링크 등
  }

  /* ── 항목별 검증 (통과하면 '' 반환) ── */
  var validators = {
    app_name: function (el) {
      var v = el.value.trim();
      if (!v) return '앱/서비스 이름을 적어주세요.';
      if (v.length < 2) return '이름은 2자 이상 적어주세요.';
      if (v.length > 60) return '60자 이내로 적어주세요.';
      return '';
    },
    service_url: function (el) {
      var v = el.value.trim();
      if (!v) return '서비스나 앱스토어 링크를 넣어주세요.';
      if (!isValidLink(v)) return 'https:// 주소를 넣어주세요. 예: https://myapp.com';
      return '';
    },
    story: function (el) {
      var v = el.value.trim();
      if (!v) return '한 줄 핵심 포인트나 개발 스토리를 적어주세요.';
      if (v.length < 5) return '한 줄이라도 좋으니 5자 이상 적어주세요.';
      return '';
    },
    media_url: function (el) {
      var v = el.value.trim();
      if (!v) return '플레이 영상이나 스크린샷 공유 링크를 넣어주세요.';
      if (!isValidLink(v)) return 'https:// 주소를 넣어주세요. 구글 드라이브·유튜브 링크 모두 좋아요.';
      return '';
    },
    contact: function (el) {
      var v = el.value.trim();
      if (!v) return '연락처를 적어주세요.';
      if (!isValidContact(v)) return '이메일, SNS 아이디(@myapp), 오픈채팅 링크 중 하나로 적어주세요.';
      return '';
    },
    consent: function (el) {
      if (!el.checked) return '채널 업로드와 서비스 링크 삽입에 동의해 주세요.';
      return '';
    }
  };
  var FIELD_NAMES = Object.keys(validators);

  function validateField(name) {
    var el = form.elements[name];
    var wrap = el.closest('.field');
    var err = document.getElementById('err-' + name);
    var msg = validators[name](el);
    if (msg) {
      if (wrap) wrap.classList.add('is-invalid');
      el.setAttribute('aria-invalid', 'true');
      if (err) { err.textContent = msg; err.hidden = false; }
      return false;
    }
    if (wrap) wrap.classList.remove('is-invalid');
    el.removeAttribute('aria-invalid');
    if (err) { err.textContent = ''; err.hidden = true; }
    return true;
  }

  function clearAllErrors() {
    FIELD_NAMES.forEach(function (name) {
      var el = form.elements[name];
      var wrap = el.closest('.field');
      var err = document.getElementById('err-' + name);
      if (wrap) wrap.classList.remove('is-invalid');
      el.removeAttribute('aria-invalid');
      if (err) { err.textContent = ''; err.hidden = true; }
    });
  }

  /* ── 글자 수 카운터 ── */
  function updateStoryCount() {
    if (storyCount && storyEl) storyCount.textContent = storyEl.value.length + ' / 160';
  }
  if (storyEl) {
    storyEl.addEventListener('input', updateStoryCount);
    updateStoryCount();
  }

  /* ── 입력 중 에러 즉시 해제 ── */
  FIELD_NAMES.forEach(function (name) {
    var el = form.elements[name];
    if (!el) return;
    var evt = (el.type === 'checkbox') ? 'change' : 'input';
    el.addEventListener(evt, function () {
      if (el.getAttribute('aria-invalid') === 'true') validateField(name);
      if (statusEl.textContent) statusEl.textContent = '';
    });
    if (el.type !== 'checkbox') {
      el.addEventListener('blur', function () {
        if (el.value.trim() !== '') validateField(name);
      });
    }
  });

  /* ── 접수 데이터 ── */
  function collectPayload() {
    return {
      app_name: fieldValue('app_name'),
      service_url: fieldValue('service_url'),
      story: fieldValue('story'),
      media_url: fieldValue('media_url'),
      contact: fieldValue('contact'),
      consent: !!form.elements['consent'].checked,
      source: 'vibecoder-shorts',
      submitted_at: new Date().toISOString(),
      page_url: location.href
    };
  }

  /* ── 모달 뷰 전환 ── */
  function showView(name) {
    $$('.modal-view', dialog).forEach(function (v) {
      v.hidden = v.getAttribute('data-view') !== name;
    });
  }

  function dlgCloseButtons() {
    return $$('[data-close]', dialog);
  }
  function setSending(on) {
    sending = on;
    dlgCloseButtons().forEach(function (b) { b.disabled = on; });
  }

  /* ── 접수 내용 확인 모달 열기 ── */
  function openPreview() {
    previewList.innerHTML = '';
    FIELDS.forEach(function (f) {
      var row = document.createElement('div');
      row.className = 'pv-row';
      var dt = document.createElement('dt');
      dt.textContent = f.label;
      var dd = document.createElement('dd');
      dd.textContent = fieldValue(f.name) || '-';
      row.appendChild(dt);
      row.appendChild(dd);
      previewList.appendChild(row);
    });

    dlgTitle.textContent = '이렇게 접수돼요';
    dlgLead.textContent = '틀린 부분이 없는지 한 번만 봐주세요. 아래 내용 그대로 접수돼요.';
    if (IS_DEMO) {
      dlgNote.textContent = '지금은 미리보기 모드예요. 접수 서버가 아직 연결되지 않아 실제로 전송되지는 않고, 접수 완료 화면까지 미리 보여드려요.';
      dlgNote.hidden = false;
      dlgSubmit.textContent = '접수 완료 화면 보기';
    } else {
      dlgNote.textContent = '';
      dlgNote.hidden = true;
      dlgSubmit.textContent = '접수하기';
    }
    dlgError.textContent = '';
    dlgError.hidden = true;
    dlgSubmit.disabled = false;
    setSending(false);
    showView('preview');
    dialog.setAttribute('aria-labelledby', 'dlg-title');
    dialog.showModal();
  }

  /* ── 접수 완료 처리 ── */
  function finish(demo) {
    showView('done');
    dialog.setAttribute('aria-labelledby', 'dlg-done-title');
    if (demo) {
      doneTitle.textContent = '접수 완료 화면이에요 (미리보기)';
      doneDesc.textContent = '지금은 데모 모드라 실제로 전송되지는 않았어요. 접수 서버(FORM_ENDPOINT)를 연결하면 이 화면에서 신청이 진짜로 접수돼요.';
      sbTitle.textContent = '미리보기 접수 완료 — 실제 전송은 아직이에요';
      sbDesc.textContent = '접수 서버가 연결되면 이 내용이 담당자에게 전달돼요. 지금은 화면 흐름을 미리 보여드린 거예요.';
    } else {
      doneTitle.textContent = '접수 완료!';
      doneDesc.textContent = '신청이 잘 접수됐어요. 쇼츠가 완성되면 남겨주신 연락처로 알려드릴게요.';
      sbTitle.textContent = '신청이 접수됐어요!';
      sbDesc.textContent = '쇼츠가 완성되면 남겨주신 연락처로 알려드릴게요.';
    }
    if (!form.hidden) {
      form.hidden = true;
      form.reset();
      updateStoryCount();
      clearAllErrors();
    }
    statusEl.textContent = '';
    successBanner.hidden = false;
    var ok = $('[data-close]', $('[data-view="done"]', dialog));
    if (ok) ok.focus();
  }

  /* ── Google Forms 전송 (entry.* 파라미터 · no-cors POST) ── */
  function sendToGoogleForm() {
    setSending(true);
    dlgSubmit.disabled = true;
    dlgSubmit.textContent = '전송 중…';
    dlgError.textContent = '';
    dlgError.hidden = true;

    var data = collectPayload();
    var params = new URLSearchParams();
    Object.keys(ENTRIES).forEach(function (field) {
      var entry = ENTRIES[field];
      if (!entry) return;
      var value = data[field];
      if (field === 'consent') value = value ? '동의함' : '';
      params.append(entry, value == null ? '' : String(value));
    });

    fetch(ENDPOINT, {
      method: 'POST',
      mode: 'no-cors',
      body: params
    }).then(function () {
      // no-cors 응답은 opaque 라 내용은 읽을 수 없지만, 네트워크 예외 없이 끝나면 접수된 것으로 봅니다.
      setSending(false);
      dlgSubmit.disabled = false;
      finish(false);
    }).catch(function () {
      setSending(false);
      dlgSubmit.disabled = false;
      dlgSubmit.textContent = '다시 접수하기';
      dlgError.textContent = '전송에 실패했어요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.';
      dlgError.hidden = false;
    });
  }

  /* ── 실제 엔드포인트로 전송 (JSON POST) ── */
  function sendToEndpoint() {
    setSending(true);
    dlgSubmit.disabled = true;
    dlgSubmit.textContent = '전송 중…';
    dlgError.textContent = '';
    dlgError.hidden = true;

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(collectPayload())
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      setSending(false);
      dlgSubmit.disabled = false;
      finish(false);
    }).catch(function () {
      setSending(false);
      dlgSubmit.disabled = false;
      dlgSubmit.textContent = '다시 접수하기';
      dlgError.textContent = '전송에 실패했어요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.';
      dlgError.hidden = false;
    });
  }

  /* ── 모달 버튼들 ── */
  dlgCloseButtons().forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (sending) return;
      dialog.close();
    });
  });

  dlgSubmit.addEventListener('click', function () {
    if (sending) return;
    if (IS_DEMO) {
      setSending(true);
      dlgSubmit.disabled = true;
      dlgSubmit.textContent = '접수 중…';
      window.setTimeout(function () {
        setSending(false);
        dlgSubmit.disabled = false;
        finish(true);
      }, 650);
      return;
    }
    if (IS_GOOGLE_FORM) {
      sendToGoogleForm();
    } else {
      sendToEndpoint();
    }
  });

  dialog.addEventListener('cancel', function (e) {
    if (sending) e.preventDefault();
  });
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog && !sending) dialog.close();
  });
  dialog.addEventListener('close', function () {
    if (form.hidden) successBanner.focus(); // 완료 후 닫으면 배너로 포커스 이동
  });

  /* ── 성공 배너: 새 신청 작성하기 ── */
  sbAgain.addEventListener('click', function () {
    successBanner.hidden = true;
    form.hidden = false;
    form.reset();
    updateStoryCount();
    clearAllErrors();
    statusEl.textContent = '';
    var applySec = $('#apply');
    if (applySec && applySec.scrollIntoView) {
      applySec.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
    try { form.elements['app_name'].focus({ preventScroll: true }); } catch (e) { form.elements['app_name'].focus(); }
  });

  /* ── 제출 ── */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    FIELD_NAMES.forEach(function (name) {
      var ok = validateField(name);
      if (!ok && !firstBad) firstBad = name;
    });

    if (firstBad) {
      statusEl.textContent = '확인 필요한 항목이 있어요. 빨간 안내를 확인해 주세요.';
      var bad = form.elements[firstBad];
      var wrap = bad.closest('.field') || bad;
      try { wrap.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }); } catch (err) { wrap.scrollIntoView(); }
      try { bad.focus({ preventScroll: true }); } catch (err2) { bad.focus(); }
      return;
    }

    statusEl.textContent = '';

    // 봇이 채운 숨은 칸(_gotcha)이 있으면 조용히 완료 처리
    var hp = form.elements['_gotcha'];
    if (hp && hp.value) { finish(IS_DEMO); return; }

    if (dialog && typeof dialog.showModal === 'function') {
      openPreview();
    }
  });
})();
