/* Fillings for between the layers, and everything there is to say about a stack.
 * steps: how the filling is made, by the same rules as everything else. runny: how soft it is when cool. melts: how much
 * warmth softens it. icing: it comes in the flavor you picked. bit: what sits in it, { shape, color }.
 */
(function (root) {
  var TK = root.TK, add = function (k, n) { return { do: "add", what: k, n: n }; }, mix = function (v, m) { return { do: "mix", speed: v, until: m }; };
  TK.fillings = {
    frosting: { name: "Plain frosting", icing: 1, runny: 0, melts: 1, steps: TK.coats.frosting.steps },
    cream: { name: "Whipped cream", color: [255, 253, 246], runny: 0.12, melts: 0.9, steps: [add("cream", 3), add("sugar", 1), mix("fast", "c2")] },
    berries: { name: "Berries and cream", color: [255, 250, 244], bit: { shape: "straw", color: [226, 38, 58] }, runny: 0.16, melts: 0.85, steps: [add("cream", 3), add("strawberry", 1), mix("fast", "c2")] },
    jam: { name: "Strawberry jam", color: [206, 34, 58], runny: 0.5, melts: 0.25, steps: [add("jam", 3)] },
    choc: { name: "Chocolate", color: [92, 48, 28], runny: 0.05, melts: 0.95, steps: [add("chips", 2), add("cream", 1), mix("slow", "m3")] },
    peanut: { name: "Peanut butter", color: [204, 142, 74], runny: 0.1, melts: 0.35, steps: [add("peanut", 2)] },
    banana: { name: "Banana slices", color: [255, 250, 236], bit: { shape: "coin", color: [255, 232, 150] }, runny: 0.14, melts: 0.5, steps: [add("banana", 1), add("cream", 1), mix("slow", "m3")] },
    sardine: { name: "Sardines", color: [196, 208, 214], bit: { shape: "fish", color: [125, 147, 165] }, runny: 0.2, melts: 0.1, steps: [add("sardine", 1)] }
  };
  Object.assign(TK.decoPip, {
    hotStack: "It just came out, and it is hot. Frost it now, let it cool, or stack another cake on top.",
    coolStack: "It is cool. Frosting will stay put, and so will another cake on top.",
    pick: "Pick a filling. Another cake goes on top of it.",
    noSheet: "This is too flat to stack. Bake it in the round pan or the loaf pan, and you can add layers.",
    noMuffins: "Muffins only come in one layer. Bake it in the round pan, and you can stack it.",
    noFlow: "It overflowed, so there is no flat top to stack on. Use less baking powder or a bigger pan.",
    noRaw: "The middle is still raw. Another cake would sink right in. Bake it longer first.",
    noSoft: "This is too soft to hold up another layer. Layers need a cake from the oven.",
    layer2: "I baked another one just like it while you were busy. Up it goes.",
    layer3: "Three layers. That is as high as I can reach.",
    full: "Three layers is my limit. Any taller, and it would hit the lamp. Undo takes one off.",
    slip: "It is sliding! The filling melted, and now nothing is holding on.",
    ooze: "Some of the filling is leaving. The weight is pushing it out.",
    wobble: "It leans because the tops are round. Trim them flat, and it will stand up straight.",
    stillTops: "Cooler, but it still leans. The round tops are doing that. Trim them flat.",
    stillSlid: "Cooler, but the filling already slid while it was hot. Take the layer off with Undo, and stack it again.",
    trim: "Trimmed flat. I got rid of the extra pieces. They were delicious.",
    untrim: "Round tops again. Please do not ask where I got them.",
    sardines: "Sardines in the middle. Nobody will know until it is too late."
  });

  var words = ["", "", "Two", "Three"];
  function bare(t) { return t.replace(/^(An?|The|Your|Some) /, "").replace(/^(Real|Plain|Actual|Perfect|Proper|Respectable) (Old )?/, ""); }
  function tall(f, t) { return words[(f && f.layers) || 2] + "-Layer " + bare(t); }
  var at = function (id) { return TK.decoTalk.map(function (t) { return t.id; }).indexOf(id); };
  // the ones that went wrong go first, then the ones worth a remark of their own
  TK.decoTalk.splice(at("melted"), 0,
    { id: "tower", bad: 1, if: function (f) { return f.layers > 1 && f.lean > 0.09 && f.warm > 0.25; }, title: function (t) { return "The Leaning Tower of " + bare(t); }, petra: "The cake was warm. The filling melted, and melted things are slippery.", rupert: "It is leaning. I am clapping from over here, where it is safe.", mood: 0, grandma: "Quick, hand me a slice before it lands." },
    { id: "ooze", bad: 1, if: function (f) { return f.layers > 1 && f.out > 0.6; }, title: function (t, f) { return tall(f, t) + ", Leaking"; }, petra: "Too soft to hold up a cake. The weight squeezed it out.", rupert: "The filling has moved to the plate. I followed it there.", mood: 1, grandma: "The part that escapes is always the best part." },
    { id: "wobble", bad: 1, if: function (f) { return f.layers > 1 && f.bump > 0.1 && f.lean > 0.045; }, title: function (t, f) { return tall(f, t) + ", Slightly Tilted"; }, petra: "The tops were not flat, and a bumpy top makes a wobbly floor.", rupert: "I tilted my head and it looked perfect.", mood: 1, grandma: "My house leans too. I am very fond of it." });
  TK.decoTalk.splice(at("fish"), 0,
    { id: "fishy", if: function (f) { return f.fill.sardine; }, title: function (t, f) { return tall(f, t) + " With a Secret"; }, petra: "Sardines hold up a cake quite well. I was surprised too.", rupert: "I bit into it with trust in my heart. Never again.", mood: 0, grandma: "A surprise in the middle! Oh. Oh my." });
  TK.decoTalk.splice(at("candle"), 0,
    { id: "pbj", if: function (f) { return f.fill.peanut && f.fill.jam; }, title: function () { return "The Peanut Butter and Jam Skyscraper"; }, petra: "Thick peanut butter grips the cake, so the jam has some help.", rupert: "It is a lunchbox. It is a cake. I have never been happier.", mood: 2, grandma: "Cut off the crusts for me, sweetheart." },
    { id: "berries", if: function (f) { return f.fill.berries; }, title: function (t, f) { return tall(f, t).replace("Layer ", "Layer Strawberry ").replace("Strawberry Strawberry", "Strawberry"); }, petra: "Cold cream has solid fat in it, which holds the berries up.", rupert: "Cake, cream, berry, cake. Whoever invented this order, thank you.", mood: 2, grandma: "It tastes like the first day of summer." });
  TK.decoTalk.splice(at("heap"), 0,
    { id: "stacked", if: function (f) { return f.layers > 1; }, title: function (t, f) { return tall(f, t); }, petra: "It cooled first, so the filling stayed stiff and held everything up.", rupert: "I got every layer onto one fork. It took planning.", mood: 2, grandma: "Look how tall! I will need a bigger plate. And a bigger me." });
  // a birthday cake can have layers too
  TK.decoTalk.forEach(function (t) { if (t.id !== "party") return; t.title = function (n, f) { return "Birthday " + (f && f.layers > 1 ? tall(f, n) : bare(n)); }; });

  // ---- dares
  function cake(deco) { var q = TK.recipes[0]; return { steps: TK.recipeSteps(q).filter(function (s) { return s.do === "add" || s.do === "mix"; }), o: q.o, deco: deco }; }
  function two(i, t) { return [{ i: i, c: "vanilla", t: t }, { i: i, c: "vanilla", t: t }]; }
  TK.dares.push(
    { id: "three", name: "Stack it straight", ask: "Stack three layers without a lean. Patience helps, and so does a flat top.", win: function (M, J, r, f) { return !!f && f.layers === 3 && f.lean < 0.03 && f.out < 0.5 && J.score >= 72; }, ex: cake({ at: 90, s: [], t: [], l: two("frosting", 90), flat: 1 }) },
    { id: "tower", name: "Build a leaning tower", ask: "Stack a cake so badly that I have to stand back.", win: function (M, J, r, f) { return !!f && f.layers > 1 && f.lean > 0.09; }, ex: cake({ at: 0, s: [], t: [], l: two("choc", 0), flat: 0 }) });
})(typeof window !== "undefined" ? window : globalThis);
