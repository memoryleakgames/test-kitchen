/* The sticker album, the picture dares, Dr. Petra's one-liners and the special names wild mixes can earn.
 * TK.petra[page]: the cause in one short sentence. It must describe the same problem as the page title, never another one.
 * TK.hints[page]: one word on a sticker nobody has found yet, and the outline to show (slab, puddle, cookies, swirl, lump).
 * TK.variants[page][ingredient]: the title when that ingredient is the main thing in the bowl.
 * TK.dares: win gets the measures, the judgment and what went in. ex is a recipe that must win it, and is also its picture.
 */
(function (root) {
  var TK = root.TK;
  TK.petra = {
    cake: "The bubbles grew, then the egg and starch set around them.", cookie: "The butter spread, then the edges set first. Textbook.", bread: "A stretchy flour web trapped the gas. Lovely.", pancake: "Thin batter spreads out, so it cooks fast and flat.",
    custard: "Gentle heat linked the egg up and trapped the milk.", eggs: "Egg sets at 160°F. This is nearly all egg.", brick: "Lots of flour, but not enough liquid, fat or gas.", charcoal: "All the water left. After that, everything turns to carbon.",
    burntsugar: "Sugar burns soon after 320°F. This went well past it.", dust: "Starch needs water to stick together. There wasn't any.", grease: "This is mostly fat. Nothing here could hold it.", soup: "Far more water than starch or egg could thicken.",
    crust: "The water boiled off and left the rest behind.", raw: "The middle never got hot enough to set.", gooey: "The edges set, but the center needed more time.", pudding: "The starch thickened it, but there wasn't enough to stand up.",
    goo: "Gelatin melts at about 95°F, so it all let go.", candy: "The sugar passed 300°F and cooled into hard candy.", hotsugar: "Dry sugar doesn't melt until about 320°F. It just got hot.", fish: "Fish sets at 140°F. This was cooked in the tin already.",
    burnt: "The outside kept browning after the inside was done.", dry: "It stayed in after it was cooked, so the water left.", flat: "There wasn't enough gas to lift it.", sunk: "The bubbles popped before the middle was firm.",
    overfizz: "Too much gas. The bubbles stretched until they burst.", fakeout: "The outside browned faster than heat could reach the middle.", volcano: "The gas needed more room than the pan had.", spread: "The butter melted before the dough could set.",
    tough: "Too much flour or egg made it tight and rubbery.", greasy: "More butter than the flour could soak up.", soapy: "Leftover baking powder or soda tastes like metal and soap.", salty: "Salt can't cook away. It only gets stronger.",
    sour: "That is acid, and nothing here covered it up.", spicy: "Capsaicin doesn't bake away. It sticks to the fat.", fishy: "Fish oils break down in the heat and get smelly.", mustard: "Mustard keeps its tang and its color in the oven.",
    cheesy: "Cheese powder adds salt and fat. The puffs went soft.", bland: "Almost no salt or sugar, so your tongue gets bored.", sweet: "Nearly half of this is sugar.", lumpy: "Dry flour got trapped in clumps.",
    overmixed: "Too much mixing built gluten, the stretchy stuff in bread.", overwhipped: "The egg whites were beaten too long, so the bubbles broke.", meringue: "Whipped egg white and sugar, dried into crisp foam.",
    whipped: "Cold fat is holding the air bubbles in place.", butter: "The fat clumped and let go of its water. Real butter.", grainy: "It was whipped too far. The fat is starting to clump.", floppy: "Not enough air bubbles in it yet.",
    ketchup: "Ketchup is tomato, vinegar and sugar. It stays ketchup.", leafy: "Broccoli has sulfur in it. Heat lets the smell out.", cinnamon: "Cinnamon is ground bark. It never dissolves, so it gets gritty.", crumbly: "There's hardly any wheat, so nothing stretchy holds it together.", oatmeal: "Oats soak up liquid and swell until they set.",
    nobake: "Nothing got hot, so nothing set, melted or browned.", pale: "Browning needs a hot, dry surface. This never got one.",
    iceblock: "The water froze into one solid block of ice.", icepop: "Sugar water freezes slowly and stays easy to bite.", icecream: "Air, fat and tiny ice crystals. That is ice cream."
  };
  TK.hints = {
    cake: ["Balanced", "slab"], cookie: ["Spread", "cookies"], bread: ["Stretchy", "slab"], pancake: ["Thin", "cookies"], custard: ["Wobbly", "slab"], eggs: ["Eggs", "slab"], brick: ["Heavy", "lump"], charcoal: ["Forgotten", "lump"], burntsugar: ["Bitter", "puddle"],
    dust: ["Thirsty", "lump"], grease: ["Shiny", "puddle"], soup: ["Runny", "puddle"], crust: ["Dried", "puddle"], raw: ["Early", "puddle"], gooey: ["Hurried", "slab"], pudding: ["Spoon", "puddle"], goo: ["Bears", "puddle"], candy: ["Crunchy", "puddle"],
    hotsugar: ["Beach", "lump"], fish: ["Seaside", "lump"], burnt: ["Dark", "slab"], dry: ["Crumbly", "slab"], flat: ["Short", "slab"], sunk: ["Dented", "slab"], overfizz: ["Overexcited", "slab"], fakeout: ["Sneaky", "slab"], volcano: ["Overflow", "slab"],
    spread: ["Holding hands", "cookies"], tough: ["Chewy", "slab"], greasy: ["Slippery", "slab"], soapy: ["Bubbles", "slab"], salty: ["Ocean", "slab"], sour: ["Puckered", "slab"], spicy: ["Fiery", "slab"], fishy: ["Birthday fish", "slab"],
    mustard: ["Yellow", "slab"], cheesy: ["Orange", "slab"], bland: ["Boring", "slab"], sweet: ["Sticky", "slab"], lumpy: ["Unmixed", "slab"], overmixed: ["Springy", "slab"], overwhipped: ["Tired", "slab"], meringue: ["Cloud", "swirl"], whipped: ["Peaks", "swirl"],
    butter: ["Accident", "lump"], grainy: ["Almost", "swirl"], floppy: ["Slouchy", "swirl"], nobake: ["Ovenless", "lump"], pale: ["Sunless", "slab"], iceblock: ["Solid", "lump"], icepop: ["Slushy", "puddle"], icecream: ["Scoop", "swirl"], ketchup: ["Burger", "slab"], leafy: ["Trees", "slab"], cinnamon: ["Bark", "slab"], crumbly: ["Pieces", "slab"], oatmeal: ["Breakfast", "slab"]
  };
  TK.variants = {
    raw: { sardine: "Nervous Fish Batter", gummy: "Bears in Hot Water", mallow: "Lukewarm Fluff", hot: "Lava, Not Ready Yet", cola: "Flat Soda Batter", pickle: "Warm Pickle Batter", mustard: "Yellow Trouble", puffs: "Orange Batter", cocoa: "Chocolate Mud", chips: "Chocolate Mud", egg: "Undecided Eggs", cream: "Warm Cream Situation", butter: "Buttery Puddle", lemon: "Lemon Batter", milk: "Sleepy Batter", banana: "Warm Banana Mush", pumpkin: "Pumpkin Puddle", peanut: "Peanut Goop", oats: "Soggy Oats", ketchup: "Warm Ketchup Situation", broccoli: "Nervous Trees", blue: "Purple Batter", yogurt: "Warm Yogurt, Sorry", dye: "Blue Batter" },
    charcoal: { sardine: "Burnt at Sea", gummy: "The Bears Are Gone", mallow: "Campfire Accident", hot: "Dragon Leftovers", cola: "Soda Pop Coal", pickle: "Pickle Coal", mustard: "Black Mustard", puffs: "Cheese Ash", cocoa: "Extremely Dark Chocolate", chips: "Extremely Dark Chocolate", egg: "Egg Coal", butter: "Butter's Last Day", sugar: "Sweet Charcoal", banana: "Banana Coal", pumpkin: "Pumpkin, Long After Halloween", peanut: "Peanut Coal", oats: "Oat Ash", ketchup: "Black Ketchup", broccoli: "Forest Fire", blue: "Black-and-Blueberries", crisps: "Extremely Crispy Chips" },
    soup: { sardine: "Fish Soup", gummy: "Bear Lava", mallow: "Marshmallow Swamp", hot: "Volcano Soup", cola: "Hot Soda", pickle: "Pickle Broth", mustard: "Mustard Bay", puffs: "Cheese Swamp", cocoa: "Hot Chocolate, Sort Of", chips: "Hot Chocolate, Sort Of", egg: "Egg Drop Soup", cream: "Cream of Nothing", lemon: "Hot Lemonade", milk: "Warm Milk, Extra Steps", water: "Hot Water, Chef's Special", juice: "Hot Orange Juice", ketchup: "Tomato Soup, Technically", broccoli: "Tree Soup", pumpkin: "Pumpkin Soup", blue: "Blueberry Lagoon", yogurt: "Hot Yogurt, Sorry", banana: "Banana Soup", dye: "The Blue Lagoon" },
    brick: { sardine: "Fish Brick", gummy: "Bear Fossil", mallow: "Fluffy Brick", hot: "Spicy Brick", cola: "Soda Brick", pickle: "Pickle Brick", mustard: "Yellow Brick", puffs: "Cheese Brick", cocoa: "Mud Brick", chips: "Mud Brick", egg: "Egg Brick", butter: "Butter Brick", banana: "Banana Brick", pumpkin: "Pumpkin Brick", ketchup: "Red Brick", broccoli: "Hedge Brick" },
    grease: { oil: "Hot Oil", peanut: "Peanut Lava", cream: "Cream Lake" },
    crust: { water: "It Was Here a Minute Ago", milk: "Milk Skin", juice: "Orange Leather", ketchup: "Ketchup Leather" },
    pudding: { cornstarch: "Accidental Pudding", pumpkin: "Pie Without a Crust", banana: "Banana Goop", ketchup: "Red Pudding", broccoli: "Swamp Pudding", yogurt: "Warm Yogurt Pudding", oats: "Porridge" },
    crumbly: { crisps: "Hot Chips", puffs: "Hot Cheese Puffs", oats: "Toasted Oats", cornstarch: "The Chalk Slab" }
  };
  TK.variants.iceblock = { sardine: "Frozen at Sea", gummy: "Ice Age Bears", mallow: "Frozen Fluff", hot: "Cold Fire", cola: "Soda Iceberg", pickle: "Pickle Iceberg", mustard: "Mustard Glacier", puffs: "Cheese Glacier", cocoa: "Chocolate Iceberg", chips: "Chocolate Iceberg", egg: "Egg Glacier", cream: "Cream Boulder", milk: "Milk Glacier", butter: "Butter Glacier", water: "Ice. Just Ice.", juice: "Orange Iceberg", ketchup: "Ketchup Glacier", broccoli: "Frozen Forest", banana: "Banana Boulder", pumpkin: "Pumpkin Boulder", blue: "Blueberry Iceberg", yogurt: "Yogurt Rock", peanut: "Peanut Boulder" };
  // the ingredient that runs the show: the heaviest, with strange ones counting for more
  TK.mainThing = function (r, only) { return Object.keys(r).filter(function (k) { return !only || only[k]; }).sort(function (a, b) { function w(k) { var F = TK.foods[k]; return r[k] * F.g * (F.odd ? 1 + F.odd : 1) * (F.g < 30 ? 3 : 1); } return w(b) - w(a); })[0]; };
  /* A good dish is named after what it tastes of. [ingredient, how much of the weight it needs, the word]. The first one there is enough of wins, so the milder flavors come last. */
  var TASTES = TK.tastes = [["banana", 0.12, "Banana"], ["pumpkin", 0.14, "Pumpkin"], ["peanut", 0.1, "Peanut Butter"], ["blue", 0.09, "Blueberry"], ["oats", 0.14, "Oatmeal"], ["cocoa", 0.02, "Chocolate"], ["chips", 0.1, "Chocolate Chip"], ["juice", 0.18, "Orange"], ["honey", 0.05, "Honey"], ["cola", 0.18, "Soda Pop"], ["sprinkles", 0.02, "Sprinkle"], ["dye", 0.0002, "Blue"], ["cinnamon", 0.0022, "Cinnamon"]];
  TK.flavored = function (page, r) {
    var T = { cake: ["An Actual ", " Cake"], cookie: ["Real ", " Cookies"], bread: ["Respectable ", " Bread"], pancake: ["The Big ", " Pancake"] }[page], g = 0, k; if (!T) return "";
    for (k in r) g += r[k] * TK.foods[k].g;
    var drops = TK.dyesIn(r).reduce(function (n, k) { return n + r[k] * TK.foods[k].g; }, 0), dyed = TK.dyeWord(r);
    var t = TASTES.filter(function (t) { return t[0] === "dye" ? drops >= t[1] * g && drops : r[t[0]] && r[t[0]] * TK.foods[t[0]].g >= t[1] * g; })[0]; if (!t) return "";
    if (t[0] === "dye") t = [t[0], t[1], dyed.charAt(0).toUpperCase() + dyed.slice(1)];
    return t[0] === "banana" && page === "cake" ? "Real Banana Bread" : T[0] + t[2] + T[1];
  };
  // the same food by another name when it came out of a muffin pan
  TK.muffined = function (page, r) { return page === "cake" || page === "bread" ? (TK.flavored(page, r).replace(/^(An Actual|Real|Respectable) | (Cake|Bread)$/g, "") + " Muffins").replace(/^ /, "Plain ") : page === "brick" ? "Hockey Pucks" : ""; };
  TK.variant = function (page, r) { if (TK.flavored(page, r)) return TK.flavored(page, r); var V = TK.variants[page]; if (!V) return ""; var k = TK.mainThing(r); return V[k] || ""; };

  var W = [{ do: "mix", speed: "slow", until: "m3" }];
  function plan(r, pan, heat, min, mix) { return { steps: Object.keys(r).map(function (k) { return { do: "add", what: k, n: r[k] }; }).concat(mix || W), o: { pan: pan, heat: heat, min: min } }; }
  var CAKE = { flour: 2, sugar: 2, butter: 2, egg: 2, milk: 2, powder: 2 };
  function cake(x) { return Object.assign({}, CAKE, x); }
  // a plain cake with a full coat of frosting that went on after so many minutes of cooling
  function dressed(at) {
    var p = plan(CAKE, "cake", "medium", 30); p.deco = { at: at, s: [], t: [] };
    [0.92, 0.72, 0.52, 0.33, 0.15].forEach(function (y) { p.deco.s.push({ k: "frosting", c: "berry", t: at, p: [-8.6, y, -4.3, y + 0.02, 0, y, 4.3, y + 0.02, 8.6, y] }); });
    if (at) [-6, -3, 0, 3, 6].forEach(function (x) { p.deco.t.push({ i: "candle", c: "berry", t: at, x: x, y: 0.72, r: 0 }); });
    return p;
  }
  TK.dares = [
    { id: "over", name: "Make it overflow", ask: "Make it climb out of the pan. I have put a towel down.", win: function (M) { return M.volcano; }, ex: plan(cake({ powder: 8, soda: 3 }), "cake", "medium", 30) },
    { id: "wobble", name: "Make something that wobbles", ask: "I will poke it with a ruler, and it has to jiggle back.", win: function (M, J) { return J.page === "custard" || J.page === "pudding" || J.page === "goo"; }, ex: plan({ egg: 3, milk: 3, sugar: 1 }, "cake", "low", 45) },
    { id: "bounce", name: "Make a cake that bounces", ask: "I want to drop it and catch it again. The clue is the mixer.", win: function (M) { return M.tool === "oven" && M.heated && M.wetFlour && M.gluten > 0.9; }, ex: plan(CAKE, "cake", "medium", 30, [{ do: "mix", speed: "fast", ticks: 260 }]) },
    { id: "coal", name: "Make a lump of coal", ask: "Turn dessert into coal. Slowly. With notes.", win: function (M, J) { return J.page === "charcoal"; }, ex: plan(CAKE, "cake", "inferno", 90) },
    { id: "secret", name: "Fool everyone", ask: "Make it look done outside and be raw inside. Very sneaky.", win: function (M, J) { return J.page === "fakeout"; }, ex: plan({ flour: 3, sugar: 3, butter: 3, egg: 3, milk: 3, powder: 4 }, "cake", "inferno", 20) },
    { id: "cloud", name: "Make a cloud", ask: "Make something that is mostly air. You will need a lot of whipping.", win: function (M, J) { return J.page === "meringue" || J.page === "whipped"; }, ex: plan({ white: 3, sugar: 2 }, "sheet", "low", 90, [{ do: "mix", speed: "fast", until: "f2" }]) },
    { id: "butter", name: "Make your own butter", ask: "Make butter without using any butter. Yes, really.", win: function (M, J, r) { return J.name === "butter" && !r.butter; }, ex: plan({ cream: 3 }, "cake", "medium", 0, [{ do: "mix", speed: "fast", until: "c4" }]) },
    { id: "ice", name: "Freeze it solid", ask: "Make something so frozen that the knife gives up.", win: function (M) { return M.ice > 0.9; }, ex: plan({ milk: 3, sugar: 1 }, "cake", "freezer", 90) },
    { id: "fish", name: "Hide a fish in a good dessert", ask: "Hide a sardine in a dessert that people still like. The clue is a very big batch.", win: function (M, J, r) { return r.sardine > 0 && r.flour > 0 && J.score >= 65; }, ex: plan({ flour: 8, sugar: 8, butter: 8, egg: 8, milk: 8, powder: 4, chips: 3, sardine: 1 }, "sheet", "medium", 10) },
    { id: "puddle", name: "Bake a puddle", ask: "Put something in the oven and get a puddle back.", win: function (M, J) { return J.page === "soup" || J.page === "grease"; }, ex: plan({ cola: 5, gummy: 1 }, "cake", "medium", 20) },
    { id: "glass", name: "Make candy you can see through", ask: "Make see-through candy. It only takes one ingredient and some nerve.", win: function (M, J) { return J.page === "candy"; }, ex: plan({ sugar: 3 }, "cake", "medium", 30) },
    { id: "one", name: "One giant cookie", ask: "Start with a tray of them, and make them all join up.", win: function (M, J) { return M.sheet && M.heated && M.wetFlour && M.spread > 2; }, ex: plan({ flour: 1, sugar: 3, butter: 4, egg: 1, soda: 1 }, "sheet", "medium", 10) },
    { id: "party", name: "Make a birthday cake", ask: "Frosting, a candle, and please let it cool first.", win: function (M, J, r, f) { return !!f && f.frosting > 0 && !f.melted && f.has.candle > 0 && J.score >= 72 && M.wetFlour; }, ex: dressed(90) },
    { id: "slide", name: "Start a frosting landslide", ask: "Make the frosting slide right off. The clue is that you should not wait.", win: function (M, J, r, f) { return !!f && f.melted && f.melt > 0.6 && !f.sunk; }, ex: dressed(0) }
  ];
})(typeof window !== "undefined" ? window : globalThis);
