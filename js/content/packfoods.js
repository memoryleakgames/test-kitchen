/* What the food packs add to the shelves (Dec 22, 2026): flatbreads from six places, and Mexico. Same columns as foods.js.
 * masa, teff, arepa, riced: grams of that starch. None of them makes gluten. hominy, meat: grams of it.
 * veg: grams of juicy vegetable, which can be charred and crushed. red: grams of tomato. herb: a handful of something green.
 * wild: grams of flour with its own wild yeast on it. yeast: grams of baker's yeast. solid: grams of fat that can be beaten fluffy.
 */
(function (root) {
  var TK = root.TK;
  TK.flavors.push("masa", "teff", "arepa", "riced", "hominy", "meat", "veg", "red", "herb", "wild", "yeast", "solid", "zaatar", "scallion", "wraps", "garlic", "dried");
  TK.places.push(["breads", "Flatbreads"], ["mexico", "Mexico"]);
  TK.stock({
    masa:     { at: "breads", name: "Masa harina", scoop: "1 cup", fdc: 169696, g: 114, has: { water: 11.2, protein: 9.6, starch: 75.2, sugar: 1.8, fat: 4.2 }, taste: { masa: 75.2 }, color: "#f6e7b4" },
    whole:    { at: "breads", name: "Whole wheat flour", scoop: "1 cup", fdc: 168893, g: 120, has: { water: 12.9, protein: 15.9, starch: 69.3, sugar: 0.5, fat: 3 }, taste: { wheat: 69.3 }, color: "#d9b584" },
    arepa:    { at: "breads", name: "Precooked corn flour", scoop: "1 cup", fdc: 172015, g: 125, has: { water: 14, protein: 8.9, starch: 91.6, sugar: 2, fat: 2.2 }, taste: { arepa: 91.6 }, color: "#fdf6dc" },
    teff:     { at: "breads", name: "Teff flour", scoop: "1 cup", fdc: 169747, g: 160, has: { water: 14.1, protein: 21.3, starch: 101, sugar: 2.9, fat: 3.8 }, taste: { teff: 101, wild: 160 }, color: "#a5714f" },
    yeast:    { at: "breads", name: "Yeast", scoop: "1 tsp", fdc: 175043, g: 3, has: { water: 0.2, protein: 1.2, fat: 0.2, starch: 0.4 }, taste: { yeast: 3 }, color: "#c2a06a", tint: 0.5 },
    ghee:     { at: "breads", name: "Ghee", scoop: "1 tbsp", fdc: 171314, g: 13, has: { fat: 12.9 }, taste: { oil: 12.9 }, color: "#f4b92f", tint: 1.4 },
    zaatar:   { at: "breads", name: "Za'atar", scoop: "1 tbsp", g: 7, has: { water: 0.5, protein: 0.9, fat: 1.6, starch: 1, salt: 0.3 }, taste: { zaatar: 1, herb: 1 }, color: "#7d8440", tint: 5, chunk: "#6f7a35", shape: "specks" },
    scallion: { at: "breads", name: "Scallions", scoop: "¼ cup", fdc: 170005, g: 25, has: { water: 22.5, sugar: 0.6, protein: 0.5 }, taste: { scallion: 1, herb: 1, veg: 25 }, color: "#8fc46a", tint: 0.3, chunk: "#57a844", shape: "ring" },

    rice:     { at: "mexico", name: "Rice", scoop: "½ cup", fdc: 169756, g: 92.5, has: { water: 10.7, protein: 6.6, fat: 0.6, sugar: 0.1, starch: 72.6 }, taste: { riced: 72.6 }, color: "#fbf8ee", tint: 0.6, chunk: "#fffdf4", shape: "grain" },
    hominy:   { at: "mexico", name: "Hominy corn", scoop: "½ cup", fdc: 169701, g: 82, has: { water: 67.7, protein: 1.2, fat: 0.7, sugar: 1.2, starch: 8.4, salt: 0.56 }, taste: { hominy: 82 }, color: "#f7eed2", tint: 0.4, chunk: "#fbf2d4", shape: "kernel" },
    pork:     { at: "mexico", name: "Pork", scoop: "½ cup", fdc: 167849, g: 115, has: { water: 79.6, protein: 20, fat: 14.2, salt: 0.18 }, taste: { meat: 115 }, odd: 1, color: "#eb9b97", tint: 0.5, chunk: "#c77c62", shape: "dice" },
    broth:    { at: "mexico", name: "Chicken broth", scoop: "½ cup", fdc: 174536, g: 120, has: { water: 117.4, protein: 0.8, fat: 0.25, sugar: 0.5, salt: 1.05 }, color: "#eec65c", tint: 0.4, wet: 1 },
    tomato:   { at: "mexico", name: "Tomato", scoop: "1 tomato", fdc: 170457, g: 123, has: { water: 116.3, sugar: 3.2, protein: 1.1, fat: 0.2, acid: 0.4 }, taste: { veg: 123, red: 123 }, color: "#e2442f", tint: 1.6, chunk: "#e2442f", shape: "dice" },
    onion:    { at: "mexico", name: "Onion", scoop: "¼ cup", fdc: 170000, g: 40, has: { water: 35.6, sugar: 1.7, protein: 0.4 }, taste: { veg: 40 }, color: "#fbf1f6", tint: 0.3, chunk: "#fdf4fa", shape: "dice" },
    garlic:   { at: "mexico", name: "Garlic", scoop: "1 clove", fdc: 169230, g: 3, has: { water: 1.8, protein: 0.2, starch: 0.9 }, taste: { garlic: 1, veg: 3 }, color: "#fbf6e6", tint: 0.4 },
    chili:    { at: "mexico", name: "Jalapeño", scoop: "1 pepper", fdc: 168576, g: 14, has: { water: 12.8, sugar: 0.6, protein: 0.1 }, taste: { hot: 1, veg: 14 }, color: "#4f9d43", tint: 0.6, chunk: "#4fa043", shape: "ring" },
    ancho:    { at: "mexico", name: "Dried ancho chili", scoop: "1 chili", fdc: 169396, g: 17, has: { water: 3.8, protein: 2, fat: 1.4, sugar: 3 }, taste: { hot: 0.4, dried: 1 }, color: "#8e2a1f", tint: 9 },
    cilantro: { at: "mexico", name: "Cilantro", scoop: "¼ cup", fdc: 169997, g: 4, has: { water: 3.7, protein: 0.1 }, taste: { herb: 1, veg: 4 }, color: "#5fae4c", tint: 1, chunk: "#4c9f40", shape: "leaf" },
    lime:     { at: "mexico", name: "Lime juice", scoop: "1 tbsp", fdc: 168156, g: 15, has: { water: 12.9, acid: 1.9 }, taste: { sour: 0.25 }, color: "#d6ec7a", wet: 1 },
    lard:     { at: "mexico", name: "Lard", scoop: "¼ cup", fdc: 171401, g: 51, has: { fat: 51 }, taste: { solid: 51 }, color: "#fffdf8", tint: 0.7 },
    tortilla: { at: "mexico", name: "Corn tortillas", scoop: "1 tortilla", fdc: 175036, g: 24, has: { water: 11, protein: 1.4, fat: 0.7, sugar: 0.2, starch: 9 }, taste: { wraps: 1 }, color: "#f0d391", tint: 0.2, chunk: "#f0d28c", shape: "crisp" }
  });
})(typeof window !== "undefined" ? window : globalThis);
