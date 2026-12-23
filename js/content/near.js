/* How close a dish came to winning the dare, and one hint about what to try next.
 * TK.near[id](M, J, r, f) gets the same things as the dare's own win: the measures, the judgment, what went in, and what
 * is on top. It answers [how close, 0 to 1, the hint]. The bar should grow when the player moves the right way, and the hint
 * should point at the next thing that is missing, never at the whole answer.
 */
(function (root) {
  var TK = root.TK, cl = TK.cl;
  // the parts of a dare in the order they matter: [worth, how far along, what to say while it is missing]
  function parts(L, last) {
    var v = 0, all = 0, say = "", trust = 1; // what comes later counts for less while something before it is missing
    L.forEach(function (p) { var k = cl(+p[1] || 0); all += p[0]; v += p[0] * k * trust; trust *= 0.35 + 0.65 * k; if (!say && k < 0.97) say = p[2]; });
    return [v / all, say || last];
  }
  function up(v, goal) { return cl(v / goal); }
  function down(v, goal, far) { return cl((far - v) / (far - goal)); } // 1 at the goal or under it, 0 at far
  function floury(M) { return M.wetFlour ? 1 : 0; }
  function egged(r) { return (r.egg || 0) + (r.white || 0); }

  TK.near = {
    over: function (M, J, r) {
      var high = up(M.h * M.lift, 7.2);
      return parts([[1, M.heated, "Nothing climbs without heat."], [1, M.sheet ? 0 : 1, "A flat tray has no walls to climb over. Try a deeper pan."], [1, up(M.g, 350), "That was a small batch. Fill the pan up more."],
        [4, high, high > 0.75 ? "It got close to the edge. A little more fizz." : (r.powder || r.soda) ? "It rose, but not enough. Much more fizz." : "It needs something that makes bubbles."]], "Nearly over the edge. A bit more of everything.");
    },
    wobble: function (M, J, r) {
      return parts([[1, M.heated, "It has to be cooked before it can wobble."], [2, down(M.starch, 0.1, 0.3), "Flour makes things stand still. Use less, or none."], [2, egged(r) || r.cornstarch || r.gummy ? 1 : 0, "Eggs can turn milk into something that wobbles."],
        [2, r.gummy ? 1 : up(M.water, 0.4), "It needs more milk to wobble."], [1, up(M.sugar, 0.12), "A little sugar keeps it soft."]], "So close. Cook it more gently, or a little longer.");
    },
    bounce: function (M) {
      return parts([[1, floury(M), "Bounce comes from flour that has gotten wet."], [1, M.heated && M.tool === "oven", "This one has to come out of the oven."], [4, up(M.gluten, 0.9), M.gluten > 0.6 ? "Getting rubbery. Keep the mixer going." : "The mixer makes the bounce. Mix for much longer."]], "Almost a ball. Mix a bit more.");
    },
    coal: function (M) { return parts([[1, M.heated, "Coal needs heat. Lots of it."], [5, up(M.brown, 5.5), M.brown > 3.5 ? "Very dark, but still food. Keep going." : "Hotter, and for longer. Do not rescue it."]], "It is black, but it is not coal yet. Try something with flour in it."); },
    secret: function (M) {
      return parts([[1, M.heated, "It has to go in the oven, or there is no outside."], [1, floury(M), "A thick batter with flour in it hides secrets best."], [2, down(M.set, 0.6, 1), "The middle was done. Take it out sooner."], [2, up(M.brown, 1.6), "The outside gave it away. Use more heat for less time."]], "So sneaky, and nearly right. Try an even hotter oven.");
    },
    cloud: function (M, J, r) {
      var egg = M.white > 0.12, cream = M.cream > 0.4, air = egg ? M.goodFoam / 0.6 : cream ? (M.whip > 1.5 ? 0.5 : M.whip / 0.55) : 0;
      return parts([[1, egg || cream, "Two things hold a lot of air: egg whites, and cream."], [3, air, cream && M.whip > 1.5 ? "It was a cloud for a moment. Then you kept going." : egg && M.fat > 0.04 ? "Fat pops the bubbles. Whites only, no yolk or butter." : "It needs far more air. Use the fast button."], [1, down(M.starch, 0.1, 0.3), "Flour is heavy. Clouds have none."], [1, egg ? up(M.sugar, 0.25) : 1, "Sugar holds the bubbles up."]], egg ? "Now bake it low and slow, until it is dry." : "Lovely air. Do not cook it.");
    },
    butter: function (M, J, r) { return parts([[1, up(M.cream, 0.5), "Butter is hiding inside something you pour."], [1, r.butter ? 0 : 1, "No butter allowed. That is the whole dare."], [1, M.heated ? 0 : 1, "Do not cook it. This is all mixer."], [3, up(M.whip, 1.5), M.whip > 0.5 ? "You stopped at whipped cream. Go too far on purpose." : "Whip it. Keep whipping."]], "Almost. A bit more whipping."); },
    ice: function (M) { return parts([[1, M.tool === "freezer", "The oven will not help you here. Look for somewhere cold."], [4, up(M.ice, 0.9), M.ice > 0.4 ? "Frozen outside, soft in the middle. Leave it longer." : M.sugar + M.fat > 0.45 ? "Sugar and fat do not like to freeze. Water does." : "Not frozen yet. Leave it in for longer."]], "A little longer in there."); },
    fish: function (M, J, r) { return parts([[1, r.sardine ? 1 : 0, "There is no fish in it. That is rather the point."], [1, r.flour ? 1 : 0, "It should be a dessert, so it needs flour."], [4, J.score / 65, r.sardine > 1 ? "Too many fish. One is plenty." : M.g < 900 ? "They can taste it. A bigger batch hides more." : "It is well hidden, but the rest has to taste better."]], "They nearly liked it. One tiny fix."); },
    puddle: function (M) { return parts([[1, M.heated, "A cold puddle does not count. It has to be cooked."], [3, Math.max(up(M.water, 0.55), up(M.fat, 0.55)), "Too solid. Use more of something you can pour or melt."], [2, down(M.starch, 0.05, 0.25), "Flour soaks up puddles. Leave it out."]], "Eggs hold things together. A puddle must not be held together."); },
    glass: function (M) { return parts([[2, up(M.sugar, 0.85), "Too many things in there. Glass candy is nearly all one thing."], [1, M.heated, "It has to melt first."], [3, M.core > 385 ? 0.6 : up(M.core - 70, 230), M.core > 385 ? "It went past clear and burned. Take it out sooner." : "It melted, but it needs to get hotter to turn to glass."]], "Nearly see-through. Change the time a little."); },
    one: function (M) { return parts([[1, floury(M), "A cookie needs some flour."], [1, M.sheet, "Cookies go on the flat tray."], [1, M.heated, "They only spread when they bake."], [4, up(M.spread, 2), M.spread > 1.4 ? "They are nearly touching. More butter or more sugar." : "They stayed apart. Butter and sugar make cookies spread."]], "Nearly touching. A little less flour."); },
    party: function (M, J, r, f) { return parts([[2, floury(M) && M.heated ? 1 : 0, "Start with a cake. Cakes have flour in them."], [2, J.score / 72, "The cake under there has to taste good too."], [1, f && f.frosting ? 1 : 0, "It needs frosting. That is on the Decorate screen."], [1, f && f.frosting && !f.melted ? 1 : 0, "The frosting melted. Let the cake cool first."], [1, f && f.has.candle ? 1 : 0, "It is not a birthday without a candle."]], "One more look at the cake itself."); },
    slide: function (M, J, r, f) { return parts([[1, M.heated, "It has to come out of the oven hot."], [1, f && f.frosting ? 1 : 0, "No frosting, no landslide. Pick frosting, not drizzle."], [1, f && f.sunk ? 0 : 1, "The frosting sank. A landslide needs something to slide off."], [3, f ? up(f.melt, 0.6) : 0, f && f.melt > 0.2 ? "It slipped a little. Frost it the second it comes out." : "Far too tidy. Frost it while it is hot."]], "It moved! Hotter still."); },
    fresh: function (M, J, r) {
      return parts([[1, r.pineapple ? 1 : 0, "There is no pineapple in it."], [1, r.gelatin ? 1 : 0, "Gelatin is what makes it set."], [1, M.heated ? 0 : 1, "Gelatin sets when it is cold. Try the fridge."], [1, up(M.wetness, 0.5), "It needs more juice."], [3, up(M.jell, 0.55), M.alive > 0.002 ? "The pineapple ate the gelatin. Heat the fruit before anything else goes in." : "It is not firm yet. More time in the cold, or more gelatin."]], "Very nearly. More time in the cold.");
    },
    pull: function (M) { return parts([[2, up(M.cheesy, 0.15), "Only one kind of food stretches like that. It is in the fridge."], [1, M.heated, "Cold cheese snaps. Warm it up."], [3, up(M.stringy, 0.55), M.split > 0.3 ? "It got too hot and turned oily. Take it out sooner." : "It melted, but it did not stretch much. Some cheeses are stretchier."], [1, down(M.lost, 0.6, 0.9), "It dried out. Less time."]], "Nearly up on the chair. A little less time."); },
    layers: function (M, J, r) {
      return parts([[1, floury(M), "It needs flour and something wet."], [1, M.heated, "It still has to be baked."], [1, up(M.fat, 0.1), "Layers are made of butter."], [3, up(M.flaky, 0.5), M.even < 0.4 ? "Give it a short mix, so the butter and flour meet." : M.chill > 0.02 ? "The cold butter got mixed away. Stop mixing sooner." : "The butter blended in. It has to be frozen when it goes in."], [1, down(M.sugar, 0.14, 0.3), "That is too sweet for a biscuit."], [2, J.score / 72, "It has layers! Now make the rest of it better."]], "Layers, but not a biscuit yet. Use mostly flour.");
    },
    balloon: function (M) { return parts([[1, floury(M), "Bread starts with flour and water."], [1, M.tool === "griddle", "It puffs on a flat, hot griddle."], [4, up(M.puff, 0.8), M.puff > 0.3 ? "It puffed a little. Hotter, or a shorter time." : "No steam got trapped. Press it thin, and make it very hot."]], "Half a balloon. Let the dough rest first."); },
    wait: function (M, J) { return parts([[3, up(M.rest, 1440), M.rest > 100 ? "It waited, but not for days." : "It has to rest. Look for \u201cLet it rest\u201d on the Mix screen."], [1, floury(M), "It needs flour and water to wait with."], [2, J.score / 72, "The waiting worked. Now cook it so it tastes good."]], "Give it one more day."); },
    three: function (M, J, r, f) { return parts([[2, (f ? f.layers : 1) / 3, "Add a layer on the Decorate screen. You need three."], [2, J.score / 72, "The cake itself has to taste good too."], [2, f && f.layers > 1 ? down(f.lean, 0.03, 0.12) : 0, f && f.warm > 0.3 ? "It leaned, because it was still warm. Cool it first." : "It leaned. There is a button that trims the tops flat."], [1, f && f.layers > 1 ? down(f.out, 0.5, 1) : 0, "The filling squeezed out. Try a firmer one, or a cooler cake."]], "So nearly straight."); },
    tower: function (M, J, r, f) { return parts([[2, f && f.layers > 1 ? 1 : 0, "A tower needs more than one layer. Look on the Decorate screen."], [4, f && f.layers > 1 ? up(f.lean, 0.09) : 0, f && f.lean > 0.03 ? "It leans a little. Make it taller, or stack it hotter." : "Far too straight. Do not wait for it to cool."]], "One more push."); }
  };

  // what the ribbon shows: 1 once the dare is won, and never a full bar before that
  TK.nearDare = function (id, M, J, r, f) {
    var d = TK.dares.filter(function (q) { return q.id === id; })[0]; if (!d) return null;
    if (d.win(M, J, r, f)) return [1, ""];
    var n = TK.near[id](M, J, r, f); return [Math.min(0.95, Math.max(0.04, n[0])), n[1]];
  };
})(typeof window !== "undefined" ? window : globalThis);
