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
    sock: yuck({ name: "Dirty socks", scoop: "1 sock", g: 60, has: { water: 36 }, color: "#b98a86", tint: 0.5, chunk: "#d8403f", shape: "dice" }),
    snow: yuck({ name: "Yellow snow", scoop: "½ cup", g: 60, has: { frozen: 60 }, color: "#ffe23a", tint: 3 }),
    tinsel: yuck({ name: "Old tinsel", scoop: "1 handful", g: 6, has: {}, color: "#cdd8ea", tint: 1, chunk: "#b9c8e2", shape: "shred" }),
    cactus: yuck({ name: "Prickly cactus", scoop: "1 pad", g: 80, has: { water: 74, sugar: 1, protein: 1 }, color: "#79b45a", tint: 0.5, chunk: "#3f9448", shape: "dice" }),
    oldbanana: yuck({ name: "Moldy banana", scoop: "1 banana", g: 118, has: { water: 88, sugar: 20, starch: 3, protein: 1.3, fat: 0.4 }, color: "#8a6a3c", tint: 0.8, chunk: "#5d4630", shape: "coin" }),
    oldtomato: yuck({ name: "Moldy tomato", scoop: "1 tomato", g: 123, has: { water: 116, sugar: 3, protein: 1, fat: 0.2, acid: 0.5 }, color: "#a8432f", tint: 1.4, chunk: "#8a3528", shape: "dice" }),
    kraut: yuck({ name: "Sauerkraut", scoop: "½ cup", g: 71, has: { water: 66, sugar: 1.3, protein: 0.6, salt: 0.5, acid: 0.8 }, taste: { sour: 1 }, color: "#dcd9a0", tint: 0.5, chunk: "#e6e2ae", shape: "shred" }),
    skunk: yuck({ name: "Skunk", scoop: "1 spray", g: 5, has: { water: 4 }, color: "#c3cf3e", tint: 30, wet: 1 }),
    spiders: yuck({ name: "Spiders", scoop: "1 handful", g: 12, has: { water: 8, protein: 2 }, color: "#5a4a66", tint: 0.6, chunk: "#2b2233", shape: "dice" }),
    croc: yuck({ name: "Crocodile", scoop: "1 tear", g: 5, has: { water: 4.9, salt: 0.05 }, color: "#58bfc9", tint: 30, wet: 1 })
  });

  TK.humbug = {
    arsenic: { dish: "Arsenic Surprise", petra: "Real arsenic is a poison. This sauce is pretend, so I am only dizzy.", rupert: ["There are two of you. Which one of you cooked this?", "The room is a merry-go-round. I did not buy a ticket."] },
    toejam: { dish: "Toe Jam Delight", petra: "Foot smell comes from bacteria that snack on sweat.", rupert: ["It tastes like a gym bag with a bow on it.", "I can taste somebody's whole winter."] },
    fruitcake: { dish: "Fruitcake, Aged Ten Years", petra: "Mold you can see has threads you can't. Throw it out.", rupert: ["This fruitcake is older than my car.", "It has been regifted eleven times. I see why."] },
    nog: { dish: "Swamp Nog Supreme", petra: "Milk and eggs spoil when they sit out warm. Real eggnog stays cold.", rupert: ["Something in it said ribbit.", "I found a lily pad. It was the good part."] },
    coal: { dish: "Naughty List Special", petra: "Coal is ancient plants, squeezed underground for millions of years.", rupert: ["I bit it. It bit back.", "My teeth have asked to go home."] },
    sock: { dish: "Stocking Stuffing", petra: "Wool can soak up a third of its weight in water.", rupert: ["It is a sock. I chewed it for a while to be polite.", "I would like the other sock, so I can leave."] },
    snow: { dish: "The Lemon Mistake", petra: "Clean snow scatters every color, so it looks white. This is not white.", rupert: ["I asked if it was lemon. Nobody answered me.", "The dog would not look at me. Now I know why."] },
    tinsel: { dish: "Tinsel Tangle", petra: "Old tinsel was made of metal. The new kind is plastic. Neither is food.", rupert: ["I pulled one end. It is still coming.", "I am a tree now. Somebody plug me in."] },
    cactus: { dish: "The Pointy Pudding", petra: "Cactus spines are really leaves. They keep thirsty animals away.", rupert: ["My tongue is out because it is looking for tweezers.", "It is a hedgehog that never moves. I would like it to move away."] },
    oldbanana: { dish: "Banana Regret", petra: "Bananas give off a gas that ripens them, until they are far past ripe.", rupert: ["It was yellow once. We were all younger then.", "It slid out of its peel to meet me. I did not want to meet it."] },
    oldtomato: { dish: "Tomato, Long Ago", petra: "Tomatoes are mostly water, and mold loves a wet place to live.", rupert: ["It has a beard. My tomato has a beard.", "I poked it. It sighed."] },
    kraut: { dish: "Sour Sleigh Slaw", petra: "Sauerkraut is real food. Friendly bacteria turn plain cabbage sour.", rupert: ["I like sauerkraut. I do not like it here.", "My whole face went sour. It may stay this way."] },
    skunk: { dish: "Eau de Skunk", petra: "A skunk can spray ten feet. It stamps its feet first, as a warning.", rupert: ["I can smell this with my ears.", "The skunk has left. The smell signed a lease."] },
    spiders: { dish: "Eight Legs, Extra Crunch", petra: "Spiders eat insects, so they are good to have around. Just not in here.", rupert: ["My lunch waved at me. With all of its hands.", "One of them is in my mustache, and I do not have a mustache."] },
    croc: { dish: "See You Later", petra: "Crocodiles do make tears. The tears keep their eyes clean. They aren't sad.", rupert: ["It cried on my dinner. Then it asked for my dinner.", "It keeps smiling at me. That is a lot of teeth."] }
  };
  var K = Object.keys(TK.humbug);
  TK.gross = function (r) { return K.filter(function (k) { return r[k] > 0; }).sort(function (a, b) { return r[b] - r[a]; })[0] || ""; };
  K.forEach(function (k) { TK.noticed[k] = TK.humbug[k].rupert; });
  Object.assign(TK.pip, {
    arsenic: "This is pretend. Real arsenic is a poison, and it never goes in food. Not even as a joke.", toejam: "It is a jam. It says so on the label. It does not say what of.", fruitcake: "The mold is wearing a little hat. No, that is also mold.",
    nog: "It was eggnog once. Then it had an adventure.", coal: "For the naughty list. It smells like a train.", sock: "They have not been washed since last winter. One of them can stand up by itself.",
    snow: "I am almost sure it is lemon. I did not check. I am not going to check.", tinsel: "Shiny, and not food. In a real kitchen it stays on the tree, away from pets.",
    cactus: "Some cooks in Mexico eat this kind, after they take the spines off. Nobody took the spines off this one.", oldbanana: "It is black, fuzzy and a little bit damp. The mold has moved in and hung curtains.",
    oldtomato: "Soft, gray and hairy. A tomato should only ever be one of those.", kraut: "This one is real food, and lots of people love it. This jar has been under a sleigh all year.",
    skunk: "Only the spray goes in. The skunk goes home, and it looks very proud.", spiders: "Pretend ones, from the party box. The real ones are busy, and they said no thank you.",
    croc: "Only a tear goes in. The crocodile stays on the shelf. Nobody has asked it to move."
  });
  TK.dizzyGran = ["Oh, I love it, sweetheart. Which one of you made it?", "Delicious, dear. Why is the ceiling down there?", "I love it! I will hug you when you stop spinning."];

  // the page, and why it always wins
  TK.words.humbug = ["Holiday Humbug", "Something from the Humbug shelf went in. This is a joke shelf. In a real kitchen, leave all of this out.", ["The room is spinning. Tell it to stop."]];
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
