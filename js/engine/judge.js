/* Looks at finished food and says what it is. It never changes the food.
 * TK.result({ id, rank, when, base, ex })  a name, as data. when: measure -> [low, high] (null = open).
 *     Every name whose conditions all hold is a match and the highest rank wins. If nothing matches fully, the
 *     nearest one wins, so nothing is ever nameless. ex: recipes that must get this name (checked by tools/check.js).
 * TK.fault({ id, for, not, cost })  something wrong with it, and how much that costs out of 100.
 */
(function (root) {
  var TK = root.TK, cl = TK.cl, IX = TK.IX;
  TK.results = []; TK.faults = []; TK.gauges = [];
  TK.result = function (r) { if (TK.results.some(function (q) { return q.id === r.id; })) throw new Error("name twice: " + r.id); TK.results.push(r); };
  TK.fault = function (f) { TK.faults.push(f); };
  TK.gauge = function (fn) { TK.gauges.push(fn); }; // adds measures for a new tool's names

  TK.gaugeAll = function (session) {
    var p = session.food[session.food.length - 1] || session.bowl(), m = p.m, x = p.mix, zs = p.zones, n = zs.length, mid = zs[n >> 1], g = m.g || 1;
    var M = { part: p, m: m, x: x, g: m.g, sheet: p.pan === "sheet" ? 1 : 0 }, k;
    ["water", "fat", "sugar", "starch", "protein", "egg", "gel"].forEach(function (q) { M[q] = m[q] / g; });
    M.kg = g / 1000;
    M.cream = m.creamy; M.white = m.white / g; M.whip = x.whip; M.foam = x.foam; M.goodFoam = TK.goodFoam(x); M.foamy = m.foamy; M.even = x.even; M.gluten = x.gluten;
    M.str = TK.strOf(p); M.goo = m.goo; M.fishy = m.n ? m.fish / m.n : 0; M.wetFlour = m.wetFlour ? 1 : 0;
    M.sticky = m.egg + m.starch + m.protein + m.gel;
    M.dusty = m.starch > 20 && m.water + m.fat < 0.42 * m.dry && m.egg * 6 < m.starch ? 1 : 0;
    M.core = mid.top; M.coreNow = mid.T;
    var set = 1, brown = 0, water = 0, gas = 0, bad = 0, rise = 0, fall = 0, lift = 0, hot = 0;
    zs.forEach(function (z, i) {
      var w = p.pan ? z.d : 1; set = Math.min(set, TK.setOf(z, p)); hot = Math.max(hot, z.top);
      water += z.s[IX.water]; gas += z.s[IX.gas]; bad += z.s[IX.soda] + z.s[IX.alkali]; rise += z.rise * w; fall += z.fall * w; lift += TK.liftOf(z, p) * w;
    });
    M.set = set; M.brownTop = zs[0].brown; M.brownBottom = zs[n - 1].brown; M.brown = 0.7 * Math.max(M.brownTop, M.brownBottom) + 0.3 * Math.min(M.brownTop, M.brownBottom);
    M.lost = m.water > 1 ? cl(1 - water / m.water) : 0; M.leftSoda = bad; M.gas = lift; M.heated = hot > 110 ? 1 : 0;
    M.h = p.h || TK.pans.cake.height(p); M.lift = 1 + rise; M.fall = fall; M.tall = M.h * M.lift * (1 - 0.55 * fall); M.spread = p.spread; M.greasy = m.greasy;
    M.volcano = !M.sheet && M.heated && (M.h * M.lift > 7.2 || (lift > 3.2 && M.h > 1.6)) ? 1 : 0;
    TK.gauges.forEach(function (f) { f(M, session); });
    return M;
  };

  function fit(M, when) {
    var worst = 1;
    for (var k in when) {
      var v = M[k], r = when[k], out = 0;
      if (v === undefined || v !== v) throw new Error("no measure called " + k);
      if (r[0] !== null && v < r[0]) out = (r[0] - v) / (Math.abs(r[0]) + 0.05);
      if (r[1] !== null && v > r[1]) out = (v - r[1]) / (Math.abs(r[1]) + 0.05);
      worst = Math.min(worst, 1 - cl(out, 0, 1));
    }
    return worst;
  }
  TK.nameFor = function (M) {
    var best = null, bf = -1;
    TK.results.forEach(function (r) { var f = fit(M, r.when); if (f > bf || (f === bf && r.rank > best.rank)) { best = r; bf = f; } });
    return best;
  };

  // cook-free judging: name, faults (worst first) and a score out of 100
  TK.judge = function (session) {
    var M = TK.gaugeAll(session), out = { M: M, name: "empty", kind: null, faults: [], score: 0 };
    if (!M.g) return out;
    var r = TK.nameFor(M); out.name = r.id; out.kind = r;
    if (r.cost > 1) out.faults.push({ id: r.id, cost: r.cost });
    TK.faults.forEach(function (f) {
      if ((f.for && f.for.indexOf(r.id) < 0) || (f.not && f.not.indexOf(r.id) >= 0)) return;
      var c = f.cost(M, r.id); if (c > 1) out.faults.push({ id: f.id, cost: c });
    });
    out.faults.sort(function (a, b) { return b.cost - a.cost; });
    var t = 0; out.faults.forEach(function (f, i) { t += f.cost * (i ? 0.75 : 1); });
    out.score = Math.round(cl(100 - t, 0, 100));
    // the page this belongs to: a failed dish keeps its name, a passable one is filed under its worst fault
    var top = out.faults.filter(function (f) { return f.cost > 5; })[0], fake = out.faults.some(function (f) { return f.id === "fakeout" && f.cost > 12; });
    out.page = fake ? "fakeout" : TK.good.indexOf(r.id) < 0 || out.score >= 72 || !top ? r.id : M.volcano ? "volcano" : top.id;
    out.page = TK.pageOf(out.page);
    return out;
  };
})(typeof window !== "undefined" ? window : globalThis);
