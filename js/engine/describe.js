/* The only thing the drawing code gets to see. No ingredient ids, no names, no scores: just how the food looks.
 * So a new art style replaces js/ui/draw.js and nothing else.
 */
(function (root) {
  var TK = root.TK, cl = TK.cl;
  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function mix(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * cl(t); }); }
  TK.mixColor = mix;
  TK.colorOf = function (items) {
    var t = [0, 0, 0], w = 0;
    var dyes = TK.dyeColor(items);
    for (var k in items) { var F = TK.foods[k], q = items[k] * F.g * (F.tint === undefined ? 1 : F.tint); (F.dye ? dyes : hex(F.color)).forEach(function (v, i) { t[i] += v * q; }); w += q; }
    return w ? t.map(function (v) { return v / w; }) : [240, 225, 190];
  };
  var TOAST = [[0.35, [226, 170, 92]], [1.3, [176, 104, 42]], [2.6, [92, 48, 22]], [5, [30, 22, 20]]];
  function toast(c, b) { // browning only ever darkens
    var from = 0, was = c, out = TOAST[3][1];
    for (var i = 0; i < 4; i++) { if (b < TOAST[i][0]) { out = mix(was, TOAST[i][1], (b - from) / (TOAST[i][0] - from)); break; } from = TOAST[i][0]; was = TOAST[i][1]; }
    // something already dark, like cocoa batter, keeps its own color and only gets a little darker
    function light(q) { return (q[0] + q[1] + q[2]) / 3; }
    var own = cl((light(out) - light(c) + 25) / 40), low = mix(c, [52, 24, 12], b / 7);
    return out.map(function (v, j) { return Math.min(v, c[j]) * (1 - own) + low[j] * own; });
  }
  TK.toast = toast;
  function pieces(items, heat, all, toasted) { // the bits you can still recognize
    var out = [];
    for (var k in items) { var F = TK.foods[k]; if (!F.chunk) continue; var brown = all + Math.min(3, (toasted && toasted[k] || 0) * 0.22), soft = F.taste.goo || F.taste.choc; out.push({ shape: k === "sardine" ? "fish" : k === "puffs" ? "stick" : k === "mallow" ? "pillow" : F.shape ? F.shape : k === "gummy" ? "bear" : "drop", n: items[k], color: F.taste.goo || F.taste.cheese ? toast(hex(F.chunk), brown * 0.8) : mix(hex(F.chunk), [30, 22, 20], brown / 9), heat: heat, melt: soft ? cl((heat - 120) / 90) : 0, brown: brown }); }
    return out;
  }
  // judged is left out while it is still cooking
  TK.describe = function (session, judged) {
    var M = judged ? judged.M : TK.gaugeAll(session), p = M.part, m = M.m, base = TK.colorOf(p.items), dry = M.sticky < 10, zs = p.zones, mid = zs[zs.length >> 1];
    var form = "solid";
    if (!M.heated && M.whip >= 1.5 && M.cream > 0.5) form = "butter";
    else if (!M.heated && M.whip >= 0.55 && M.cream > 0.5) form = "swirl";
    else if (M.dusty) form = "powder";
    else if (M.fat > 0.55 && M.starch < 0.2 && M.heated) form = "pool";
    else if (!M.sheet && (M.sugar + M.gel > 0.62 && M.starch < 0.12 && M.egg < 0.03)) form = "pool";
    else if (!M.sheet && M.water > 0.55 && M.str < 0.24) form = "pool";
    else if (!M.sheet && dry) form = "pool";
    var color = base;
    if (form === "butter") color = [255, 221, 105];
    else if (M.fat > 0.55 && form === "pool") color = mix([255, 226, 110], [190, 120, 30], M.brown / 2);
    else if (M.sugar > 0.62 && form === "pool" && !M.goo) color = mix(mix([255, 255, 255], [232, 146, 30], cl((M.core - 240) / 90)), [40, 16, 10], cl((M.core - 360) / 60));
    var out = {
      dish: judged ? judged.name : "", form: form, sheet: !!M.sheet, h: M.h, lift: M.lift, fall: M.fall, spread: M.spread, seed: 1 + Math.round(m.g),
      top: form === "solid" || form === "powder" ? toast(color, M.brownTop) : toast(color, form === "pool" && M.sugar > 0.62 ? 0 : M.brown), bottom: toast(color, M.brownBottom), inside: mix(toast(color, mid.brown), [44, 30, 26], 0.88 * cl((M.brown - 4) / 1.5)), wetColor: mix(base, [205, 140, 50], 0.4),
      crust: cl(M.brown) * 0.12 + cl((M.brown - 2) / 3) * 0.35, bubbles: M.dense ? 0.12 : cl(M.gas / 2.2 + 0.12), raw: M.heated || form !== "swirl" ? 1 - M.set : 0,
      slices: zs.map(function (z) { return { d: z.d || 1, set: TK.setOf(z, p), brown: z.brown }; }),
      tunnels: M.m.stretch && M.gluten > 0.9 && M.sugar > 0.09 ? 1 : 0, lumps: M.wetFlour ? cl((0.75 - M.even) / 0.75) : 0, cracks: M.set > 0.75 && (M.str > 0.55 || M.lift > 1.6) && !M.ice ? 1 : 0,
      simmer: cl((M.coreNow - 150) / 60), boiledOff: M.lost, smoke: M.brown > 3 ? 1 : 0, over: M.volcano ? cl((cl((M.coreNow - 90) / 95) - 0.6) / 0.4) : 0, volcano: !!M.volcano, frost: M.ice || 0, blobs: M.goo && M.water < 0.6 && form === "pool" && !M.ice ? 1 : 0,
      round: p.pan === "cake" ? 1 : 0, // the cake pan is round. A loaf pan is not
      pieces: pieces(p.items, M.core, M.brown, p.toast), hot: M.coreNow
    };
    TK.looks.forEach(function (f) { f(M, out); });
    return out;
  };
  TK.looks = []; // a food pack adds its own shapes here: f(measures, look) may change the look
  // corn flours made for dough soak up far more water than wheat before they go runny
  TK.thirsty = function (items) { return (items.masa || 0) + (items.arepa || 0) > (items.flour || 0) + (items.whole || 0); };
  // the bowl, while mixing
  TK.describeBowl = function (p) {
    var m = p.m, x = p.mix, foam = m.foamCap && m.starch < 60 ? x.foam * cl(m.foamy * 1.6) : 0, whip = m.creamy > 0.5 ? Math.min(1, x.whip) : 0, gas = p.zones[0].s[TK.IX.gas];
    var specks = []; for (var k in p.items) specks.push({ n: p.items[k], color: TK.foods[k].color, wet: !!TK.foods[k].wet, chunk: TK.foods[k].chunk || null, long: k === "sardine" });
    return { g: m.g, crush: x.crush, even: x.even, stiff: m.starch > 20 ? cl(((TK.thirsty(p.items) ? 2.2 : 1.35) - m.water / m.dry) / 0.2) : 0, bits: pieces(p.items, 70, 0, p.toast), dry: m.water + m.fat < 0.3 * m.g ? 1 : 0, full: cl((m.g * (1 + 1.5 * Math.min(1, foam) + 0.8 * whip)) / 1500), color: mix(TK.colorOf(p.items), [255, 253, 244], cl(Math.max(foam, whip)) * 0.75), even: x.even, airy: cl(Math.max(foam, whip)), broken: (x.foam > 1.2 && foam > 0.3) || (whip && x.whip > 1.3) ? 1 : 0,
      peak: whip ? cl((x.whip - 0.35) / 0.55) : cl((x.foam - 0.25) / 0.6), stretchy: m.stretch && x.gluten > 0.75 ? 1 : 0, fizz: gas, dusty: m.starch > 20 && x.even < 0.5 ? 1 : 0, splashy: m.water > 40 && x.even < 0.95 ? 1 : 0, specks: specks };
  };
})(typeof window !== "undefined" ? window : globalThis);
