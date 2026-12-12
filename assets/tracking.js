/* ============================================================
   지천화학코리아 — 추적 로더 (GA4 · 구글 검색광고 · Meta 픽셀 · 네이버)
   tracking-config.js 뒤에 불러옵니다. ID가 비어 있으면 아무 것도 로드하지 않습니다.

   2026-12-12: GA4 연결 방식을 Google Tag Manager 컨테이너(GTM-W43P8ZBJ)로 전환.
   · gtmId 가 있으면 GTM 컨테이너를 불러옵니다. 컨테이너 안에 GA4 스트림의
     Google 태그가 들어 있어 page_view·향상 측정이 자동 전송됩니다.
   · 같은 이유로 ga4Id(gtag.js 직접 설치)와 gtmId 를 동시에 켜지 않습니다.
     둘 다 켜면 page_view 가 두 번 집계되므로, gtmId 가 있으면 ga4Id 쪽은 건너뜁니다.
   · 문의 접수(generate_lead) · 전화 클릭(phone_click)은 dataLayer 로도 함께 보냅니다.
     GTM 컨테이너에서 해당 이름의 트리거/GA4 이벤트 태그를 걸면 GA4 로 집계됩니다.
   ============================================================ */
(function () {
  var CFG = window.JC_TRACKING || {};
  window.dataLayer = window.dataLayer || [];
  function push() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || push;

  /* ---------- Google Tag Manager (GA4 연결) ---------- */
  if (CFG.gtmId) {
    /* GTM 공식 스니펫과 같은 순서: gtm.start 이벤트를 먼저 dataLayer 에 넣고 컨테이너를 불러옵니다. */
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var t = document.createElement('script');
    t.async = true;
    t.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(CFG.gtmId);
    document.head.appendChild(t);

  /* ---------- GA4 (gtag.js 직접 설치) ---------- */
  } else if (CFG.ga4Id) {
    var g = document.createElement('script');
    g.async = true;
    g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CFG.ga4Id);
    document.head.appendChild(g);
    window.gtag('js', new Date());
    window.gtag('config', CFG.ga4Id, { anonymize_ip: true });
  } else if (CFG.googleAdsConversionId) {
    /* GA4 없이 구글 애즈 전환만 쓸 때도 gtag.js 는 필요합니다. */
    var g2 = document.createElement('script');
    g2.async = true;
    g2.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CFG.googleAdsConversionId);
    document.head.appendChild(g2);
    window.gtag('js', new Date());
  }

  /* ---------- Meta 픽셀 (페이스북 · 인스타그램) ---------- */
  if (CFG.metaPixelId) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', CFG.metaPixelId);
    window.fbq('track', 'PageView');
  }

  /* ---------- 네이버 프리미엄 로그분석 / 전환추적 ---------- */
  if (CFG.naverSiteId) {
    var w = document.createElement('script');
    w.async = true;
    w.src = 'https://wcs.naver.net/wcslog.js';
    w.onload = function () {
      try {
        if (!window.wcs_add) window.wcs_add = {};
        window.wcs_add['wa'] = CFG.naverSiteId;
        if (!window._nasa) window._nasa = {};
        if (window.wcs) {
          window.wcs.inflow('jichuan-chemical.co.kr');
          window.wcs_do(window._nasa);
        }
      } catch (e) {}
    };
    document.head.appendChild(w);
  }

  /* ---------- 문의 접수(리드) 전환 ---------- */
  window.jcTrackLead = function (detail) {
    detail = detail || {};
    var params = {
      lead_source: detail.utm_source || 'direct',
      lead_medium: detail.utm_medium || '',
      lead_campaign: detail.utm_campaign || '',
      product: detail.product || '',
      page_path: detail.page_path || location.pathname,
      value: detail.value || 0,
      currency: 'KRW'
    };
    try {
      window.dataLayer.push(Object.assign({ event: CFG.leadEventName || 'generate_lead' }, params));
      if (CFG.ga4Id) window.gtag('event', CFG.leadEventName || 'generate_lead', params);
      if (CFG.googleAdsConversionId && CFG.googleAdsConversionLabel) {
        window.gtag('event', 'conversion', {
          send_to: CFG.googleAdsConversionId + '/' + CFG.googleAdsConversionLabel,
          value: params.value,
          currency: 'KRW'
        });
      }
      if (CFG.metaPixelId && window.fbq) {
        window.fbq('track', 'Lead', { content_name: params.product, content_category: params.lead_source });
      }
      if (CFG.naverSiteId && window.wcs) {
        if (CFG.naverUseTrans && window.wcs.trans) {
          window.wcs.trans({ type: 'lead' });
        } else if (window.wcs.cnv) {
          var nasa = { cnv: window.wcs.cnv(CFG.naverConversionType || '4', '0') };
          window.wcs_do(nasa);
        }
      }
    } catch (e) { /* 추적 실패가 접수 자체를 막지 않습니다. */ }
  };
})();
