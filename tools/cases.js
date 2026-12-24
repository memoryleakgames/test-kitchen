/* Known recipes and what should come out of them. Expected results are judged, not baked (see content/sources.md). */
var HEAT = { low: 250, medium: 350, inferno: 500 };
var WELL = [{ do: "mix", speed: "fast", until: "m3" }];
function adds(r) { return Object.keys(r).map(function (k) { return { do: "add", what: k, n: r[k] }; }); }
function bake(o) { return [{ do: "pan", pan: o[0] }].concat(o[2] ? [{ do: "cook", tool: "oven", heat: HEAT[o[1]], min: o[2] }, { do: "cook", tool: "counter", min: 10 }] : []); }
var C = { flour: 2, sugar: 2, butter: 2, egg: 2, milk: 2, powder: 2 }, K = { flour: 2, sugar: 3, butter: 4, egg: 2, soda: 1, chips: 3 };
function plus(a, b) { return Object.assign({}, a, b); }
// name, ingredients, oven, expected name, lowest score, highest score
var BAKES = [
  ["classic cake", C, ["cake", "medium", 30], "cake", 80],
  ["choc chip cookies", K, ["sheet", "medium", 10], "cookie", 70],
  ["cake pulled at 10", C, ["cake", "medium", 10], "raw|gooey"],
  ["cake at 500 for 30", C, ["cake", "inferno", 30], "charcoal|cake", null, 45],
  ["cake at 500 for 10", C, ["cake", "inferno", 10], "raw|gooey"],
  ["cake 90 min", C, ["cake", "medium", 90], "charcoal"],
  ["no leavening", { flour: 2, sugar: 2, butter: 2, egg: 2, milk: 2 }, ["cake", "medium", 30], "cake", null, 85],
  ["8 tsp powder", plus(C, { powder: 8 }), ["cake", "medium", 30], "cake", null, 60],
  ["cookies 5 min", K, ["sheet", "medium", 5], "raw|gooey"],
  ["cookies 30 min", K, ["sheet", "medium", 30], "cookie|charcoal", null, 50],
  ["cookies 8 butter", plus(K, { butter: 8 }), ["sheet", "medium", 10], "cookie|grease|pudding", null, 60],
  ["eggs only", { egg: 6 }, ["cake", "medium", 20], "eggs", 70],
  ["sugar only 45", { sugar: 3 }, ["cake", "medium", 45], "candy"],
  ["sugar only 90 at 500", { sugar: 3 }, ["cake", "inferno", 90], "burntsugar|charcoal"],
  ["butter only", { butter: 5 }, ["cake", "medium", 20], "grease"],
  ["flour only", { flour: 4 }, ["cake", "medium", 30], "dust"],
  ["milk and 1 flour", { milk: 5, flour: 1 }, ["cake", "medium", 30], "soup"],
  ["flour, little milk", { flour: 3, milk: 1.5 }, ["cake", "medium", 30], "brick"],
  ["biscuits", { flour: 2, butter: 1, milk: 1.5, powder: 3 }, ["sheet", "medium", 10], "bread", 65],
  ["custard", { milk: 4, egg: 3, sugar: 1 }, ["cake", "low", 45], "custard", 70],
  ["gummies", { gummy: 4 }, ["cake", "medium", 10], "goo"],
  ["volcano", { soda: 4, pickle: 4, flour: 1 }, ["cake", "medium", 20], "soup", null, 20],
  ["8 eggs and pickle", { egg: 8, pickle: 2 }, ["cake", "medium", 30], "eggs", null, 60],
  ["sardine cake", plus(C, { sardine: 2 }), ["cake", "medium", 30], "cake", null, 55],
  ["thin batter on a sheet", { flour: 2, egg: 1, milk: 3, powder: 2, sugar: 1 }, ["sheet", "medium", 10], "pancake|bread|gooey"]
];
function hand(list) { return list.map(function (s) { return s[0] === "slow" || s[0] === "fast" ? { do: "mix", speed: s[0], ticks: Math.round(s[1] / 0.05) } : { do: "add", what: s[0], n: s[1] }; }); }
var all = [["flour", 2], ["sugar", 2], ["butter", 2], ["egg", 2], ["milk", 2], ["powder", 2]], CO = ["cake", "medium", 30], SL = ["sheet", "low", 90], NO = ["cake", "medium", 0];
var ANGEL = [["white", 8], ["fast", 6], ["sugar", 2], ["fast", 0.5], ["flour", 1], ["slow", 5]];
// name, by hand, oven, expected name, expected fault, lowest, highest
var MIXES = [
  ["cake never mixed", all, CO, "cake|pudding|bread|gooey", "lumpy", 0, 60],
  ["cake just mixed", all.concat([["fast", 3]]), CO, "cake", null, 85],
  ["cake stirred slow", all.concat([["slow", 8]]), CO, "cake", null, 85],
  ["cake overmixed 10 s", all.concat([["fast", 10]]), CO, "cake|bread", "overmixed", 0, 70],
  ["angel cake", ANGEL, CO, "cake", null, 72],
  ["angel, flour beaten hard", ANGEL.slice(0, 5).concat([["fast", 6]]), CO, ".*", "flat|overmixed", 0, 70],
  ["whites overbeaten", [["white", 8], ["fast", 12], ["sugar", 2], ["flour", 1], ["slow", 5]], CO, ".*", "overwhipped", 0, 75],
  ["meringue", [["white", 3], ["fast", 4], ["sugar", 2], ["fast", 2]], SL, "meringue", null, 85],
  ["yolk in the whites", [["white", 3], ["egg", 1], ["fast", 9], ["sugar", 2]], SL, "(?!meringue).*"],
  ["whipped cream", [["cream", 2], ["fast", 6]], NO, "whipped", null, 85],
  ["cream to butter", [["cream", 2], ["fast", 12]], NO, "butter"],
  ["kneaded bread", [["flour", 3], ["milk", 2], ["powder", 3], ["butter", 1], ["slow", 20]], CO, "bread", null, 65],
  ["raw no-bake batter", all.concat([["fast", 3]]), NO, "raw"]
];
// one thing wrong with a pack recipe: which recipe, a change to its steps, a change to the cooking, what it should show, lowest score
function same() {}
function amount(i, k, n) { return function (s) { s[i].a[k] = n; }; }
function drop(i) { return function (s) { s.splice(i, 1); }; }
exports.slips = [
  ["tortilla", amount(0, "water", 2), {}, "cracked"], ["tortilla", amount(0, "water", 7), {}, "sticky"], ["tortilla", same, { heat: "g-low" }, "blond"], ["tortilla", same, { min: 20 }, "charcoal"],
  ["tortilla", function (s) { s[0].a = { flour: 3, water: 2 }; }, {}, "roti"], ["roti", drop(2), {}, "springy"], ["roti", same, { pan: "thick", min: 8 }, "flatbread"],
  ["manoushe", drop(2), {}, "unrisen"], ["manoushe", same, { min: 20 }, "charcoal"], ["arepas", same, { min: 5 }, "rawhot"], ["arepas", function (s) { s[0].a = { masa: 2, water: 3, salt: 1 }; }, {}, "flatbread"],
  ["injera", drop(2), {}, "noeyes"], ["injera", function (s) { s[2].w = 720; }, {}, "noeyes"], ["scallioncake", drop(2), {}, "springy"],
  ["tacos", same, { min: 1 }, "rawmeat"], ["tacos", same, { heat: "g-low", min: 12 }, "steamedmeat"], ["tacos", amount(0, "tortilla", 1), {}, "tacos", 85], ["pozole", same, { min: 45 }, "chewycorn"], ["pozole", same, { min: 180 }, "pozole", 90],
  ["tamales", drop(3), {}, "heavy"], ["tamales", same, { min: 10 }, "rawhot|raw|gooey"], ["salsa", drop(3), {}, "chunky"], ["salsa", function (s) { s[3].m = "k3"; }, {}, "watery"], ["salsa", function (s) { s[1].t = 15; }, {}, "scorched"], ["salsa", drop(1), {}, "salsa", 90],
  ["rice", amount(2, "broth", 2), {}, "crunchyrice"], ["rice", amount(2, "broth", 8), {}, "mushy"], ["rice", drop(1), {}, "clumpy"], ["rice", same, { min: 90 }, "mushy"],
  ["flan", same, { min: 90 }, "holes"], ["flan", drop(1), {}, "custard|flan"], ["flan", function (s) { s[1].t = 14; }, {}, "scorched"], ["churros", same, { heat: "o-cool" }, "oily"], ["churros", same, { min: 12 }, "charcoal"], ["churros", function (s) { s.push({ w: 0 }); }, { min: 2 }, "doughy"],
  ["popcorn", same, { heat: "p-sim" }, "maids"], ["popcorn", same, { min: 45 }, "charcoal"], ["popcorn", amount(0, "water", 1), {}, "maids"], ["cheesecake", same, { heat: "medium" }, "canyon"], ["cheesecake", same, { heat: "fridge", min: 240 }, "raw"],
  ["biscuits", function (s) { delete s[0].a.ice; s[0].a.water = 1; }, {}, "bread"], ["jam", same, { min: 10 }, "bakedfruit"], ["jam", same, { min: 45 }, "candied"], ["jiggle", function (s) { delete s[0].a.pinecan; s[0].a.pineapple = 2; }, {}, "eaten"], ["jiggle", same, { min: 30 }, "unset"], ["jiggle", amount(0, "gelatin", 8), {}, "rubbery"],
  ["cornbread", function (s) { s[0].a = { cornmeal: 5, sugar: 1, powder: 2, salt: 1 }; s[1].a.egg = 0.01; }, {}, "crumbly"], ["applecake", amount(4, "apple", 5), { min: 60 }, "soggy"], ["cake", amount(4, "raisins", 6), {}, "stolen"], ["cake", amount(4, "pretzel", 4), {}, "limp"], ["cake", amount(4, "pecan", 3), {}, "cake", 90]
];
exports.HEAT = HEAT; exports.adds = adds; exports.bake = bake; exports.WELL = WELL; exports.CAKE = C; exports.COOKIE = K; exports.plus = plus; exports.hand = hand;
exports.list = function (TK) {
  return BAKES.map(function (b) { return { name: b[0], steps: adds(b[1]).concat(WELL, bake(b[2])), kind: b[3], lo: b[4], hi: b[5] }; })
    .concat(MIXES.map(function (b) { return { name: b[0], steps: hand(b[1]).concat(bake(b[2])), kind: b[3], fault: b[4], lo: b[5], hi: b[6] }; }))
    .concat((TK.recipes || []).map(function (q) { return { name: "recipe " + q.name, steps: TK.recipeSteps(q), kind: q.gross ? ".*" : q.makes, lo: q.gross ? 0 : 85 }; }));
};
