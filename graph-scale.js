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
  // ⚙️1.0.11.24 대표 지시(본부 창 12-22 — "아이콘이랑 글씨 위치가 서로 다르고 만들기는 떨어져 있다, 밸런스 있게"): 꼭짓점 묶음(아이콘 + 이름 + 점수) 자리 규칙 한 곳
  //   태블릿 결과 그래프 · 공개 결과 페이지가 같이 씀(묶음 크기만 화면마다 다름). 규칙 = 6개 모두 같음:
  //   ① 묶음 상자(w × h) 가운데 = 그래프 가운데 → 꼭짓점 방향 선 위 ② 상자 ↔ 그래프 바깥(꼭짓점 반지름 rv 육각형) 가장 가까운 거리 = gap
  //   (rv = 다각형이 가장 클 때의 점 바깥 끝 — 바탕 고리보다 안 겹치게). 반환 = 6개 [가운데 x, 가운데 y] (R I A S E C 순, 맨 위부터 시계 방향)
  function hexPts(cx, cy, rv) { var V = []; for (var i = 0; i < 6; i++) { var a = (-90 + i * 60) * Math.PI / 180; V.push([cx + rv * Math.cos(a), cy + rv * Math.sin(a)]); } return V; }
  function ptSeg(p, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }
  function segsCross(a, b, c, d) { var o = function (p, q, r) { return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); }; return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; }
  function inPoly(p, V) { var s = 0; for (var i = 0; i < V.length; i++) { var a = V[i], b = V[(i + 1) % V.length], c = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); if (c < 0) return false; } return true; }
  /** 상자 {l,t,r,b} ↔ 볼록 육각형 V 가장 가까운 거리(겹치면 0) */
  function boxPolyDist(B, V) {
    var C = [[B.l, B.t], [B.r, B.t], [B.r, B.b], [B.l, B.b]], d = Infinity, i, j;
    for (i = 0; i < 4; i++) if (inPoly(C[i], V)) return 0;
    for (i = 0; i < V.length; i++) { var p = V[i]; if (p[0] >= B.l && p[0] <= B.r && p[1] >= B.t && p[1] <= B.b) return 0; }
    for (i = 0; i < V.length; i++) { var a = V[i], b = V[(i + 1) % V.length];
      for (j = 0; j < 4; j++) { var c = C[j], e = C[(j + 1) % 4]; if (segsCross(a, b, c, e)) return 0; d = Math.min(d, ptSeg(c, a, b), ptSeg(a, c, e)); } }
    return d;
  }
  function labelLayout(o) {
    var V = hexPts(o.cx, o.cy, o.rv), w = o.w, h = o.h, gap = o.gap;
    return V.map(function (v, i) {
      var ux = (v[0] - o.cx) / o.rv, uy = (v[1] - o.cy) / o.rv, at = function (s) { return [v[0] + s * ux, v[1] + s * uy]; };
      var lo = 0, hi = gap + w + h; // 상자 가운데를 꼭짓점에서 바깥으로 s만큼 — 거리가 gap이 되는 가장 작은 s(반 나누기 40번 = 1e-9px)
      for (var k = 0; k < 40; k++) { var m = (lo + hi) / 2, c = at(m); if (boxPolyDist({ l: c[0] - w / 2, t: c[1] - h / 2, r: c[0] + w / 2, b: c[1] + h / 2 }, V) < gap) lo = m; else hi = m; }
      return at(hi);
    });
  }
  var api = { DEFAULT_MODE: DEFAULT_MODE, F0: F0, TABLET_ROUT: TABLET_ROUT, mode: mode, f0: f0, ratio: ratio, maxOf: maxOf, any: any, tabletRout: tabletRout, labelLayout: labelLayout, boxPolyDist: boxPolyDist, hexPts: hexPts };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.GraphScale = api;
})(typeof window !== 'undefined' ? window : globalThis);
