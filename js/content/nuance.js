/* How the judges notice small differences. For every fault: a: words for the title of a dish that is still good (b: when it is close to going wrong), and
 * l: what the critic says when it is slight, clear or severe. TK.noticed: a remark when an ingredient is in there but did
 * no harm. TK.more: extra lines for common pages, so the same page isn't the same joke. Jokes are about the food, never the player.
 */
(function (root) {
  var TK = root.TK;
  TK.shades = {
    overmixed: { a: "a Bit Bouncy", b: "Rather Bouncy", l: [["A tiny bounce. Less mixing, and I would have cried happy tears.", "Slightly springy. My fork noticed before I did."], ["It is getting chewy. Cake should not fight back.", "I pressed it and it pressed me."], ["I dropped it and it came back.", "This is a very nice tire."]] },
    lumpy: { a: "with a Few Lumps", b: "with Plenty of Lumps", l: [["Lovely, with one shy little lump.", "I met one lump. We were polite to each other."], ["I found a pocket of flour. It coughed first."], ["This is mostly lumps. The cake is just holding them together."]] },
    burnt: { a: "a Shade Dark", b: "Getting Dark", l: [["The edges are a shade dark. One minute sooner, perhaps.", "A little toasty. Some people like a tan."], ["The crust has a smoky flavor. Mostly smoke."], ["I knocked on it. Something inside asked for help."]] },
    dry: { a: "a Little Dry", b: "Quite Dry", l: [["A touch dry. I would like it with a glass of milk.", "One sip of water per bite. That is manageable."], ["I took one bite and a tumbleweed rolled by."], ["All the water has left. I would like to leave with it."]] },
    pale: { a: "a Bit Pale", l: [["A little pale. It tastes better than it looks.", "It could use a vacation somewhere sunny."], ["It could use a vacation somewhere sunny."], ["I have seen brighter toast. This was toast once?"]] },
    flat: { a: "on the Short Side", b: "Quite Short", l: [["Good flavor. A little short. So am I.", "It wanted to be taller. I respect the ambition."], ["It did not rise so much as shrug."], ["It flew beautifully when I threw it."]] },
    sunk: { a: "with a Dimple", b: "with a Real Dip", l: [["A small dimple on top. Fill it with jam and tell no one.", "It sank a bit. We have all had days like that."], ["There is a dip in the middle. I parked a spoon there."], ["The middle has moved downstairs."]] },
    overfizz: { a: "with a Dimple", l: [["A bit too excited on the way up, and a bit tired now."], ["It rose like a champion and sat down like a dad."], ["It went up, popped and never spoke of it again."]] },
    spread: { a: "Slightly Sprawled", l: [["They leaned on each other in the oven. Very friendly cookies."], ["They have started holding hands."], ["Is this one cookie or a neighborhood?"]] },
    tough: { a: "a Bit Firm", b: "Rather Firm", l: [["Firm. It has good posture.", "A little sturdy. I would build with it."], ["My jaw is getting a workout."], ["I have been chewing since Tuesday."]] },
    greasy: { a: "Extra Buttery", b: "Dripping with Butter", l: [["Very buttery. My napkin is see-through. I am not complaining."], ["My fingers are shiny and so is the plate."], ["It slid off my plate and I respect that."]] },
    overwhipped: { a: "Slightly Deflated", l: [["Not quite fluffy. The whites were whipped a moment too long."], ["It sighed when I cut it."], ["The bubbles have all gone home."]] },
    grainy: { a: "a Little Grainy", l: [["A little grainy. One more second and it would be butter."], ["Lumpy cream. A little longer and it is toast topping."], ["This is halfway to a sandwich."]] },
    floppy: { a: "on the Soft Side", l: [["Soft and slouchy. A bit more whipping would help it sit up."], ["It slid off the spoon and kept walking."], ["That is a drink."]] },
    soapy: { a: "with a Funny Aftertaste", b: "with a Soapy Finish", l: [["A faint metal taste at the end. That is a lot of powder.", "Very light, with a tiny hint of clean spoon."], ["Lovely notes of dish soap."], ["I burped a bubble."]] },
    salty: { a: "Slightly Salty", b: "Very Salty", l: [["A pinch salty. It keeps me interested."], ["Salty. I have drunk three glasses of water."], ["The deer outside have asked for the recipe."]] },
    bland: { a: "Very Plain", l: [["Pleasant. Quiet. Very quiet."], ["It tastes like a waiting room."], ["I am still waiting for the flavor to arrive."]] },
    sweet: { a: "Extra Sweet", l: [["Sweet. Very sweet. I can feel my eyebrows."], ["My teeth are buzzing."], ["I ate one bite and vacuumed my whole house."]] },
    sour: { a: "with a Little Zing", b: "with a Big Zing", l: [["A little zing at the end. It woke me up nicely.", "Slightly tangy. My left eye closed by itself."], ["Tangy enough to make my ears move."], ["My face has folded in half."]] },
    spicy: { a: "with a Secret Tingle", b: "with a Real Kick", l: [["It is a normal cake for three seconds. Then there is a tingle.", "Something in here is warm, and it is not the oven."], ["It is spicy. It is dessert. I have questions."], ["I can hear colors."]] },
    fishy: { a: "with a Hint of Sea", b: "with a Lot of Sea", l: [["There is a hint of ocean. Just a wave goodbye."], ["It smells like a birthday at the docks."], ["A seagull has followed this cake indoors."]] },
    mustard: { a: "with a Hint of Mustard", b: "with Plenty of Mustard", l: [["Is that mustard? It is very quiet mustard."], ["Bold. Yellow. Yellow again."], ["It needs a hot dog immediately."]] },
    cheesy: { a: "Slightly Cheesy", l: [["A whisper of cheese. I did not expect to like that."], ["Dessert and a snack got married."], ["My fingers are orange and I have not touched it."]] },
    ketchup: { a: "with a Hint of Ketchup", b: "with Plenty of Ketchup", l: [["Is that ketchup? It is hiding behind the sugar.", "A little tomato at the end. How unexpected."], ["It is missing a burger."], ["I asked for dessert and got a condiment."]] },
    leafy: { a: "with a Tiny Tree", b: "with Several Trees", l: [["There is one small tree in here. It looks peaceful.", "A bit of green. My doctor will be pleased."], ["I found a tree in my dessert. Then I found the rest of them."], ["This is a salad with frosting dreams."]] },
    cinnamon: { a: "Extra Cinnamony", b: "with Far Too Much Cinnamon", l: [["Warm and spicy. My nose is very awake."], ["It is dusty. I am chewing a very nice tree."], ["I coughed once and it became a weather report."]] },
    crumbly: { a: "a Bit Crumbly", b: "Rather Crumbly", l: [["A bit crumbly. I wore some of it.", "It holds together if nobody breathes."], ["Half of it stayed on the fork. The fork was lucky."], ["I lifted a slice. The slice stayed where it was."]] },
    volcano: { a: "with a Spill", l: [["Most of it is on the oven floor. The floor loves it."], ["Most of it is on the oven floor. The floor loves it."], ["I need a mop, not a fork."]] },
    fakeout: { a: "with a Secret", l: [["The outside is ahead of the inside. They should talk."], ["The outside says cake. The inside says help."], ["It is wearing a cake costume over a puddle."]] }
  };
  // [when one or two went in, when three or more did]
  TK.noticed = {
    gummy: ["I found a melted bear. It was still smiling.", "There are bears in every bite. It is a whole forest."],
    mallow: ["There is a gooey bit. It stretched to the ceiling.", "It is mostly marshmallow and it will not let go of my spoon."],
    chips: ["A chocolate chip! Good. Correct.", "More chocolate than cake. I see no problem."],
    cocoa: ["Dark and chocolaty. I have cocoa on my nose.", "Very dark. Very serious. Very chocolate."],
    cola: ["Is there soda pop in this? It tastes like a party.", "It tastes like the end of a long party."],
    puffs: ["There is something orange in here, and it is crunchy.", "It is wearing a lot of orange."],
    sardine: ["One of the lumps has eyes.", "I counted the fish. I stopped counting the fish."],
    pickle: ["There is a pickle somewhere in this story.", "The pickles have taken over."],
    hot: ["Something in here is warm, and it is not the oven.", "My tongue has left the building."],
    mustard: ["Is that mustard? It is very quiet mustard.", "It is as yellow as a school bus."],
    banana: ["Banana! It makes everything softer.", "It is mostly banana. A monkey has asked for the recipe."],
    pumpkin: ["Pumpkin. Soft, orange and cozy.", "So much pumpkin. It should come with a candle."],
    peanut: ["Peanut butter. My tongue is stuck, and I am fine with that.", "I cannot open my mouth. It is wonderful."],
    blue: ["A blueberry popped. My shirt is purple now.", "More berry than cake. I am not fighting it."],
    oats: ["Chewy little oats. Very wholesome.", "I feel like a horse. A happy one."],
    honey: ["There is honey in here. Somewhere, a bee is proud.", "So much honey. My spoon will not let go."],
    crisps: ["Is that a potato chip? It is crunchy, and I am confused.", "There is a whole snack aisle in this."],
    broccoli: ["There is one small tree in here.", "It is a hedge with sugar on."],
    ketchup: ["Is that ketchup? It is hiding.", "It is very red and very sure of itself."],
    dye: ["It tastes normal. It looks like a swimming pool.", "My teeth are blue. How long will my teeth be blue?"],
    sprinkles: ["Sprinkles! They taste of nothing. I want more.", "It is a party with a crust."],
    cinnamon: ["Cinnamon. It smells like a warm sweater.", "A great deal of cinnamon. My nose is humming."],
    brown: ["Soft and chewy, with a hint of caramel. That is the brown sugar."],
    yogurt: ["A little tang. Yogurt? Clever."],
    juice: ["A bit of orange. Sunny.", "Orange, orange and orange."],
    lemon: ["A bit of lemon. Fresh. Good thinking.", "Lemon, lemon and lemon."]
  };
  TK.more = {
    cake: ["Soft, even and golden. I came here to be grumpy and now I cannot.", "My second bite was to find a mistake. My third was for fun.", "If this cake were a person, it would hold the door for you."],
    cookie: ["I bit one and the room went quiet.", "Golden at the edge and soft in the middle. That is the whole job."],
    raw: ["I would like it cooked, please. That is my one rule.", "It moved when I said hello."],
    gooey: ["The edge is cake. The middle is a rumor.", "I cut it and it closed up again."],
    charcoal: ["I could draw a very nice picture with this.", "It is a cake-shaped shadow."],
    soup: ["I would eat this with a bowl and a blanket.", "It splashed. Dessert should not splash."],
    brick: ["I would like two more. I am building a wall.", "It fell off the table. I am worried about the floor."],
    iceblock: ["I would eat it, but it is holding my spoon hostage.", "It is colder than my first review."],
    oatmeal: ["Chewy, warm and sensible. It wants a blanket.", "I would eat this in a cabin."], crumbly: ["It came apart when I looked at it.", "I am eating it with a broom."],
    dust: ["It went up my nose and I tasted it from there."], goo: ["It has no corners. It has no plans."], pudding: ["It leaned over to hear me better."], bread: ["Warm, plain and honest. I like it."], pancake: ["It needs syrup and nothing else."]
  };
  // nothing is wrong, but no two good dishes are quite alike: [how far it leans that way, lines]. The biggest one gets a remark.
  TK.leans = function (M) {
    var up = M.tall / M.h, wet = M.m.wetFlour && M.sugar > 0.09;
    return [
      [wet ? (M.x.gluten - 0.3) / 0.35 : 0, ["Good, tight crumb. Any more mixing and it would start to bounce.", "Fine crumb. I can tell the mixer ran a little long."]],
      [wet ? (0.93 - M.x.even) / 0.1 : 0, ["Tender and a bit rustic. The mixer stopped just in time."]],
      [(M.brown - 0.95) / 0.5, ["Deep golden. It is close to dark, and it knows it.", "The crust has real crunch. I would not leave it in any longer."]],
      [M.sheet ? 0 : (0.62 - M.brown) / 0.25, ["Soft and very light. A few more minutes would make it golden."]],
      [M.sheet ? 0 : (up - 1.5) / 0.25, ["So tall. I had to look up.", "It is as light as a pillow. I would nap on it."]],
      [M.sheet ? 0 : (1.42 - up) / 0.1, ["Close and cozy inside. A little more lift and it would be a cloud."]],
      [(M.sugar - 0.33) / 0.08, ["Sweet, soft and just barely allowed."]],
      [(M.fat - 0.24) / 0.06, ["Rich. Buttery. It melted before I could complain."]]
    ].filter(function (q) { return q[0] >= 0.5; }).sort(function (a, b) { return b[0] - a[0]; });
  };
  TK.shadeOf = function (cost) { return cost < 8 ? 0 : cost < 24 ? 1 : 2; };
  // how this dish differs from the one before it: [words, how much], biggest first. small: a touch, big: a lot
  TK.compare = function (a, b) {
    var L = [];
    function d(now, was, scale, up, down) { var v = (now - was) / scale; if (Math.abs(v) >= 0.25) L.push([(Math.abs(v) < 0.7 ? "a touch " : Math.abs(v) > 2.5 ? "much " : "") + (v > 0 ? up : down), Math.abs(v)]); }
    d(a.tall / Math.max(0.3, b.tall), 1, 0.14, "taller", "shorter"); d(a.brown, b.brown, 0.5, "darker", "paler"); d(a.lost, b.lost, 0.1, "drier", "wetter");
    if (a.m.wetFlour && b.m.wetFlour) { d(a.x.gluten, b.x.gluten, 0.22, "chewier", "softer"); d(a.x.even, b.x.even, 0.2, "smoother", "lumpier"); }
    if (a.fall > 0.15 || b.fall > 0.15) d(a.fall, b.fall, 0.25, "more sunken", "less sunken");
    d(a.sugar, b.sugar, 0.08, "sweeter", "less sweet"); d(a.fat, b.fat, 0.07, "richer", "less rich");
    [["hot", 2, "spicier", "milder"], ["fish", 0.5, "fishier", "less fishy"], ["sour", 0.9, "more sour", "less sour"], ["mustard", 2, "more mustardy", "less mustardy"], ["tomato", 2, "more ketchupy", "less ketchupy"], ["leafy", 1, "leafier", "less leafy"], ["cinnamon", 1, "more cinnamony", "less cinnamony"], ["choc", 1.2, "more chocolaty", "less chocolaty"]].forEach(function (q) { d((a.m[q[0]] || 0) / a.kg, (b.m[q[0]] || 0) / b.kg, q[1], q[2], q[3]); });
    return L.sort(function (p, q) { return q[1] - p[1]; });
  };
})(typeof window !== "undefined" ? window : globalThis);
