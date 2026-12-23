/* Everything there is to say about decorating, and the lists of icings and toppings.
 * A new topping is one line in TK.toppings. shape is a drawing in ui/draw.js. light: it bounces off anything dry.
 */
(function (root) {
  var TK = root.TK;
  TK.icings = { vanilla: { name: "Vanilla", color: [255, 250, 236] }, choc: { name: "Chocolate", color: [112, 62, 36] }, berry: { name: "Strawberry", color: [255, 146, 186] }, lemon: { name: "Lemon", color: [255, 226, 96] }, blue: { name: "Blue", color: [116, 190, 248] } };
  TK.toppings = {
    sprinkles: { name: "Sprinkles", shape: "bits", color: [255, 95, 162], light: 1 },
    candle: { name: "Candle", shape: "candle", color: [255, 143, 189] },
    cherry: { name: "Cherry", shape: "cherry", color: [214, 30, 66] },
    dollop: { name: "Frosting swirl", shape: "dollop", color: [255, 250, 236], melts: 1 },
    chips: { name: "Chocolate chips", shape: "drop", color: [74, 37, 19], melts: 1 },
    gummy: { name: "Gummy bears", shape: "bear", color: [232, 51, 122], melts: 1 },
    mallow: { name: "Marshmallows", shape: "pillow", color: [255, 255, 255] },
    blue: { name: "Blueberries", shape: "berry", color: [75, 79, 166] },
    broccoli: { name: "Broccoli", shape: "tree", color: [63, 154, 69], odd: 1 },
    sardine: { name: "Sardine", shape: "fish", color: [125, 147, 165], odd: 2 }
  };
  // what the scientist says while you work
  TK.decoPip = {
    fill: "Now the tortillas. They are warm and soft, so they fold without cracking.", taco1: "That is a taco. Two tortillas, so nothing falls out the bottom.", taco2: "And another. They lean on each other.", plenty: "Four tacos! That is all the filling there is.",
    hot: "It just came out, and it is hot. You can frost it now. I want to see what happens.",
    warm: "Still warm. Drizzle might manage. Frosting is braver.",
    cool: "It is cool. Frosting will stay where you put it.",
    cold: "It is frozen. Frosting will hold on tight.",
    chilly: "Straight from the cold. Frosting will stay right where you put it.",
    back: "Your decorations are back on. Add more, or wipe it clean.",
    melt: "It is sliding! Butter goes soft at 90°F, and this is a lot hotter.",
    soft: "It is getting soft at the edges. It is still warm in there.",
    good: "It is holding. Nice and thick.",
    run: "The drizzle is so runny that it is soaking right in.",
    drips: "Those are good drips. I would frame those drips.",
    sink: "It is going under. There is nothing solid to stand on.",
    roll: "They bounced off. Sprinkles need something sticky to land on.",
    candle: "A candle! Nobody told me it was a party.",
    odd: "Broccoli. On top. As a decoration. I am writing this down.",
    fish: "A sardine on top. It is looking right at me.",
    many: "That is all the room there is. The plate is asking for help.",
    wipe: "Wiped clean. I may have licked the spatula.",
    cooler: "Thirty minutes later. I hummed the whole time."
  };
  /* What the tasters say about the decorating. The first row that fits is used.
   * f is TK.decoFacts, q the score of the food under it. bad: it went wrong, so it leads. title gets the dish's own name. */
  // "An Actual Cake" makes "Birthday Cake" and "Frosted Cake"
  function bare(t) { return t.replace(/^(An?|The|Your|Some) /, "").replace(/^(Real|Plain|Actual|Perfect|Proper) (Old )?/, ""); }
  var with1 = function (s) { return function (t) { return t + s; }; };
  TK.decoTalk = [
    { id: "sunk", bad: 1, if: function (f) { return f.sunk && f.frosting + f.drizzle; }, title: with1(", With Sunken Frosting"), petra: "Frosting needs a solid floor. This one was a swimming pool.", rupert: "I can see frosting down there. It is waving.", mood: 0, grandma: "It has a prize at the bottom!" },
    { id: "melted", bad: 1, if: function (f) { return f.melted && f.melt > 0.6; }, title: with1(" and a Frosting Landslide"), petra: "Butter softens near 90°F. This was much hotter, so it slid.", rupert: "The frosting has left the building. It did not say goodbye.", mood: 0, grandma: "The puddle is my favorite part, dear." },
    { id: "soft", bad: 1, if: function (f) { return f.melted; }, title: with1(", Slightly Slippery"), petra: "It was still warm, so the butter in the frosting went soft.", rupert: "The frosting is leaning. I am leaning with it, to be polite.", mood: 1, grandma: "It looks so relaxed. I should be so relaxed." },
    { id: "ran", bad: 1, if: function (f) { return f.ran; }, title: with1(", Mystery Glaze"), petra: "Heat thins the drizzle, and the crumbs soak it up.", rupert: "Somebody drizzled this. The crumbs drank the evidence.", mood: 1, grandma: "Shiny! Like my good shoes." },
    { id: "rolled", bad: 1, if: function (f) { return f.rolled > 1 && f.rolled * 2 > f.n && !f.frosting && !f.drizzle; }, title: with1(", Sprinkles on the Side"), petra: "A dry crust has nothing sticky on it, so the sprinkles bounced.", rupert: "The plate is very well decorated.", mood: 1, grandma: "I will pick them up with one finger. That is the best way." },
    { id: "fish", if: function (f) { return f.has.sardine; }, title: with1(", With a Passenger"), petra: "The sardine is a garnish. I checked the definition twice.", rupert: "It has eyes. The dessert has eyes.", mood: 0, grandma: "Somebody to talk to at last!" },
    { id: "tree", if: function (f) { return f.has.broccoli; }, title: with1(" in the Forest"), petra: "Raw broccoli on top. Crunchy, green and completely unmelted.", rupert: "A tiny forest. I ate around the forest.", mood: 1, grandma: "Look at you, eating your vegetables." },
    { id: "party", if: function (f, q) { return f.has.candle && f.frosting && q >= 72; }, title: function (t) { return "Birthday " + bare(t); }, petra: "The frosting went on cool, so the butter kept its shape.", rupert: "I made a wish. I wished for a second slice.", mood: 2, grandma: "Is it my birthday? It is now!" },
    { id: "candle", if: function (f) { return f.has.candle; }, title: with1(", Happy Birthday"), petra: "A candle flame is about 1,800°F. The dish barely noticed.", rupert: "The candle is doing a lot of work here.", mood: 1, grandma: "Make a wish, sweetheart. Make two." },
    { id: "heap", if: function (f) { return f.n > 45; }, title: with1(", Somewhere Under There"), petra: "The toppings may now weigh more than the dish.", rupert: "I dug for a while. I found lovely things.", mood: 1, grandma: "You can never have too much on top." },
    { id: "frosted", if: function (f) { return f.frosting; }, title: function (t) { return "Frosted " + bare(t); }, petra: "It went on cool, so the butter stayed firm and held its shape.", rupert: "Smooth, thick and still up there. I respect it.", mood: 2, grandma: "The piece with the most frosting, please. I will wait." },
    { id: "drizzled", if: function (f) { return f.drizzle; }, title: with1(" With Drizzle"), petra: "Sugar and a little milk. It flows, then dries into a thin shell.", rupert: "Every bite gets one stripe. Fair and square.", mood: 2, grandma: "You drew on it! I am keeping this one." },
    { id: "topped", if: function () { return true; }, title: with1(", With Extras"), petra: "Toppings went on after the heat, so they stayed just as they were.", rupert: "It came with a hat. I like the hat.", mood: 2, grandma: "Somebody got dressed up for dinner." }
  ];
  TK.talkDeco = function (f, q) { return f ? TK.decoTalk.filter(function (t) { return t.if(f, q); })[0] : null; };
})(typeof window !== "undefined" ? window : globalThis);
