/* Decorating: what happens to frosting, drizzle and toppings after the food comes out.
 * It keeps no score. The dish is judged on its own, and the topping gets its own remarks (see content/deco.js).
 *
 * A plan may carry deco: { at, s, t }, plus l and flat for stacked layers (see stack.js)
 *   at  minutes the food has cooled on the counter so far
 *   s   strokes, in the order they went on: { k: "frosting"|"drizzle", c: icing id, t: minutes cooled when it went on, p: [x, y, x, y...] }
 *   t   toppings: { i: topping id, x, y, t, c: icing id, r: 1 if it rolled off }
 * x is in the drawing's own units from the middle of the dish. y is 0 at the bottom of the front and 1 at the very top,
 * so a decoration still fits after the same cake rises a bit more.
 */
(function (root) {
  var TK = root.TK, cl = TK.cl, STEP = 30, LAST = 180; // three hours brings any cake down to room temperature, even a deep one
  // both are made in a bowl by the same rules as everything else. bad: how melted it can get before it is ruined
  TK.coats = {
    frosting: { name: "Frosting", bad: 0.2, steps: [{ do: "add", what: "butter", n: 2 }, { do: "add", what: "sugar", n: 2 }, { do: "mix", speed: "fast", until: "m3" }] },
    drizzle: { name: "Drizzle", bad: 0.6, steps: [{ do: "add", what: "sugar", n: 3 }, { do: "add", what: "milk", n: 1 }, { do: "mix", speed: "slow", until: "m3" }] }
  };
  TK.coolStep = STEP; TK.coolest = LAST;
  function cooled(plan, at) { var s = TK.make({ steps: plan.steps, o: plan.o }); if (at) s.run({ do: "cook", tool: "counter", min: at }); return s; }
  function base(s) { return s.food[s.food.length - 1]; }

  /* How it went on after this many minutes of cooling: T is how warm the top of the food was, melt runs from 0 to 1.
   * plan.steps never changes while decorating, so the answers are kept until it does. */
  var key = "", kept = {};
  TK.coatOn = function (plan, kind, at) {
    var k = JSON.stringify([plan.steps, plan.o]), id = kind + at; if (k !== key) { key = k; kept = {}; }
    if (kept[id]) return kept[id];
    var s = cooled(plan, at), T = base(s).zones[0].T, m = 0;
    s.run({ do: "bowl", id: "coat" }); (TK.coats[kind] || TK.fillings[kind]).steps.forEach(function (q) { s.run(q); });
    s.run({ do: "top" }); s.run({ do: "cook", tool: "counter", min: 15 });
    s.food[0].zones.forEach(function (z) { m += z.melt * z.d; });
    return (kept[id] = { T: T, melt: cl(m) });
  };
  TK.topHeat = function (plan, at) { return TK.coatOn(plan, "frosting", at).T; };

  // what the drawing gets: the same strokes and toppings, each with how melted it is
  TK.dress = function (plan) {
    var d = plan.deco; if (!d || !(d.s.length + d.t.length)) return null;
    return {
      s: d.s.map(function (q) { return { k: q.k, color: TK.icings[q.c].color, m: TK.coatOn(plan, q.k, q.t).melt, p: q.p }; }),
      t: d.t.map(function (q) { var F = TK.toppings[q.i]; return { i: q.i, shape: F.shape, color: q.i === "dollop" ? TK.icings[q.c].color : F.color, x: q.x, y: q.y, r: q.r ? 1 : 0, m: F.melts ? TK.coatOn(plan, "frosting", q.t).melt : 0 }; })
    };
  };
  // the same thing in numbers, for the tasters and the dares
  TK.decoFacts = function (plan, look) {
    var d = plan.deco, k = TK.stackOf(plan, look); if (k && k.n < 2) k = null; if (!d || !k && !(d.s.length + d.t.length)) return null;
    var f = { layers: k ? k.n : 1, lean: k ? Math.abs(k.lean) : 0, bump: k ? k.bump : 0, warm: k ? k.warm : 0, out: 0, fill: {}, dish: look.dish || "", frosting: 0, drizzle: 0, melt: 0, run: 0, n: d.t.length, rolled: 0, has: {}, T: 0, sunk: look.form === "pool" && !look.blobs && !look.frost ? 1 : 0 };
    d.s.forEach(function (q) { var h = TK.coatOn(plan, q.k, q.t); f[q.k] += q.p.length / 2; if (q.k === "frosting") f.melt = Math.max(f.melt, h.melt); else f.run = Math.max(f.run, h.melt); if (h.T > f.T) f.T = h.T; });
    if (k) k.gaps.forEach(function (g) { f.out = Math.max(f.out, g.out); f.fill[g.i] = 1; });
    d.t.forEach(function (q) { f.has[q.i] = (f.has[q.i] || 0) + 1; if (q.r) f.rolled++; });
    f.melted = f.frosting > 0 && f.melt > TK.coats.frosting.bad; f.ran = f.drizzle > 0 && f.run > TK.coats.drizzle.bad;
    return f;
  };

  /* A neat coat, for people who would rather not draw one. shape: { kind: "slab"|"sheet"|"blob", tall, front, cookies }
   * tall: units from the plate to the top. front: how far up the front edge is, from 0 to 1 */
  TK.neat = function (kind, shape) {
    var p = [], out = [], i, f = shape.front || 0.55, T = shape.tall;
    function put(x, y) { p.push(x, y); }
    if (shape.kind === "sheet") {
      shape.cookies.forEach(function (q) { p = [];
        if (kind === "frosting") for (i = 0; i <= 14; i++) { var r = 0.3 + 1.9 * i / 14, a = i * 0.95; put(q[0] + r * Math.cos(a), (q[1] + r * 0.36 * Math.sin(a)) / T); }
        else for (i = 0; i <= 8; i++) put(q[0] - 3 + 6 * i / 8, (q[1] + (i % 2 ? 0.95 : -0.95)) / T);
        out.push(p); });
      return out;
    }
    if (shape.kind === "blob") { for (i = 0; i <= 10; i++) put((kind === "frosting" ? 5 : 6.5) * (i / 5 - 1), 0.5 + (i % 2 ? 0.2 : -0.14)); return [p]; }
    if (kind === "drizzle") { for (i = 0; i <= 16; i++) { var dx = (shape.ring ? 7.9 : 8.8) * (i / 8 - 1), bend = shape.ring ? Math.sqrt(Math.max(0, 1 - Math.pow(dx / 9.6, 2))) : 0; put(dx, shape.ring ? (i % 2 ? shape.ring.rim + shape.ring.up * 0.6 + shape.ring.bow * 0.3 * bend : shape.ring.rim * (0.5 + 0.2 * ((i / 2) % 2)) - shape.ring.bow * bend) / T : i % 2 ? 0.95 : f * (0.62 + 0.16 * ((i / 2) % 2))); } return [p]; }
    if (shape.ring) { // a round cake: passes along the top from the back to the front, then around the side from the rim down
      var o = shape.ring, w0 = o.hw, down = Math.max(2, Math.ceil((o.rim - 1.2) / 2.1) + 1), k; function curve(u) { return Math.sqrt(Math.max(0, 1 - u * u)); }
      [0.98, 0.6, 0.2, -0.2, -0.55, -0.86].forEach(function (v, row) { var wide = w0 * Math.sqrt(1 - v * v * 0.8); p = []; for (i = 0; i <= 14; i++) { var x = (row % 2 ? -1 : 1) * (-wide + 2 * wide * i / 14), u = x / 9.6; put(x, (o.rim + o.up * Math.max(0, 1 - u * u - v * v) + o.bow * v * curve(u)) / T); } out.push(p); });
      for (k = 0; k < down; k++) { p = []; for (i = 0; i <= 18; i++) { var a = (k % 2 ? 1 : -1) * Math.cos(Math.PI * i / 18); put(w0 * a, (o.rim - 0.35 - (o.rim - 1.2) * k / (down - 1) - o.bow * curve(a * w0 / 9.6)) / T); } out.push(p); }
      return out;
    }
    var side = f * T, many = Math.max(1, Math.ceil((side - 1.8) / 2.1)), rows = [f + (1 - f) * 0.9, f + (1 - f) * 0.6, f + (1 - f) * 0.22]; // the top, and then the side from its edge down
    for (i = 0; i <= many; i++) rows.push((side - 0.4 - Math.max(0, side - 1.5) * i / many) / T);
    rows.forEach(function (y, row) {
      var w = row ? 9.35 : 8.5; p = [];
      for (i = 0; i <= 12; i++) put((row % 2 ? -1 : 1) * (-w + 2 * w * i / 12), y); out.push(p);
    });
    return out;
  };

  TK.decked = function (d) { return d ? d.s.length + d.t.length + (d.l || []).length + (d.flat ? 1 : 0) : 0; }; // how much is on it
  // keeps only what this version knows, so an old or edited save can't break the kitchen
  TK.safeDeco = function (d) {
    if (!d || !Array.isArray(d.s) || !Array.isArray(d.t)) return null;
    function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
    function num(v, a) { return typeof v === "number" && v >= -a && v <= a; }
    function at(v) { return Math.min(LAST, Math.max(0, Math.round((+v || 0) / STEP) * STEP)); }
    var l = Array.isArray(d.l) ? d.l.filter(function (q) { return q && has(TK.fillings, q.i); }).slice(0, TK.mostLayers - 1).map(function (q) { return { i: q.i, c: has(TK.icings, q.c) ? q.c : "vanilla", t: at(q.t) }; }) : [];
    return { at: at(d.at), l: l, flat: d.flat ? 1 : 0,
      s: d.s.filter(function (q) { return q && has(TK.coats, q.k) && has(TK.icings, q.c) && Array.isArray(q.p) && q.p.length > 1 && q.p.length <= 400 && q.p.length % 2 === 0 && q.p.every(function (v) { return num(v, 20); }); }).slice(0, 60).map(function (q) { return { k: q.k, c: q.c, t: at(q.t), p: q.p }; }),
      t: d.t.filter(function (q) { return q && has(TK.toppings, q.i) && num(q.x, 20) && num(q.y, 20); }).slice(0, 90).map(function (q) { return { i: q.i, c: has(TK.icings, q.c) ? q.c : "vanilla", x: q.x, y: q.y, t: at(q.t), r: q.r ? 1 : 0 }; }) };
  };
})(typeof window !== "undefined" ? window : globalThis);
