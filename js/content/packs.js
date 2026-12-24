/* The words, recipes and garnishes for the food packs: six flatbreads, and Mexico (Dec 22, 2026).
 * Rules for a pack: the dish keeps its own name, with a plain English line under it. Jokes are about the food on the plate,
 * never about the people who cook it. Every fact and garnish was checked in the language of the place (see sources.md),
 * and someone who grew up with the food reads it before it is released.
 */
(function (root) {
  var TK = root.TK, W = TK.words, SAFE = " (In a real kitchen, never eat raw flour, eggs or batter.)";
  function page(id, title, fact, lines, petra, hint, shape) { W[id] = [title, fact, lines]; TK.petra[id] = petra; TK.hints[id] = [hint, shape]; }

  // ---- the dishes
  page("tortilla", "Corn Tortillas", "Water in the middle turned to steam. Both faces had already sealed, so the steam pushed them apart and it puffed.", ["Warm, soft and gone. I had four. It may have been six.", "It puffed up and looked at me. I looked back."], "Both faces sealed, so the steam inside blew it up.", "Puffed", "cookies");
  page("roti", "Roti", "Wheat dough stretches. When the water inside boiled, the stretchy dough held the steam in like a balloon.", ["It came to the table like a balloon and left like a napkin. Perfect.", "Soft enough to fold. I folded it into my mouth."], "Stretchy gluten trapped the steam, so it filled like a balloon.", "Balloon", "cookies");
  page("manoushe", "Man'oushe", "Yeast filled the dough with gas, a very hot oven set it fast, and the oil carried the za'atar into the bread.", ["Herbs, sesame and warm bread. I would get up early for this.", "I have za'atar on my chin and I am leaving it there."], "Yeast made the bubbles. A very hot oven set them fast.", "Herby", "cookies");
  page("arepas", "Arepas", "The corn flour was cooked once at the mill, so it soaks up water and holds together without any gluten.", ["Crisp outside, creamy inside. It makes a very good sound.", "I split it open and it steamed at me. Friendly steam."], "This corn was cooked once already, so its starch grips without gluten.", "Pocket", "cookies");
  page("injera", "Injera", "Wild yeast in the batter made gas for days. The bubbles burst on top as it cooked, and each one left a hole, called an eye.", ["Soft, tangy and full of tiny holes. It is a plate I can eat.", "I counted the eyes. They were counting me."], "Days of bubbles left all those eyes. They soak up sauce.", "Eyes", "cookies");
  page("scallioncake", "Scallion Pancake", "Oil between the layers kept the dough from joining back together, so it fried into flakes.", ["It shattered. Then it was chewy. Then it was gone.", "So many layers. I ate it one layer at a time, like a book."], "Oil between the layers stopped them from sticking together.", "Layers", "cookies");
  page("flatbread", "A Flatbread", "Flour, water and a hot surface. People have been making this for many thousands of years.", ["Simple. Flat. Good company for soup."], "Flour, water, heat. The oldest recipe in the book.", "Ancient", "cookies");
  page("tacos", "Tacos", "A hot, roomy pan let the water escape, so the meat could brown. Browning makes hundreds of new flavors.", ["Dripping down my sleeve, as it should be.", "I tilted my head for this. The taco stays level. I am the one who bends."], "The pan was hot and dry enough to brown the meat.", "Folded", "cookies");
  page("pozole", "Pozole", "Hominy is corn soaked in limewater, which loosens its skin. After a long simmer the kernels bloom open like flowers.", ["The corn opened up like little flowers. I went quiet for a moment.", "One bowl for me. One bowl for later. Later is now."], "An hour near boiling made the corn soften and bloom.", "Blooming", "puddle");
  page("tamal", "Tamales", "Beating the lard put air in the dough. Steam then set the corn around those bubbles, so it came out light.", ["I unwrapped it like a present. It was the present I wanted.", "Soft, light and wearing its own coat."], "Whipped-in air made it light, and steam set it gently.", "Wrapped", "slab");
  page("salsa", "Salsa de Molcajete", "Crushing breaks open the plant cells, so the juice and the smell get out. Toasting first adds a smoky taste.", ["A chip went in. The chip did not come back the same.", "Smoky, bright and loud. I like it."], "Crushing broke the cells open and let all the flavor out.", "Crushed", "puddle");
  page("ricepot", "A Pot of Rice", "Rice grains drink up water and swell. Toasting them in oil first keeps them from sticking to each other.", ["Every grain is minding its own business. Excellent.", "I went looking for a clump. There was no clump."], "Each grain drank just enough water and stayed separate.", "Fluffy", "lump");
  page("flan", "Flan", "Gentle heat linked the egg up and trapped the milk. The burnt-sugar taste is caramel, made before anything else went in.", ["It wobbled. I wobbled back. We understand each other.", "The caramel ran down the sides. I followed it with a spoon."], "Low heat set the egg softly. Toasted sugar became caramel.", "Wobbly crown", "slab");
  page("churro", "Churros", "Water at the surface flashed to steam in the hot oil. That pushed the oil back and left a crisp shell.", ["Crunchy ridges, soft middle. I am wearing the sugar.", "I was going to share these. Then I tasted one."], "Hot oil crisped the ridges before the middle dried out.", "Ridges", "cookies");
  page("fried", "Something Fried", "Hot oil is much hotter than boiling water, so the outside turns crisp in minutes.", ["It is crunchy. I do not know what it is. It is crunchy."], "Oil this hot dries and browns the outside in minutes.", "Sizzle", "lump");
  page("stew", "A Pot of Something", "Liquid never gets hotter than about 212°F, so nothing in the pot could brown. It only got softer.", ["It is hot, it is wet and it came with a lid."], "Water boils at 212°F, so nothing in here could brown.", "Lid", "puddle");
  page("skillet", "Skillet Situation", "Everything touched the hot metal in turns, so some bits browned and some bits steamed.", ["A little of everything. Some of it is crispy."], "The bits touching the pan browned. The rest steamed.", "Tossed", "lump");
  page("rawmeat", "Not Done Yet", "The meat never got hot enough in the middle. In a real kitchen, a grown-up checks meat with a thermometer before anyone eats it.", ["We are all going to wait right here until this is cooked."], "The meat needs more heat before anyone can eat it.", "Pink", "lump");

  // ---- what can go wrong. a, b and l work as in nuance.js
  function flaw(id, title, fact, petra, hint, shape, a, b, l) { page(id, title, fact, l[2], petra, hint, shape); TK.shades[id] = { a: a, b: b, l: l }; }
  function also(id, as, petra, a, l) { W[id] = W[as]; TK.petra[id] = petra; TK.shades[id] = { a: a, l: l }; ALIAS[id] = as; }
  var ALIAS = {};
  flaw("cracked", "The Dry Lake Bed", "There was not enough water for all that flour, so the dough cracked when it was pressed, and the steam leaked out.", "Too little water, so it cracked and the steam got out.", "Thirsty map", "cookies", "a Bit Cracked", "Cracked All Over", [["There is a crack. I can see tomorrow through it.", "A little dry at the edges. It has character."], ["It broke when I waved at it."], ["This is a map of somewhere very dry."]]);
  flaw("sticky", "The Sticky Situation", "There was more water than the flour could hold, so it was closer to glue than to dough.", "Too much water. The flour could not hold all of it.", "Glue", "puddle", "a Bit Sticky", "Very Sticky", [["Slightly tacky. It held my hand for a moment."], ["It will not let go of the spatula."], ["I touched it. We live together now."]]);
  flaw("nopuff", "Flat, and Staying Flat", "It never puffed. Steam needs a hot pan and two sealed faces, or it slips away.", "The steam slipped out before both faces had sealed.", "Unmoved", "cookies", "Unpuffed", "Completely Flat", [["Good flavor. It did not puff. It knows.", "Flat today. Tomorrow is another day."], ["I waited for it to puff. We both waited."], ["It is extremely flat."]]);
  flaw("springy", "The Rubber Band", "Fresh dough is tight and pulls back when you roll it. A rest on the counter lets the gluten relax.", "The gluten never got a rest, so it pulled back.", "Nap", "cookies", "a Bit Springy", "Quite Chewy", [["A little chewy. It wanted a nap first.", "It is tense. I know the feeling."], ["I pulled, and it pulled back."], ["This bread is doing exercise."]]);
  flaw("unrisen", "The Yeast Slept In", "Yeast needs time to eat and make gas. It did not get enough, so the bread stayed tight and flat.", "The yeast had no time to make its bubbles.", "Alarm clock", "cookies", "Under-Risen", "Barely Risen", [["A little dense. The yeast was just getting started."], ["The yeast clocked in and went straight home."], ["It is a very flavorful coaster."]]);
  flaw("noeyes", "Eyes Closed", "The batter did not sit long enough. Its wild yeast needs one to three days to make the bubbles that become eyes.", "The batter needed days to bubble. It got much less.", "Patience", "cookies", "with Sleepy Eyes", "with Hardly Any Eyes", [["Only a few eyes. It is squinting."], ["It is smooth. It should be full of holes."], ["No eyes at all. It cannot see the sauce coming."]]);
  flaw("heavy", "The Paperweight", "The lard and dough were not beaten long enough. When a pinch floats in water, there is enough air in it.", "Not enough air was beaten in, so it came out dense.", "Sinks", "lump", "a Bit Dense", "Rather Heavy", [["A little dense. A longer beating would help."], ["It landed on the plate like a decision."], ["I put it down and the table leaned."]]);
  flaw("oily", "The Oil Sponge", "The oil was not hot enough. Hot oil makes steam rush out, and that keeps the oil from getting in.", "Cool oil made too little steam, so the oil crept in.", "Napkin", "puddle", "a Bit Oily", "Quite Oily", [["A bit shiny. So is my chin."], ["I need a napkin. I need several napkins."], ["I squeezed it and it was a mistake."]]);
  flaw("crunchy", "Still Crunchy", "It needed more time or more water. Starch has to soak and heat up before it goes soft.", "Hard starch needs water and time. It ran short.", "Gravel", "lump", "a Bit Firm", "Still Firm", [["A little bite left in it. Some people ask for that."], ["Crunchy. This is not a crunchy dish."], ["I am eating very polite gravel."]]);
  flaw("mushy", "One Big Grain", "Too much water, or too long in the pot. The grains burst and their starch glued everything together.", "The grains drank too much, burst and stuck together.", "Mashed", "lump", "a Bit Soft", "Rather Soft", [["Soft. Very soft. No chewing was needed."], ["The grains have given up being separate."], ["I turned the bowl over. Nothing fell out."]]);
  flaw("chunky", "Salsa in Pieces", "It was hardly crushed, so the juice is still locked inside the pieces.", "The juice is still locked inside those big pieces.", "Uncrushed", "lump", "Very Chunky", "Extremely Chunky", [["Chunky. I ate it with a fork and no shame."], ["It is several vegetables standing near each other."], ["This is a salad that heard a rumor."]]);
  flaw("watery", "Tomato Water", "It was crushed until every cell burst, so there is nothing left but juice.", "Every cell burst, so only juice was left.", "Puddle dip", "puddle", "a Bit Thin", "Very Thin", [["A little thin. The chip needs a towel."], ["It ran off the chip and across the table."], ["I drank it. It seemed easiest."]]);
  flaw("holes", "The Holey Flan", "It got too hot. The egg squeezed tight, water boiled inside it, and the bubbles left holes.", "Too hot. The egg squeezed tight and steam left holes.", "Sponge", "slab", "with a Few Holes", "with Plenty of Holes", [["A few little holes. The caramel moved in."], ["It is supposed to be smooth. It is a sponge."], ["I could wash a car with this."]]);
  flaw("scorched", "Toasted Too Long", "It stayed in the dry pan too long. Toasty flavors turn bitter soon after they turn brown.", "It stayed in the hot dry pan until it turned bitter.", "Smoky", "lump", "a Bit Bitter", "Quite Bitter", [["A slight bitter note. It adds mystery."], ["Smoky. Then bitter. Then I had some water."], ["It tastes like a campfire's shoes."]]);
  flaw("leftout", "The Science Project", "Milk, eggs and meat spoil on a warm counter. In a real kitchen, they go back in the fridge within two hours.", "Milk, eggs and meat spoil on a warm counter.", "Overnight", "puddle", "a Bit Past It", "Well Past It", [["How long was this sitting out? I will just look at it."], ["It has a smell. The smell has a smell."], ["Nobody eats this one. We are only going to study it."]]);
  also("runny", "sticky", "The batter was the wrong thickness to spread into a round.", "a Bit Uneven", [["Thick here and thin there. It has scenery."], ["It ran off in several directions."], ["It never became one thing."]]);
  also("blond", "pale", "The heat was too low or too short to brown it.", "a Bit Pale", [["A little pale. A few brown spots would wake it up."], ["Not one brown spot. It looks nervous."], ["It has never met a hot pan."]]);
  also("doughy", "gooey", "The edges set, but the middle needed more time.", "Doughy Inside", [["A little doughy inside. Another minute, please."], ["The middle is still dough. The edge is pretending."], ["This is warm modeling clay."]]);
  also("chewycorn", "crunchy", "Hominy needs a long simmer before it opens up.", "with Chewy Corn", [["The corn is a bit firm. It wanted more time."], ["The corn has not bloomed. It is still thinking."], ["The corn bounced. I heard it."]]);
  also("crunchyrice", "crunchy", "The rice ran short of water or time.", "a Bit Crunchy", [["A little crunch in the rice. It keeps me alert."], ["Some of these grains are still gravel."], ["I am chewing very loudly."]]);
  also("clumpy", "mushy", "Rice that isn't toasted in oil first sticks to itself.", "a Bit Clumpy", [["Good, but clumpy. Toasting the rice first would help."], ["The rice is holding hands."], ["This is a rice ball now."]]);
  also("steamedmeat", "pale", "Wet or cool meat steams. It has to dry before it browns.", "a Bit Gray", [["Tender, but gray. Browned meat tastes bigger."], ["It is gray. Gray is not a flavor."], ["It had a bath when it wanted a tan."]]);
  also("nowraps", "tacos", "There was more filling than the tortillas could carry.", "Overfilled", [["More filling than tortilla. I used my hands. All of them."], ["More filling than tortilla."], ["Mostly filling."]]);
  also("fiery", "spicy", "Capsaicin sets off the same nerves that feel heat.", "with a Real Kick", [["It is hot. I am enjoying it and I am also crying."], ["My ears are warm."], ["I can hear colors."]]);
  var was = TK.pageOf; TK.pageOf = function (id) { return ALIAS[id] || was(id); };
  TK.good.push("tortilla", "roti", "manoushe", "arepas", "injera", "scallioncake", "flatbread", "tacos", "pozole", "tamal", "salsa", "ricepot", "flan", "churro", "fried");

  // a dish with one ingredient that changes its name
  // rice takes its name from the tomato, even when there is more broth in the pot than anything else
  var variant = TK.variant; TK.variant = function (page, r) { return page === "ricepot" ? (r.tomato ? "Arroz Rojo" : "Plain Rice") : variant(page, r); };
  TK.variants.stew = { broth: "Hot Broth", water: "Hot Water, With a Lid", tomato: "Tomato Soup", milk: "Hot Milk", cola: "Boiled Soda", hominy: "A Pot of Corn", pork: "Pork Stew", sardine: "Fish Stew", gummy: "Boiled Bears" };
  TK.variants.skillet = { pork: "Pork in a Pan", onion: "Fried Onions", tomato: "Hot Tomatoes", egg: "Scramble", tortilla: "Warm Tortillas", gummy: "Pan-Fried Bears", rice: "Dry Rice, Toasted", sardine: "Fish in a Pan" };
  TK.variants.rawmeat = {}; TK.variants.flatbread = { masa: "Corn Flatbread", arepa: "Corn Flatbread", teff: "Teff Flatbread", whole: "Whole Wheat Flatbread", oats: "Oat Flatbread", banana: "Banana Flatbread" };

  Object.assign(TK.pip, {
    masa: "Masa harina. The corn was soaked in limewater first, so it can hold together.", whole: "Whole wheat flour. The bran is still in it, so it drinks more water.", arepa: "This corn flour is already cooked. Warm water wakes it right up.", teff: "Teff. The seeds are so tiny that you could lose one. I did.",
    yeast: "Yeast is alive. Give it flour, water and time, and it makes bubbles.", ghee: "Ghee is butter with the water cooked out. It smells like toffee.", zaatar: "Za'atar. Herbs, sesame and sumac. My pencil smells wonderful now.", scallion: "Scallions. Tiny green rings. Very cheerful.",
    rice: "Dry rice. It will drink more than twice its own weight.", hominy: "Hominy. Big corn kernels that bloom when they simmer.", pork: "Pork. This one has to be cooked all the way through. I will check.", broth: "Chicken broth. It is water with a plan.", tomato: "A whole tomato. It is mostly water. So am I.", onion: "Onion. I am not crying. This is science.",
    garlic: "Garlic. One clove is polite. Eight is a statement.", chili: "A jalapeño. The heat hides in the white part around the seeds.", ancho: "A dried ancho chili. It is more sweet and smoky than hot.", cilantro: "Cilantro. To some people it tastes like soap, and that is in their genes.", lime: "Lime juice. It makes everything else speak up.", lard: "Lard. Beat it until it is fluffy, and tamales come out light.", tortilla: "Corn tortillas. You can make your own, too. I am just saying."
  });
  Object.assign(TK.noticed, { chili: ["There is a pepper in here. My nose has started to run.", "It is hot. I am fine. My ears are not fine."], garlic: ["Garlic. Good. Nobody stand close to me."], cilantro: ["Something green and fresh. I approve."], pork: ["There is meat in this. I did not see that coming.", "This is mostly meat with ideas."], lime: ["A squeeze of lime. It woke everything up."], zaatar: ["Herbs and sesame. My mustache smells terrific."], scallion: ["Little green rings. I am collecting them."] });

  // ---- recipes to follow
  TK.collectHeats(); // the stove rules have loaded by now, so the dares below can be made
  var CORN = "slow";
  TK.packs = [["", "Baking"], ["breads", "Flatbreads"], ["mexico", "Mexico"]];
  function dish(pack, id, name, sub, makes, s, o, g, n) { TK.recipes.push({ pack: pack, id: id, name: name, sub: sub, makes: makes, s: s, o: o, g: g, n: n }); } // n: names for its stations, see path.js
  function smooth(v) { return { m: "m3", v: v || CORN }; }
  dish("breads", "tortilla", "Corn Tortillas", "Tortillas de maíz, from Mexico", "tortilla", [{ a: { masa: 3, water: 4 } }, smooth()], { pan: "thin", heat: "g-med", min: 3 }, "salt");
  dish("breads", "roti", "Roti", "Everyday whole wheat bread, from India", "roti", [{ a: { whole: 3, water: 2 } }, { m: "g2", v: "slow" }, { w: 30 }], { pan: "thin", heat: "g-med", min: 3 }, "ghee");
  dish("breads", "manoushe", "Man'oushe", "Za'atar bread, from Lebanon", "manoushe", [{ a: { flour: 3, water: 2, oil: 1, yeast: 2, salt: 1 } }, { m: "g2", v: "slow" }, { w: 60 }, { a: { zaatar: 4 } }], { pan: "thin", heat: "inferno", min: 5 }, "");
  dish("breads", "arepas", "Arepas", "Griddled corn cakes, from Venezuela and Colombia", "arepas", [{ a: { arepa: 2, water: 3, salt: 1 } }, smooth()], { pan: "thick", heat: "g-med", min: 12 }, "butter");
  dish("breads", "injera", "Injera", "Tangy teff bread, from Ethiopia and Eritrea", "injera", [{ a: { teff: 2, water: 4 } }, smooth(), { w: 2880 }], { pan: "pour", heat: "g-med", min: 3 }, "shiro");
  dish("breads", "scallioncake", "Scallion Pancake", "Cong you bing (葱油饼), from China", "scallioncake", [{ a: { flour: 3, water: 2, oil: 1, salt: 1 } }, { m: "g2", v: "slow" }, { w: 30 }, { a: { scallion: 4 } }], { pan: "coil", heat: "g-med", min: 8 }, "");
  dish("mexico", "tacos", "Tacos", "Seared pork with chili and lime", "tacos", [{ a: { pork: 4, onion: 2, garlic: 2, ancho: 1, salt: 1, lime: 1 } }, smooth()], { pan: "loose", heat: "g-high", min: 5, wrap: 6 }, "cilantro", { mix: "Season", cook: "Fry", deco: "Fill" });
  dish("mexico", "pozole", "Pozole Rojo", "Corn and pork soup, simmered for a long time", "pozole", [{ a: { pork: 3, hominy: 5, broth: 8, onion: 1, garlic: 3, ancho: 2 } }], { pan: "pot", heat: "p-sim", min: 90 }, "radish");
  dish("mexico", "tamales", "Tamales", "Steamed corn dough in a husk", "tamal", [{ a: { lard: 2 } }, { m: "m3", v: "fast" }, { a: { masa: 3, broth: 4, powder: 1 } }, { m: "t2", v: "fast" }], { pan: "husk", heat: "steam", min: 75 }, "salsa", { mix: "Beat" });
  dish("mexico", "salsa", "Salsa de Molcajete", "Charred, then crushed in a stone mortar", "salsa", [{ a: { tomato: 5, onion: 2, garlic: 2, chili: 2 } }, { t: 6 }, { a: { cilantro: 2, salt: 1, lime: 1 } }, { m: "k1", v: "crush" }], { pan: "cake", heat: "medium", min: 0 }, "chip");
  dish("mexico", "rice", "Arroz Rojo", "Red rice, toasted and then simmered", "ricepot", [{ a: { rice: 3, oil: 1 } }, { t: 4 }, { a: { tomato: 1, onion: 1, garlic: 1, broth: 4 } }], { pan: "pot", heat: "p-sim", min: 30 }, "");
  dish("mexico", "flan", "Flan", "Baked custard with caramel", "flan", [{ a: { sugar: 1 } }, { t: 4 }, { l: 1 }, { a: { milk: 4, egg: 4, sugar: 1, vanilla: 1 } }, smooth()], { pan: "cake", heat: "low", min: 45 }, "", { toast: "Melt" });
  dish("mexico", "churros", "Churros", "Ridged dough, fried until crisp", "churro", [{ a: { flour: 2, water: 2, oil: 1, salt: 1 } }, smooth()], { pan: "stick", heat: "o-hot", min: 3 }, "cinsugar", { mix: "Stir" });

  // ---- two more dares
  function made(id) { var q = TK.recipes.filter(function (r) { return r.id === id; })[0]; return { steps: TK.recipeSteps(q).filter(function (s) { return s.do === "add" || s.do === "mix" || s.do === "rest" || s.do === "toast" || s.do === "line"; }), o: q.o }; }
  TK.dares.push({ id: "balloon", name: "Blow up a bread", ask: "A flat one, and it has to puff up like a balloon. The clue is steam.", win: function (M) { return M.puff > 0.8; }, ex: made("roti") },
    { id: "wait", name: "Wait for days", ask: "Make something that takes days. Flour, water and a lot of nothing.", win: function (M, J) { return J.score >= 72 && M.rest >= 1440; }, ex: made("injera") });

  // ---- garnishes, for the last step before the tasters. They show up first when the dish is one that wants them
  Object.keys(TK.toppings).forEach(function (k) { TK.toppings[k].set = "sweet"; });
  function top(id, name, shape, color, x) { TK.toppings[id] = Object.assign({ name: name, shape: shape, color: color, set: "savory" }, x); }
  top("salt", "Salt", "specks", [255, 255, 255], { light: 1, many: 1 });
  top("butter", "Butter", "pat", [255, 222, 110], { melts: 1 });
  top("ghee", "Ghee", "gloss", [250, 190, 50], {});
  top("shiro", "Shiro stew", "spoonful", [214, 126, 48], {});
  top("salsa", "Salsa", "spoonful", [214, 54, 38], {});
  top("cilantro", "Cilantro", "leaf", [76, 159, 64], { light: 1 });
  top("onion", "Onion", "dice", [253, 244, 250], { light: 1 });
  top("radish", "Radish", "round", [226, 52, 98], {});
  top("lime", "Lime", "wedge", [142, 204, 74], {});
  top("chip", "Tortilla chips", "chip", [240, 190, 92], {});
  top("flakes", "Red pepper flakes", "specks", [206, 48, 30], { light: 1, many: 1 });
  top("oregano", "Dried oregano", "specks", [112, 128, 62], { light: 1, many: 1 });
  top("cinsugar", "Cinnamon sugar", "specks", [190, 118, 62], { light: 1, many: 1 });

  // desserts and baking use the stand mixer. Dinner gets a big bowl and a wooden spoon. A recipe decides for itself;
  // otherwise it goes by what is in the bowl, and anything sweet means the mixer
  TK.dinner = "masa whole arepa teff zaatar scallion rice hominy pork broth tomato onion garlic chili ancho cilantro tortilla".split(" "); var SWEET = "sugar brown honey cocoa chips cream white vanilla mallow sprinkles gummy cola dye dyered dyeorange dyeyellow dyegreen dyepurple dyepink dyeblack blue".split(" ");
  TK.byHand = function (r, recipe) {
    if (recipe) return recipe.hand !== undefined ? recipe.hand : !!recipe.pack && !/^(flan|churro)$/.test(recipe.makes);
    function any(l) { return l.some(function (k) { return r[k]; }); }
    return any(TK.dinner) && !any(SWEET);
  };

  function to(t) { return function () { return t; }; }
  var ROWS = [
    { id: "tacosal", if: function (f) { return f.dish === "tortilla" && f.has.salt; }, title: to("Taco de Sal"), petra: "Salt makes the corn taste more like corn. Roll it up warm.", rupert: "Salt and a hot tortilla. I have no notes. I have three more.", mood: 2, grandma: "Simple is the hardest thing to get right." },
    { id: "gheeroti", if: function (f) { return f.dish === "roti" && f.has.ghee; }, title: to("Roti with Ghee"), petra: "The fat keeps it soft by slowing down the water leaving.", rupert: "Shiny, soft and folded into quarters. I am very happy.", mood: 2, grandma: "A little ghee. A little more. There." },
    { id: "butterarepa", if: function (f) { return f.dish === "arepas" && f.has.butter; }, title: to("Arepa con Mantequilla"), petra: "Hot arepa, cold butter. Butter melts at about 90°F.", rupert: "The butter went in. The butter is never coming back.", mood: 2, grandma: "Eat it while it is hot, sweetheart." },
    { id: "shiroinjera", if: function (f) { return f.dish === "injera" && f.has.shiro; }, title: to("Injera with Shiro"), petra: "The eyes work like a sponge and hold on to the stew.", rupert: "I tore, I scooped, I had no fork and no regrets.", mood: 2, grandma: "One big plate for everybody. That is how to do it." },
    { id: "tacotop", if: function (f) { return f.dish === "tacos" && (f.has.cilantro || f.has.onion || f.has.lime || f.has.salsa || f.has.oregano || f.has.flakes); }, title: to("Tacos, Dressed"), petra: "Raw toppings stay crunchy and sharp next to the rich meat.", rupert: "Crunchy, juicy and all over my shirt. Superb.", mood: 2, grandma: "I will take two. For each hand." },
    { id: "pozoletop", if: function (f) { return f.dish === "pozole" && (f.has.radish || f.has.onion || f.has.lime || f.has.cilantro || f.has.oregano || f.has.flakes || f.has.chip); }, title: to("Pozole with Everything"), petra: "Cold, crisp radish in hot broth. Your mouth notices the difference.", rupert: "It crunches. It is soup and it crunches. Marvelous.", mood: 2, grandma: "There is a garden on my soup!" },
    { id: "chipsalsa", if: function (f) { return f.dish === "salsa" && f.has.chip; }, title: to("Chips and Salsa"), petra: "A chip has almost no water left. That is why it snaps.", rupert: "I came for one chip. That was eleven chips ago.", mood: 2, grandma: "I am only having one more. And one more." },
    { id: "tamaltop", if: function (f) { return f.dish === "tamal" && f.has.salsa; }, title: to("Tamales with Salsa"), petra: "Sour, bright salsa balances the rich corn and lard.", rupert: "It had a coat, and now it has a scarf.", mood: 2, grandma: "We always make too many. That is the plan." },
    { id: "churrotop", if: function (f) { return f.dish === "churro" && f.has.cinsugar; }, title: to("Cinnamon Churros"), petra: "The ridges give the sugar more places to hold on.", rupert: "There is sugar on my eyebrows. I regret nothing.", mood: 2, grandma: "Dip it in something. Dip it in anything." },
    { id: "savory", if: function (f) { return !f.has.candle && !f.frosting && !f.drizzle && (f.has.salt || f.has.salsa || f.has.onion || f.has.shiro || f.has.radish || f.has.chip || f.has.flakes || f.has.oregano) && /^(cake|cookie|flan|whipped|meringue|icecream)$/.test(f.dish); }, title: function (t) { return t + ", With a Savory Hat"; }, petra: "Sweet and savory use different taste sensors. Both are shouting.", rupert: "Dessert is wearing dinner. I have questions.", mood: 1, grandma: "Dinner and dessert at once. So efficient." }
  ], at = TK.decoTalk.findIndex(function (t) { return t.id === "fish"; });
  Array.prototype.splice.apply(TK.decoTalk, [at, 0].concat(ROWS));
})(typeof window !== "undefined" ? window : globalThis);
