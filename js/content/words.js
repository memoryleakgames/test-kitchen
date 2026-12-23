/* What everyone says. id: [page title, the scientist's fact, the critic's lines]. Jokes are about the food, never the player. */
(function (root) {
  var TK = root.TK;
var SAFE=' (In a real kitchen, never eat raw flour, eggs or batter.)';
// id: [page title, scientist's fact, critic's lines]
var W = TK.words = {
    cake:['An Actual Cake','The bubbles grew, then the eggs and starch set around them. That is exactly how a cake works.',['Light. Even. I have nothing to complain about, and it is ruining my day.']],
    cookie:['Real Cookies','Butter melted and spread the dough, then sugar and flour set it at the edges first.',['Crisp edge, soft middle. I am hiding two in my jacket.']],
    bread:['Respectable Bread','Flour and water made a stretchy web that trapped the gas.',['It is bread. It is good bread. Pass the butter.']],
    pancake:['The Big Pancake','A thin batter spreads out, so it cooks fast and stays flat.',['Flat, floppy and proud of it.']],
    custard:['Fancy Custard','Gentle heat let the egg proteins link up and trap the milk.',['It wobbles. It is supposed to wobble. Very elegant.']],
    eggs:['The Egg Slab','Egg protein sets at about 160°F. With almost nothing else in there, you get a slab of egg.',['This is breakfast wearing a cake costume.']],
    brick:['The Doorstop','There was lots of flour, but not enough liquid, fat or gas to loosen it up.',['I tapped it with a knife. The knife lost.']],
    charcoal:['Charcoal, Well Done','Once the water cooks off, food keeps getting darker until it breaks down and leaves mostly carbon behind.',['Is it cake? The fire department says no.']],
    burntsugar:['Black Glass','Sugar caramelizes above 320°F and burns soon after that.',['It is shiny, bitter and possibly a window.']],
    dust:['Hot Flour','Starch needs water to swell and stick together. Without it, you have warm powder.',['I inhaled my slice.']],
    grease:['Butter Lake','Nearly all of this is fat. Heat melts fat, and nothing here could hold it in place.',['It is a very rich puddle.']],
    soup:['Oven Soup','There was far more water than starch or egg to thicken it, so it stayed liquid.',['I asked for a fork. I was handed a straw.']],
    crust:['Soup Jerky','All the water boiled off and left the solids stuck to the pan.',['We should bury the pan with honors.']],
    raw:['Warm Batter','The middle never got hot enough to set. Heat travels inward slowly.'+SAFE,['The middle is still deciding what to be.']],
    gooey:['The Gooey Middle','The edges set, but the center needed more time.'+SAFE,['Soggy in the center. The edges tried their best.']],
    pudding:['Accidental Pudding','The starch thickened the liquid, but there was not enough of it to stand up.',['Is it cake? Give it a spoon and stop asking.']],
    goo:['The Blob','Gummy candy is sugar and gelatin. Gelatin melts at about 95°F, so it all let go.',['It is eating the spoon.']],
    candy:['Accidental Candy','The sugar passed 300°F, lost its water and turned to hard candy as it cooled.',['It went crunch. That may have been my tooth.']],
    hotsugar:['Hot Sand','Dry sugar does not melt until about 320°F. It just got very hot.',['It is a beach. I found a tiny umbrella.']],
    fish:['Surprise Fish','Fish protein sets at about 140°F. The fish were already cooked in the tin, so now they are extra cooked.',['It looked at me first.']],
    burnt:['The Dark Side','The outside kept browning long after the inside was done.',['The crust has a smoky flavor. Mostly smoke.']],
    dry:['The Desert','It stayed in the oven after it was cooked, so the water kept leaving.',['I took one bite and a tumbleweed rolled by.']],
    flat:['The Frisbee','There was not enough gas to lift it. Baking powder or whipped air would help.',['It flew beautifully when I threw it.']],
    sunk:['The Sinkhole','The bubbles popped before the middle was firm enough to hold them.',['There is a dip in the middle. I parked a spoon there.']],
    overfizz:['The Big Collapse','Too much gas stretched the bubbles until they burst, and the whole thing fell in.',['It rose like a champion and sat down like a dad.']],
    fakeout:['The Fake-Out','The outside browned while the middle was still raw. Heat needs time to travel inward, so a lower oven works better.'+SAFE,['The outside says cake. The inside says help.']],
    volcano:['Mount Batter','The gas took up more room than the pan had, so it went over the side.',['Most of it is on the oven floor. The floor loves it.']],
    spread:['One Giant Cookie','The butter melted before the dough set, so it ran in every direction.',['Is this one cookie or a neighborhood?']],
    tough:['The Chewer','Too much flour or egg made the structure tight and rubbery.',['I have been chewing since Tuesday.']],
    greasy:['The Slip and Slide','There was more butter than the flour could soak up.',['It slid off my plate and I respect that.']],
    soapy:['Bath Time','The extra baking powder or soda had no acid left to react with, and that tastes metallic and soapy.',['Lovely notes of dish soap.']],
    salty:['The Salt Lick','Salt does not cook away. As the water leaves, it tastes even stronger.',['The deer outside have asked for the recipe.']],
    sour:['The Pucker','Pickle juice and mustard are mostly acid, and nothing here covered it up.',['My face has folded in half.']],
    spicy:['The Dragon','Capsaicin does not bake away. It also sticks to fat, so milk helps more than water.',['I can hear colors.']],
    fishy:['Sea Cake','Fish oils break down in the heat and make strong smells, and sugar does not hide them.',['It smells like a birthday at the docks.']],
    ketchup:['Red Alert','Ketchup is tomato, vinegar and plenty of sugar. It turns darker and stickier in the oven, but it stays ketchup.',['It is missing a burger. It is missing several things.']],
    leafy:['The Tiny Forest','Broccoli has sulfur in it, like eggs and onions do. Heat lets the smell out.',['I found a tree in my dessert. Then I found the rest of them.']],
    cinnamon:['Cinnamon Storm','Ground cinnamon is dry bark. It soaks up water and never dissolves, so too much turns gritty.',['I coughed once and it became a weather report.']],
    crumbly:['The Crumbler','Wheat flour makes gluten, the stretchy web that holds a cake together. Without it, a cake falls apart unless egg helps.',['I lifted a slice. The slice stayed where it was.']],
    oatmeal:['Baked Oatmeal','Oats soak up liquid and swell until they set into a soft, chewy slab. No gluten needed.',['It is breakfast with corners. I approve of the corners.']],
    mustard:['The Yellow One','Mustard keeps its tang and its color in the oven.',['Bold. Yellow. Yellow again.']],
    cheesy:['Orange Alert','Cheese powder adds salt and fat, and the puffs go soft as they soak up liquid.',['Dessert and a snack got married.']],
    bland:['The Plain One','With almost no salt or sugar, there is not much for your tongue to notice.',['It tastes like a waiting room.']],
    sweet:['Sugar Rush','Nearly half of it is sugar, which also makes it sticky and soft.',['My teeth are buzzing.']],
    lumpy:['Lump Surprise','Dry flour got trapped in clumps, so some bites are paste and some are powder.',['I found a pocket of flour. It coughed first.']],
    overmixed:['The Bouncy One','Stirring wet flour builds gluten, the stretchy stuff in bread. Too much makes cake rubbery and full of tunnels.',['I dropped it and it came back.']],
    overwhipped:['The Great Deflating','Overbeaten egg whites squeeze out their water, and the bubbles break.',['It sighed when I cut it.']],
    meringue:['Cloud Cookies','Whipped egg whites and sugar dried into a crisp foam. It is mostly air.',['I bit a cloud. The cloud was excellent.']],
    whipped:['Whipped Cream','Cold fat in the cream holds the air bubbles in place. No oven needed.',['No notes. I need a bigger spoon.']],
    butter:['Oops, Butter','Whip cream long enough and the fat clumps together and lets go of its water. That is real butter.',['Butter. From scratch. By accident. Bravo.']],
    grainy:['Almost Butter','The cream was whipped past fluffy, and the fat is starting to clump.',['Lumpy cream. A little longer and it is toast topping.']],
    floppy:['Floppy Cream','There are not enough air bubbles in it yet to hold a shape.',['It slid off the spoon and kept walking.']],
    nobake:['Cold Bowl Surprise','Nothing was heated, so nothing set, melted or browned. It is just a mix.',['I was promised an oven.']],
    pale:['Not Quite Tan','Browning needs a hot, dry surface, and it never got there.',['It could use a vacation somewhere sunny.']]
};
TK.good = ['cake','cookie','bread','pancake','custard','candy','meringue','whipped','butter','oatmeal'];
TK.grandma = ['Oh, I love it, sweetheart.','You made this? For me? Come here.','I love it! You must write this down.','I would know that smell anywhere. Lovely.','This goes on the refrigerator. The plate, too.','Your grandfather would have asked for seconds.','I am telling the whole bridge club.','It tastes like you were thinking about me.','I had one like this in 1974. Yours is better.','Do not tell the others, but this is my favorite.','I am going to need this in my purse for later.','Oh my. Oh my, my, my.'];
TK.pip = {brown:'Brown sugar is white sugar with molasses. It makes things soft and chewy.',honey:'Honey browns fast, so watch the oven. It keeps for ages in the pantry.',oil:'Oil is already melted, so it cannot hold air the way butter does.',peanut:'Peanut butter! Lots of people are allergic to peanuts, so always ask before you share.',oats:'Oats drink up liquid and stay chewy. Horses agree.',cornstarch:'Cornstarch thickens things, but it never gets stretchy.',banana:'Banana. It lives on the shelf, because the cold fridge turns the peel black.',pumpkin:'Pumpkin from a can. It is mostly water, so things get heavy.',water:'Water. The plainest experiment there is.',juice:'Orange juice. Sweet, with a little sour hiding in it.',yogurt:'Yogurt is a bit sour. Baking soda will love it.',blue:'Blueberries! They burst and leave purple streaks.',broccoli:'Broccoli. In that. All right. Tiny trees it is.',ketchup:'Ketchup, straight from the fridge door. For the… for the cake?',salt:'A little salt makes sweet things taste better. A little.',vanilla:'Vanilla. It smells better than it tastes on its own.',cinnamon:'Cinnamon is ground-up tree bark. A spoonful is plenty.',dye:'Food coloring changes how it looks, and nothing else. Our tasters will still be surprised.',sprinkles:'Sprinkles do not help at all. I love them.',crisps:'Potato chips. Salty, crunchy and oddly good in cookies.',flour:'Flour. Good. A strong, sensible start.',sugar:'Sugar. I support this.',butter:'Butter makes it tender. Yes.',egg:'Eggs hold it together. Great.',white:'Just the whites? Whip them first, before anything fatty goes in.',cream:'Cream! Whip it, but know when to stop.',cocoa:'Cocoa. Dark, dusty and delicious.',lemon:'Lemon juice. A little zing. It steadies egg whites, too.',milk:'Milk. Lovely. Totally normal.',powder:'Baking powder. A little goes a long way.',soda:'Baking soda needs something sour to react with.',chips:'Nobody has ever been sad about chocolate chips.',pickle:'Pickle juice? Most recipes… okay. It is in.',hot:'That is hot sauce. That is not vanilla.',cola:'Soda pop! It is fizzy, but the fizz will not last.',gummy:'The bears will melt. I am telling you now so it is not a shock.',mallow:'Marshmallows puff up, then melt. Noted.',sardine:'Those are fish. Those are whole fish.',puffs:'Cheese puffs. My pencil just broke.',mustard:'Mustard. I had a different bowl in mind for that.'};
  W.rawhot = W.raw; W.blob = W.goo; // two ways to get to the same page
  TK.pageOf = function (id) { return id === "rawhot" ? "raw" : id === "blob" ? "goo" : id; };
})(typeof window !== "undefined" ? window : globalThis);
