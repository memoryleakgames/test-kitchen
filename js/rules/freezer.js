/* The freezer: added after everything else, as a test that a new tool needs no changes to the old files.
 * This file brings its own surrounding, reactions, measures, names and words.
 */
(function (root) {
  var TK = root.TK, cl = TK.cl, IX = TK.IX, N = null;
  TK.zoneState.ice = 0;
  TK.tool({ id: "freezer", name: "Freezer", rest: 0, heats: [["freezer", "Freezer", 0]], env: function () { return { above: 0, below: 0, air: 0.07, pan: 0.07 }; } });
  // Sugar and salt keep water liquid below 32°F. Pure water is hard at 32, ice cream around 10 to 20. TUNED
  TK.rule({ id: "freezes", on: "zone", src: "Dissolved sugar and salt lower the freezing point", run: function (z, p, env, dt, ask) {
    var w = z.s[IX.water] + z.s[IX.juice]; if (z.T > 34 || w < 0.05 * z.g0) { if (z.ice && z.T > 34) ask.nudge("ice", -z.ice * cl(0.2 * dt)); return; }
    var syrup = (z.s[IX.sugar] + 6 * z.s[IX.salt]) / w, t = cl((32 - 10 * syrup - z.T) / 6);
    if (t > z.ice) ask.nudge("ice", (t - z.ice) * cl(0.15 * dt));
  } });
  TK.gauge(function (M) { var ice = 0; M.part.zones.forEach(function (z) { ice += z.ice * (M.part.pan ? z.d : 1); }); M.ice = ice; M.air = Math.max(M.whip > 0.55 && M.whip < 1.5 ? M.whip : 0, M.goodFoam * (M.foamy > 0.25 ? 1 : 0)); M.waterG = M.water; });
  TK.result({ id: "icecream", rank: 120, cost: 0, when: { heated: [N, 0], ice: [0.35, N], cream: [0.45, N], sugar: [0.08, N], whip: [0.55, 1.5] }, ex: [] });
  TK.result({ id: "icepop", rank: 118, cost: 4, when: { heated: [N, 0], ice: [0.35, N], waterG: [0.6, N], starch: [N, 0.05], fat: [N, 0.1], egg: [N, 0.01] }, ex: [[{ cola: 4 }, "cake", "freezer", 90]] });
  TK.result({ id: "iceblock", rank: 110, cost: 48, when: { heated: [N, 0], ice: [0.35, N] }, ex: [[{ flour: 2, sugar: 2, butter: 2, egg: 2, milk: 2, powder: 2 }, "cake", "freezer", 90]] });
  Object.assign(TK.words, {
    icecream: ["Ice Cream, No Machine", "The whipped air kept the ice crystals small, and sugar stopped it from freezing rock hard.", ["Smooth. Cold. I forgot I was working."]],
    icepop: ["The Giant Ice Pop", "Water froze into crystals and pushed the sugar into the gaps between them.", ["I would like a stick. A very big stick."]],
    iceblock: ["The Batter Brick", "The water in it froze, but nothing set. Let it thaw and you have batter again. (In a real kitchen, never eat raw flour, eggs or batter.)", ["I tried to cut it. The knife asked for a day off."]]
  });
  TK.good.push("icecream", "icepop");
})(typeof window !== "undefined" ? window : globalThis);
