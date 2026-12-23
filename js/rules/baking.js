/* Reactions for mixing and baking. Each says where it comes from. "TUNED" marks numbers picked so known recipes
 * come out right, and "FUN" marks a place where the truth is bent on purpose.
 */
(function (root) {
  var TK = root.TK, cl = TK.cl, exp = TK.exp, IX = TK.IX, W = IX.water, GAS = IX.gas;
  var UNIT = 0.65; // grams of gas in one teaspoon of baking powder

  // ---- standing facts about a pile of ingredients, used by the rules below
  TK.derive = function (m) {
    m.dry = m.starch + m.protein + 0.001;
    m.loose = m.fat - 0.6 * m.nut; // ground nuts hold on to most of their oil
    m.runny = (m.water + 0.6 * m.loose) / (m.dry + 2 * m.egg + 0.35 * m.sugar + 2 * m.gel);
    m.str = (m.starch + 8 * m.egg + m.protein + 2 * m.gel) / (m.water + 0.7 * m.fat + 0.5 * m.sugar + 0.001); // can it hold itself up?
    if (m.water < 0.12 * m.dry) m.str *= 0.3; // dry starch never gels
    m.eggShare = (8 * m.egg) / (8 * m.egg + m.dry + 2 * m.gel);
    m.fuel = cl(((m.protein + m.egg) / (m.g || 1)) * 20) * (0.5 + cl((m.sugar / (m.g || 1)) * 2.2)) * (1 + 0.8 * cl((m.honey / (m.g || 1)) * 10)); // protein to brown, helped by sugar. Honey and fruit sugars brown faster than table sugar
    m.greasy = cl((m.loose / (m.dry + m.egg * 3) - 0.45) * 1.1);
    // any fat, even a yolk, holds egg foam back. src: Iowa State, Egg White Foams
    var whites = m.white + (m.whole / 50) * 33, fr = whites ? m.fat / whites : 9;
    m.foamy = m.g ? (m.white + m.whole) / m.g : 0;
    m.foamCap = !whites ? 0 : fr < 0.02 ? 1.6 : fr < 0.2 ? 0.34 : 0.08;
    m.creamy = m.g ? m.cream / m.g : 0;
    m.wetFlour = m.starch > 10 && m.water > 5;
    m.wheaty = m.starch ? m.wheat / m.starch : 0; // only wheat turns stretchy. Oats, corn and potato can't
    m.stretch = m.wetFlour && m.wheat > 10;
    m.bread = m.stretch && m.sugar / m.g < 0.09;
  };

  // ================= in the bowl. env.stir: 1 slow, 2 fast. env.sec: seconds of mixing in this tick
  function mixing(id, src, run) { TK.rule({ id: id, on: "part", src: src, run: function (x, p, env, dt, ask) { if (env.stir) run(x, p.m, env.stir === 2, env.sec, ask, p); } }); }
  mixing("blend", "TUNED", function (x, m, fast, s, ask) { ask.nudge("even", (1 - x.even) * s * (fast ? 0.75 : 0.3)); });
  mixing("gluten", "Stirring wet flour links its proteins; fat and cold get in the way. Rate TUNED", function (x, m, fast, s, ask, p) {
    if (m.wheat > 10) ask.nudge("gluten", Math.min(2 - x.gluten, s * (fast ? 0.17 : 0.05) * m.wheaty * cl(m.water / (m.starch * 0.45)) * (1 - 0.5 * cl(m.fat / m.starch)) * cl((p.zones[0].T - 10) / 50, 0.35, 1)));
  });
  mixing("eggFoam", "Iowa State, Egg White Foams: beating unfolds egg proteins around air; sugar and acid slow overbeating", function (x, m, fast, s, ask) {
    if (m.starch < 5 && m.foamy > 0.25 && x.foam < m.foamCap) {
      var top = fast ? m.foamCap : Math.min(0.5, m.foamCap);
      if (x.foam < top) ask.nudge("foam", Math.min(top - x.foam, s * (fast ? 0.17 : 0.06) * (x.foam > 1 && (m.sugar > 20 || m.acid > 1.25) ? 0.35 : 1)));
    } else if (x.foam > 0) ask.nudge("foam", -Math.min(x.foam, s * (fast ? 0.15 : 0.022))); // folding is gentle, beating is not
  });
  mixing("whipCream", "Fat globules clump around air, then churn into butter. Rate TUNED", function (x, m, fast, s, ask) {
    var top = fast ? 2 : 0.6;
    if (m.creamy > 0.5 && x.whip < top) ask.nudge("whip", Math.min(top - x.whip, s * (fast ? 0.15 : 0.05)));
  });
  mixing("creaming", "Sugar crystals cut air into solid butter. Rate TUNED", function (x, m, fast, s, ask) {
    if (m.fat - m.oil - m.nut > 20 && m.sugar > 30 && m.water < m.fat && m.starch < 5) ask.nudge("cream", Math.min(1 - x.cream, s * (fast ? 0.16 : 0.05)));
  });

  // ================= in every slice, whatever the tool
  function zone(id, src, run) { TK.rule({ id: id, on: "zone", src: src, run: run }); }
  zone("acidMeetsSoda", "Soda and acid make carbon dioxide as soon as both are wet", function (z, p, env, dt, ask) {
    var s = z.s; if (s[W] < 0.02 * z.s[IX.soda] || !s[IX.soda] || !s[IX.acid]) return;
    var r = Math.min(s[IX.soda], s[IX.acid]) * cl(4 * dt * (0.1 + 0.9 * p.mix.even));
    ask.move("soda", "gas", r * 0.39); ask.move("soda", "rest", r * 0.61); ask.move("acid", "rest", r);
  });
  zone("powderHeats", "Double-acting powder lets go of most of its gas above about 140°F", function (z, p, env, dt, ask) {
    if (z.T > 130 && z.s[W] > 0) { var r = z.s[IX.powder] * cl(0.6 * dt * cl((z.T - 130) / 20)); ask.move("powder", "gas", r * 0.13); ask.move("powder", "rest", r * 0.87); }
  });
  zone("sodaHeats", "Hot baking soda turns to washing soda, which tastes soapy", function (z, p, env, dt, ask) {
    if (z.T > 170) { var r = z.s[IX.soda] * cl(0.3 * dt); ask.move("soda", "gas", r * 0.117); ask.move("soda", "alkali", r * 0.883); }
  });
  zone("stirOutGas", "Stirring pops bubbles", function (z, p, env, dt, ask) {
    if (env.stir) ask.move("gas", "gone", z.s[GAS] * env.sec * (env.stir === 2 ? 0.05 : 0.015));
  });
  zone("boil", "Water leaves as steam at 212°F and holds the food there until it is nearly gone. 2260 J per gram", function (z, p, env, dt, ask) {
    if (z.T <= 212) return;
    var free = z.s[W] - 0.03 * z.g0; if (free <= 0) return;
    var perG = TK.HEAT.LATENT / TK.HEAT.C / z.g0, over = z.T - 212, r = Math.min(free, over / perG); // grams, and degrees per gram
    ask.move("water", "gone", r); ask.nudge("T", -r * perG);
  });
  zone("surfaceDries", "Hot air dries the outside well before it boils. Rate TUNED", function (z, p, env, dt, ask) {
    if (!z.face || z.T < 110 || env.wet) return;
    var r = Math.min(z.s[W] - 0.02 * z.g0, z.g0 * 0.05 * dt * cl((z.T - 110) / 100)); if (r <= 0) return;
    ask.move("water", "gone", r); ask.nudge("T", (-r * TK.HEAT.LATENT) / TK.HEAT.C / z.g0);
  });
  zone("eggSets", "Egg proteins set from about 145 to 180°F", function (z, p, env, dt, ask) { var t = cl((z.T - 145) / 35); if (t > z.eggSet) ask.nudge("eggSet", (t - z.eggSet) * cl(2 * dt)); });
  zone("starchSets", "Wheat starch swells and sets from about 160 to 200°F", function (z, p, env, dt, ask) { var t = cl((z.T - 162) / 36); if (t > z.starchSet) ask.nudge("starchSet", (t - z.starchSet) * cl(2 * dt)); });
  zone("browns", "Maillard browning: protein and sugar on a dry, hot surface. It speeds up with heat and with leftover soda. Rate TUNED", function (z, p, env, dt, ask) {
    var T = Math.max(z.T, z.face, z.under); if (T < 215) return;
    ask.nudge("brown", dt * 0.25 * exp((T - 300) / 42) * p.m.fuel * cl((T - 215) / 50) * (1 - 0.8 * cl(z.s[W] / z.g0 / 0.2)) * (1 + 1.1 * cl(((z.s[IX.soda] + z.s[IX.alkali]) / z.g0) * 100)));
  });
  zone("caramelizes", "Table sugar breaks down and browns above about 320°F, with no protein needed. Rate TUNED", function (z, p, env, dt, ask) {
    var T = Math.max(z.T, z.face, z.under); if (T > 290) ask.nudge("brown", dt * 0.08 * (p.m.sugar / p.m.g) * exp((T - 330) / 20));
  });
  zone("melts", "Butter melts from about 90°F", function (z, p, env, dt, ask) { var t = cl((z.T - 82) / 16); if (t !== z.melt) ask.nudge("melt", (t - z.melt) * (t > z.melt ? cl(1.2 * dt) : 0)); });

  function set(z, p) { return z.eggSet * p.m.eggShare + z.starchSet * (1 - p.m.eggShare); }
  TK.setOf = set;
  // teaspoons of powder's worth of lift per 300 g, with whipped-in air counted the same way
  function lift(z, p) {
    var x = p.mix, m = p.m, good = TK.goodFoam(x);
    return (z.s[GAS] / UNIT) / (z.g0 / 300) * (0.5 + 0.5 * cl(x.even / 0.8)) + (m.foamCap < 1 ? 4 : 2.5) * good * m.foamy + (m.starch > 10 ? 0.3 * x.cream * cl((m.fat / m.starch) * 2) : 0);
  }
  TK.liftOf = lift;
  TK.goodFoam = function (x) { return x.foam <= 1.2 ? Math.min(1, x.foam) : cl(1 - (x.foam - 1.2) * 2.2); };
  TK.strOf = function (p) { return p.m.str * (0.55 + 0.45 * cl(p.mix.even / 0.8)); };
  function warm(z) { return cl((z.T - 90) / 95); }
  zone("rises", "Gas and steam grow as they warm, until the food sets around them. Amounts TUNED", function (z, p, env, dt, ask) {
    if (!p.pan || z.T < 90) return;
    var t = (0.12 + 0.25 * cl((p.m.egg / p.m.g) * 12)) * warm(z) + Math.min(lift(z, p), 2.6) * 0.42 * warm(z) * cl(TK.strOf(p) / 0.42, 0.1, 1);
    if (t > z.rise) ask.nudge("rise", (t - z.rise) * cl(1.5 * dt) * (1 - 0.8 * cl((set(z, p) - 0.6) / 0.4)));
  });
  zone("collapses", "Bubbles that outgrow their walls burst. Too much gas, or walls too weak. Amounts TUNED", function (z, p, env, dt, ask) {
    if (!p.pan || z.T < 158) return;
    var G = lift(z, p), s = TK.strOf(p), over = cl((G - 1.5 - 0.8 * cl((s - 0.6) * 3)) / 1.6), weak = cl((0.33 - s) / 0.17);
    var t = cl((over * 0.95 + weak * 0.7 * cl(G / 1.2)) * cl((warm(z) - 0.72) / 0.28));
    if (t > z.fall) ask.nudge("fall", (t - z.fall) * cl(1.5 * dt));
  });
  zone("sags", "Taken out early, bubbles shrink and an unset middle sinks", function (z, p, env, dt, ask) {
    if (!p.pan || z.T > z.top - 4 || z.top < 110) return;
    var s = set(z, p); if (s < 0.75 && lift(z, p) > 0.4 && z.fall < 0.55) ask.nudge("fall", (0.55 - z.fall) * cl(0.5 * dt));
  });
  TK.rule({ id: "spreads", on: "part", src: "Melting butter lets dough run on a sheet until it sets. Amounts TUNED", run: function (x, p, env, dt, ask) {
    var pan = TK.pans[p.pan]; if (!pan || !pan.spread) return;
    var mid = p.zones[p.zones.length >> 1], t = cl(pan.spread(p) + 0.8 * p.m.greasy, 1, 2.6);
    if (mid.melt > 0.05 && p.spread < t) ask.nudge("spread", (t - p.spread) * cl(1.5 * dt * mid.melt) * (1 - cl(set(mid, p) * 1.2)));
  } });
  TK.rule({ id: "soaksThrough", on: "touch", src: "Water moves from wetter food into drier food it touches. Rate TUNED", run: function (up, low, env, dt) {
    if (env.stir) return;
    var A = up.zones[up.zones.length - 1], B = low.zones[0], wa = A.s[W] / A.g0, wb = B.s[W] / B.g0, r = 0.03 * dt * (wa - wb) * Math.min(A.g0, B.g0);
    r = r > 0 ? Math.min(r, A.s[W]) : -Math.min(-r, B.s[W]);
    A.s[W] -= r; B.s[W] += r;
  } });

  // ================= tools and pans: only surroundings
  TK.tool({ id: "mixer", name: "Mixer" });
  TK.tool({ id: "oven", name: "Oven", heats: [["low", "Low", 250], ["gentle", "Gentle", 300], ["medium", "Medium", 350], ["hot", "Hot", 425], ["inferno", "Inferno", 500]],
    env: function (st, pan) { return { above: st.heat, below: st.heat, air: 0.088, pan: pan && pan.under ? pan.under : 0.088 }; } });
  TK.tool({ id: "counter", name: "Counter", env: function () { return { above: 70, below: 70, air: 0.045, pan: 0.045 }; } });
  function foamPuff(p) { var m = p.m; return m.starch / m.g < 0.1 ? 2.2 * TK.goodFoam(p.mix) * cl(m.foamy * 2.5) : 0; }
  // the pan fits the batter, the way a cook would pick one: a small pan, then a 9 by 13, then two or more of those.
  // Much deeper than that, batter burns outside before the middle sets, however long it bakes. A full small pan still can
  // be fooled into looking done, which is half the fun, but there is always a heat and a time that bakes it through
  var SMALL = 314, BIG = 755, FULL = 4.3, DEEP = 3.6;
  TK.panFor = function (p) { var v = p.m.g * 0.95; if (v <= SMALL * FULL) return { big: 0, n: 1, area: SMALL }; var n = Math.min(9, Math.ceil(v / (BIG * DEEP))); return { big: 1, n: n, area: BIG * n }; };
  TK.pans.cake = { name: "Cake pan", height: function (p) { return cl((p.m.g * 0.95) / TK.panFor(p).area, 0.15, 9); }, body: function () { return 1; } };
  // a muffin cup holds about 75 g. More batter means more cups, not deeper ones, and past 12 cups a second pan goes in
  TK.pans.loaf = { name: "Loaf pan", height: TK.pans.cake.height, body: TK.pans.cake.body }; // the same amount of room in another shape
  TK.muffins = function (p) { var cups = Math.max(1, Math.round(p.m.g / 75)); return { cups: cups, n: Math.ceil(cups / 12) }; };
  TK.pans.muffin = { name: "Muffin pan", height: function (p) { return cl(p.m.g / TK.muffins(p).cups / 75, 0.4, 1.3) * 2.1; } };
  TK.pans.sheet = { name: "Cookie sheet", under: 0.05,
    height: function (p) { return cl(1.45 - 0.75 * p.m.runny, 0.25, 1.5) + foamPuff(p); },
    spread: function (p) { return cl(1 + 0.55 * p.m.runny + (0.3 * p.m.sugar) / p.m.g, 1, 2.6); },
    body: function (p) { var f = foamPuff(p); return 1 / (1 + f); } };
  TK.pans.top = { name: "On top", height: function (p) { return cl((p.m.g * 0.95) / 314, 0.1, 6); } };

  // ================= the stages a bowl can go through
  TK.STAGES = { m0: "Unmixed", m1: "Lumpy", m2: "A few lumps", m3: "Smooth", g1: "Stretchy", g3: "Overmixed", g2: "Stretchy dough", f0: "Foamy", f1: "Soft peaks", f2: "Stiff peaks", f3: "Overbeaten", c0: "Bubbly", c1: "Floppy", c2: "Whipped", c3: "Grainy", c4: "Butter" };
  function ladder(v, cuts, ids, stop) { var i = 0; while (i < ids.length - 1 && v >= cuts[i + 1]) i++; return { ids: ids, i: i, f: cl((v - cuts[i]) / (cuts[i + 1] - cuts[i])), stop: stop === undefined ? ids.length - 1 : stop }; }
  // every stage this bowl can reach, in order, and where it is now. stop: the last one it can get to
  TK.track = function (p) {
    var m = p.m, x = p.mix; if (!m.g) return null;
    if (m.creamy > 0.5) return ladder(x.whip, [0, 0.35, 0.7, 1.2, 1.5, 2], ["c0", "c1", "c2", "c3", "c4"]);
    if (m.starch < 5 && m.foamy > 0.25 && m.foamCap > 0.1) return ladder(x.foam, [0, 0.35, 0.85, 1.2001, 1.6], ["f0", "f1", "f2", "f3"], m.foamCap < 1 ? 0 : 3);
    var t = ladder(x.even, [0, 0.12, 0.5, 0.82, 1], ["m0", "m1", "m2", "m3"]);
    if (!m.wetFlour) return t;
    if (!m.stretch) return t;
    if (x.even < 0.82 && x.gluten <= 0.75) { t.ids = t.ids.concat(m.bread ? ["g2"] : ["g1", "g3"]); t.stop = t.ids.length - 1; return t; }
    var g = m.bread ? ladder(x.gluten, [0, 1, 2], ["m3", "g2"]) : ladder(x.gluten, [0, 0.75, 1, 2], ["m3", "g1", "g3"]);
    return { ids: ["m0", "m1", "m2"].concat(g.ids), i: g.i + 3, f: g.f, stop: g.ids.length + 2 };
  };
  TK.stage = function (p) { var t = TK.track(p); return t ? t.ids[t.i] : null; };
  TK.reached = function (p, id) {
    var t = TK.track(p); if (!t) return true;
    var want = t.ids.indexOf(id); if (want < 0) return p.mix.even >= 0.84; // this bowl has no such stage
    if (t.stop < want) return p.mix.even >= 0.84 && t.i >= t.stop && t.f >= 0.9;
    return id === "m3" ? p.mix.even >= 0.84 && t.i >= want : t.i > want || (t.i === want && t.f >= 0.3);
  };
})(typeof window !== "undefined" ? window : globalThis);
