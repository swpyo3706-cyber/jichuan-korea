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
  ga4Id: '',                     /* 예: 'G-ABC1234XYZ' (GA4 측정 ID) */
  googleAdsConversionId: '',     /* 예: 'AW-123456789' (구글 검색광고 전환 ID) */
  googleAdsConversionLabel: '',  /* 예: 'AbC-D_efGhIj' (전환 액션 라벨. ID와 함께 넣어야 동작) */
  metaPixelId: '',               /* 예: '1234567890123456' (Meta 픽셀 ID — 페이스북·인스타그램) */
  naverSiteId: '',               /* 예: 's_1a2b3c4d5e' (네이버공통키 = na_account_id) */

  /* 네이버 전환: 문의 접수는 '신청/예약'(4)으로 보냅니다. 신 스크립트(wcs.trans)를 쓰려면 naverUseTrans: true */
  naverConversionType: '4',
  naverUseTrans: false,

  /* GA4 전환 이벤트 이름 */
  leadEventName: 'generate_lead'
};
