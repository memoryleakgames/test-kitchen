/* The path a dish takes: which stations it stops at, in what order, and what each one is called.
 * It knows no screens. kitchen.js shows the path along the top and has a screen for every station.
 *
 * gather  toast (a hot dry pan)  mix  crush (the stone mortar)  rest  cook  deco  res (the tasters)
 *
 * A recipe's path is worked out from its steps in recipes.js, so a new recipe needs nothing here. A recipe may give a
 * station its own name with n: { mix: "Season" }. Without a recipe, the kid picks every station, and usual() is the hint.
 */
(function (root) {
  var TK = root.TK, WORK = ["toast", "mix", "crush", "rest"];
  TK.STATIONS = ["gather"].concat(WORK, "cook", "deco", "res");
  var NAME = { gather: "Gather", toast: "Toast", mix: "Mix", crush: "Crush", rest: "Rest", cook: "Cook", deco: "Decorate", res: "Taste" };
  var COOK = { oven: "Bake", griddle: "Cook", pot: "Simmer", steamer: "Steam", fryer: "Fry", fridge: "Chill", freezer: "Freeze" };

  function own(st) { return st.t || st.l ? "toast" : st.w ? "rest" : st.m ? (/crush|mash/.test(st.v) ? "crush" : "mix") : ""; }
  // where step i of a recipe happens. Ingredients go in at the station that uses them next
  TK.stationOf = function (q, i) {
    for (; i < q.s.length; i++) if (own(q.s[i])) return own(q.s[i]);
    return q.o.min ? "cook" : "deco";
  };
  function once(list) { return list.filter(function (k, i) { return list.indexOf(k) === i; }); }
  TK.pathOf = function (q) { return once(["gather"].concat(q.s.map(function (st, i) { return TK.stationOf(q, i); }), q.o.min ? "cook" : [], "deco", "res")); };
  // the same for a finished plan, which may be nobody's recipe
  TK.pathFrom = function (plan) {
    return once(["gather"].concat(plan.steps.map(function (s) { return s.do === "toast" || s.do === "line" ? "toast" : s.do === "rest" ? "rest" : s.do === "mix" ? (/crush|mash/.test(s.speed) ? "crush" : "mix") : ""; }).filter(Boolean)));
  };

  // is this the kind of food that gets frosting, or the kind that gets a pinch of salt?
  var PLAIN = /^(breads|mexico)$/, SWEETS = /^(flan|churro)$/, SAVORY = /^(whipped|popcorn|jam|cornbread|flaky|jello)$/;
  TK.isDessert = function (r, q) { return q ? !(PLAIN.test(q.pack || "") && !SWEETS.test(q.makes) || SAVORY.test(q.makes)) : !TK.byHand(r); };
  TK.stationName = function (id, r, q) {
    if (q && q.n && q.n[id]) return q.n[id];
    if (id === "mix" && q && TK.byHand(r, q)) return q.s.some(function (s) { return s.m === "g2"; }) ? "Knead" : "Stir";
    if (id === "cook" && q) return q.o.heat === "p-boil" ? "Boil" : COOK[TK.heat(q.o.heat).tool];
    return id === "deco" && !TK.isDessert(r, q) ? "Finish" : NAME[id];
  };

  // ---- without a recipe. What a cook would most likely do next with this bowl
  function juicy(r) { var m = TK.measure(r); return m.veg > 0.5 * m.g && m.starch < 0.2 * m.g && !m.meat; }
  function soupy(r) { var m = TK.measure(r); return !!(r.popcorn || r.broth || r.rice || r.hominy) && !m.masa && !m.arepa && !m.teff && !r.flour && !r.whole; }
  TK.usual = function (here, p, r) {
    var m = p.m, x = p.mix;
    if (here === "gather" || here === "toast") return juicy(r) ? "crush" : soupy(r) ? "cook" : "mix";
    if (here === "crush") return juicy(r) ? "serve" : "cook";
    if (here === "mix") return (m.yeast || m.wild) && !x.rest ? "rest" : m.creamy > 0.5 && m.starch < 5 && !m.gel ? "serve" : "cook";
    return here === "rest" ? "cook" : "serve";
  };
  // the cooker to walk up to with this bowl. The knobs are still there to turn
  TK.suits = function (p, r) {
    var m = p.m, wet = m.water / (m.g || 1);
    if (r.popcorn > 1) return { pan: "pot", heat: "p-boil", min: 10 };
    if (r.gelatin) return { pan: "cake", heat: "fridge", min: 240 };
    if (!TK.byHand(r)) return { pan: "cake", heat: "medium", min: 30 };
    if (m.teff) return { pan: "pour", heat: "g-med", min: 3 };
    if (m.masa && !m.solid) return { pan: "thin", heat: "g-med", min: 3 };
    if (m.masa) return { pan: "husk", heat: "steam", min: 75 };
    if (m.arepa) return { pan: "thick", heat: "g-med", min: 12 };
    if (r.scallion && r.flour) return { pan: "coil", heat: "g-med", min: 8 };
    if (r.cornmeal || m.egg && m.starch > 20) return { pan: "cake", heat: "medium", min: 30 };
    if (r.flour || r.whole) return { pan: "thin", heat: "g-med", min: 3 };
    if (soupy(r) || wet > 0.8 && !m.meat) return { pan: "pot", heat: "p-sim", min: 30 };
    return { pan: "loose", heat: "g-high", min: 5 };
  };
})(typeof window !== "undefined" ? window : globalThis);
