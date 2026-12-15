// 결과 QR '서버 없는 방식' 암호표 — 결과 값을 결과 페이지 주소의 # 뒤에 담는다 (⚙️ 2026-12-08 대표 OK).
// 같은 파일을 서버(node require)와 결과 정적 페이지(<script>)가 함께 쓴다 → 만드는 쪽·읽는 쪽이 어긋날 수 없음.
// 이름·이메일·기기 정보 없음. # 뒤는 브라우저가 서버로 보내지 않으므로 결과 페이지를 올린 곳 기록에도 안 남는다.
//
// 모양: 1.k.RI3IA2CC0AS1EE3SR2.222122.I.1.21
//   1        = 암호표 판(바꾸면 올림)
//   k|e      = 언어(한국어/영어)
//   도시 18자 = 6구역(박물관·공원·학교·병원·도서관·우주센터 순) × [건물 유형 글자 · 직업 유형 글자 · 별 0~3]
//               구역마다 건물 6채가 R·I·A·S·E·C 하나씩, 건물마다 직업 6개가 하나씩이라 유형 글자 두 개로 정확히 하나가 정해진다
//               (콘텐츠 순서가 바뀌어도 옛 QR이 그대로 열림). 안 지은 구역 = '--0', 직업 안 고름 = 두 번째 글자 '-'
//   흥미 6자 = R·I·A·S·E·C 순 고른 개수(36진 한 글자, 0~z)
//   대표 흥미 = 유형 글자 1~6개(동점이면 여럿, 없으면 '-')
//   보너스 = 푼 보너스 수(0~9) / 별 합계(10진)
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RCode = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var V = '1';
  var TYPES = 'RIASEC';
  var CATS = ['museums', 'parks', 'schools', 'hospitals', 'libraries', 'space_centers'];

  /** r = { lang, city:[{category, buildingType, jobType, stars}], counts:{R..C}, top:[..], bonus:Number, totalStars:Number } */
  function encode(r) {
    var by = {};
    (r.city || []).forEach(function (c) { by[c.category] = c; });
    var city = CATS.map(function (cat) {
      var c = by[cat];
      if (!c || TYPES.indexOf(c.buildingType) < 0) return '--0';
      var j = TYPES.indexOf(c.jobType) >= 0 ? c.jobType : '-';
      return c.buildingType + j + String(Math.max(0, Math.min(3, c.stars | 0)));
    }).join('');
    var counts = TYPES.split('').map(function (t) { return Math.max(0, Math.min(35, (r.counts || {})[t] | 0)).toString(36); }).join('');
    var top = (r.top || []).filter(function (t) { return TYPES.indexOf(t) >= 0; }).join('') || '-';
    var bonus = Math.max(0, Math.min(9, r.bonus | 0));
    var stars = Math.max(0, r.totalStars | 0);
    return [V, r.lang === 'en' ? 'e' : 'k', city, counts, top, bonus, stars].join('.');
  }

  var RX = /^1\.([ke])\.((?:[RIASEC-][RIASEC-][0-3]){6})\.([0-9a-z]{6})\.([RIASEC]{1,6}|-)\.([0-9])\.([0-9]{1,3})$/;
  /** 주소의 # 뒤 문자열 → 결과(모르는 모양이면 null) */
  function decode(s) {
    var m = RX.exec(String(s || '').replace(/^#/, ''));
    if (!m) return null;
    var city = [];
    for (var i = 0; i < 6; i++) {
      var b = m[2].charAt(i * 3), j = m[2].charAt(i * 3 + 1), st = +m[2].charAt(i * 3 + 2);
      if (b === '-') continue;
      city.push({ category: CATS[i], buildingType: b, jobType: j === '-' ? null : j, stars: st });
    }
    var counts = {};
    TYPES.split('').forEach(function (t, k) { counts[t] = parseInt(m[3].charAt(k), 36); });
    return { v: 1, lang: m[1] === 'e' ? 'en' : 'ko', city: city, counts: counts, top: m[4] === '-' ? [] : m[4].split(''), bonus: +m[5], totalStars: +m[6] };
  }

  return { encode: encode, decode: decode, CATS: CATS, TYPES: TYPES };
}));
