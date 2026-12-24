/* Food coloring: eight bottles. `dye` on a food is the color word. The blue one is called `dye`, because old saves know it by that name.
 * Drops mix like paint, not like light: each one soaks up part of the light, so yellow and blue make green.
 * TK.dyeColor(items) is what the drops look like together, TK.dyeWord(items) is the nearest word for it.
 */
(function (root) {
  var TK = root.TK, DYES = { dyered: ["red", "#d61e30", 1, "#f02c60"], dyeorange: ["orange", "#ff8014"], dyeyellow: ["yellow", "#ffd614", 1.2, "#ffe628"], dyegreen: ["green", "#28a03c"], dye: ["blue", "#1f63e0", 1, "#2890e0"], dyepurple: ["purple", "#8034be"], dyepink: ["pink", "#ff5aa5", 1, "#ff3c96"], dyeblack: ["black", "#1e1a22", 4] };
  // the last two of a bottle: how strong it is, and a cleaner shade to mix with, so red and blue don't go muddy
  var WORDS = [["red", 214, 30, 48], ["orange", 255, 128, 20], ["yellow", 255, 214, 20], ["green", 40, 160, 60], ["green", 106, 182, 92], ["green", 100, 143, 45], ["teal", 35, 126, 116], ["blue", 31, 99, 224], ["purple", 128, 52, 190], ["purple", 98, 80, 147], ["purple", 90, 76, 208], ["pink", 255, 90, 165], ["black", 30, 26, 34], ["brown", 104, 66, 48], ["brown", 185, 115, 58], ["brown", 105, 100, 56], ["brown", 135, 112, 92], ["gray", 63, 92, 114], ["gray", 104, 116, 102]];
  function up(w) { return w.charAt(0).toUpperCase() + w.slice(1); }
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }

  var list = {};
  Object.keys(DYES).forEach(function (k) { var d = DYES[k]; list[k] = { at: "spice", name: up(d[0]) + " food color", scoop: "5 drops", g: 0.3, has: { water: 0.25 }, dye: d[0], color: d[1], tint: k === "dyeblack" ? 5000 : 2600, wet: 1 }; });
  delete TK.foods.dye; TK.stock(list); // off the shelf and back on, so the bottles stand together

  TK.dyesIn = function (items) { return Object.keys(items).filter(function (k) { return items[k] > 0 && TK.foods[k].dye; }); };
  TK.dyeColor = function (items) {
    var t = [0, 0, 0], w = 0, L = TK.dyesIn(items);
    L.forEach(function (k) { var d = DYES[k], q = items[k] * (d[2] || 1); rgb(L.length > 1 && d[3] || d[1]).forEach(function (v, i) { t[i] += Math.log(v) * q; }); w += q; });
    if (!w) return null; t = t.map(function (v) { return Math.exp(v / w); });
    var m = (t[0] + t[1] + t[2]) / 3; // a mix comes out duller than a bottle, and batter dulls it again, so it gets some life back
    return L.length < 2 ? t : t.map(function (v) { return Math.max(0, Math.min(255, m + (v - m) * 1.45)); });
  };
  TK.dyeWord = function (items) {
    var c = TK.dyeColor(items), best = "", low = 1e9; if (!c) return "";
    WORDS.forEach(function (w) { var d = c.reduce(function (s, v, i) { return s + (v - w[i + 1]) * (v - w[i + 1]); }, 0); if (d < low) { low = d; best = w[0]; } });
    return best;
  };
  // Pip, when a second color goes in and the two make a third
  TK.dyeTip = function (a, items) {
    var L = TK.dyesIn(items), w = TK.dyeWord(items), own = TK.foods[a].dye; if (!own || L.length < 2) return "";
    if (L.length > 3) return "That is a lot of colors at once. They usually end up brown.";
    if (L.some(function (k) { return TK.foods[k].dye === w; })) return "";
    return up(L.map(function (k) { return TK.foods[k].dye; }).join(L.length > 2 ? ", " : " and ").replace(/, (\w+)$/, " and $1")) + " make " + w + ". Each color soaks up some of the light.";
  };

  // the tasters: [when a little went in, when a lot did]
  TK.dyed = {
    red: ["It tastes normal. It looks embarrassed.", "It is so red that I stopped the car."],
    orange: ["It looks like a traffic cone. It tastes fine.", "I could find this cake in the fog."],
    yellow: ["It is very yellow. Somewhere, a duck is jealous.", "I had to put on sunglasses for this."],
    green: ["It is green and has no vegetables in it. I feel tricked.", "It looks like a lawn. I ate a lawn."],
    teal: ["It is the color of a motel pool. It tastes fine.", "It is very teal. I did not know I had opinions about teal."],
    blue: TK.noticed.dye,
    purple: ["It is purple. I bowed before I ate it.", "My tongue is purple. I have a meeting at three."],
    pink: ["It is pink. It looks like it knows a secret.", "It is the pinkest thing I have ever chewed."],
    black: ["It is not burned. It is only dressed that way.", "I ate the night sky. It was fine."],
    gray: ["It is gray, like a Monday. It tastes like a Saturday.", "It is the color of a sidewalk. It is softer than a sidewalk."],
    brown: ["Many colors went in. Brown came out.", "Every color was invited, and brown is who showed up."]
  };
  var tip = TK.pip.dye;
  Object.keys(DYES).forEach(function (k) { TK.noticed[k] = TK.dyed[DYES[k][0]]; TK.pip[k] = tip; });
  TK.pip.dyeyellow = "Yellow is a good mixer. Try it with blue, or with red."; TK.pip.dyeblack = "Black wins against every other color. Go easy, or go all the way."; TK.pip.dyered = "Red is strong. A few drops look pink, and a lot look like a fire truck.";
  Object.assign(TK.icings, { red: { name: "Red", color: [226, 48, 62] }, orange: { name: "Orange", color: [255, 160, 64] }, green: { name: "Green", color: [124, 204, 108] }, purple: { name: "Purple", color: [176, 128, 232] } });
})(typeof window !== "undefined" ? window : globalThis);
