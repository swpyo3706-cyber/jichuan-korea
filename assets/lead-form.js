/* ============================================================
   지천화학코리아 — 페이지 안 문의 접수 + 유입 채널(UTM) 자동 기록
   메일 앱 없이 바로 접수됩니다. 접수 내용과 함께 utm_source·utm_medium·
   utm_campaign·utm_content·utm_term·referrer·landing_page 가 전송됩니다.
   ============================================================ */
(function () {
  var CFG = window.JC_TRACKING || {};
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

  function ls(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) { return null; }
  }
  function ss(k, v) {
    try {
      if (v === undefined) return sessionStorage.getItem(k);
      sessionStorage.setItem(k, v);
    } catch (e) { return null; }
  }
  function readJSON(getter, key) {
    try { return JSON.parse(getter(key) || 'null'); } catch (e) { return null; }
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function nowKST() {
    var d = new Date(Date.now() + (9 * 60 + new Date().getTimezoneOffset()) * 60000);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
      pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  /* ---------- 1. 유입 채널 기록 ---------- */
  var pagePath = location.pathname + location.search;
  var sess = readJSON(ss, 'jc_session');
  if (!sess) {
    sess = { landing_page: pagePath, referrer: document.referrer || '' };
    ss('jc_session', JSON.stringify(sess));
  }

  var query = new URLSearchParams(location.search);
  var utm = {}, hasUtm = false;
  UTM_KEYS.forEach(function (k) {
    var v = query.get(k);
    if (v) { utm[k] = v; hasUtm = true; }
  });
  if (hasUtm) {
    var rec = {
      utm_source: utm.utm_source || '', utm_medium: utm.utm_medium || '',
      utm_campaign: utm.utm_campaign || '', utm_content: utm.utm_content || '',
      utm_term: utm.utm_term || '', referrer: document.referrer || sess.referrer || '',
      landing_page: sess.landing_page
    };
    ss('jc_attr_last', JSON.stringify(rec));
    if (!readJSON(ls, 'jc_attr_first')) ls('jc_attr_first', JSON.stringify(rec));
  } else if (!ss('jc_attr_last') && !readJSON(ls, 'jc_attr_first')) {
    /* utm 없이 들어온 자연 유입 · 직접 방문도 기록해 둡니다. */
    ls('jc_attr_first', JSON.stringify({
      utm_source: '', utm_medium: '', utm_campaign: '', utm_content: '', utm_term: '',
      referrer: sess.referrer || 'direct', landing_page: sess.landing_page
    }));
  }

  function attribution() {
    var a = readJSON(ss, 'jc_attr_last') || readJSON(ls, 'jc_attr_first') || {};
    return {
      utm_source: a.utm_source || '', utm_medium: a.utm_medium || '',
      utm_campaign: a.utm_campaign || '', utm_content: a.utm_content || '',
      utm_term: a.utm_term || '', referrer: a.referrer || document.referrer || 'direct',
      landing_page: a.landing_page || pagePath
    };
  }

  /* ---------- 2. 제출 ---------- */
  function fieldVal(form, name) {
    var el = form.elements[name];
    return el && typeof el.value === 'string' ? el.value.trim() : '';
  }

  function submitToForm(payload) {
    var body = new URLSearchParams();
    var entries = CFG.leadEntries || {};
    Object.keys(entries).forEach(function (k) {
      if (payload[k] !== undefined && payload[k] !== null) body.append(entries[k], payload[k]);
    });
    var url = CFG.leadEndpoint;
    return new Promise(function (resolve, reject) {
      var done = false;
      /* 1순위: XHR no-cors (응답은 읽지 않고 전송 성공만 확인) */
      try {
        var xhr = new XMLHttpRequest();
        xhr.open('POST', url, true);
        xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded;charset=UTF-8');
        xhr.onload = function () { done = true; resolve(); };
        xhr.onerror = function () { if (!done) fallback(); };
        xhr.ontimeout = function () { if (!done) fallback(); };
        xhr.timeout = 12000;
        xhr.send(body.toString());
      } catch (e) { fallback(); }
      /* 2순위: 숨김 iframe 으로 폼 전송 (XHR이 막히는 환경) */
      function fallback() {
        if (done) return;
        done = true;
        var name = 'jc_sink_' + Date.now();
        var iframe = document.createElement('iframe');
        iframe.name = name;
        iframe.style.cssText = 'position:absolute;width:0;height:0;border:0;left:-9999px';
        iframe.onload = function () { resolve(); };
        document.body.appendChild(iframe);
        var f = document.createElement('form');
        f.method = 'POST'; f.action = url; f.target = name; f.style.display = 'none';
        body.forEach(function (v, k) {
          var i = document.createElement('input');
          i.type = 'hidden'; i.name = k; i.value = v;
          f.appendChild(i);
        });
        document.body.appendChild(f);
        f.submit();
        setTimeout(function () { resolve(); }, 1500);
      }
    });
  }

  function bind(form) {
    var done = form.parentNode.querySelector('[data-jc-form-done]');
    var err = form.querySelector('[data-jc-form-error]');
    var btn = form.querySelector('button[type="submit"]');
    var honey = form.querySelector('input[name="jc_honeypot"]');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (err) { err.hidden = true; }
      if (honey && honey.value) { showDone(); return; }  /* 봇은 조용히 통과 */

      var name = fieldVal(form, 'name'), phone = fieldVal(form, 'phone');
      var message = fieldVal(form, 'message'), email = fieldVal(form, 'email');
      if (!name || !phone || !message) {
        if (err) { err.textContent = '성함·연락처·문의 내용을 적어 주십시오.'; err.hidden = false; }
        (form.elements[!name ? 'name' : (!phone ? 'phone' : 'message')] || form).focus();
        return;
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        if (err) { err.textContent = '이메일 주소를 다시 확인해 주십시오.'; err.hidden = false; }
        form.elements.email.focus();
        return;
      }

      var a = attribution();
      var topic = fieldVal(form, 'topic') || form.getAttribute('data-product') || '기타';
      var payload = {
        name: name, company: fieldVal(form, 'company'), phone: phone, email: email,
        topic: topic, message: message,
        utm_source: a.utm_source, utm_medium: a.utm_medium, utm_campaign: a.utm_campaign,
        utm_content: a.utm_content, utm_term: a.utm_term,
        referrer: a.referrer, landing_page: a.landing_page,
        submitted_at: nowKST()
      };

      if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = '접수 중…'; }
      submitToForm(payload).then(function () {
        if (window.jcTrackLead) {
          window.jcTrackLead({ product: topic, page_path: location.pathname, utm_source: a.utm_source, utm_medium: a.utm_medium, utm_campaign: a.utm_campaign });
        }
        showDone();
      }, function () {
        if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || '문의 접수'; }
        if (err) {
          err.innerHTML = '접수가 완료되지 않았습니다. 잠시 후 다시 시도하시거나 <a href="tel:+82517114916">051-711-4916</a> 으로 전화 주십시오.';
          err.hidden = false;
        }
      });

      function showDone() {
        if (done) {
          form.hidden = true;
          done.hidden = false;
          try { done.setAttribute('tabindex', '-1'); done.focus(); done.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e2) {}
        } else {
          form.reset();
          if (btn) { btn.disabled = false; btn.textContent = '접수되었습니다'; }
        }
      }
    });
  }

  var forms = document.querySelectorAll('form[data-jc-lead-form]');
  for (var i = 0; i < forms.length; i++) bind(forms[i]);

  /* ---------- 3. 전화 연결 클릭도 GA4 에 남깁니다 ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="tel:"]') : null;
    if (!a || !window.gtag || !CFG.ga4Id) return;
    window.gtag('event', 'phone_click', { page_path: location.pathname, phone: a.getAttribute('href') });
  });
})();
