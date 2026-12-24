# Test Kitchen (working title)

- After any change run `node tools/check.js`. It must exit 0. Parts can run side by side: `cases`, `names`, `random`, `engine`, `coach`, `saves`.
- `js/engine/` knows no recipes, tools or screens. `js/rules/` and `js/content/` are data and small reactions. `js/ui/` holds the screens. Decided: the sticker style (Dec 21, 2026) and one screen per step (Dec 22, 2026; replaces the single counter): cute outside, true-to-life slice inside. Faces go on plates, machines and tasters, never on food.
- **Stations** (Dec 23, 2026; replaces the fixed five steps): gather, toast, mix, crush, rest, cook, deco, res. `engine/path.js` works out each recipe's path from its steps in `recipes.js`, and a recipe may rename a station (`n: { mix: "Season" }`). A new recipe needs no screen work. Never put a step on a screen it doesn't belong to, and never show a cooker for food that isn't cooked. Without a recipe, "What next?" offers every station and marks the usual one (`TK.usual`). Toast, mix, crush and rest share the `[data-ph=mix]` layout; `data-st` says which one it is. All ingredients must stay reachable from every working station.
- **Buttons stay put on every screen:** path and Settings on top, the counter bottom left, purple buttons do this station's work, then helpers, then one red button at the bottom right that always moves you on ("Next: Crush", "What next?", "Bake it", "Serve it"). Yellow marks the next thing to do. `tests-ui/con.cjs W H` measures it. Close is red, at the top right.
- Tacos are folded after frying (`o.wrap`, step `wrap`). Caramel leaves the bowl for the pan (step `line`).
- Gathered food sits on the counter (`tray`) until it is poured. Only pouring writes a step in the plan.
- Art is all code: `draw.js` food, `mixer.js` machine, `scenes.js` rooms and oven, `art.js` ingredients and tasters (SVG). The camera is a little above the counter, so draw the tops of things. A new ingredient without a picture gets a jar in its own color.
- The finished dish, the rooms and the mixer stand are drawn once and kept, because the slice is slow to draw. The mixer and the oven draw every frame, so keep them light.
- Tablet first (Dec 22, 2026). Design each screen for an iPad, sideways and upright (1180x820 and 820x1180), then computer and TV. Phones must work, but may be tighter and may fold more into menus.
- One canvas fills the screen. The mixer is drawn inside the empty `#mid` box, the oven food inside `#win` and the dish inside `#dish`, so `css/game.css` decides where things go. Check 1280x800, 768x1024, 390x844, 390x660 and 700x260.
- A rule only looks and asks (`ask.move`, `ask.nudge`). It never writes to the food. Rule order must not matter, and the checks prove it.
- In rules, use only `+ - * /`, `Math.min`, `Math.max`, `Math.sqrt` and `TK.exp`. `Math.exp`, `Math.pow` and `Math.random` can give different food on different devices.
- A new tool is one new file, like `js/rules/freezer.js`: surrounding, reactions, measures, names, words. Add a script tag in `index.html`.
- A new ingredient is a row in `js/content/foods.js` plus a helper line in `words.js`. A new result is a row in `js/rules/results.js` with an example recipe, plus words.
- If a rules change moves any result on purpose, raise `TK.RULES_VERSION` in `core.js` and run `node tools/check.js golden`.
- Drawing code only sees `TK.describe` and `TK.describeBowl`. Never pass it ingredient ids or results.
- Outlines are always on top: in `art.js` details are masked out under every outline, and things really in front go in the third string. On canvas, fill, then marks, then `ink`.
- Measuring tools come from `scoop` and `wet` in `foods.js`: cups for dry, a jug for wet, spoons for tsp and tbsp.
- Judge reactions are graded in `js/content/nuance.js`: slight, clear and severe lines for each fault, remarks for good dishes (`leans`), and `compare` against the dish before. A new fault needs a row there. `judge.cjs` in tests-ui prints what they say as one thing changes a little at a time.
- One cause per dish: the title, Dr. Petra's line (`TK.petra` in `book.js`) and "Make it edible" must describe the same problem. When the title is about heat, the rescue starts with heat, time or the pan (`HEATY` in `coach.js`).
- Before the cut, the card says only what you can see from outside and asks a question (`outside()` in `kitchen.js`). The name comes with the reveal and Dr. Petra gives the reason, so nothing is said twice.
- The cut is realistic and unhurried: a knife moves level, saws, and leaves behind the front slice (`served()`, with `slab` in `draw.js`). Loose food gets the spoon. A tap on the dish skips ahead. `knife.cjs` in tests-ui shows it frame by frame.
- Taster lines stay under 15 words (`lines.cjs` in tests-ui lists long ones). Numbers and extra remarks go in the notebook behind "Tell me more".
- `js/content/book.js` holds album hints, dares and special titles by main ingredient. A new page needs a hint and a Petra line. A dare needs an `ex` that wins it. The checks cover all three.
- Settings: `js/ui/input.js` is the studio's shared input helper (copy it from the master, never edit it here). `#mb` is one button that moves to whichever screen is showing, so a new page needs a `.hd` row. Settings pause the oven.
- Sounds are made in `js/ui/sound.js`. A new action needs one. The shared settings decide the volume.
- `#work` and the pages are zoomed by `--z` for TVs and large text, so use `var(--vh)` and `var(--vw)`, never `100dvh` or `100vw`, and `rect()` to find a box for the canvas.
- Clearing the bowl goes through `stash()`, so "Put it back" always works.
- The recipe card is worked out from `recipes.js`. Don't write one by hand.
- Save key: `ml.tk.save`. Kept dishes store their finished look, so new rules never change them.
- Jokes are about the food, never the player. Raw flour, egg or batter always gets the safety line.
- Ingredient numbers: `fdc` in `foods.js` is the USDA FoodData Central id. Keep it when changing a row, and leave it off for estimates.
- **Shelves.** Every food has `at` in `foods.js`: pantry, fridge, crisper, spice or snack, the way it is kept at home once it is open (ketchup in the fridge, bananas out of it, tins in the pantry). The doors on the shelf come from `TK.places`; a food pack can add its own. "Used lately" shows once three foods have been used. A recipe opens the right door by itself.
- **Adding a food:** numbers and `at` in `foods.js` (USDA source, or say it is an estimate), an icon in `art.js`, a `TK.pip` line, and if it stays whole, a `chunk` color and a `shape` with a drawing in `PIECE` (`draw.js`). Mark it `fix: 1` only if "Make it edible" should reach for it; that list stays short so the search stays quick. `wheat` is what makes gluten, not `starch`.
- Good dishes are named after their main flavor: `TASTES` in `book.js`, first match wins.
- `js/ui/input.js` is the studio's v3 helper plus one local fix in `moveFocus` (marked). Offer it to the master copy before copying a newer one over it.
- Live for testing at https://memoryleakgames.com/test-kitchen/ since Dec 22, 2026. Not on the home page or in the sitemap, and `noindex`, until release.
- Oldest device to support: iPad Air 2 on iOS 15.8 (Safari 15). No canvas `roundRect` there (`js/ui/old.js` fills it in) and no `@container`. In Safari an svg with a percentage height can cover its label, so let it flex instead. Check 1024x672 and 768x928 too.

## Decorating (Dec 22, 2026)
- The last station before Taste. It is called Decorate for desserts and Finish for everything else (`TK.isDessert`); only the sweet shelf offers frosting. `js/ui/decorate.js` collects strokes and toppings into `plan.deco`; `js/engine/deco.js` says what the heat does to them, using the ordinary rules (a second bowl, `top`, then the counter). `D.dress` in `draw.js` draws them, and `D.food` calls it whenever a look has `deco`.
- The dish's score never changes with decorations. The remarks live in `js/content/deco.js` (`TK.decoTalk`, first match wins). A new topping or icing is one line there.
- Decorations must also work without drawing: "Do it for me" is how a keyboard or a controller does it.
- `done` compares steps and settings only, so decorating never throws away the cooked dish.

## Pans that fit the batter (Dec 22, 2026)
- `TK.panFor` (`rules/baking.js`) picks a small pan, a 9 by 13, or several of those, by weight. Never let batter get so deep that no heat and time can bake it: `check.js batches` proves that every batch size has an answer.
- `TK.muffins` counts cups the same way. Muffin names come from `TK.muffined`.

## Food packs (Dec 22, 2026)
- `rules/stove.js` has the griddle, pot, steamer and hot oil, resting, toasting and the stone mortar. Each tool lists its own `pans`, `times` and `heats`; use `TK.toolOf`, `TK.timesFor` and `TK.pansFor`, never a fixed list.
- A measure name (`M.x`) may be used once across all rule files.
- `content/packfoods.js` has the ingredients and shelves, `content/packs.js` the words, recipes, dares and garnishes (toppings with `set: "savory"`). `check.js packs` breaks each recipe one way at a time and expects the matching fault.
- Food shapes are in `TK.looks` (what it is) and `FORMS` in `ui/dishes.js` (how it is drawn, opened and garnished). `ui/stove.js` draws the cookers.
- A dish keeps its own name, with a plain-English line under it. Real tools do the work. Jokes are about the food, never the culture. Before a pack is released, someone who grew up with the food checks it.
- `tests-ui/path.cjs` (`R=salsa,tacos node path.cjs W H`) follows recipes with real taps, by the yellow marks. `free.cjs` plays without a recipe, `edge.cjs` tries undo, reload, old saves and the keyboard. Run them after changing a station, a button or a rule.
- **Second wave** (Dec 2026): foods in `content/morefoods.js`, behavior and the Fridge tool in `rules/more.js`, words and recipes in `content/more.js`, drawings in `ui/moreart.js` and `ui/moredishes.js`. Raw fruit holds its water as `juice` (locked in until heat or sugar lets it out) and ice is `frozen`; `TK.mixState` lets a rule change the bowl while it is being mixed. A dish form with `baking` borrows another form's drawing while it is still in the pan.
- The fridge sets `cold()` like the freezer does, but nothing freezes in it: check `tool === 'fridge'` or `frost` before saying "frozen".
- Recipes in the menu are grouped by pack, so take the recipe number from `data-q`, never from the position on screen.
- **Layers** (Dec 2026): `deco.l` holds the fillings from the bottom up and `deco.flat` means the tops were trimmed. `engine/stack.js` turns them into a lean and a squeeze, `content/stack.js` has the fillings, words and dares. A drawn stack is the same slab several times (`pile` in `ui/draw.js`), and `edge()` answers for the whole stack, so frosting, toppings and the knife need no changes. Use `TK.decked(deco)` to ask whether anything was done to a dish. A new filling is one row in `TK.fillings`. The Add a layer button (`#tly`) lives with the frosting in `#coat`. It stays visible, in gray, for anything that could have been a cake, and tapping it says why it can't be stacked (`noStack` in `ui/decorate.js`). Never hide it without a reason on screen. Its words are always the next thing to do (Add a layer, then Add a 3rd layer), and after a filling lands the toppings come back, so each layer works the same way. Two things make a stack lean: round tops (trim them) and a filling that went on warm (cool first, at most three hours). The line on screen has to name the right one (`tips` in `ui/decorate.js`).
- `#res[data-high]` is the Taste layout for stacks on wide screens. Keep the step bar and Settings in it.
- **After the Dec 22 audit:** a recipe followed exactly must have no named fault (`check.js cases` tests it). `leans` lines are for floury oven bakes only, and Rupert skips his last 12 lines (`unheard`). A cooked or decorated dish survives a reload (`out` in the save). On Mix, the side columns must never reach the recipe bar, and the buttons must not move after the first pour. `[data-big]` makes the words larger when the kitchen itself can't grow.
- **Round cakes** (Dec 2026): the Round pan gives `d.round`. The rim is an ellipse `RB` units deep, `bow()` is how far the front curves down, and `foot()` in `kitchen.js` lifts a whole one so it sits in the middle of the plate. The Loaf pan bakes the same way and keeps the square shape. All frosting on a cake is one smooth coat, painted by `spread()`; cookies and flat breads still show the strokes.
- **Dare ribbon:** `#dr` moves between the talking box, the recipe card and the Taste card (`ribbon()` in `kitchen.js`). A new dare needs an entry in `js/content/near.js` that returns how close it came and one hint. `check.js names` tests every one. The ribbon already shows the dare's name, so `ask` must not repeat it.
- Text that says something is dark or burned has to match the picture: cocoa keeps its own color through browning (`toast` in `describe.js`).
- **One picture size on every shelf** (Dec 22): `board()` in `kitchen.js` works out the biggest picture that lets the fullest shelf fit and uses it on all of them. Shelves with less on them get more room, not bigger pictures. Do not set columns or picture sizes per door in `game.css`.
- **Food colors** (`content/colors.js`): eight bottles and `TK.dyeColor`, which mixes them like paint. Dishes and taster lines go by the color that comes out (`TK.dyeWord`), not by the bottle. A new bottle needs a row in `DYES`, a line in `TK.dyed` and a `dropper` in `art.js`.
- **Humbug shelf** (`content/humbug.js`, `ui/humbugart.js`): gross pretend food for the holidays. Any of it (`taste.gross`) puts the dish on the `humbug` page, makes all three tasters dizzy (`taster(k, m, { dizzy })`), and is the first thing "Make it edible" takes out. Pip and Dr. Petra always say what is pretend, and the facts are true. Recipes with `gross: 1` are meant to score badly.
