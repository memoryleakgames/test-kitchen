/* The second wave of ingredients (Dec 22, 2026): cheese, other flours, fruit, gelatin, crunchy things, popcorn and ice.
 * Same columns as foods.js. Whole fruit keeps its water as juice until heat, sugar or a fast mixer lets it out.
 * curd: grams of soft cheese. melty: grams of cheese that melts. pull: the part of it that stretches.
 * maize, almondy: grams of that flour. fruit: grams of juicy fruit. parch: grams of dried fruit, which soaks up water.
 * gelat: grams of gelatin. fresh: grams of raw pineapple, whose enzyme cuts gelatin up.
 * crunch: grams of something crisp. sponge: the same, counted by how fast it goes soft. munch: anything that belongs in a snack mix.
 * corn: grams of popcorn kernels.
 */
(function (root) {
  var TK = root.TK;
  TK.flavors.push("curd", "melty", "pull", "maize", "almondy", "fruit", "parch", "jammy", "gelat", "fresh", "crunch", "sponge", "munch", "corn");
  TK.stock({
    // cheese
    cheddar:     { at: "fridge", name: "Cheddar", scoop: "½ cup", fdc: 173414, g: 56.5, has: { water: 20.8, protein: 12.9, fat: 18.8, sugar: 0.3, salt: 0.9 }, taste: { melty: 56.5 }, color: "#ffb545", tint: 0.8, chunk: "#ffa92e", shape: "shred" },
    creamcheese: { at: "fridge", name: "Cream cheese", scoop: "½ block", fdc: 173418, g: 113, has: { water: 59.4, protein: 6.9, fat: 38.9, sugar: 4.2, salt: 0.9, acid: 0.6 }, taste: { curd: 113 }, color: "#fffcf2" },
    mozz:        { at: "fridge", name: "Mozzarella", scoop: "½ cup", fdc: 170900, g: 56.5, has: { water: 25.3, protein: 13.3, fat: 11.1, sugar: 1.3, salt: 1 }, taste: { melty: 56.5, pull: 56.5 }, color: "#fff7e0", tint: 0.6, chunk: "#fffaea", shape: "shred" },
    // flours without gluten
    riceflour:   { at: "pantry", name: "Rice flour", scoop: "1 cup", fdc: 169714, g: 158, has: { water: 18.8, protein: 9.4, fat: 2.2, starch: 122.8, sugar: 0.2 }, color: "#fdfcf7" },
    cornmeal:    { at: "pantry", name: "Cornmeal", scoop: "½ cup", fdc: 169697, g: 61, has: { water: 6.3, protein: 5, fat: 2.2, starch: 42.1, sugar: 0.4 }, taste: { maize: 42.1 }, color: "#f7d25e", tint: 1.3 },
    almond:      { at: "fridge", name: "Almond flour", scoop: "½ cup", fdc: 170567, g: 48, has: { water: 2.1, protein: 10.2, fat: 24, sugar: 2.1, starch: 0.3 }, taste: { nut: 24, almondy: 48 }, color: "#ecd9b2" },
    // fruit
    strawberry:  { at: "crisper", name: "Strawberries", scoop: "½ cup", fdc: 167762, g: 83, has: { juice: 75.5, sugar: 4.1, protein: 0.6, fat: 0.2, acid: 0.6 }, taste: { fruit: 83 }, color: "#ff7f93", tint: 0.45, chunk: "#ee3350", shape: "straw" },
    apple:       { at: "crisper", name: "Apple", scoop: "½ apple", fdc: 171688, g: 91, has: { juice: 77.9, sugar: 9.5, starch: 0.1, protein: 0.2, fat: 0.2, acid: 0.4 }, taste: { fruit: 91 }, color: "#f8ecbc", tint: 0.3, chunk: "#f7e7a4", shape: "apple" },
    pineapple:   { at: "crisper", name: "Fresh pineapple", scoop: "½ cup", fdc: 169124, g: 82, has: { juice: 70.5, sugar: 8.1, protein: 0.4, fat: 0.1, acid: 0.6 }, taste: { fruit: 82, fresh: 82 }, color: "#ffe36b", tint: 0.4, chunk: "#ffd63d", shape: "tidbit" },
    pinecan:     { at: "pantry", name: "Canned pineapple", scoop: "½ cup", fdc: 167767, g: 90, has: { juice: 75.2, sugar: 12.9, protein: 0.5, fat: 0.1, acid: 0.5 }, taste: { fruit: 90 }, color: "#ffe58a", tint: 0.4, chunk: "#ffdf6e", shape: "tidbit" },
    raisins:     { at: "pantry", name: "Raisins", scoop: "¼ cup", fdc: 168165, g: 36, has: { juice: 5.6, sugar: 23.5, protein: 1.2, fat: 0.1, acid: 0.4 }, taste: { parch: 36 }, color: "#5a2f38", tint: 0.25, chunk: "#5b2c3a", shape: "raisin" },
    jam:         { at: "fridge", name: "Strawberry jam", scoop: "2 tbsp", fdc: 169641, g: 40, has: { water: 12.2, sugar: 27.1, protein: 0.1, acid: 0.3 }, taste: { jammy: 40 }, color: "#d92b45", tint: 1.6 },
    gelatin:     { at: "pantry", name: "Gelatin", scoop: "1 packet", fdc: 169599, g: 7, has: { water: 0.9, gel: 6 }, taste: { gelat: 6 }, color: "#f3e2b4", tint: 0.4 },
    // things that crunch
    pecan:       { at: "snack", name: "Pecans", scoop: "¼ cup", fdc: 170182, g: 25, has: { water: 0.9, protein: 2.3, fat: 18, sugar: 1, starch: 0.1 }, taste: { nut: 18, crunch: 25, sponge: 6, munch: 25 }, color: "#a8693a", tint: 0.3, chunk: "#a4602f", shape: "pecan" },
    pretzel:     { at: "snack", name: "Pretzels", scoop: "½ cup", fdc: 167555, g: 30, has: { water: 0.9, protein: 3, fat: 0.9, starch: 21.8, sugar: 0.7, salt: 0.95 }, taste: { crunch: 30, sponge: 30, munch: 30 }, color: "#b87436", tint: 0.4, chunk: "#b56a2c", shape: "pretzel" },
    bacon:       { at: "fridge", name: "Crispy bacon", scoop: "2 slices", fdc: 168322, g: 23, has: { water: 5.4, protein: 7.8, fat: 8.1, salt: 0.98 }, taste: { crunch: 23, sponge: 14, munch: 23 }, odd: 1, color: "#b5462f", tint: 0.4, chunk: "#b8432f", shape: "bacon" },
    popcorn:     { at: "snack", name: "Popcorn kernels", scoop: "¼ cup", fdc: 170288, g: 50, has: { juice: 6.5, protein: 4.7, fat: 2.3, starch: 32.5, sugar: 0.3 }, taste: { corn: 50 }, color: "#f5b72e", tint: 0.4, chunk: "#f4b025", shape: "kern" },
    ice:         { at: "fridge", name: "Ice cubes", scoop: "4 cubes", g: 100, has: { frozen: 100 }, color: "#e6f4fb", tint: 0.1, chunk: "#d6f0ff", shape: "cube" }
  });
  TK.foods.crisps.taste.munch = 28; TK.foods.puffs.taste.munch = 30;
})(typeof window !== "undefined" ? window : globalThis);
