/* What the second wave of ingredients does (Dec 22, 2026): cheese melts, stretches or splits; fruit leaks and dried fruit
 * drinks; gelatin sets in the cold; crunchy things go soft; popcorn pops; ice melts and chills the bowl.
 * Also the fridge. Like freezer.js and stove.js, it brings its own surroundings, reactions, measures and names.
 */
(function (root) {
  var TK = root.TK, cl = TK.cl, IX = TK.IX, W = IX.water, J = IX.juice, ICE = IX.frozen, N = null;
  TK.zoneState.ooze = 0; TK.zoneState.split = 0; TK.zoneState.jell = 0;
  ["plump", "limp", "pop", "flake"].forEach(function (k) { TK.mixState[k] = 0; });
  TK.tool({ id: "fridge", name: "Fridge", rest: 0, pans: ["cake", "muffin", "sheet"], times: [0, 30, 60, 120, 240, 480], heats: [["fridge", "Fridge", 38]], env: function () { return { above: 38, below: 38, air: 0.1, pan: 0.1, wet: 1 }; } });

  function part(id, src, run) { TK.rule({ id: id, on: "part", src: src, run: run }); }
  function zone(id, src, run) { TK.rule({ id: id, on: "zone", src: src, run: run }); }
  function warmth(p) { var t = 0; p.zones.forEach(function (z) { t += z.T * (p.pan ? z.d : 1); }); return t; }
  function top(p) { var t = 0; p.zones.forEach(function (z) { t = Math.max(t, z.T); }); return t; }

  // ================= cheese
  zone("cheeseMelts", "Milk fat goes soft by about 90°F and the protein net lets go from about 130 to 150°F. Rate TUNED", function (z, p, env, dt, ask) {
    if (!p.m.melty) return; var t = cl((z.T - 125) / 28); if (t > z.ooze) ask.nudge("ooze", (t - z.ooze) * cl(1.2 * dt));
  });
  zone("cheeseSplits", "Too hot for too long, the protein net squeezes tight and wrings out its fat. Aged cheese goes first. Rate TUNED", function (z, p, env, dt, ask) {
    if (!p.m.melty || z.T < 165) return; var old = 1 - 0.75 * p.m.pull / p.m.melty; ask.nudge("split", (1 - z.split) * cl(0.2 * dt * old * cl((z.T - 165) / 40)));
  });

  // ================= fruit
  zone("fruitLeaks", "Heat softens the cell walls of fruit from about 140°F, and the juice runs out. A fast mixer tears them. Sugar pulls juice out slowly. Rates TUNED", function (z, p, env, dt, ask) {
    var m = p.m; if (!m.fruit) return;
    var free = z.s[J] - (m.corn * 0.13 + m.parch * 0.16) * (p.pan ? z.d : 1); if (free <= 0) return;
    var r = env.stir ? env.sec * (env.stir === 2 ? 0.03 : 0.004) * (env.mortar ? 4 : 1) : env.rest ? dt * 0.006 * cl(m.sugar / m.fruit * 3) : dt * 0.25 * cl((z.T - 140) / 45);
    ask.move("juice", "water", free * cl(r));
  });
  var DRINK = 0.6; // grams of water one gram of raisins can take up
  function thirst(p, env, dt, T) { return env.stir || p.m.water < 1 ? 0 : dt * (env.rest ? 0.012 : 0.07 * cl((T - 60) / 100)); }
  part("raisinsPlump", "Dried fruit soaks up water until it is full. Faster when it is warm. Rate TUNED", function (x, p, env, dt, ask) {
    if (p.m.parch) ask.nudge("plump", (1 - x.plump) * cl(thirst(p, env, dt, warmth(p))));
  });
  zone("raisinsDrink", "The water in a plump raisin came out of the batter around it", function (z, p, env, dt, ask) {
    if (p.m.parch) ask.move("water", "rest", DRINK * p.m.parch * (p.pan ? z.d : 1) * (1 - p.mix.plump) * cl(thirst(p, env, dt, warmth(p))));
  });

  // ================= gelatin
  // canning heats pineapple enough to ruin its enzyme, and so does a hot pan
  TK.alive = function (p) { return p.items.pineapple ? p.m.fresh * cl(1 - TK.toastOf(p, "pineapple") / 3) : 0; };
  var toasts = TK.toasts; TK.toasts = function (m, id) { return !!TK.foods[id].taste.fruit || toasts(m, id); };
  zone("gelatinSets", "Below about 60°F gelatin strands wind back together into a net that holds water. It melts again at about 95°F. Fresh pineapple has bromelain, which cuts the strands. Rates TUNED", function (z, p, env, dt, ask) {
    if (!p.m.gelat || env.stir) return;
    if (z.T > 92) { ask.nudge("jell", -z.jell * cl(dt * 0.5)); return; }
    var t = cl((62 - z.T) / 14) * cl(1 - TK.alive(p) / (p.m.gelat * 3)); if (t > z.jell) ask.nudge("jell", (t - z.jell) * cl(0.03 * dt));
  });

  // ================= crunch
  part("crunchGoesSoft", "A crisp thing is dry inside. It goes soft when water gets in, and fat slows that down. Rate TUNED", function (x, p, env, dt, ask) {
    var m = p.m; if (!m.crunch || env.stir) return;
    var wet = cl((m.water / m.g - 0.05) / 0.25) * (1 - 0.5 * cl((m.fat / m.g - 0.1) / 0.3));
    ask.nudge("limp", (1 - x.limp) * cl(dt * wet * (m.sponge / m.crunch) * (env.rest ? 0.02 : 0.045)));
  });

  // ================= popcorn
  var derive = TK.derive; TK.derive = function (m) { derive(m); if (m.corn) m.fuel *= 1 - 0.99 * cl(1.4 * m.corn / m.g); }; // the hull shields it, and a popped kernel jumps off the hot metal. TUNED
  part("kernelsPop", "The drop of water in a kernel turns to steam. At about 356°F the hull gives up, all at once. Rate TUNED", function (x, p, env, dt, ask) {
    var m = p.m; if (!m.corn || env.stir || env.rest) return;
    var oil = 0.45 + 0.55 * cl(m.fat / (0.2 * m.corn)), t = 0.98 * oil * cl((top(p) - 350) / 20); // without oil the heat only gets in where a kernel touches the pan
    if (t > x.pop) ask.nudge("pop", (t - x.pop) * cl(0.9 * dt));
  });
  zone("kernelsSteam", "A popped kernel has let its water go", function (z, p, env, dt, ask) {
    if (!p.m.corn || !p.mix.pop) return; var keep = 0.13 * p.m.corn * (p.pan ? z.d : 1) * (1 - p.mix.pop), extra = z.s[J] - keep - 0.9 * p.m.fruit * (p.pan ? z.d : 1);
    if (extra > 0) ask.move("juice", "gone", extra);
  });

  // ================= ice
  var MELT = 215; // degrees F one gram of food would drop by melting its own weight in ice: 334 J/g over TK.HEAT.C
  zone("iceMelts", "Melting ice takes 334 J per gram, and takes it from the food around it", function (z, p, env, dt, ask) {
    var g = z.g0 || p.m.g; if (z.s[ICE] <= 0 || z.T <= 32) return;
    var r = Math.min(z.s[ICE] * cl(env.stir ? env.sec * 0.25 * env.stir : env.rest ? dt * 0.08 : dt * 0.6), (z.T - 32) * g / MELT * 0.9);
    ask.move("frozen", "water", r); ask.nudge("T", -r * MELT / g);
  });
  zone("warmsUp", "A cold bowl on the counter drifts back to room temperature", function (z, p, env, dt, ask) { if (env.rest && z.T < 70) ask.nudge("T", (70 - z.T) * cl(0.012 * dt)); });
  part("flakes", "Cold butter stays in flat pieces when it is mixed. Warm butter smears into the flour. Rate TUNED", function (x, p, env, dt, ask) {
    var m = p.m, fat = m.stick + m.solid; if (!env.stir || m.starch < 20 || fat < 5) return;
    var t = cl((62 - p.zones[0].T) / 12); ask.nudge("flake", (t - x.flake) * cl(env.sec * (t > x.flake ? 0.35 : 0.12)));
  });

  // ================= measures. A name may be used once only
  TK.gauge(function (M, session) {
    var p = M.part, m = M.m, x = M.x, g = M.g || 1, zs = p.zones, k = 1 / zs.length, ooze = 0, split = 0, jell = 1, left = 0, juice = 0, cold = 0;
    zs.forEach(function (z) { var w = p.pan ? z.d : 1; ooze += z.ooze * w; split += z.split * w; jell = Math.min(jell, z.jell); left += z.s[W] + z.s[ICE] + z.s[J]; juice += z.s[J]; cold = Math.max(cold, z.T); });
    session.steps.forEach(function (s) { if (s.do === "cook" && s.tool === "fridge") k = 0; }); M.chilled = k ? 0 : 1;
    M.stolen = Math.min(DRINK * m.parch * x.plump, m.water + m.juice);
    if (m.juice || m.frozen || m.parch) { var all = m.water + m.juice - 0.16 * m.parch; M.lost = all > 1 ? cl(1 - (left - 0.16 * m.parch + M.stolen) / all) : 0; }
    M.cheesy = m.melty / g; M.stringy = m.melty ? m.pull / m.melty * ooze * (1 - split) : 0; M.split = split; M.ooze = ooze; M.curd = m.curd / g;
    M.maize = m.starch ? m.maize / m.starch : 0; M.almondy = m.almondy / g; M.fruity = m.fruit / g; M.parched = m.parch / g;
    M.leaked = Math.max(0, m.fruit * 0.86 - Math.max(0, juice - 0.13 * m.corn * (1 - x.pop) - 0.16 * m.parch)); // grams of juice that got out
    M.gelat = m.gelat / g; M.jell = m.gelat ? jell : 0; M.firm = m.gelat / (m.water + m.juice + 1) * 82; M.alive = TK.alive(p) / g; // firm: 1 is one packet for two cups
    M.crisp = m.crunch ? 1 - x.limp * cl(m.sponge / m.crunch * 1.4) : 0; M.crunchy = m.crunch / g; M.munchy = m.munch / g;
    M.corn = m.corn / g; M.pop = x.pop; M.flaky = x.flake; M.chill = m.frozen / g; M.wetness = M.water + m.juice / g; M.rawdough = m.wheat > 5 || m.egg > 1 ? 1 : 0; M.sweetish = M.sugar;
    if (m.corn) { M.dusty = 0; M.volcano = 0; } if (M.fruity > 0.3 && !M.wetFlour) M.dusty = 0;
  });

  // ================= names
  function name(id, rank, cost, when, ex) { TK.result({ id: id, rank: rank, cost: cost, when: when, ex: ex || [] }); }
  function hot(o) { return Object.assign({ heated: [1, N], brown: [N, 5.5] }, o); }
  function cool(o) { return Object.assign({ heated: [N, 0], ice: [N, 0.35] }, o); }
  name("cheesepull", 79.2, 0, hot({ cheesy: [0.6, N], stringy: [0.45, N], lost: [N, 0.6] }), [[{ mozz: 3 }, "cake", "medium", 10]]);
  name("frico", 79.1, 0, hot({ cheesy: [0.6, N], lost: [0.6, N], ooze: [0.8, N] }), [[{ cheddar: 1 }, "sheet", "medium", 15]]);
  name("cheesepool", 79, 22, hot({ cheesy: [0.6, N] }), [[{ cheddar: 3 }, "cake", "medium", 15]]);
  name("quesadilla", 88.5, 0, hot({ loose: [1, N], wraps: [1, N], cheesy: [0.18, N], meaty: [N, 0.05], ooze: [0.6, N] }), [[{ tortilla: 4, mozz: 2 }, "loose", "g-med", 5]]);
  name("cheesecake", 57.5, 0, hot({ curd: [0.35, N], egg: [0.008, N], sugar: [0.08, N], set: [0.8, N], starch: [N, 0.12] }));
  name("coldcheesecake", 103, 0, cool({ curd: [0.3, N], sugar: [0.08, N], chilled: [1, N], rawdough: [N, 0], coreNow: [N, 55] }), [[{ creamcheese: 3, cream: 1, sugar: 1 }, "cake", "fridge", 240]]);
  name("cornbread", 47.5, 0, hot({ maize: [0.35, N], set: [0.8, N], water: [N, 0.55], fry: [N, 0] }));
  name("mush", 87.5, 0, hot({ pot: [1, N], maize: [0.6, N], water: [0.45, N], stewed: [1, N] }), [[{ cornmeal: 2, water: 4, salt: 1, butter: 1 }, "pot", "p-sim", 30]]);
  name("almondcookie", 59.5, 0, hot({ almondy: [0.25, N], starch: [N, 0.12], sheet: [1, N], sugar: [0.15, N], set: [0.8, N] }));
  name("almondcake", 59, 0, hot({ almondy: [0.2, N], starch: [N, 0.12], sugar: [0.12, N], egg: [0.02, N], set: [0.8, N] }), [[{ almond: 4, sugar: 2, egg: 4, powder: 1 }, "cake", "medium", 30]]);
  name("fruitsalad", 104, 0, cool({ fruity: [0.6, N], rawdough: [N, 0], gelat: [N, 0.002] }), [[{ strawberry: 2, apple: 2, pineapple: 1 }, "cake", "fridge", 0]]);
  name("jam", 87.4, 0, hot({ pot: [1, N], fruity: [0.35, N], sugar: [0.28, N], lost: [0.25, N] }));
  name("bakedfruit", 79.05, 0, hot({ fruity: [0.5, N], starch: [N, 0.1], egg: [N, 0.01] }), [[{ apple: 4, cinnamon: 1, butter: 1 }, "cake", "medium", 30]]);
  name("jello", 105, 0, cool({ gelat: [0.004, N], jell: [0.55, N], wetness: [0.5, N] }));
  name("eaten", 104.5, 46, cool({ gelat: [0.004, N], jell: [N, 0.55], alive: [0.02, N], chilled: [1, N] }), [[{ gelatin: 2, juice: 3, pineapple: 2 }, "cake", "fridge", 240]]);
  name("unset", 104.4, 50, cool({ gelat: [0.004, N], jell: [N, 0.55], wetness: [0.5, N] }), [[{ gelatin: 1, juice: 4 }, "cake", "fridge", 30]]);
  name("snackmix", 103.5, 0, { munchy: [0.6, N], crunchy: [0.25, N], water: [N, 0.14], brown: [N, 5.5], corn: [N, 0.1], ice: [N, 0.35] }, [[{ pretzel: 3, pecan: 2, raisins: 1 }, "cake", "fridge", 0], [{ pretzel: 3, crisps: 3, butter: 1 }, "sheet", "low", 15]]);
  name("bites", 102.5, 0, cool({ chilled: [1, N], rawdough: [N, 0], coreNow: [N, 60], water: [N, 0.16], fat: [0.12, N], sugar: [0.1, N], sticky: [15, N] }), [[{ oats: 3, peanut: 2, honey: 3 }, "sheet", "fridge", 60]]);
  name("popcorn", 79.8, 0, hot({ corn: [0.35, N], pop: [0.5, N] }));
  name("maids", 79.7, 58, hot({ corn: [0.2, N] }), [[{ popcorn: 3 }, "cake", "medium", 20], [{ popcorn: 2, water: 2 }, "pot", "p-boil", 10]]);
  name("icedrink", 106, 0, cool({ chill: [0.08, N], wetness: [0.7, N], starch: [N, 0.03], egg: [N, 0.005], gelat: [N, 0.002] }), [[{ juice: 3, ice: 1 }, "cake", "fridge", 0]]);
  name("flaky", 48.5, 0, hot({ flaky: [0.5, N], wheaty: [0.6, N], fat: [0.1, N], sugar: [N, 0.14], set: [0.8, N] }));

  // ================= what can be wrong
  function fault(id, list, cost, not) { TK.fault({ id: id, for: list, not: not, cost: cost }); }
  var BAKED = ["cake", "cookie", "bread", "pancake", "cornbread", "almondcake", "flaky", "oatmeal"];
  fault("canyon", ["cheesecake"], function (M) { return cl((M.lost - 0.09) / 0.15) * 30; });
  // juice that leaked out and found nothing to hold it. Starch and oats hold some
  fault("soggy", BAKED, function (M) { return M.fruity ? cl((M.leaked * (1 - 0.7 * M.lost) - 9 * M.m.thick - 1.2 * M.m.oaty) / M.g / 0.16 - 0.75) * 34 : 0; });
  fault("stolen", BAKED, function (M) { return M.m.parch ? cl((M.stolen / (M.m.water + 1) - 0.16) / 0.3) * 32 : 0; });
  fault("limp", null, function (M) { return M.m.crunch ? cl((0.55 - M.crisp) / 0.4) * cl(M.crunchy * 7) * 13 : 0; });
  fault("rubbery", ["jello"], function (M) { return cl((M.firm - 2.3) / 2.5) * 36; });
  fault("maids", ["cake", "bread", "cookie", "pancake", "cornbread", "popcorn", "snackmix"], function (M) { return cl(M.corn * (1 - M.pop) * 9) * 40; });
  fault("runnyjam", ["jam"], function (M) { return cl((0.5 - M.lost) / 0.25) * 24; });
  fault("candied", ["jam"], function (M) { return cl((M.lost - 0.86) / 0.14) * 40; });
  // corn and cheese are allowed to be plain, a flourless cake may crumble, and butter dough is meant to be rich
  var PLAIN = ["cheesepull", "frico", "cheesepool", "quesadilla", "popcorn", "maids", "snackmix", "mush", "cornbread", "flaky", "jello", "unset", "eaten", "icedrink", "fruitsalad", "jam", "bakedfruit"];
  TK.faults.forEach(function (f) {
    if (f.id === "bland" || f.id === "fakeout") f.not = (f.not || []).concat(PLAIN);
    if (/^(flat|dry|sunk|overfizz)$/.test(f.id)) f.for = f.for.concat(f.id === "flat" ? ["cornbread"] : ["cornbread", "almondcake", "flaky"]);
    if (/^(crumbly|overmixed)$/.test(f.id)) f.for = f.for.concat("cornbread"); if (f.id === "overmixed" || f.id === "pale") f.for = f.for.concat("flaky");
    if (f.id === "pale") f.not = (f.not || []).concat("flaky"); // a biscuit this small dries out before it gets dark
    if (f.id === "salty") f.not = (f.not || []).concat("cheesepull", "frico", "cheesepool", "quesadilla", "snackmix", "popcorn");
    if (f.id === "sour") f.not = (f.not || []).concat("jam", "jello", "eaten", "unset", "fruitsalad", "icedrink", "bakedfruit");
    if (f.id === "sweet") f.not = f.not.concat("jam", "bites", "jello", "fruitsalad");
  });
  fault("grittymush", ["mush"], function (M) { return cl((18 - M.stewed) / 12) * 34; });
  fault("scorchedcorn", ["popcorn"], function (M) { return cl((M.brown - 1.3) / 2) * 30; });

  // ice that has melted is water now, so it isn't drawn any more
  var bowl = TK.describeBowl; TK.describeBowl = function (p) {
    var b = bowl(p), k = p.m.frozen ? p.zones[0].s[ICE] / p.m.frozen : 0; if (!p.m.frozen) return b;
    b.bits = b.bits.filter(function (P) { if (P.shape === "cube") P.n = Math.round(P.n * 4 * k) / 4; return P.n > 0; }); b.specks = b.specks.filter(function (P) { return P.chunk !== TK.foods.ice.chunk; }); return b;
  };
  // ================= how they look
  TK.looks.push(function (M, d) {
    var n = d.dish, m = M.m, live = !n, f = d.form;
    d.pop = M.pop; d.stringy = M.stringy; d.split = M.split;
    if (m.frozen) { var ice = 0; M.part.zones.forEach(function (z) { ice += z.s[ICE]; }); d.pieces = d.pieces.filter(function (P) { if (P.shape === "cube") P.n *= ice / m.frozen; return P.shape !== "cube" || P.n > 0.1; }); }
    d.pieces.forEach(function (P) { P.pop = M.pop; P.ooze = M.ooze; P.limp = M.x.limp; P.plump = M.x.plump; P.soft = cl(M.leaked / (m.fruit * 0.86 + 1)); });
    var on = function (l) { return l.indexOf(n) >= 0; }, corn = M.corn > 0.3, wet = M.fruity > 0.5 && !M.wetFlour, gel = m.gelat > 0 && M.jell > 0.5 && !M.heated && M.wetness > 0.5;
    var form = on(["jello"]) || live && gel ? "jelly" : corn && !(d.frost > 0.4) ? "popcorn" : on(["jam", "fruitsalad", "bakedfruit", "icedrink", "mush"]) || live && M.pot && f !== "bowl" || live && wet && !d.frost ? M.sheet ? "tossed" : "bowl" : on(["snackmix"]) ? "tossed" : on(["quesadilla"]) ? "tacos" : on(["cheesepull", "cheesepool"]) ? "melt" : on(["frico"]) ? "lace" : "";
    if (on(["cheesecake", "coldcheesecake"])) { d.bubbles = 0.03; d.canyon = cl((M.lost - 0.09) / 0.15) * (n === "cheesecake" ? 1 : 0); d.cracks = d.canyon > 0.2 ? 1 : 0; }
    if (n === "flaky") d.layers = M.flaky;
    if (!form) return;
    // boiled fruit colors everything around it
    if (form === "bowl" && M.pot && M.leaked) { var red = d.pieces.filter(function (P) { return /straw|apple|tidbit|berry/.test(P.shape); }).sort(function (a, b) { return b.n - a.n; })[0]; if (red) d.inside = TK.mixColor(d.inside, red.color, cl(red.soft * 0.4 + M.lost * 0.9) * 0.8); }
    d.form = form; d.kind = M.shape; d.h = M.h; d.puff = 0; d.eyes = 0; d.crush = 0; d.grains = 0; d.dryness = 0; d.bubbly = 0; d.holes = 0; d.cracks = 0; d.raw = 0;
    d.brown = M.brown; d.runny = form === "bowl" ? n === "mush" ? 0 : 1 : 0; d.crust = 0; d.firm = M.firm; d.bounce = cl(M.firm / 2.5);
    if (form === "bowl") d.top = d.inside; d.smoke = M.brown > 3 ? 1 : 0;
  });
})(typeof window !== "undefined" ? window : globalThis);
