/* ============================================================
   지천화학코리아 — 추적 · 문의 접수 공통 설정
   이 파일 하나만 고치면 메인(index.html) · /afm/ · /jcd/ 세 페이지에 모두 반영됩니다.
   빈 값('')으로 두면 해당 스크립트를 아예 불러오지 않으므로 콘솔 오류가 없습니다.
   ============================================================ */
window.JC_TRACKING = {
  /* 1) 문의 접수 — Google Forms 숨김 제출 (방문자는 폼 화면을 보지 않습니다)
        접수된 내용은 구글 드라이브의 「지천화학코리아_홈페이지_문의함」 시트로 모입니다. */
  leadEndpoint: 'https://docs.google.com/forms/d/e/1FAIpQLSc4Ff-hfqHfAEMCmR3Ez8Qk3RkzvNJ6e1xKTAC-q3dLSjnp-Q/formResponse',
  leadEntries: {
    name: 'entry.1724007780',
    company: 'entry.1122069364',
    phone: 'entry.533358656',
    email: 'entry.163836742',
    topic: 'entry.2017113613',
    message: 'entry.856033019',
    utm_source: 'entry.1605133849',
    utm_medium: 'entry.1942201616',
    utm_campaign: 'entry.1203956762',
    utm_content: 'entry.2066796093',
    utm_term: 'entry.2130215790',
    referrer: 'entry.1928568011',
    landing_page: 'entry.315197990',
    submitted_at: 'entry.1184037014'
  },

  /* 2) 추적 ID — 발급받은 값을 따옴표 안에 넣으면 그 순간부터 켜집니다. */

  /* GA4 — 2026-12-12 발급. GA4 웹 스트림의 'Google 태그 설정 → 직접 설치' 방식이
     Google Tag Manager 컨테이너(GTM-W43P8ZBJ)이고, 그 컨테이너 안에 GA4 스트림
     (측정 ID G-C3Q836JFS7)의 Google 태그 설정이 들어 있습니다.
     → 컨테이너만 불러오면 page_view·향상 측정 이벤트가 자동 전송되므로
        ga4Id(G- 측정 ID 직접 설치)는 비워 둡니다. 둘 다 넣으면 page_view가 두 번 집계됩니다. */
  gtmId: 'GTM-W43P8ZBJ',         /* Google Tag Manager 컨테이너 (GA4 연결용) */
  ga4Id: '',                     /* 예: 'G-ABC1234XYZ' — GTM 없이 gtag.js를 직접 붙일 때만 사용 */

  googleAdsConversionId: '',     /* 예: 'AW-123456789' (구글 검색광고 전환 ID) */
  googleAdsConversionLabel: '',  /* 예: 'AbC-D_efGhIj' (전환 액션 라벨. ID와 함께 넣어야 동작) */
  metaPixelId: '',               /* 예: '1234567890123456' (Meta 픽셀 ID — 페이스북·인스타그램) */
  naverSiteId: '',               /* 예: 's_1a2b3c4d5e' (네이버공통키 = na_account_id) */

  /* 네이버 전환: 문의 접수는 '신청/예약'(4)으로 보냅니다. 신 스크립트(wcs.trans)를 쓰려면 naverUseTrans: true */
  naverConversionType: '4',
  naverUseTrans: false,

  /* GA4 전환 이벤트 이름 — GTM 컨테이너에서 이 이름(dataLayer 이벤트)으로 트리거를 걸어 집계합니다. */
  leadEventName: 'generate_lead'
};
