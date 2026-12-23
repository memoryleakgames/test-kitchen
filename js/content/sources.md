# Where the numbers come from

**Nothing here has been baked.** Expected results are judgments from general cooking knowledge.

| What | Status |
| --- | --- |
| Ingredient amounts (`foods.js`) | 51 of the 58 pantry foods come from USDA FoodData Central, SR Legacy (public domain); each row has its `fdc` number. Water, pickle juice, hot sauce, gummy bears, food coloring, sprinkles and ice are not from USDA. `morefoods.js` holds the second wave. |
| Acid, gas and flavor strength | Estimates. USDA does not list them. |
| Marshmallow "sugar" | All its carbohydrate, because corn syrup behaves like sugar here |
| Heat: batter conductivity 0.33 W/mK, heat capacity 2.8 J/gK, water to steam 2260 J/g, still oven air about 27 W/m²K | Ordinary textbook ranges, rounded |
| Eggs set 145 to 180°F, starch 160 to 200°F, water boils at 212°F | Common food science figures |
| Egg foam and fat | Iowa State, [Egg White Foams](https://iastate.pressbooks.pub/fshn115/chapter/egg-white-foams/) |
| Anything marked TUNED in `js/rules/` | Picked so known recipes come out right |
| Where each food is kept (`at`) | Checked Dec 22, 2026 against the storage sources listed in the ingredient plan. Opened ketchup, mustard, hot sauce, juice and pickles go in the fridge; honey, oil and bananas stay out of it. |
| Popcorn pops at about 356°F, and the pop comes from water in the kernel | [Virot and Ponomarenko, 2015](https://hal-polytechnique.archives-ouvertes.fr/hal-01178414). How many pop is TUNED |
| Fresh pineapple keeps gelatin from setting; canned doesn't, because canning heats it | [Scientific American](https://www.scientificamerican.com/article/bring-science-home-fruit-gelatin/), [McGill](https://www.mcgill.ca/oss/article/general-science-you-asked/why-cant-i-use-fresh-pineapple-make-jell-o) |
| Cheese melting, fruit leaking, raisins plumping, ice chilling the bowl | General food science, amounts TUNED in `rules/more.js` |
| Layers slide when a filling is warm, round tops wobble, more weight squeezes out more | General baking practice (cool the cake, level the tops). How far each filling softens comes from cooking it with the same rules; how runny it is and how far it leans is TUNED in `engine/stack.js` and `content/stack.js` |

Bent on purpose: the extra layers are free and appear already baked, gelatin is bloomed and dissolved for you, a second at the mixer counts as a quarter minute, the freezer works faster than a real one, "Unmix it" exists, and an oven is hot the moment you pick a temperature.
