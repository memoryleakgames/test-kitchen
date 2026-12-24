/* node tools/check.js          everything (about 10 seconds). Must exit 0.
 * node tools/check.js cases    only the parts named: cases batches names packs random engine coach saves
 * node tools/check.js golden   after a rules change on purpose: raise TK.RULES_VERSION, then store the new results
 */
var fs = require("fs"), path = require("path"), TK = require("./load.js"), C = require("./cases.js");
TK.collectHeats();
var args = process.argv.slice(2), bad = 0, GOLD = path.join(__dirname, "golden.json"), verbose = args.indexOf("-v") >= 0;
args = args.filter(function (a) { return a !== "-v"; });
function on(k) { return !args.length || args.indexOf(k) >= 0; }
function ok(yes, what) { if (!yes) { bad++; console.log("BAD  " + what); } else if (verbose) console.log("ok   " + what); return yes; }
function done(what) { console.log("     " + what); }
var seed = 7; function rnd() { return (seed = (seed * 16807) % 2147483647) / 2147483647; }
function pick(l) { return l[(rnd() * l.length) | 0]; }
function plan(r, pan, heat, min, mix) { return { steps: C.adds(r).concat(mix || C.WELL), o: { pan: pan, heat: heat, min: min } }; }
function flat(food) { var o = []; food.forEach(function (p) { p.zones.forEach(function (z) { for (var k in TK.zoneState) o.push(z[k]); z.s.forEach(function (v) { o.push(v); }); }); }); return o; }
function apart(a, b) { a = flat(a); b = flat(b); return Math.max.apply(null, a.map(function (v, i) { return Math.abs(v - b[i]); })); }

var list = C.list(TK), results = {};
if (on("cases") || on("golden")) {
  list.forEach(function (c) {
    var j = TK.judge(TK.cook(c.steps)); results[c.name] = [j.name, j.score];
    ok(new RegExp("^(" + c.kind + ")$").test(TK.pageOf(j.name)) && (c.lo == null || j.score >= c.lo) && (c.hi == null || j.score <= c.hi) &&
      (!c.fault || j.faults.some(function (f) { return f.cost > 8 && new RegExp("^(" + c.fault + ")$").test(f.id); })),
      c.name + ": " + j.name + " " + j.score + " (" + j.faults.map(function (f) { return f.id + " " + Math.round(f.cost); }).join(", ") + ")");
  });
  done(list.length + " known recipes");
  if (args.indexOf("golden") >= 0) { fs.writeFileSync(GOLD, JSON.stringify({ rules: TK.RULES_VERSION, results: results }, null, 1) + "\n"); done("golden results stored"); }
  else {
    var G = JSON.parse(fs.readFileSync(GOLD, "utf8")), moved = Object.keys(results).filter(function (k) { return JSON.stringify(G.results[k]) !== JSON.stringify(results[k]); });
    ok(!moved.length && G.rules === TK.RULES_VERSION, "results moved since they were stored: " + moved.join(", ") + ". If that was on purpose, raise RULES_VERSION and run: node tools/check.js golden");
  }
}
if (on("names")) {
  var n = 0;
  TK.results.forEach(function (r) {
    ok(TK.words[r.id], r.id + " has words");
    r.ex.forEach(function (e) {
      n++; var h = typeof e[2] === "string" ? e[2] : { 250: "low", 350: "medium", 500: "inferno" }[e[2]], j = TK.judge(TK.make(plan(e[0], e[1], h, e[3])));
      ok(j.name === r.id, "example for " + r.id + " " + JSON.stringify(e) + " came out as " + j.name);
    });
  });
  TK.faults.forEach(function (f) { ok(TK.words[f.id], f.id + " has words"); });
  Object.keys(TK.foods).forEach(function (f) { ok(TK.pip[f], f + " has a helper line"); });
  var pages = Object.keys(TK.words).filter(function (k) { return TK.pageOf(k) === k; });
  pages.forEach(function (k) { ok(TK.petra[k] && TK.petra[k].split(" ").length <= 13, k + " has a short line for Petra"); ok(TK.hints[k], k + " has an album hint"); });
  Object.keys(TK.variants).forEach(function (k) { ok(TK.words[k], "variants for a real page: " + k); Object.keys(TK.variants[k]).forEach(function (f) { ok(TK.foods[f], "variant of " + k + " uses a real ingredient: " + f); }); });
  TK.dares.forEach(function (d) { var s = TK.make(d.ex), j = TK.judge(s); ok(d.win(j.M, j, TK.totals(d.ex.steps), TK.decoFacts(d.ex, TK.describe(s, j))), "the example wins its own dare: " + d.id + " came out as " + j.page + " " + j.score); });
  // the ribbon: a full bar only for a dare that is won, always with something to say, and less for a cake that never tried
  TK.dares.forEach(function (d) {
    ok(TK.near[d.id], "the ribbon can judge the dare " + d.id);
    function look(p) { var s = TK.make(p), j = TK.judge(s), r = TK.totals(p.steps), f = TK.decoFacts(p, TK.describe(s, j)); return { won: d.win(j.M, j, r, f), n: TK.nearDare(d.id, j.M, j, r, f) }; }
    var tries = [{ steps: C.adds({ flour: 1 }), o: { pan: "cake", heat: "medium", min: 0 } }, plan({ flour: 2, sugar: 2, butter: 2, egg: 2, milk: 2, powder: 2 }, "cake", "medium", 30), { steps: d.ex.steps, o: Object.assign({}, d.ex.o, { min: 0 }) }, { steps: d.ex.steps.filter(function (s) { return s.do === "add"; }), o: d.ex.o }, d.ex].map(look);
    ok(tries[4].n[0] === 1, d.id + " fills the bar when it is won");
    ok(tries[0].n[0] < 0.45, d.id + " starts low for a bowl of flour: " + tries[0].n[0]);
    tries.forEach(function (t, i) { ok(t.won ? t.n[0] === 1 : t.n[0] >= 0.04 && t.n[0] <= 0.95 && t.n[1] && t.n[1].split(" ").length <= 17, d.id + " has a sensible hint for try " + i + ": " + t.n); });
  });
  done(n + " examples for " + TK.results.length + " names, " + TK.faults.length + " faults");
}
if (on("packs")) { // each pack recipe with one thing wrong must go wrong for that reason
  C.slips.forEach(function (c) {
    var q = TK.recipes.filter(function (r) { return r.id === c[0]; })[0], o = Object.assign({}, q.o, c[2]), s = JSON.parse(JSON.stringify(q.s));
    s = c[1](s) || s; var j = TK.judge(TK.cook(TK.recipeSteps({ s: s, o: o })));
    ok(new RegExp("^(" + c[3] + ")$").test(j.name) || j.faults.some(function (f) { return f.cost > 8 && f.id === c[3]; }), c[0] + " with a slip should show " + c[3] + ": " + j.name + " " + j.score + " (" + j.faults.map(function (f) { return f.id + " " + Math.round(f.cost); }).join(", ") + ")");
    if (c[4]) ok(j.score >= c[4], c[0] + " is still fine: " + j.score);
  });
  TK.recipes.forEach(function (q) { var o = TK.safePlan({ steps: TK.recipeSteps(q).filter(function (x) { return !/pan|cook|flip|wrap/.test(x.do); }), o: q.o }); ok(o && o.o.pan === q.o.pan && o.o.heat === q.o.heat && o.o.min === q.o.min, "the kitchen can set up " + q.name); });
  TK.recipes.forEach(function (q) { if (q.gross) return; var j = TK.judge(TK.make({ steps: TK.recipeSteps(q).filter(function (x) { return !/pan|cook|flip|wrap/.test(x.do); }), o: q.o })), f = j.faults.filter(function (f) { return f.cost > 2.5 && TK.shades[f.id]; }); ok(!f.length, q.name + " was followed exactly, so nothing should be marked down: " + f.map(function (f) { return f.id + " " + f.cost.toFixed(1); }).join(", ")); });
  TK.recipes.filter(function (q) { return q.gross; }).forEach(function (q) { var j = TK.judge(TK.cook(TK.recipeSteps(q))); ok(j.page === "humbug" && j.score < 65, q.name + " is meant to be awful"); });
  Object.keys(TK.humbug).forEach(function (k) { var it = {}; it[k] = 1; var j = TK.judge(TK.make(plan(C.plus(C.CAKE, it), "cake", "medium", 30))); ok(j.page === "humbug" && TK.pip[k] && TK.humbug[k].petra.split(" ").length <= 14, "one " + k + " is enough to make them dizzy"); });
  done(C.slips.length + " ways to slip up on a pack recipe");
}
if (on("batches") || on("cases")) { // any size of batch has a heat and a time that bakes it through.
  var sizes = 0; ["cake", "banana", "berry"].forEach(function (id) {
    var q = TK.recipes.filter(function (r) { return r.id === id; })[0], st = TK.recipeSteps(q).filter(function (s) { return s.do === "add" || s.do === "mix"; });
    [1, 1.4, 1.5, 2, 3, 5].forEach(function (k) {
      var best = 0; TK.heats.forEach(function (h) { if (h.tool === "oven" && best < 85) TK.times.forEach(function (m) { if (m > 15 && best < 85) best = Math.max(best, TK.judge(TK.make({ steps: st.map(function (s) { return s.do === "add" ? { do: "add", what: s.what, n: Math.round(s.n * k) || 1 } : s; }), o: { pan: "cake", heat: h.id, min: m } })).score); }); });
      sizes++; ok(best >= 85, id + " times " + k + " can be baked (best " + Math.round(best) + ")");
    }); });
  done(sizes + " batch sizes, all bakeable");
}
if (on("random")) {
  var K = Object.keys(TK.foods), N = 4000, seen = {}, worst = 0, why = 0;
  for (var i = 0; i < N; i++) {
    var steps = [], k = 1 + ((rnd() * 7) | 0), sum = 0;
    for (var q = 0; q < k; q++) { var f = K[(rnd() * K.length) | 0], c = 1 + ((rnd() * 4) | 0); steps.push({ do: "add", what: f, n: c }); sum += TK.foods[f].g * c; if (rnd() < 0.4) steps.push({ do: "mix", speed: pick(["slow", "fast", "crush", "mash"]), ticks: 1 + ((rnd() * 200) | 0) }); if (rnd() < 0.1) steps.push({ do: "rest", min: pick([30, 120, 720, 2880]) }); if (rnd() < 0.1) steps.push({ do: "toast", min: 1 + ((rnd() * 8) | 0) }); }
    var hot = pick(TK.heats).id, P = { steps: steps, o: { pan: pick(TK.pansFor(hot)), heat: hot, min: pick(TK.timesFor(hot)) } };
    var s = TK.make(P), j2 = TK.judge(s), fl = flat(s.food), label = JSON.stringify(P);
    if (fl.some(function (v) { return !isFinite(v) || v < -1e-9; }) || !isFinite(j2.score)) ok(false, "broken numbers: " + label);
    worst = Math.max(worst, Math.abs(TK.mass(s.food) - sum) / sum);
    if (!TK.words[j2.page]) ok(false, "no page for " + j2.page + ": " + label);
    if (j2.score < 65 && !j2.faults.length) { why++; }
    var d = TK.describe(s, j2); if (JSON.stringify(d).indexOf("null") >= 0 && /NaN/.test(String(d.h))) ok(false, "bad picture: " + label);
    seen[j2.name] = (seen[j2.name] || 0) + 1;
  }
  ok(worst < 1e-9, "nothing appears or vanishes (worst " + worst.toExponential(1) + ")"); ok(!why, why + " low scores with no reason");
  done(N + " random recipes: " + Object.keys(seen).sort(function (a, b) { return seen[b] - seen[a]; }).map(function (x) { return x + " " + seen[x]; }).join(", "));
}
if (on("deco")) {
  var DP = plan(C.CAKE, "cake", "medium", 30), melts = [0, 30, 60, 90].map(function (t) { return TK.coatOn(DP, "frosting", t).melt; }), full0 = JSON.stringify(TK.judge(TK.make(DP)).score);
  ok(melts[0] > 0.9 && melts[3] < 0.1 && melts[0] > melts[1] && melts[1] > melts[2] && melts[2] > melts[3], "frosting melts less the longer the cake cools: " + melts.join());
  ok(TK.coatOn(DP, "drizzle", 60).melt < TK.coats.drizzle.bad && TK.coatOn(DP, "frosting", 60).melt > TK.coats.frosting.bad, "drizzle copes with a warm cake and frosting doesn't");
  DP.deco = { at: 0, s: [{ k: "frosting", c: "choc", t: 0, p: [0, 0.5, 1, 0.5] }, { k: "glue", c: "choc", t: 0, p: [0, 0] }, { k: "drizzle", c: "constructor", t: 0, p: [0, 0] }, { k: "drizzle", c: "lemon", t: 7, p: [0, "x"] }], t: [{ i: "candle", x: 1, y: 0.6, t: 1e9 }, { i: "anvil", x: 0, y: 0, t: 0 }] };
  ok(JSON.stringify(TK.judge(TK.make(DP)).score) === full0, "decorating never changes the score");
  var SD = TK.safePlan(DP).deco; ok(SD.s.length === 1 && SD.t.length === 1 && SD.t[0].t === TK.coolest && TK.dress(TK.safePlan(DP)).s[0].m > 0.9, "a damaged save keeps only what it knows");
  TK.decoTalk.forEach(function (t) { ok(t.petra.split(" ").length <= 13 && t.rupert && t.grandma && t.title("An Actual Cake"), "words for " + t.id); });
  // stacking
  var CK = plan(C.CAKE, "cake", "medium", 30), cs = TK.make(CK), CL = TK.describe(cs, TK.judge(cs)), pile = function (id, t, n, flat) { var l = []; while (l.length < n) l.push({ i: id, c: "vanilla", t: t }); CK.deco = { at: t, s: [], t: [], l: l, flat: flat }; return TK.decoFacts(CK, CL); };
  Object.keys(TK.fillings).forEach(function (k) { var hot = pile(k, 0, 2, 1), cold = pile(k, 90, 2, 1); ok(hot.lean >= cold.lean && hot.out >= cold.out && pile(k, TK.coolest, 2, 1).lean === 0, "a cool, trimmed cake stands straight, and a hot one is worse: " + k); ok(TK.talkDeco(cold, 90), "words for a stack with " + k); });
  ok(pile("frosting", 0, 2, 1).lean > 0.09 && pile("frosting", 90, 2, 1).lean === 0, "warm frosting slides and cool frosting holds"); ok(pile("frosting", 90, 2, 0).lean > 0.045, "round tops wobble"); ok(pile("jam", 90, 2, 1).out > pile("jam", 90, 1, 1).out, "more weight squeezes out more");
  CK.deco = { at: 0, s: [], t: [], l: [{ i: "glue" }, { i: "toString" }, { i: "jam", c: "x", t: 1e9 }, { i: "jam" }, { i: "jam" }], flat: "yes" }; var SL = TK.safePlan(CK).deco; ok(SL.l.length === 2 && SL.l[0].t === TK.coolest && SL.l[0].c === "vanilla" && SL.flat === 1, "a damaged stack keeps only what it knows"); ok(TK.safeDeco({ s: [], t: [] }).l.length === 0, "an old save without layers still opens"); ok(!TK.stackOf(CK, Object.assign({}, CL, { sheet: true })), "cookies don't stack");
  done(TK.decoTalk.length + " ways to decorate, " + Object.keys(TK.toppings).length + " toppings");
}
if (on("engine")) {
  var cake = plan(C.CAKE, "cake", "medium", 30), steps0 = cake.steps.concat(TK.finish(cake.o)), A = TK.cook(steps0).food;
  ok(apart(A, TK.cook(steps0).food) === 0, "same steps, same food");
  list.slice(0, 20).forEach(function (c) { ok(apart(TK.cook(c.steps).food, TK.cook(c.steps, { rules: TK.rules.slice().reverse() }).food) < 1e-6, "rule order doesn't matter: " + c.name); });
  var without = TK.rules.filter(function (r) { return r.id !== "freezes"; });
  list.forEach(function (c) { ok(apart(TK.cook(c.steps).food, TK.cook(c.steps, { rules: without }).food) === 0, "the freezer leaves this alone: " + c.name); });
  // layers: frosting is a second bowl, put on after some minutes on the counter
  function frosted(wait) {
    return TK.cook(steps0.slice(0, -1).concat([{ do: "cook", tool: "counter", min: wait }, { do: "bowl", id: "frosting" }, { do: "add", what: "butter", n: 2 }, { do: "add", what: "sugar", n: 2 }, { do: "mix", speed: "fast", until: "m3" }, { do: "top" }, { do: "cook", tool: "counter", min: 5 }])).food;
  }
  var hot = frosted(0)[0].zones[2].melt, cool = frosted(90)[0].zones[2].melt; ok(hot > 0.5 && cool < 0.1, "frosting melts on a hot cake (" + hot.toFixed(2) + ") and not a cool one (" + cool.toFixed(2) + ")");
  function pie(filled) { return TK.cook(C.adds({ flour: 2, butter: 2 }).concat(C.WELL, [{ do: "pan", pan: "cake" }], filled ? [{ do: "bowl", id: "filling" }].concat(C.adds({ milk: 3, sugar: 1 }), C.WELL, [{ do: "top" }]) : [], [{ do: "cook", tool: "oven", heat: 350, min: 30 }])).food; }
  function wet(food) { var z = food[food.length - 1].zones[0]; return z.s[0] / z.g0; }
  ok(wet(pie(true)) > wet(pie(false)) + 0.05, "a wet filling soaks the crust under it");
  var half = TK.make(plan(C.CAKE, "cake", "medium", 20)).food[0].zones; ok(half[0].T !== half[3].T && TK.setOf(half[0], TK.make(cake).food[0]) > TK.setOf(half[3], TK.make(cake).food[0]), "the outside sets before the middle");
  // the pantry: only wheat turns stretchy, colors only color, and every food has a home
  function stretch(k) { var s = new TK.Session(); C.adds((function (o) { o[k] = 3; o.water = 3; return o; })({})).concat([{ do: "mix", speed: "fast", ticks: 400 }]).forEach(function (x) { s.run(x); }); var m = TK.track(s.bowl()); return m && m.ids.some(function (i) { return /stretch|elastic|strings/i.test(TK.STAGES[i]); }); }
  ok(stretch("flour"), "flour turns stretchy"); ["cornstarch", "cocoa", "oats"].forEach(function (k) { ok(!stretch(k), k + " never turns stretchy"); });
  [["dye", 3], ["vanilla", 1]].forEach(function (x) { var it = {}; it[x[0]] = x[1]; var d = Math.abs(TK.judge(TK.make(plan(C.plus(C.CAKE, it), "cake", "medium", 30))).score - TK.judge(TK.make(cake)).score); ok(d < 3, x[0] + " barely changes the score (" + d + ")"); });
  Object.keys(TK.foods).forEach(function (k) { ok(TK.places.some(function (p) { return p[0] === TK.foods[k].at; }), k + " has a place in the kitchen"); });
  var t = process.hrtime.bigint(); for (var b = 0; b < 100; b++) TK.make(cake); done("one cake takes " + (Number(process.hrtime.bigint() - t) / 1e8).toFixed(2) + " ms here");
}
if (on("coach")) {
  function top(p) { var w = TK.why(p)[0]; return w ? w.kind + (w.what ? " " + w.what : "") + (w.dir ? (w.dir > 0 ? " up" : " down") : "") : "nothing"; }
  [["mixing", plan(C.CAKE, "cake", "medium", 30, [])], ["mixing", plan(C.CAKE, "cake", "medium", 30, [{ do: "mix", speed: "fast", ticks: 240 }])], ["heat down|time down", plan(C.CAKE, "cake", "inferno", 30)], ["pan|time up", plan(C.CAKE, "cake", "medium", 10)],
   ["more (powder|soda)", plan({ flour: 2, sugar: 2, butter: 2, egg: 2, milk: 2 }, "cake", "medium", 30)], ["less powder", plan(C.plus(C.CAKE, { powder: 8 }), "cake", "medium", 30)], ["less sardine", plan(C.plus(C.CAKE, { sardine: 2 }), "cake", "medium", 30)], ["nothing", plan(C.CAKE, "cake", "medium", 30)]
  ].forEach(function (c) { var got = top(c[1]); ok(new RegExp("^(" + c[0] + ")$").test(got), "what mattered most: expected " + c[0] + ", got " + got); });
  var most = 0, slow = 0, fail = 0, R = 40;
  for (var r = 0; r < R; r++) {
    var it = {}, keys = Object.keys(TK.foods); for (var y = 0; y < 2 + rnd() * 4; y++) it[keys[(rnd() * keys.length) | 0]] = 1 + ((rnd() * 4) | 0);
    var pl = plan(it, rnd() < 0.5 ? "cake" : "sheet", ["low", "medium", "inferno"][(rnd() * 3) | 0], [10, 20, 30, 45][(rnd() * 4) | 0], []), t0 = Date.now(), job = TK.rescue(pl); job.next(); var x = job.best;
    slow = Math.max(slow, Date.now() - t0); most = Math.max(most, job.tried()); if (!x.ok) { fail++; if (verbose) console.log("     closest " + x.score + " for " + JSON.stringify(it)); }
    var odd = TK.oddest(it); if (odd && !TK.gross(it)) ok(TK.totals(x.plan.steps)[odd] > 0, "keeps the strangest ingredient: " + JSON.stringify(it));
  }
  ok(fail <= R * 0.1, fail + " of " + R + " random disasters could not be rescued"); done("rescued " + (R - fail) + " of " + R + " random disasters, at most " + most + " remakes and " + slow + " ms");
}
if (on("saves")) {
  var good = plan(C.CAKE, "cake", "medium", 30), kept = JSON.parse(JSON.stringify(TK.keep(good, TK.judge(TK.make(good)), { h: 1 }))), v = TK.RULES_VERSION;
  TK.RULES_VERSION = v + 1; ok(kept.score === TK.judge(TK.make(good)).score && kept.rules === v, "a kept dish remembers its result and its rules"); TK.RULES_VERSION = v;
  ok(TK.judge(TK.make(TK.safePlan(kept.plan))).score === kept.score, "a kept recipe can be made again");
  var junk = TK.safePlan({ steps: [{ do: "add", what: "plutonium", n: 1 }, { do: "add", what: "constructor", n: 1 }, null, { do: "mix", speed: "warp", ticks: 9e9 }, { do: "add", what: "egg", n: 2 }], o: { pan: "hat", heat: "sun", min: -4 } });
  ok(junk.steps.length === 1 && TK.judge(TK.make(junk)).name && TK.safePlan(null) === null, "a broken save can't break the kitchen"); done("saves");
}
console.log(bad ? bad + " problems" : "all good"); process.exit(bad ? 1 : 0);
