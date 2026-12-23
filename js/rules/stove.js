/* The stove, for the food packs: a griddle, a pot, a steamer and hot oil. Also what happens in a bowl that is left to rest,
 * pan-toasted or crushed in a stone mortar. Like freezer.js, it brings its own surroundings, reactions, measures and names.
 * The six breads and seven Mexican dishes are only names here. Anything can go on any of these, and most of it will.
 */
(function (root) {
  var TK = root.TK, cl = TK.cl, IX = TK.IX, W = IX.water, N = null;
  TK.zoneState.stew = 0;

  // ---- which things brown in a hot dry pan. Not anything swimming in water, unless it is a juicy vegetable
  TK.toasts = function (m, id) { var F = TK.foods[id]; return !!F.taste.veg || !!F.taste.dried || m.water - (m.veg || 0) * 0.93 < 0.35 * (m.g - (m.veg || 0)); };
  TK.toastOf = function (p, id) { return p.toast[id] || 0; };

  // ================= surroundings
  // the griddle heats from below, so food is turned over halfway. Injera is the one that never gets turned
  TK.tool({ id: "griddle", name: "Griddle", rest: 2, flips: 1, pans: ["thin", "thick", "batter", "coil", "pour", "loose"], times: [0, 1, 2, 3, 5, 8, 12, 20], heats: [["g-low", "Low", 300], ["g-med", "Medium", 425], ["g-high", "High", 550]],
    env: function (st, pan) { return { above: pan && pan.lid ? 205 : 95, air: pan && pan.lid ? 0.12 : 0.03, below: st.heat, pan: 0.3 }; } });
  // a lid keeps the steam in. The liquid moves around, so it is one temperature
  TK.tool({ id: "pot", name: "Pot", rest: 2, pans: ["pot"], times: [0, 5, 10, 20, 30, 45, 90, 180], heats: [["p-sim", "Simmer", 300], ["p-boil", "Boil", 500]],
    env: function (st) { return { above: 200, air: 0.01, below: st.heat, pan: 0.3, churn: 1, wet: 1 }; } });
  TK.tool({ id: "steamer", name: "Steamer", rest: 5, pans: ["husk", "cake"], times: [0, 10, 20, 45, 75, 120], heats: [["steam", "Steam", 212]],
    env: function () { return { above: 212, below: 212, air: 0.12, pan: 0.12, wet: 1 }; } });
  TK.tool({ id: "fryer", name: "Hot oil", rest: 2, pans: ["stick", "ball"], times: [0, 1, 2, 3, 5, 8, 12], heats: [["o-cool", "Cool", 275], ["o-hot", "Hot", 365], ["o-very", "Too hot", 440]],
    env: function (st) { return { above: st.heat, below: st.heat, air: 1, pan: 1 }; } });
  TK.tools.oven.pans = ["cake", "loaf", "muffin", "sheet", "thin"]; TK.tools.freezer.pans = ["cake", "muffin", "sheet"];
  function thick(h, name, x) { return Object.assign({ name: name, height: function () { return h; } }, x); }
  TK.pans.thin = thick(0.35, "Pressed flat", { flips: 1, under: 0.3 });
  TK.pans.thick = thick(1.5, "Patted thick", { flips: 1 });
  TK.pans.batter = thick(1.1, "One big pancake", { flips: 1 });
  TK.pans.coil = thick(0.6, "Oiled and coiled", { flips: 1 });
  TK.pans.pour = thick(0.4, "Poured, with a lid", { lid: 1 });
  TK.pans.loose = { name: "Loose in the pan", flips: 1, height: function (p) { return cl(p.m.g / 380, 0.4, 5); } };
  TK.pans.pot = { name: "Pot with a lid", height: function (p) { return cl(p.m.g * 0.95 / 314, 0.15, 12); } };
  TK.pans.husk = thick(3, "In corn husks");
  TK.pans.stick = thick(1.3, "Long sticks");
  TK.pans.ball = thick(1.9, "Round blobs");

  // ================= resting
  function part(id, src, run) { TK.rule({ id: id, on: "part", src: src, run: run }); }
  function zone(id, src, run) { TK.rule({ id: id, on: "zone", src: src, run: run }); }
  part("rests", "Gluten loosens when dough is left alone. Teff flour carries wild yeast that wakes up over one to three days", function (x, p, env, dt, ask) {
    if (!env.rest) return; ask.nudge("rest", dt);
    if (p.m.wild && p.m.water > 0.5 * p.m.wild) ask.nudge("ferm", dt / 2880 * (p.m.yeast ? 3 : 1));
  });
  zone("yeast", "Yeast eats sugar and starch and breathes out carbon dioxide, about double in an hour in a warm room. Rate TUNED", function (z, p, env, dt, ask) {
    var food = z.s[IX.sugar] + z.s[IX.starch], kg = z.g0 || p.m.g, held = z.s[IX.gas] / 0.65 / (p.m.g / 300);
    if (!env.rest || !p.m.water || !food) return;
    var r = p.m.yeast * 0.0075 + (p.m.wild ? p.mix.ferm * p.m.wild * 0.00001 : 0); if (!r || kg <= 0) return;
    ask.move(z.s[IX.sugar] > 1 ? "sugar" : "starch", "gas", r * dt); if (held > 2.6) ask.move("gas", "gone", z.s[IX.gas] * cl(dt * 0.02 * (held - 2.6)));
  });

  // ================= in the bowl
  part("crush", "A stone mortar breaks plant cells and lets the juice out. Rate TUNED", function (x, p, env, dt, ask) {
    if (env.stir && p.m.veg > 0.25 * p.m.g) ask.nudge("crush", Math.min(2 - x.crush, env.sec * (env.stir === 2 ? 0.26 : 0.1) * (env.mortar ? 1 : 1.5)));
  });
  part("beatMasa", "Beating lard and masa traps air. A pinch of it floats in water when there is enough. Rate TUNED", function (x, p, env, dt, ask) {
    if (env.stir && !env.mortar && p.m.masa > 10 && p.m.solid > 0.05 * p.m.g) ask.nudge("air", Math.min(1 - x.air, env.sec * (env.stir === 2 ? 0.12 : 0.03)));
  });

  // ================= over the heat
  zone("stews", "Minutes spent close to boiling. Corn and rice need them to soften", function (z, p, env, dt, ask) { if (z.T > 190) ask.nudge("stew", dt); });
  part("puffs", "Water in the middle turns to steam. If both faces have sealed, the steam has nowhere to go and lifts them apart. Amounts TUNED", function (x, p, env, dt, ask) {
    if (p.pan !== "thin" || env.stir || env.rest) return;
    var n = p.zones.length, a = p.zones[0], b = p.zones[n - 1], mid = p.zones[n >> 1], seal = Math.min(a.starchSet, b.starchSet), h = TK.dampness(p);
    var t = cl((seal - 0.5) / 0.3) * cl((mid.T - 196) / 12) * cl(x.even / 0.8) * cl(1 - h.dry * 1.6) * cl(1 - h.wet * 1.4) * cl(mid.s[W] / mid.g0 / 0.2);
    if (t > p.puff) ask.nudge("puff", (t - p.puff) * cl(4 * dt));
  });
  part("soaksOil", "Steam rushing out keeps the oil out. Cool oil makes little steam, so the crust drinks it. Rate TUNED", function (x, p, env, dt, ask) {
    if (env.tool === "fryer") ask.nudge("soak", (1 - p.soak) * cl(dt * (0.03 + 0.3 * cl((345 - env.above) / 60))));
  });

  /* Is this dough damp enough? 0 is just right. Each flour drinks a different amount: [least, most] grams of water for
   * every gram of dry flour. src: common recipe ratios for each bread */
  TK.drinks = { masa: [1.35, 2.2], arepa: [1, 1.8], teff: [1.5, 3], wheat: [0.6, 1.02] };
  TK.dampness = function (p) {
    if (p.pan === "stick") return churro(p);
    var m = p.m, top = "wheat", v = m.wheat || 0, r, h; ["masa", "arepa", "teff"].forEach(function (k) { if (m[k] > v) { top = k; v = m[k]; } });
    r = TK.drinks[top]; h = (m.water - 0.9 * m.veg) / (m.dry || 1);
    return { grain: top, share: m.starch ? v / m.starch : 0, dry: h < r[0] ? cl((r[0] - h) / (r[0] * 0.4)) : 0, wet: h > r[1] ? cl((h - r[1]) / (r[1] * 0.6)) : 0 };
  };

  zone("sears", "Metal or oil touching the food browns it much faster than hot air. Rate TUNED", function (z, p, env, dt, ask) {
    var oil = env.tool === "fryer", a = env.tool === "griddle" ? cl((env.below - 290) / 135, 0, 3) : oil ? cl((env.below - 290) / 75, 0, 3) : 0;
    if (!a || !(z.under || oil && z.face) || z.T < 150) return; // only the slice that touches
    ask.nudge("brown", dt * (oil ? 0.32 * a : a * (0.5 + 0.5 * a) * (p.pan === "thin" ? 0.4 : p.pan === "loose" ? 0.1 : p.pan === "thick" ? 0.14 : p.pan === "pour" ? 0.05 : 0.22)));
  });

  function churro(p) { var h = p.m.water / (p.m.dry || 1); return { grain: "wheat", share: p.m.wheaty, dry: cl((0.95 - h) / 0.4), wet: cl((h - 1.6) / 0.8) }; } // stiff enough to pipe

  // ================= stages for the bar: crushing a salsa, and beating tamal dough until it floats
  Object.assign(TK.STAGES, { k0: "Whole", k1: "Chunky", k2: "Saucy", k3: "Soup", t0: "Heavy", t1: "Fluffy", t2: "It floats!" });
  var track = TK.track;
  function ladder(v, cuts, ids) { var i = 0; while (i < ids.length - 1 && v >= cuts[i + 1]) i++; return { ids: ids, i: i, f: cl((v - cuts[i]) / (cuts[i + 1] - cuts[i])), stop: ids.length - 1 }; }
  TK.track = function (p) {
    var m = p.m, x = p.mix; if (!m.g) return null;
    if (m.veg > 0.5 * m.g && m.starch < 0.2 * m.g) return ladder(x.crush, [0, 0.25, 0.7, 1.4, 2], ["k0", "k1", "k2", "k3"]);
    if (m.masa > 10 && m.solid > 0.05 * m.g && x.even >= 0.82) { var t = ladder(x.air, [0, 0.45, 0.9, 1], ["t0", "t1", "t2"]); return { ids: ["m0", "m1", "m2"].concat(t.ids), i: t.i + 3, f: t.f, stop: 5 }; }
    return track(p);
  };

  // ================= measures. A name may be used once only: these run after the baking and freezer ones
  TK.gauge(function (M, session) {
    var p = M.part, m = M.m, last = "", st = 0, mt = 999, flat = p.pan;
    session.steps.forEach(function (s) { if (s.do === "cook" && s.tool !== "counter") last = s.tool; });
    M.tool = last; M.grid = last === "griddle" ? 1 : 0; M.pot = last === "pot" ? 1 : 0; M.steam = last === "steamer" ? 1 : 0; M.fry = last === "fryer" ? 1 : 0;
    if (M.grid || M.pot || M.steam || M.fry) { M.volcano = 0; M.dusty = M.pot || M.grid && flat !== "loose" && M.even > 0.7 && m.water > 0.3 * m.dry ? 0 : M.dusty; }
    M.shape = flat; M.disc = /^(thin|thick|batter|coil|pour)$/.test(flat) ? 1 : 0; M.thin = flat === "thin" ? 1 : 0; M.patted = flat === "thick" ? 1 : 0; M.pour = flat === "pour" ? 1 : 0; M.coil = flat === "coil" ? 1 : 0; M.stick = flat === "stick" ? 1 : 0; M.loose = flat === "loose" ? 1 : 0; M.husk = flat === "husk" ? 1 : 0;
    p.zones.forEach(function (z) { st = Math.max(st, z.stew); mt = Math.min(mt, z.top); });
    M.stewed = st; M.meatT = mt; M.puff = p.puff; M.soak = p.soak; M.crush = M.x.crush; M.beaten = M.x.air; M.ferm = M.x.ferm; M.rest = M.x.rest;
    var s = m.starch || 1, d = TK.dampness(p); M.damp = d; ["masa", "arepa", "teff", "riced"].forEach(function (k) { M[k] = m[k] / s; });
    M.meaty = m.meat / M.g; M.corny = m.hominy / M.g; M.reddish = m.red / M.g; M.vegy = m.veg / M.g; M.yeasty = m.yeast ? 1 : 0; M.herby = m.zaatar ? 1 : 0; M.green = m.scallion ? 1 : 0; M.wraps = m.wraps + p.wrapped;
    M.caramel = p.lined ? cl(p.lined.toast / 4) : p.items.sugar ? cl(TK.toastOf(p, "sugar") / 4) : 0; M.golden = TK.toastOf(p, "rice"); M.charred = p.items.tomato ? TK.toastOf(p, "tomato") : 0;
    M.scorch = p.lined ? p.lined.toast - 7 : 0; for (var k in p.toast) M.scorch = Math.max(M.scorch, p.toast[k] - (k === "sugar" ? 7 : k === "ancho" ? 4 : 9));
    M.perishable = m.egg + m.cream + m.meat + (p.items.milk || 0) > 0 ? 1 : 0;
    M.soup = m.riced ? m.water / (m.riced * 1.27) : 0; // grams of water for each gram of dry rice
  });

  // ================= names. All of them need food that isn't coal
  function name(id, rank, cost, when, ex) { when.brown = when.brown || [N, 5.5]; TK.result({ id: id, rank: rank, cost: cost, when: when, ex: ex || [] }); }
  var COOKED = function (o) { return Object.assign({ heated: [1, N], dusty: [N, 0], set: [0.6, N] }, o); };
  name("rawmeat", 90, 72, { meaty: [0.04, N], meatT: [N, 145], ice: [N, 0.35] }, [[{ pork: 3, onion: 1 }, "loose", "g-med", 1]]);
  name("tortilla", 87, 0, COOKED({ disc: [1, N], thin: [1, N], masa: [0.5, N] }));
  name("arepas", 87, 0, COOKED({ disc: [1, N], patted: [1, N], arepa: [0.5, N] }));
  name("injera", 87, 0, COOKED({ pour: [1, N], teff: [0.5, N] }));
  name("manoushe", 88, 0, COOKED({ thin: [1, N], wheaty: [0.6, N], herby: [1, N] }));
  name("scallioncake", 88, 0, COOKED({ coil: [1, N], wheaty: [0.6, N], green: [1, N] }));
  name("roti", 86, 0, COOKED({ grid: [1, N], thin: [1, N], wheaty: [0.6, N], yeasty: [N, 0], sugar: [N, 0.05], egg: [N, 0.005] }));
  name("flatbread", 58, 6, { heated: [1, N], disc: [1, N], starch: [0.2, N], sugar: [N, 0.09], egg: [N, 0.02] }, [[{ flour: 3, water: 2, yogurt: 1 }, "thick", "g-med", 12]]);
  name("tamal", 87, 0, COOKED({ husk: [1, N], masa: [0.4, N] }));
  name("churro", 87, 0, COOKED({ stick: [1, N], fry: [1, N], wheaty: [0.6, N] }));
  name("fried", 58, 8, { heated: [1, N], fry: [1, N], starch: [0.1, N] }, [[{ flour: 2, egg: 1, milk: 1, powder: 1 }, "ball", "o-hot", 5]]);
  name("pozole", 88, 0, { heated: [1, N], pot: [1, N], corny: [0.08, N], meaty: [0.03, N], water: [0.5, N], stewed: [1, N] });
  name("ricepot", 87, 0, { heated: [1, N], pot: [1, N], riced: [0.6, N], stewed: [1, N] });
  name("stew", 66.5, 14, { heated: [1, N], pot: [1, N], stewed: [1, N] }, [[{ tomato: 3, broth: 4, onion: 1 }, "pot", "p-sim", 30]]);
  name("tacos", 88, 0, { heated: [1, N], loose: [1, N], meaty: [0.2, N], wraps: [1, N] });
  name("skillet", 66.4, 14, { heated: [1, N], loose: [1, N] }, [[{ onion: 3, oil: 1 }, "loose", "g-high", 8]]);
  name("salsa", 101, 0, { heated: [N, 0], vegy: [0.6, N], reddish: [0.4, N], meaty: [N, 0.01] });
  name("flan", 87, 0, { heated: [1, N], caramel: [0.6, N], egg: [0.02, N], starch: [N, 0.1], str: [0.24, N], sugar: [0.08, N], set: [0.5, N] });

  // ================= what can be wrong
  function fault(id, list, cost) { TK.fault({ id: id, for: list, cost: cost }); }
  var DOUGH = ["tortilla", "arepas", "manoushe", "scallioncake", "roti", "flatbread", "tamal", "churro"], WHEAT = ["roti", "manoushe", "scallioncake", "churro"];
  fault("cracked", DOUGH, function (M) { return M.damp.dry * 46; });
  fault("sticky", DOUGH, function (M) { return Math.max(0, M.damp.wet - 0.12) * 46; });
  fault("nopuff", ["tortilla", "roti"], function (M) { return cl((0.55 - M.puff) / 0.55) * 12; });
  fault("springy", ["roti", "manoushe", "scallioncake"], function (M) { return cl((15 - M.rest) / 15) * 14; });
  fault("unrisen", ["manoushe"], function (M) { return cl((1 - M.gas) / 0.7) * 26; });
  fault("noeyes", ["injera"], function (M) { return cl((0.45 - M.ferm) / 0.45) * 40; });
  fault("runny", ["injera"], function (M) { return M.damp.wet * 34 + M.damp.dry * 34; });
  fault("blond", DOUGH, function (M) { return M.grid || M.tool === "oven" ? cl((0.12 - M.brown) / 0.12) * 14 * (M.pour ? 0 : 1) : 0; });
  fault("heavy", ["tamal"], function (M) { return cl((0.85 - M.beaten) / 0.85) * 30; });
  fault("doughy", ["flatbread", "fried"], function (M) { return cl((0.7 - M.set) / 0.2) * 30; });
  fault("oily", ["churro", "fried"], function (M) { return cl((M.soak - 0.35) / 0.4) * 36; });
  fault("chewycorn", ["pozole"], function (M) { return cl((60 - M.stewed) / 50) * 34; });
  fault("crunchyrice", ["ricepot"], function (M) { return Math.max(cl((1.75 - M.soup) / 0.7), cl((13 - M.stewed) / 9)) * 44; });
  fault("mushy", ["ricepot"], function (M) { return Math.max(cl((M.soup - 3.1) / 1.4), cl((M.stewed - 32) / 40)) * 34; });
  fault("clumpy", ["ricepot"], function (M) { return cl((3 - M.golden) / 3) * 12; });
  fault("steamedmeat", ["tacos", "skillet"], function (M) { return M.meaty > 0.2 ? cl((0.35 - M.brown) / 0.35) * 20 : 0; });
  fault("nowraps", ["tacos"], function (M) { return M.meaty > 0.2 ? cl((M.m.meat / 80 - M.wraps) / 3) * 8 : 0; });
  fault("chunky", ["salsa"], function (M) { return cl((0.24 - M.crush) / 0.24) * 16; });
  fault("watery", ["salsa"], function (M) { return cl((M.crush - 1.2) / 0.5) * 18; });
  fault("holes", ["flan"], function (M) { return cl((M.core - 196) / 14) * 26; });
  fault("scorched", null, function (M) { return cl(M.scorch / 5) * 44; });
  fault("fiery", ["salsa", "tacos", "pozole", "ricepot", "stew", "tamal"], function (M) { return cl((M.m.hot / M.kg - 7) / 14) * 42; });
  fault("leftout", null, function (M) { return M.perishable ? cl((M.rest - 150) / 200) * 60 : 0; });
  // corn and rice sit in broth. Nothing in there can clump, stirred or not
  TK.faults.forEach(function (f) { if (f.id === "lumpy") f.not = f.not.concat("pozole", "ricepot"); });
  // these are meant to be plain, spicy or tangy, so the cake rules for that don't apply to them
  var OURS = ["tortilla", "arepas", "injera", "manoushe", "scallioncake", "roti", "flatbread", "tamal", "churro", "ricepot", "pozole", "tacos", "stew", "skillet", "salsa"];
  TK.faults.forEach(function (f) { if (["bland", "spicy", "fakeout"].indexOf(f.id) >= 0) f.not = (f.not || []).concat(OURS); if (f.id === "sour") f.not = ["salsa", "injera", "tacos", "pozole"]; if (f.id === "sweet") f.not = f.not.concat("flan"); });

  // ================= how they look. form is a drawing in ui/dishes.js
  TK.looks.push(function (M, d) { // muffins: the same crumb as a cake, in paper cups
    if (M.shape !== "muffin" || !/^(solid|pool|powder)$/.test(d.form)) return;
    d.loose = d.form !== "solid" ? 1 : 0; d.form = "muffins"; d.rise = d.loose ? 0.8 : d.lift || 1; d.brown = M.brownTop;
  });
  TK.looks.push(function (M, d) {
    var pan = M.shape, n = d.dish, salsa = n === "salsa" || !M.heated && !M.dusty && M.crush > 0.2 && M.vegy > 0.5;
    var form = salsa ? "mortar" : M.pot ? "bowl" : M.dusty ? "" : M.disc ? "round" : M.loose ? (n === "tacos" ? "tacos" : "tossed") : M.husk ? "tamal" : M.stick ? "sticks" : pan === "ball" ? "balls" : n === "flan" ? "flan" : "";
    if (!form) return;
    d.form = form; d.kind = pan; if (M.part.wrapped) d.tacos = Math.min(4, Math.ceil(M.part.wrapped / 2)); d.h = M.h; d.puff = M.puff; d.eyes = cl(M.ferm) * (M.teff > 0.3 ? 1 : 0.2); d.crush = M.crush; d.grains = M.riced > 0.4 ? 1 : 0; d.air = Math.max(M.beaten, cl(M.gas / 2)); d.dryness = M.damp.dry; d.bubbly = 0;
    d.brown = M.brown; d.holes = cl((M.core - 196) / 14); d.runny = d.grains ? cl((M.water - 0.62) / 0.2) : cl((M.water - 0.45) / 0.2); d.crust = cl(M.brown) * 0.1 + cl((M.brown - 2) / 3) * 0.3; d.cracks = 0;
    d.pieces.forEach(function (P) { P.bloom = cl(M.stewed / 70); });
    if (form === "round") { var raw = TK.colorOf(M.part.items); d.top = TK.toast(raw, Math.max(M.brownTop * 0.18, M.brownTop - 1.3)); d.bottom = TK.toast(raw, Math.max(M.brownBottom * 0.35, M.brownBottom - 1.2)); } // it browns in spots, so the rest stays pale
    if (form === "bowl" || form === "mortar") d.top = d.inside;
  });
})(typeof window !== "undefined" ? window : globalThis);
