// 흥미 그래프(육각형) 반지름 규칙 — 태블릿 결과 화면(app.js radar)과 공개 결과 페이지(index.html hexSvg·이미지 저장)가 같이 쓰는 한 곳
// ⚙️1.0.11.5 대표 지시(본부 전달 12-16) 흥미 그래프 A안 — 디자인팀 시안 NAS 57_최종결과화면_시안_20261216 README §1 수치:
//   mode "normMax"(기본) = r = Rout × (F0 + (1 − F0) × 점수 / 최대) · F0 = 0.25(바탕 최소 반지름 — 테스트 때 0.30~0.35까지 올려 볼 수 있음, 이 숫자 하나)
//     태블릿 Rout = 173(바탕 그림 graph-base 바깥 고리 — 옛 R 150에서 바꿈, TABLET_ROUT) · 공개 페이지 Rout = 72(이미 바깥 고리)
//     0표 축 = 바탕(F0) 위 빈 점 · 바탕 육각(F0)은 늘 그림 · 모두 같으면(> 0) 바깥 고리 정육각형 · 모두 0이면 바탕 육각만(다각형·점 없음 — any() false)
//   mode "old" = 1.0.11.5까지 그 자리의 옛 식 그대로(태블릿 R 150 · 최소 0.12 / 공개 페이지 최소 0.10, 바탕·빈 점 없음)
//   최대 = max(1, 여섯 점수)(모두 0이어도 나눗셈 안전 — 그때는 any()로 바탕만)
//   태블릿 = 설정 resultGraphMode(content/config.json) · 공개 페이지 = 아래 DEFAULT_MODE(정적 페이지라 서버 설정을 못 읽음)
(function (root) {
  'use strict';
  var DEFAULT_MODE = 'normMax';
  var F0 = 0.25, TABLET_ROUT = 173, TABLET_R_OLD = 150;
  var OLD_MIN = { tablet: 0.12, site: 0.1 };
  function mode(m) { return String(m || DEFAULT_MODE) === 'old' ? 'old' : 'normMax'; }
  /** 바탕 최소 반지름 비율(where = 'tablet' | 'site', old 모드에서만 다름) */
  function f0(m, where) { return mode(m) === 'old' ? OLD_MIN[where === 'site' ? 'site' : 'tablet'] : F0; }
  /** 0~1 비율(바깥 반지름에 곱할 값) */
  function ratio(v, max, m, where) {
    var lo = f0(m, where), mx = Math.max(1, Number(max) || 0), x = Math.max(0, Number(v) || 0);
    return lo + (1 - lo) * Math.min(1, x / mx);
  }
  /** 여섯 점수(객체) → 최대(최소 1) */
  function maxOf(counts, types) { return Math.max.apply(null, [1].concat(types.map(function (t) { return Number((counts || {})[t]) || 0; }))); }
  /** 하나라도 고른 게 있나(모두 0이면 바탕만) */
  function any(counts, types) { return types.some(function (t) { return (Number((counts || {})[t]) || 0) > 0; }); }
  /** 태블릿 다각형 바깥 반지름(바탕 그림 크기 기준 R → normMax면 바깥 고리 173/150배) */
  function tabletRout(R, m) { return mode(m) === 'old' ? R : R * TABLET_ROUT / TABLET_R_OLD; }
  var api = { DEFAULT_MODE: DEFAULT_MODE, F0: F0, TABLET_ROUT: TABLET_ROUT, mode: mode, f0: f0, ratio: ratio, maxOf: maxOf, any: any, tabletRout: tabletRout };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.GraphScale = api;
})(typeof window !== 'undefined' ? window : globalThis);
