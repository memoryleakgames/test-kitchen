/* The kitchen's engine. It knows about food, heat, touching and time. It knows no recipes, no tools and no screens.
 *
 * FOOD   a stack of parts, top part first. A part (batter, frosting) has a mix state and slices ("zones").
 * ZONE   grams of each kind of stuff, a temperature, and how it is built (set, brown, risen...).
 * RULE   TK.rule({ id, on, src, run }) one small reaction. It looks and asks; it never writes. All asks of one
 *        moment are gathered, shared out if there is not enough to go around, then applied together. So the
 *        order the rules are listed in never matters.
 * TOOL   TK.tool({ id, ... }) a surrounding: heat above and below, how fast it gets in, and motion.
 *
 * Same steps in, same food out, on every device: fixed ticks, and only + - * / and sqrt (Math.exp may differ).
 */
(function (root) {
  "use strict";
  var TK = (root.TK = root.TK || {});
  TK.RULES_VERSION = 6; // raise when a change to the rules changes any food

  var STUFF = ["water", "fat", "sugar", "starch", "protein", "egg", "gel", "salt", "acid", "soda", "powder", "gas", "alkali", "rest", "gone", "juice", "frozen"]; // juice: water locked inside whole fruit or a kernel. frozen: ice
  var IX = {}; STUFF.forEach(function (k, i) { IX[k] = i; });
  var NS = STUFF.length;
  TK.STUFF = STUFF;
  TK.IX = IX;

  function cl(x, a, b) { if (a === undefined) { a = 0; b = 1; } return x < a ? a : x > b ? b : x; }
  function exp(x) { if (x < -40) return 0; var y = 1 + x / 4096; for (var i = 0; i < 12; i++) y *= y; return y; }
  TK.cl = cl;
  TK.exp = exp;

  // ---- registries
  TK.rules = []; TK.tools = {}; TK.pans = {}; TK.foods = {}; TK.flavors = [];
  TK.rule = function (r) { if (TK.rules.some(function (q) { return q.id === r.id; })) throw new Error("rule twice: " + r.id); TK.rules.push(r); };
  TK.tool = function (t) { TK.tools[t.id] = t; };

  // ---- asking and sharing
  var from = [], to = [], amt = [], grp = [], nM = 0, group = 0, want = new Float64Array(NS), nudK = [], nudV = [], nN = 0;
  var ask = {
    // turn grams of one stuff into another. Mass can't appear or vanish, because this is the only way to change it.
    move: function (a, b, g) { if (g > 0) { from[nM] = IX[a]; to[nM] = IX[b]; amt[nM] = g; grp[nM++] = group; } },
    // change a number that isn't grams (temperature, how set, how brown)
    nudge: function (k, v) { if (v) { nudK[nN] = k; nudV[nN++] = v; } }
  };
  var scale = [];
  function settle(z) {
    var i, s = z.s;
    if (nM) {
      want.fill(0);
      for (i = 0; i < nM; i++) want[from[i]] += amt[i];
      for (i = 0; i <= group; i++) scale[i] = 1;
      for (i = 0; i < nM; i++) { var f = from[i]; if (want[f] > s[f]) scale[grp[i]] = Math.min(scale[grp[i]], s[f] / want[f]); }
      for (i = 0; i < nM; i++) { var g = amt[i] * scale[grp[i]]; s[from[i]] -= g; s[to[i]] += g; }
    }
    for (i = 0; i < nN; i++) z[nudK[i]] += nudV[i];
    nM = nN = 0;
  }

  // ---- food
  var ZERO = { T: 70, top: 70, eggSet: 0, starchSet: 0, set: 0, brown: 0, rise: 0, fall: 0, melt: 0, face: 0, under: 0 };
  TK.zoneState = ZERO; // a new rule file may add its own number here
  function newZone() { var z = { s: new Float64Array(NS), d: 0, g0: 0 }; for (var k in ZERO) z[k] = ZERO[k]; return z; }
  TK.mixState = { even: 0, gluten: 0, foam: 0, whip: 0, cream: 0, lost: 0, crush: 0, air: 0, rest: 0, ferm: 0 }; // the same, for the whole bowl
  function newPart(id) {
    return { id: id, items: {}, m: TK.measure({}), mix: Object.assign({}, TK.mixState), toast: {}, zones: [newZone()], pan: null, h: 0, h0: 0, spread: 1, area: 1, puff: 0, soak: 0, stew: 0, lined: null, wrapped: 0 };
  }
  // what a pile of ingredients adds up to, before anything happens to it
  TK.measure = function (items) {
    var m = { g: 0, n: 0, white: 0, cream: 0, whole: 0 }, k, q;
    for (q = 0; q < NS; q++) m[STUFF[q]] = 0;
    TK.flavors.forEach(function (f) { m[f] = 0; });
    for (k in items) {
      var n = items[k], F = TK.foods[k];
      m.n += n;
      for (q in F.has) m[q] += F.has[q] * n;
      for (q in F.taste) m[q] += F.taste[q] * n;
      m.g += F.g * n;
    }
    m.water += m.frozen; // ice counts as water: it will be, soon enough
    TK.derive(m);
    return m;
  };
  TK.derive = function () {}; // the baking rules fill this in
  TK.toasts = function () { return true; }; // and the stove rules this: can it brown in a hot pan, in this company?

  function add(p, id, n) {
    var F = TK.foods[id], z = p.zones[0], g0 = p.m.g;
    p.items[id] = (p.items[id] || 0) + n;
    for (var k in F.has) z.s[IX[k]] += F.has[k] * n;
    p.m = TK.measure(p.items);
    p.mix.even *= g0 / p.m.g; // new stuff arrives unmixed
  }

  // cut a bowl of batter into slices for a pan: thin skins top and bottom, thicker toward the middle
  function pour(p, panId, topping) {
    var pan = TK.pans[panId], h = pan.height(p), n = topping ? 3 : 7, bowl = p.zones[0];
    var skin = Math.min(0.12, h * 0.12), w = topping ? [1, 2, 1] : [0, 1, 2, 2.4, 2, 1, 0], sum = 0, i, zs = [];
    w.forEach(function (v) { sum += v; });
    p.pan = panId; p.h0 = h; p.spread = pan.spread ? pan.spread(p) : 1; p.zones = zs;
    var hh = TK.height(p);
    for (i = 0; i < n; i++) {
      var z = newZone(), part = topping ? w[i] / sum : (w[i] ? (w[i] / sum) * (1 - 2 * skin / h) : skin / h);
      for (var q = 0; q < NS; q++) z.s[q] = bowl.s[q] * part;
      z.T = z.top = bowl.T; z.d = part; z.g0 = p.m.g * part; zs.push(z);
    }
    p.density = 0.95 * (pan.body ? pan.body(p) : 1); // grams per cubic cm of the unrisen food
    p.h = hh;
  }
  TK.height = function (p) { var pan = TK.pans[p.pan]; return pan && pan.spread ? (p.h0 / Math.sqrt(p.spread)) * 1.12 : p.h0; };

  // ---- one tick of time
  var K = 0.125, C = 1.55; // batter: J per min cm F, and J per gram F. See content/sources.md
  TK.HEAT = { C: C, LATENT: 2260 };
  var a = [], b = [], c = [], d = [], R = [];
  function heat(parts, env, dt) { // solved all at once (implicit), so thin slices can't blow up at any tick size
    var zs = [], mc = [], i, n;
    parts.forEach(function (p) {
      p.h = TK.height(p);
      p.zones.forEach(function (z) { zs.push(z); mc.push(C * z.d * p.h * p.density);
        R[zs.length - 1] = (z.d * p.h) / 2 / (K * (0.15 + 0.85 * cl((z.s[0] + z.s[IX.juice]) / z.g0 / 0.15))); }); // half a slice's resistance: a dried crust insulates
    });
    n = zs.length;
    var g = env.air, under = env.pan === undefined ? g : env.pan;
    for (i = 0; i < n; i++) {
      var up = i ? 1 / (R[i - 1] + R[i]) : 1 / (1 / g + R[i]), dn = i < n - 1 ? 1 / (R[i] + R[i + 1]) : 1 / (1 / under + R[i]), M = mc[i] / dt;
      a[i] = i ? -up : 0; c[i] = i < n - 1 ? -dn : 0; b[i] = M + up + dn;
      d[i] = M * zs[i].T + (i ? 0 : up * env.above) + (i < n - 1 ? 0 : dn * env.below);
    }
    for (i = 1; i < n; i++) { var w = a[i] / b[i - 1]; b[i] -= w * c[i - 1]; d[i] -= w * d[i - 1]; }
    for (i = n - 1; i >= 0; i--) zs[i].T = (d[i] - (i < n - 1 ? c[i] * zs[i + 1].T : 0)) / b[i];
    zs[0].face = (zs[0].T / R[0] + g * env.above) / (1 / R[0] + g); // the very outside is hotter than its slice
    zs[n - 1].under = (zs[n - 1].T / R[n - 1] + under * env.below) / (1 / R[n - 1] + under);
  }
  function tick(parts, env, dt, rules) {
    var i, j, k, p, z;
    if (!env.stir && !env.rest) { heat(parts, env, dt); if (env.churn) parts.forEach(level); }
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      for (j = 0; j < rules.part.length; j++) rules.part[j].run(p.mix, p, env, dt, ask);
      for (k = 0; k < nN; k++) { if (nudK[k] in p.mix) p.mix[nudK[k]] += nudV[k]; else p[nudK[k]] += nudV[k]; }
      nN = nM = 0;
      for (k = 0; k < p.zones.length; k++) {
        z = p.zones[k];
        for (group = 0; group < rules.zone.length; group++) rules.zone[group].run(z, p, env, dt, ask);
        group--; settle(z); group = 0;
        if (z.T > z.top) z.top = z.T;
      }
      if (i) for (j = 0; j < rules.touch.length; j++) rules.touch[j].run(parts[i - 1], p, env, dt);
    }
  }
  function level(p) { // a boiling liquid mixes itself, so it is the same temperature all the way through
    var t = 0, g = 0; p.zones.forEach(function (z) { t += z.T * z.g0; g += z.g0; });
    p.zones.forEach(function (z) { z.T = t / g; });
  }
  function sorted(list) { var r = { part: [], zone: [], touch: [] }; list.forEach(function (q) { r[q.on].push(q); }); return r; }

  // ---- a cooking session: steps in, food out
  var SEC = 0.25;      // one second of holding the mixer is a quarter minute of kitchen time
  TK.MIX_TICK = 0.05;  // seconds
  TK.Session = function (opt) {
    opt = opt || {};
    this.rules = sorted(opt.rules || TK.rules);
    this.bowls = { main: newPart("main") }; this.at = "main"; this.food = []; this.steps = []; this.diary = []; this.minutes = 0;
  };
  var S = TK.Session.prototype;
  S.bowl = function () { return this.bowls[this.at]; };
  S.note = function (what, info) { this.diary.push({ t: this.minutes, what: what, info: info }); };
  S.mixTick = function (speed) {
    var p = this.bowl(), was = TK.stage ? TK.stage(p) : null;
    tick([p], { stir: speed === "fast" || speed === "mash" ? 2 : 1, mortar: speed === "mash" || speed === "crush" ? 1 : 0, sec: TK.MIX_TICK, tool: "mixer" }, TK.MIX_TICK * SEC, this.rules);
    var now = TK.stage ? TK.stage(p) : null;
    if (now !== was) this.note("stage", now);
  };
  // onTick(minutesSoFar) is for the screen; the rules never see it
  S.run = function (st, onTick) {
    var p = this.bowl(), i, n;
    this.steps.push(st);
    switch (st.do) {
      case "bowl": this.at = st.id; if (!this.bowls[st.id]) this.bowls[st.id] = newPart(st.id); break;
      case "add": add(p, st.what, st.n || 1); this.note("add", st.what); break;
      case "mix":
        if (!p.m.g) break;
        if (st.until) { for (i = 0; i < 600 && !TK.reached(p, st.until); i++) this.mixTick(st.speed); }
        else for (i = 0; i < st.ticks; i++) this.mixTick(st.speed);
        break;
      case "rest": // the bowl waits on the counter
        if (!p.m.g || !(st.min > 0)) break;
        n = Math.ceil(st.min / 10); for (i = 0; i < n; i++) tick([p], { rest: 1, tool: "counter" }, st.min / n, this.rules);
        this.note("rest", st.min); break;
      case "toast": // everything in the bowl goes into a hot dry pan for a while, then back. What is added later isn't toasted
        for (i in p.items) if (TK.toasts(p.m, i)) p.toast[i] = (p.toast[i] || 0) + (st.min || 1);
        this.note("toast", st.min); break;
      case "line": // melted sugar leaves the bowl and coats the bottom of the pan. The custard goes on top of it, not into it
        n = p.items.sugar || 0; if (!n || !p.toast.sugar || Object.keys(p.items).length > 1) break;
        this.bowls[this.at] = newPart(p.id); this.bowls[this.at].lined = { n: n, toast: p.toast.sugar }; this.note("line", n); break;
      case "wrap": if (this.food.length) { this.food[this.food.length - 1].wrapped = st.n; this.note("wrap", st.n); } break;
      case "flip": this.food.forEach(function (q) { q.zones.reverse(); q.zones.forEach(function (z) { z.face = z.under = 0; }); }); this.note("flip"); break;
      case "pan": if (p.m.g) { pour(p, st.pan, false); this.food.push(p); delete this.bowls[this.at]; this.note("pan", st.pan); } break;
      case "top": if (p.m.g) { p.top = true; pour(p, "top", true); this.food.unshift(p); delete this.bowls[this.at]; this.note("top", p.id); } break;
      case "cook": {
        var tool = TK.tools[st.tool], pan = this.food.length ? TK.pans[this.food[this.food.length - 1].pan] : null, dt = st.min > 0 ? st.min / Math.ceil(st.min / 0.5) : 0;
        if (!this.food.length || !st.min) break;
        var env = tool.env(st, pan); env.tool = st.tool; n = Math.round(st.min / dt);
        this.note("cook", st.tool);
        for (i = 0; i < n; i++) { tick(this.food, env, dt, this.rules); this.minutes += dt; if (onTick) onTick(this, i / n); }
        break;
      }
      default: throw new Error("unknown step: " + st.do);
    }
    return this;
  };
  TK.cook = function (steps, opt) { var s = new TK.Session(opt); for (var i = 0; i < steps.length; i++) s.run(steps[i]); return s; };
  TK.mass = function (parts) { var t = 0; parts.forEach(function (p) { p.zones.forEach(function (z) { for (var i = 0; i < NS; i++) t += z.s[i]; }); }); return t; };

  if (typeof module !== "undefined") module.exports = TK;
})(typeof window !== "undefined" ? window : globalThis);
