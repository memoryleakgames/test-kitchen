/* Holiday Humbug (Dec 23, 2026): a shelf of gross pretend food. Anything from it makes all three judges dizzy, with
 * swirly eyes and their tongues out, and lands the dish on the Humbug page whatever else is in it.
 * It is a joke shelf, so Pip and Dr. Petra always say what is pretend, and every Petra line is still true.
 * TK.humbug[food] = { dish: its name, petra, rupert: [a little of it, a lot] }. TK.gross(items): the food that runs the show, or "".
 */
(function (root) {
  var TK = root.TK;
  TK.flavors.push("gross");
  TK.places.push(["humbug", "Humbug"]);
  function yuck(F) { F.at = "humbug"; F.odd = 6; F.taste = Object.assign({ gross: 1 }, F.taste); return F; }
  TK.stock({
    arsenic: yuck({ name: "Arsenic sauce", scoop: "1 tbsp", g: 15, has: { water: 13, sugar: 1, acid: 0.2 }, color: "#6fd13c", tint: 60, wet: 1 }),
    toejam: yuck({ name: "Toe jam", scoop: "1 tbsp", g: 20, has: { water: 6, sugar: 13, acid: 0.1 }, color: "#c9a93e", tint: 6 }),
    fruitcake: yuck({ name: "Moldy fruitcake", scoop: "1 slice", g: 70, has: { water: 17, sugar: 28, starch: 14, fat: 6, protein: 3 }, color: "#7c5a34", tint: 0.8, chunk: "#6d8f52", shape: "dice" }),
    nog: yuck({ name: "Swamp eggnog", scoop: "½ cup", g: 127, has: { water: 95, sugar: 10, fat: 10, protein: 6, salt: 0.1 }, color: "#93a94c", tint: 1.6, wet: 1 }),
    coal: yuck({ name: "Stocking coal", scoop: "1 lump", g: 60, has: { water: 2 }, color: "#3a3540", tint: 0.8, chunk: "#26222c", shape: "dice" }),
    sock: yuck({ name: "Wet sock", scoop: "1 sock", g: 60, has: { water: 36 }, color: "#b98a86", tint: 0.5, chunk: "#d8403f", shape: "dice" }),
    snow: yuck({ name: "Yellow snow", scoop: "½ cup", g: 60, has: { frozen: 60 }, color: "#ffe23a", tint: 3 }),
    tinsel: yuck({ name: "Old tinsel", scoop: "1 handful", g: 6, has: {}, color: "#cdd8ea", tint: 1, chunk: "#b9c8e2", shape: "shred" })
  });

  TK.humbug = {
    arsenic: { dish: "Arsenic Surprise", petra: "Real arsenic is a poison. This sauce is pretend, so I am only dizzy.", rupert: ["There are two of you. Which one of you cooked this?", "The room is a merry-go-round. I did not buy a ticket."] },
    toejam: { dish: "Toe Jam Delight", petra: "Foot smell comes from bacteria that snack on sweat.", rupert: ["It tastes like a gym bag with a bow on it.", "I can taste somebody's whole winter."] },
    fruitcake: { dish: "Fruitcake, Aged Ten Years", petra: "Mold you can see has threads you can't. Throw it out.", rupert: ["This fruitcake is older than my car.", "It has been regifted eleven times. I see why."] },
    nog: { dish: "Swamp Nog Supreme", petra: "Milk and eggs spoil when they sit out warm. Real eggnog stays cold.", rupert: ["Something in it said ribbit.", "I found a lily pad. It was the good part."] },
    coal: { dish: "Naughty List Special", petra: "Coal is ancient plants, squeezed underground for millions of years.", rupert: ["I bit it. It bit back.", "My teeth have asked to go home."] },
    sock: { dish: "Stocking Stuffing", petra: "Wool can soak up a third of its weight in water.", rupert: ["It is a sock. I chewed it for a while to be polite.", "I would like the other sock, so I can leave."] },
    snow: { dish: "The Lemon Mistake", petra: "Clean snow scatters every color, so it looks white. This is not white.", rupert: ["I asked if it was lemon. Nobody answered me.", "The dog would not look at me. Now I know why."] },
    tinsel: { dish: "Tinsel Tangle", petra: "Old tinsel was made of metal. The new kind is plastic. Neither is food.", rupert: ["I pulled one end. It is still coming.", "I am a tree now. Somebody plug me in."] }
  };
  var K = Object.keys(TK.humbug);
  TK.gross = function (r) { return K.filter(function (k) { return r[k] > 0; }).sort(function (a, b) { return r[b] - r[a]; })[0] || ""; };
  K.forEach(function (k) { TK.noticed[k] = TK.humbug[k].rupert; });
  Object.assign(TK.pip, {
    arsenic: "This is pretend. Real arsenic is a poison, and it never goes in food. Not even as a joke.", toejam: "It is a jam. It says so on the label. It does not say what of.", fruitcake: "The mold is wearing a little hat. No, that is also mold.",
    nog: "It was eggnog once. Then it had an adventure.", coal: "For the naughty list. It smells like a train.", sock: "It fell off the fireplace. It is wet, and nobody will say why.",
    snow: "I am almost sure it is lemon. I did not check. I am not going to check.", tinsel: "Shiny, and not food. In a real kitchen it stays on the tree, away from pets."
  });
  TK.dizzyGran = ["Oh, I love it, sweetheart. Which one of you made it?", "Delicious, dear. Why is the ceiling down there?", "I love it! I will hug you when you stop spinning."];

  // the page, and why it always wins
  TK.words.humbug = ["Holiday Humbug", "Something from the Humbug shelf went in. It is all pretend. In a real kitchen, only food goes in food.", ["The room is spinning. Tell it to stop."]];
  TK.petra.humbug = "Something from the Humbug shelf got in. I am very dizzy."; TK.hints.humbug = ["Dizzy", "slab"];
  TK.fault({ id: "humbug", cost: function (M) { return M.m.gross > 0 ? 58 : 0; } });
  var judge = TK.judge; TK.judge = function (s) { var J = judge(s); if (J.M.g && J.M.m.gross > 0) J.page = "humbug"; return J; };
  var variant = TK.variant; TK.variant = function (page, r) { return page === "humbug" ? (TK.humbug[TK.gross(r)] || { dish: "" }).dish : variant(page, r); };

  // recipes. gross: they are followed well when they come out awful
  TK.packs.push(["humbug", "Holiday Humbug"]);
  function dish(id, name, sub, s, o, hand, n) { TK.recipes.push({ pack: "humbug", gross: 1, id: id, name: name, sub: sub, makes: "humbug", s: s, o: o, g: "", hand: !!hand, n: n }); }
  dish("rotten", "Rotten Fruitcake", "With arsenic sauce, the pretend kind", [{ a: { butter: 2, brown: 2 } }, { m: "m3", v: "fast" }, { a: { egg: 2, arsenic: 2 } }, { m: "m3", v: "fast" }, { a: { flour: 2, powder: 2, fruitcake: 2 } }, { m: "m3", v: "slow" }], { pan: "cake", heat: "medium", min: 30 });
  dish("swampnog", "Swamp Nog Wobbler", "It wobbles. It may also be watching you", [{ a: { gelatin: 2, nog: 4, snow: 1 } }, { m: "m3", v: "slow" }], { pan: "cake", heat: "fridge", min: 240 }, true);
  dish("sockstew", "Sock and Coal Stew", "Simmered until the sock gives up", [{ a: { sock: 2, coal: 2, toejam: 1, water: 6 } }], { pan: "pot", heat: "p-sim", min: 45 }, true);

  TK.dares.push({ id: "dizzy", name: "Spin the judges", ask: "Make all three judges dizzy. The clue is on a very grumpy shelf.", win: function (M) { return M.m.gross > 0; }, ex: { steps: [{ do: "add", what: "butter", n: 2 }, { do: "add", what: "sugar", n: 2 }, { do: "add", what: "egg", n: 2 }, { do: "add", what: "flour", n: 2 }, { do: "add", what: "powder", n: 2 }, { do: "add", what: "arsenic", n: 4 }, { do: "mix", speed: "slow", until: "m3" }], o: { pan: "cake", heat: "medium", min: 30 } } });
  TK.near.dizzy = function () { return [0.05, "Nobody is dizzy. Look for the shelf called Humbug."]; };
})(typeof window !== "undefined" ? window : globalThis);
