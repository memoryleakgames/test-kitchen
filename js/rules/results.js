/* What the food can turn out to be. To add one: a row here, its words in content/words.js, and an example in ex. */
(function (root) {
  var TK = root.TK, cl = TK.cl, N = null;
  function name(id, rank, cost, when, ex) { TK.result({ id: id, rank: rank, cost: cost, when: when, ex: ex || [] }); }
  // ex: [ingredients, pan, heat, minutes]. Mixed until smooth.
  var CAKE = { flour: 2, sugar: 2, butter: 2, egg: 2, milk: 2, powder: 2 }, COOKIE = { flour: 2, sugar: 3, butter: 4, egg: 2, soda: 1, chips: 3 };

  // not cooked
  name("butter", 100, 12, { heated: [N, 0], cream: [0.5, N], whip: [1.5, N] });
  name("whipped", 99, 0, { heated: [N, 0], cream: [0.5, N], whip: [0.55, 1.5] });
  name("nobake", 90, 40, { heated: [N, 0], sticky: [N, 10] }, [[{ sugar: 3 }, "cake", 350, 0]]);
  name("raw", 89, 70, { heated: [N, 0] }, [[CAKE, "cake", 350, 0]]);
  // cooked, strangest first
  name("charcoal", 80, 90, { heated: [1, N], brown: [5.5, N] }, [[CAKE, "cake", 350, 90]]);
  name("fish", 78, 45, { heated: [1, N], fishy: [0.7, N] }, [[{ sardine: 3 }, "cake", 350, 20]]);
  name("grease", 76, 75, { heated: [1, N], fat: [0.55, N], starch: [N, 0.2] }, [[{ butter: 5 }, "cake", 350, 20]]);
  name("dust", 74, 75, { heated: [1, N], dusty: [1, N] }, [[{ flour: 4 }, "cake", 350, 30]]);
  name("meringue", 72, 0, { heated: [1, N], white: [0.15, N], starch: [N, 0.1], sugar: [0.25, N], goodFoam: [0.6, N], fat: [N, 0.04], lost: [0.25, N] });
  var SWEET = { heated: [1, N], sweetStuff: [0.62, N], starch: [N, 0.12], egg: [N, 0.03] };
  function sweet(o) { return Object.assign({}, SWEET, o); }
  name("goo", 70, 32, sweet({ goo: [1, N], core: [N, 290] }), [[{ gummy: 4 }, "cake", 350, 10]]);
  name("burntsugar", 69, 75, sweet({ core: [385, N] }));
  name("candy", 68, 10, sweet({ core: [300, 385] }), [[{ sugar: 3 }, "cake", 350, 45]]);
  name("hotsugar", 67, 55, sweet({}), [[{ sugar: 4 }, "cake", 250, 10]]);
  name("crust", 66, 55, { heated: [1, N], water: [0.55, N], str: [N, 0.24], lost: [0.75, N] });
  name("soup", 65, 62, { heated: [1, N], water: [0.55, N], str: [N, 0.24], thick: [N, 0.035] }, [[{ milk: 5, flour: 1 }, "cake", 350, 30], [{ water: 4 }, "cake", 350, 20]]);
  name("rawhot", 60, 70, { heated: [1, N], set: [N, 0.35] }, [[CAKE, "cake", 350, 10]]);
  name("custard", 56, 4, { heated: [1, N], egg: [0.02, N], starch: [N, 0.1], str: [0.24, N], sugar: [0.12, N] });
  name("eggs", 55, 10, { heated: [1, N], egg: [0.02, N], starch: [N, 0.1], str: [0.24, N] }, [[{ egg: 6 }, "cake", 350, 20]]);
  name("blob", 53, 32, { heated: [1, N], str: [N, 0.24], goo: [1, N] });
  name("pudding", 52, 30, { heated: [1, N], str: [N, 0.24] }, [[{ milk: 4, sugar: 1, cornstarch: 4 }, "cake", 350, 45]]);
  name("gooey", 50, 26, { heated: [1, N], set: [0.35, 0.8] });
  name("cookie", 48, 0, { heated: [1, N], sheet: [1, N], sugar: [0.14, N], water: [N, 0.36] }, [[COOKIE, "sheet", 350, 10]]);
  name("oatmeal", 47, 4, { heated: [1, N], sugar: [N, 0.26], oaty: [0.5, N], water: [0.3, N] }, [[{ oats: 4, milk: 2, brown: 0.3 }, "cake", 350, 30]]);
  name("crumbly", 46.5, 34, { heated: [1, N], plain: [1, N], wheaty: [N, 0.3], starch: [0.12, N] }, [[{ cornstarch: 8, crisps: 4, milk: 1, butter: 1 }, "cake", 350, 30]]);
  name("brick", 46, 42, { heated: [1, N], plain: [1, N], dense: [1, N] }, [[{ flour: 3, milk: 1.5 }, "cake", 350, 30]]);
  name("bread", 45, 0, { heated: [1, N], plain: [1, N] });
  name("pancake", 44, 0, { heated: [1, N], flatPan: [1, N] }, [[{ flour: 2, egg: 1, milk: 3, powder: 2, sugar: 1 }, "sheet", 350, 10]]);
  name("cake", 40, 0, { heated: [1, N] }, [[CAKE, "cake", 350, 30]]);
  TK.gauge(function (M) {
    M.wheaty = M.m.wheaty; M.oaty = M.m.starch ? M.m.oaty / M.m.starch : 0; M.thick = M.m.thick / (M.m.water + 0.001);
    M.sweetStuff = M.sugar + M.gel; M.flatPan = M.sheet || /^(thin|thick|batter|pour|coil)$/.test(M.part.pan) ? 1 : 0;
    M.plain = M.sugar < 0.09 || M.str > 1.05 ? 1 : 0;
    M.dense = M.lift * (1 - 0.55 * M.fall) < 1.42 || (M.str > 1.05 && M.gas < 0.5) ? 1 : 0;
  });

  // ---- what can be wrong with it
  var BAKED = ["cake", "cookie", "bread", "pancake", "gooey"], DOUGH = ["cake", "cookie", "pancake", "gooey"], TALL = ["cake", "bread", "pancake", "gooey"];
  var NOTBURNT = ["charcoal", "soup", "dust", "raw", "burntsugar", "nobake", "whipped", "butter"];
  function fault(id, o, cost) { o.id = id; o.cost = cost; TK.fault(o); }
  fault("fakeout", {}, function (M) { return M.heated && M.set < 0.6 ? 34 * cl((M.brown - 0.8) / 1) : 0; });
  fault("burnt", { not: NOTBURNT }, function (M) { return cl((M.brown - 1.9) / 2.2) * 58; });
  fault("pale", { for: BAKED }, function (M) { var gold = M.sheet ? 0.06 : 0.3; return cl((gold - M.brown) / gold) * 9; });
  fault("dry", { for: BAKED }, function (M) { return cl((M.lost - (M.sheet ? 0.5 : 0.3)) / 0.35) * 30; });
  fault("flat", { for: TALL }, function (M) { return cl((1.38 - M.lift) / 0.26) * 20; });
  fault("overfizz", { for: TALL }, function (M) { return M.gas > 1.9 ? M.fall * 48 : 0; });
  fault("sunk", { for: TALL }, function (M) { return M.gas > 1.9 ? 0 : M.fall * 48; });
  fault("spread", { for: ["cookie"] }, function (M) { return cl((M.spread - 1.95) / 0.5) * 22; });
  fault("tough", { for: BAKED }, function (M) { return cl((M.str - 0.8) / 0.5) * 18; });
  fault("greasy", { for: BAKED }, function (M) { return cl((M.greasy - 0.45) / 0.5) * 22; });
  fault("lumpy", { not: ["dust", "charcoal"] }, function (M) { return M.wetFlour ? cl((0.72 - M.even) / 0.5) * 44 : 0; });
  fault("overmixed", { for: DOUGH }, function (M) { return M.wetFlour ? cl((M.gluten - 0.7) / 0.55) * 42 : 0; });
  fault("overwhipped", {}, function (M) { return M.foamy > 0.2 ? cl((M.foam - 1.2) / 0.3) * 36 : 0; });
  fault("grainy", { for: ["whipped"] }, function (M) { return cl((M.whip - 1.2) / 0.2) * 14; });
  fault("floppy", { for: ["whipped"] }, function (M) { return cl((0.75 - M.whip) / 0.2) * 12; });
  fault("volcano", {}, function (M) { return M.volcano ? 24 : 0; });
  fault("soapy", {}, function (M) { return cl((M.leftSoda / 5 / M.kg - 1.7 + Math.max(0, M.m.powder / 5 / M.kg - 4) * 0.9) / 3.5) * 42; });
  fault("salty", {}, function (M) { return cl((M.m.salt / M.g - 0.011) / 0.02) * 40; });
  fault("bland", {}, function (M) { return M.starch > 0.15 && !M.m.salt && !M.m.cheese ? cl((0.1 - M.sugar) / 0.1) * 9 : 0; });
  fault("sweet", { not: ["candy", "meringue"] }, function (M) { return cl((M.sugar - 0.43) / 0.25) * 16; });
  fault("sour", {}, function (M) { return cl(M.m.sour / M.kg / 2.6) * 36; });
  fault("spicy", {}, function (M) { return cl(M.m.hot / M.kg / 7) * 42; });
  fault("fishy", {}, function (M) { return cl(M.m.fish / M.kg / 1.1) * (M.sugar > 0.08 ? 52 : 24); });
  fault("mustard", {}, function (M) { return cl(M.m.mustard / M.kg / 7) * 30; });
  fault("ketchup", {}, function (M) { return cl(M.m.tomato / M.kg / 7) * 34; });
  fault("leafy", {}, function (M) { return cl(M.m.leafy / M.kg / 4) * (M.sugar > 0.08 ? 38 : 12); });
  fault("cinnamon", {}, function (M) { return cl((M.m.cinnamon / M.kg - 4) / 6) * 34; });
  fault("crumbly", { for: DOUGH }, function (M) { return M.starch > 0.12 ? cl((0.45 - M.wheaty) / 0.45) * 26 * (1 - 0.6 * cl(M.egg * 40)) : 0; }); // egg does some of the holding
  fault("cheesy", {}, function (M) { return cl(M.m.cheese / M.kg / 6) * (M.sugar > 0.15 ? 14 : 2); });
})(typeof window !== "undefined" ? window : globalThis);
