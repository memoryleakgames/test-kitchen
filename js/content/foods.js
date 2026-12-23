/* Ingredients are numbers. One scoop of each, in grams: g is the scoop, has is what it is made of.
 * "rest" is worked out (fiber, minerals and so on). acid is in grams of baking soda it can use up.
 * white / cream / whole: grams that can be whipped. taste: strength of a flavor. odd: how strange it is in a cake.
 * chunk: stays in pieces, with its color. goo / choc: melts.
 * wheat: grams of starch that comes with gluten, so it can turn stretchy. Every other starch can't.
 * oil: grams of fat that is already runny, so sugar can't beat air into it. nut: the same, but ground nuts hold most of it. thick: starch that thickens twice as well.
 * stick: grams of solid butterfat, which can stay in flat pieces if it is kept cold.
 * at: where it lives in a real kitchen. fix: 1 means "Make it edible" may suggest adding it.
 * fdc: the food's number in USDA FoodData Central (SR Legacy, 2018), where water, fat, protein, sugar, starch and salt
 * come from. No fdc means an estimate. Acid, gas and flavor are always estimates, because USDA doesn't list them.
 */
(function (root) {
  var TK = root.TK;
  TK.flavors.push("sour", "hot", "fish", "cheese", "mustard", "pickle", "choc", "goo", "wheat", "oil", "nut", "honey", "thick", "oaty", "cinnamon", "tomato", "leafy", "stick");
  TK.foods = {
    flour:   { at: "pantry", fix: 1, name: "Flour", scoop: "1 cup", fdc: 168894, g: 120, has: { water: 14.3, protein: 12.4, starch: 88.1, sugar: 0.3, fat: 1.2 }, taste: { wheat: 88.1 }, color: "#f3e6c8" },
    sugar:   { at: "pantry", fix: 1, name: "Sugar", scoop: "½ cup", fdc: 169655, g: 100, has: { sugar: 100 }, color: "#ffffff", tint: 0.7 },
    butter:  { at: "fridge", fix: 1, name: "Butter", scoop: "½ stick", fdc: 173430, g: 57, has: { fat: 46.2, water: 9.2, protein: 0.5 }, taste: { stick: 46.2 }, color: "#ffd95e" },
    egg:     { at: "fridge", fix: 1, name: "Egg", scoop: "1 egg", fdc: 171287, g: 50, has: { water: 38.1, egg: 6.3, fat: 4.8, sugar: 0.2, salt: 0.2 }, taste: { whole: 50 }, color: "#ffb52e", tint: 1.4, wet: 1 },
    white:   { at: "fridge", fix: 1, name: "Egg white", scoop: "1 white", fdc: 172183, g: 33, has: { water: 28.9, egg: 3.6, sugar: 0.2, salt: 0.1 }, taste: { white: 33 }, color: "#f3f3e6", tint: 1.2, wet: 1 },
    cream:   { at: "fridge", fix: 1, name: "Heavy cream", scoop: "½ cup", fdc: 170859, g: 120, has: { water: 69.3, fat: 43.3, protein: 3.4, sugar: 3.4 }, taste: { cream: 120 }, color: "#fffbe9", wet: 1 },
    milk:    { at: "fridge", fix: 1, name: "Milk", scoop: "½ cup", fdc: 171265, g: 120, has: { water: 105.8, protein: 3.8, fat: 3.9, sugar: 5.4, salt: 0.1, acid: 1 }, color: "#fdfaf2", tint: 0.6, wet: 1 },
    powder:  { at: "pantry", fix: 1, name: "Baking powder", scoop: "1 tsp", fdc: 172804, g: 4.6, has: { powder: 4.6 }, color: "#e9edf2", tint: 0.2 },
    soda:    { at: "pantry", fix: 1, name: "Baking soda", scoop: "1 tsp", fdc: 175040, g: 4.6, has: { soda: 4.6 }, color: "#dfe8f5", tint: 0.2 },
    chips:   { at: "pantry", fix: 1, name: "Chocolate chips", scoop: "½ cup", fdc: 167976, g: 85, has: { water: 0.6, fat: 25.5, sugar: 46.3, starch: 3, protein: 3.6, acid: 0.6 }, taste: { choc: 1 }, color: "#6b3a1e", chunk: "#4a2513", tint: 0.35 },
    cocoa:   { at: "pantry", fix: 1, name: "Cocoa", scoop: "¼ cup", fdc: 169593, g: 21, has: { water: 0.6, protein: 4.1, fat: 2.9, starch: 4, sugar: 0.4, acid: 0.25 }, taste: { choc: 1 }, color: "#5b321c", tint: 120 },
    lemon:   { at: "crisper", fix: 1, name: "Lemon juice", scoop: "1 tbsp", fdc: 167747, g: 15, has: { water: 13.1, acid: 1.9 }, taste: { sour: 0.35 }, color: "#fff27a", wet: 1 },
    pickle:  { at: "fridge", name: "Pickle juice", scoop: "½ cup", g: 120, has: { water: 112, salt: 3, acid: 5 }, taste: { sour: 1, pickle: 1 }, odd: 3, color: "#b9c94a", wet: 1 },
    hot:     { at: "fridge", name: "Hot sauce", scoop: "1 tbsp", g: 15, has: { water: 13, salt: 0.4, acid: 1.25 }, taste: { hot: 1 }, odd: 3, color: "#e0361c", tint: 9, wet: 1 },
    cola:    { at: "fridge", name: "Soda pop", scoop: "½ cup", fdc: 174852, g: 120, has: { water: 106, sugar: 11.9, acid: 1.5, gas: 0.2 }, odd: 2, color: "#6a3417", tint: 1.3, wet: 1 },
    gummy:   { at: "snack", name: "Gummy bears", scoop: "½ cup", g: 90, has: { water: 14, sugar: 68, gel: 6, acid: 0.75 }, taste: { goo: 1 }, odd: 2, color: "#ef4b8d", chunk: "#e8337a" },
    mallow:  { at: "snack", name: "Marshmallows", scoop: "1 cup", fdc: 167995, g: 45, has: { water: 7.4, sugar: 36.6, gel: 0.8 }, taste: { goo: 1 }, odd: 1, color: "#fff4f8", chunk: "#ffffff" },
    sardine: { at: "pantry", name: "Sardines", scoop: "1 tin", fdc: 175139, g: 90, has: { water: 53.6, protein: 22.2, fat: 10.3, salt: 0.7 }, taste: { fish: 1 }, odd: 4, color: "#8fa3b3", chunk: "#7d93a5", tint: 0.5 },
    puffs:   { at: "snack", name: "Cheese puffs", scoop: "1 cup", fdc: 167949, g: 30, has: { water: 0.2, starch: 15.1, sugar: 1.1, fat: 11, protein: 1.6, salt: 0.7 }, taste: { cheese: 1 }, odd: 2, color: "#ff9c2b", chunk: "#ff8a14", tint: 3 },
    mustard: { at: "fridge", name: "Mustard", scoop: "1 tbsp", fdc: 172234, g: 15, has: { water: 12.6, protein: 0.6, fat: 0.5, starch: 0.2, sugar: 0.1, salt: 0.4, acid: 0.6 }, taste: { sour: 0.3, mustard: 1 }, odd: 3, color: "#e0b400", tint: 9, wet: 1 },

    // the second twenty (Dec 22, 2026)
    brown:     { at: "pantry", name: "Brown sugar", scoop: "½ cup", fdc: 168833, g: 110, has: { sugar: 106.7, water: 1.5, protein: 0.1, salt: 0.1, acid: 0.5 }, color: "#b9783a", tint: 0.8 },
    honey:     { at: "pantry", name: "Honey", scoop: "1 tbsp", fdc: 169640, g: 21, has: { sugar: 17.2, water: 3.6, protein: 0.1, acid: 0.1 }, taste: { honey: 17.2 }, color: "#f0a51e", tint: 1.4, wet: 1 },
    oil:       { at: "pantry", name: "Vegetable oil", scoop: "¼ cup", fdc: 172370, g: 54.5, has: { fat: 54.5 }, taste: { oil: 54.5 }, color: "#ffe27a", tint: 0.5, wet: 1 },
    peanut:    { at: "pantry", name: "Peanut butter", scoop: "¼ cup", fdc: 174266, g: 64, has: { fat: 32.9, protein: 14.2, sugar: 6.7, starch: 2.3, water: 0.8, salt: 0.7 }, taste: { nut: 32.9 }, color: "#c68642", tint: 1.6 },
    oats:      { at: "pantry", name: "Oats", scoop: "½ cup", fdc: 173904, g: 40, has: { starch: 23.2, protein: 5.3, water: 4.3, fat: 2.6, sugar: 0.4 }, taste: { oaty: 23.2 }, shape: "flake", color: "#e8cf9f", chunk: "#ecd3a0" },
    cornstarch:{ at: "pantry", name: "Cornstarch", scoop: "1 tbsp", fdc: 169698, g: 8, has: { starch: 7.2, water: 0.7 }, taste: { thick: 7.2 }, color: "#fdfdf8" },
    banana:    { at: "pantry", name: "Banana", scoop: "1 banana", fdc: 173944, g: 118, has: { water: 88.4, sugar: 14.4, starch: 6.3, protein: 1.3, fat: 0.4, acid: 0.4 }, taste: { honey: 6 }, color: "#f3dd8e" },
    pumpkin:   { at: "pantry", name: "Pumpkin", scoop: "½ cup", fdc: 168450, g: 122, has: { water: 109.8, sugar: 4, protein: 1.3, fat: 0.3, acid: 0.3 }, color: "#e8842a", tint: 2.6 },
    water:     { at: "fridge", name: "Water", scoop: "½ cup", g: 118, has: { water: 118 }, color: "#e6f4fb", tint: 0.15, wet: 1 },
    juice:     { at: "fridge", name: "Orange juice", scoop: "½ cup", fdc: 169100, g: 124, has: { water: 108.2, sugar: 10.3, protein: 0.8, fat: 0.1, acid: 1.5 }, taste: { sour: 0.1 }, color: "#ffb02e", tint: 0.9, wet: 1 },
    yogurt:    { at: "fridge", name: "Yogurt", scoop: "½ cup", fdc: 171284, g: 122, has: { water: 107.2, sugar: 4.2, protein: 4.2, fat: 4, salt: 0.1, acid: 1.9 }, taste: { sour: 0.05 }, color: "#fffdf6", tint: 0.6 },
    blue:      { at: "crisper", name: "Blueberries", scoop: "½ cup", fdc: 171711, g: 74, has: { water: 62.3, sugar: 7.4, protein: 0.5, fat: 0.2, acid: 0.4 }, shape: "berry", color: "#7a5fb0", chunk: "#4b4fa6", tint: 0.35 },
    broccoli:  { at: "crisper", name: "Broccoli", scoop: "½ cup", fdc: 170379, g: 45.5, has: { water: 40.6, protein: 1.3, sugar: 0.8, fat: 0.2 }, taste: { leafy: 1 }, odd: 3, shape: "tree", color: "#7fb069", chunk: "#3f9a45", tint: 0.4 },
    ketchup:   { at: "fridge", name: "Ketchup", scoop: "1 tbsp", fdc: 168556, g: 17, has: { water: 11.6, sugar: 3.6, protein: 0.2, salt: 0.4, acid: 0.5 }, taste: { sour: 0.15, tomato: 1 }, odd: 3, color: "#cf2f22", tint: 7, wet: 1 },
    salt:      { at: "spice", name: "Salt", scoop: "1 tsp", fdc: 173468, g: 6, has: { salt: 6 }, color: "#f4f8ff", tint: 0.2 },
    vanilla:   { at: "spice", name: "Vanilla", scoop: "1 tsp", fdc: 173471, g: 4.2, has: { water: 2.2, sugar: 0.5 }, color: "#6b3a1e", tint: 2, wet: 1 },
    cinnamon:  { at: "spice", name: "Cinnamon", scoop: "1 tsp", fdc: 171320, g: 2.6, has: { water: 0.3, sugar: 0.1, protein: 0.1 }, taste: { cinnamon: 1 }, color: "#a4572a", tint: 16 },
    dye:       { at: "spice", name: "Food coloring", scoop: "5 drops", g: 0.3, has: { water: 0.25 }, color: "#1f63e0", tint: 1600, wet: 1 },
    sprinkles: { at: "spice", name: "Sprinkles", scoop: "1 tbsp", g: 12, has: { sugar: 9.6, fat: 0.9, starch: 0.9, water: 0.3 }, shape: "bits", color: "#f7b6d6", chunk: "#ff5fa2", tint: 0.6 },
    crisps:    { at: "snack", name: "Potato chips", scoop: "1 cup", fdc: 169677, g: 28, has: { starch: 14.1, fat: 9.5, protein: 1.8, water: 0.5, salt: 0.4, sugar: 0.1 }, odd: 1, shape: "crisp", color: "#f0c75e", chunk: "#f5cf62", tint: 0.6 }
  };
  // the places to look, in the order of their doors
  TK.places = [["pantry", "Pantry"], ["fridge", "Fridge"], ["crisper", "Crisper"], ["spice", "Spice rack"], ["snack", "Snack drawer"]];
  // puts foods on the shelf. A food pack calls this too, with its own list (see packfoods.js)
  TK.stock = function (list) {
    Object.keys(list).forEach(function (id) {
      var F = TK.foods[id] = list[id], sum = 0;
      F.taste = F.taste || {};
      for (var k in F.has) sum += F.has[k];
      if (sum > F.g + 1e-9) throw new Error(id + " is made of more than it weighs");
      F.has.rest = F.g - sum;
    });
  };
  TK.stock(TK.foods);
})(typeof window !== "undefined" ? window : globalThis);
