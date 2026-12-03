'use strict';
// ---------- Exercise library ----------
// nw = no weight (bodyweight / timed)
const LIB = {
  incdb:{n:'Incline DB Press',s:4,r:'8–10',rest:90,t:'30° bench, full stretch at the bottom'},
  bench:{n:'Machine / Flat Chest Press',s:3,r:'8–10',rest:90,t:'Squeeze the pecs together at the top'},
  fly:{n:'Low-to-High Cable Fly',s:3,r:'12–15',rest:60,t:'Hug a tree — slow on the way back'},
  lat:{n:'Lat Pulldown',s:3,r:'10–12',rest:75,t:'Elbows to back pockets — wide back = thin waist look'},
  row:{n:'Seated Cable Row',s:3,r:'10–12',rest:75,t:'Chest tall, pause on each rep'},
  ohp:{n:'DB Shoulder Press',s:3,r:'10',rest:90,t:'Ribs down, no arching'},
  lat_r:{n:'Lateral Raise',s:3,r:'15',rest:45,t:'Light and strict — builds shoulder width'},
  face:{n:'Face Pull',s:3,r:'15',rest:45,t:'Rope to forehead, elbows high'},
  curl:{n:'EZ-Bar Curl',s:3,r:'10–12',rest:60,t:'No swinging'},
  ham:{n:'Hammer Curl',s:2,r:'12',rest:45,t:'Thick arms — brachialis work'},
  pushd:{n:'Rope Pushdown',s:3,r:'10–12',rest:60,t:'Spread the rope at the bottom'},
  legp:{n:'Leg Press',s:4,r:'10–12',rest:90,t:'Full depth, controlled'},
  rdl:{n:'Romanian Deadlift',s:3,r:'8–10',rest:120,t:'Hips back, soft knees, feel hamstrings/glutes'},
  lunge:{n:'Walking Lunge',s:3,r:'10 / leg',rest:75,t:'Long stride'},
  legc:{n:'Seated Leg Curl',s:3,r:'12',rest:60,t:''},
  calf:{n:'Standing Calf Raise',s:3,r:'15',rest:45,t:'Pause at the stretch'},
  hip:{n:'Barbell Hip Thrust',s:4,r:'8–10',rest:120,t:'Chin tucked, 1s squeeze at the top'},
  bulg:{n:'Bulgarian Split Squat',s:3,r:'10 / leg',rest:90,t:'Lean slightly forward to bias glutes'},
  pull:{n:'Cable Pull-Through',s:3,r:'12–15',rest:60,t:'Hinge, then snap hips forward'},
  abd:{n:'Hip Abduction Machine',s:3,r:'15–20',rest:45,t:'Lean forward for upper glutes'},
  kick:{n:'Cable Glute Kickback',s:2,r:'15 / leg',rest:45,t:''},
  backx:{n:'45° Back Extension (glute focus)',s:2,r:'15',rest:60,t:'Round the upper back slightly, squeeze glutes'},
  plank:{n:'Plank',s:3,r:'40 sec',rest:45,t:'Ribs down, glutes tight',nw:1},
  vac:{n:'Stomach Vacuum',s:3,r:'20 sec',rest:30,t:'Exhale fully, pull navel in — waist-friendly',nw:1},
  cabc:{n:'Cable Crunch (moderate load)',s:3,r:'12–15',rest:45,t:'Keep it light-moderate; heavy weighted obliques can thicken the waist'},
  run5:{n:'5 km Run (cardio first)',s:1,r:'5 km',rest:0,t:'Easy conversational pace. Finish it, then go to the weights.',nw:1},
  wk3:{n:'3 km Walk/Run (cardio first)',s:1,r:'3 km',rest:0,t:'Easy pace. Try 2 min jog, 1 min walk. Keep your legs fresh.',nw:1},
  warm:{n:'10 min Easy Cardio Warm-up',s:1,r:'10 min',rest:0,t:'Easy jog or bike only. Save your legs and glutes for the weights.',nw:1},
  walk:{n:'Incline Treadmill Walk (finisher)',s:1,r:'10 min',rest:0,t:'Zone 2 — conditioning + fat loss',nw:1}
};

const PLANS = {
  paul:{
    upper:['wk3','incdb','bench','fly','lat','row','lat_r','curl','ham','pushd','cabc'],
    lower:['wk3','legp','rdl','lunge','legc','calf','plank','vac'],
    both:['wk3','incdb','lat','legp','rdl','fly','lat_r','curl','pushd','plank']
  },
  ryan:{
    upper:['run5','lat','ohp','incdb','row','lat_r','face','curl','pushd','plank'],
    lower:['warm','hip','rdl','bulg','legp','pull','abd','kick','legc','plank'],
    both:['warm','hip','rdl','lat','ohp','bulg','curl','pushd','kick','lat_r','plank']
  }
};

const FOCUS = {
  paul:{upper:'Extra chest volume (3 pressing/fly moves) + arms, balanced with back & shoulders.',
        lower:'Legs for balance, plus waist-friendly core and a conditioning finisher.',
        both:'Efficient full-body: chest, back, legs, arms + core. Ideal after a 3–4 day gap.'},
  ryan:{upper:'Back, shoulders and arm volume to frame the waist — chest kept in balance.',
        lower:'Glute & posterior-chain focus: thrusts, hinges, split squats, abduction.',
        both:'Efficient full-body with hip thrust + RDL up front for glutes, plus arms.'}
};

// ---------- Supplements ----------
const SUPP = {
  creatine:{n:'Impact Creatine',sub:'1 kg Unflavoured · 2 tubs',dose:'5 g',when:'Every day · with a meal or shake',total:588,low:30,unit:'servings'},
  omega:{n:'Essential Omega-3',sub:'2 × 90 softgels',dose:'',when:'Every day · with your main meal (needs some fat)',total:180,low:28,unit:'softgels'},
  pre:{n:'THE Pre-Workout',sub:'Orange Mango Passionfruit',dose:'1 scoop',when:'20–30 min before training · gym days only',total:30,low:6,unit:'scoops',gym:1},
  whey:{n:'Impact Whey Isolate',sub:'900 g Vanilla',dose:'1 scoop',when:'Post-workout · gym days (rest days: chicken first)',total:30,low:8,unit:'scoops',gym:1}
};

// ---------- Daily guidance (estimates, ~2 g protein / kg) ----------
const TARGETS = {
  paul:{gym:{kcal:2500,p:200,c:260,f:75},rest:{kcal:2300,p:200,c:200,f:80}},
  ryan:{gym:{kcal:2400,p:175,c:260,f:70},rest:{kcal:2100,p:175,c:195,f:65}}
};

// ---------- Recovery circuit ----------
const RECOVERY = [
  {id:'shower',n:'Shower / rinse',d:'Quick rinse before the heat'},
  {id:'steam',n:'Steam room · 10 min',d:'Eases tight muscles and loosens the chest'},
  {id:'sauna',n:'Sauna · 10–15 min',d:'Cardiovascular conditioning, circulation, less soreness, better sleep',rec:1},
  {id:'swim',n:'Swim / cool down',d:'Easy lengths or a cool-down float'},
  {id:'hydrate',n:'Hydrate · 500 ml+ water',d:'Replace what the steam and sauna take out'}
];

// ---------- Meals ----------
// Breakfast + lunch + snacks: NO heating, NO cooking (office has no microwave/cooker). Dinner: air fryer (+ microwave for veg/rice at home).
const MEALS = [
  {id:'m1',slot:'Breakfast',n:'Greek Yoghurt & Granola Jar',how:'Nothing to cook · grab and go',
    d:'Tesco 0% Fat Greek Style Yogurt in a jar, honey stirred in, granola in a small bag to add at work so it stays crunchy.',
    batch:'Make the night before (2 min): fill 2 jars, fridge',
    steps:['Spoon the yoghurt into jars, stir in 1 tsp honey.','Put granola in a snack bag. Jar and bag in the bag by the door.'],
    p:'300 g yoghurt + 40 g granola + 1 tsp honey · ≈480 kcal / 38P',r:'250 g yoghurt + 30 g granola + 1 tsp honey · ≈400 kcal / 32P'},
  {id:'m2',slot:'Breakfast',n:'Cookie Dough Overnight Oats',how:'Nothing to cook · make the night before',
    d:'Oats soaked in semi-skimmed milk with vanilla whey, 0% Greek yoghurt, vanilla extract, honey and milk chocolate chips. Eat cold from the jar.',
    batch:'Make the night before (3 min): 1 jar each, fridge overnight',
    steps:['Jar: oats, semi-skimmed milk, 1 scoop Impact Whey Isolate Vanilla, 100 g Greek yoghurt.','Add ½ tsp vanilla extract, 1 tsp honey and a pinch of salt. Stir well, lid on, fridge.','Chocolate chips go on top in the morning (or stir in the night before for “cookie dough”).','Swap-ins if you want variety: ½ tsp cinnamon, 1 tsp cocoa powder, extra honey. Semi-skimmed cow’s milk is fine.'],
    p:'70 g oats, 200 ml semi-skimmed milk, 1 scoop whey, 100 g yoghurt, 15 g milk choc chips, 1 tsp honey · ≈610 kcal / 49P',r:'60 g oats, 150 ml semi-skimmed milk, 1 scoop whey, 100 g yoghurt, 10 g milk choc chips, 1 tsp honey · ≈520 kcal / 46P'},
  {id:'m3',slot:'Lunch',n:'Cold Omelette Wraps',cook:1,how:'Cook the night before (8–10 min) · eat cold at work, no microwave needed',
    d:'Fluffy omelette made with whole eggs + liquid egg whites and reduced-fat cheese, rolled in wholemeal wraps with salsa or sweet chilli, tomato and lettuce. Tastes great cold.',
    batch:'Make for both the night before: 5 eggs + 300 g Two Chicks egg whites + 50 g grated cheese. Makes 2 omelettes (or make 2 days at once, keeps 2 days in the fridge)',
    steps:['Whisk in a jug: Paul’s 3 eggs + 150 g egg whites, Ryan’s 2 eggs + 150 g egg whites (do them one after the other). Add salt, black pepper and a pinch of smoked paprika.','Hob: non-stick frying pan on medium, a few sprays of cooking spray. Pour in, let it set 2–3 min, pull the edges in, sprinkle the cheese, fold, 1 more min. Take it off while the middle is just set: overcooked eggs go rubbery and dry.','Or air fryer: pour into a small greased cake tin or silicone dish, 160°C for 10–12 min until just set.','Cool on a plate for 10 min, then cut in half. Lay 2 wraps flat, spread 1 tbsp salsa or 1 tsp Thai sweet chilli on each, add lettuce and sliced tomato, then half the omelette on each. Roll tight.','Wrap in foil, fridge overnight, ice pack in the bag. Eat cold.'],
    p:'3 eggs + 150 g egg whites + 30 g cheese + 2 wraps + salsa · ≈640 kcal / 53P (estimate)',r:'2 eggs + 150 g egg whites + 20 g cheese + 2 wraps + salsa · ≈550 kcal / 44P (estimate)'},
  {id:'m4',slot:'Lunch',n:'Omelette & Cheese Sandwich',cook:1,how:'Cook the night before (8–10 min) · eat cold at work',
    d:'The same egg + egg white omelette, cut into squares, in wholemeal bread with light mayo, tomato and lettuce.',
    batch:'Make for both the night before: same omelettes as the wraps (5 eggs + 300 g egg whites + 50 g cheese)',
    steps:['Make the omelettes exactly as for the Omelette Wraps (hob 4–5 min, or air fryer 160°C 10–12 min). Don’t overcook.','Cool 10 min, then fold or cut each omelette to fit the bread.','Spread 1 tbsp Hellmann’s Light mayo on the bread, add the omelette, sliced tomato, lettuce and black pepper. 1 tsp sweet chilli or ketchup if you want it sweeter.','Wrap in foil or cling film, fridge overnight, ice pack in the bag.'],
    p:'3 eggs + 150 g egg whites + 30 g cheese + 3 slices bread + 1 tbsp light mayo · ≈680 kcal / 54P (estimate)',r:'2 eggs + 150 g egg whites + 20 g cheese + 2 slices bread + 1 tbsp light mayo · ≈520 kcal / 41P (estimate)'},
  {id:'m5',slot:'Dinner',n:'Air-Fryer Chicken & Wedges',how:'Air fryer only (+ microwave for broccoli)',
    d:'Nando’s Lemon & Herb marinated chicken strips with McCain Lightly Spiced Wedges and broccoli.',
    batch:'Cook for two: 400 g raw chicken breast, 2 tbsp (30 g) Nando’s Peri-Peri Lemon & Herb Quick Marinade, 550 g McCain Lightly Spiced Potato Wedges, 300 g frozen broccoli',
    steps:['First (10 min before, or the morning before): halve each breast lengthways into two thinner pieces so it cooks evenly. Coat in 2 tbsp Nando’s Lemon & Herb Quick Marinade and leave in the fridge. No marinade? Use 1 tsp Nando’s Medium Rub per breast plus a few sprays of cooking spray.','Air fryer 200°C. Wedges straight from frozen, 12 min, shake halfway. Tip out and keep warm.','Chicken in a single layer, not crowded. Air fry 200°C, 10–12 min, flip once. Check at 10 min: take it out at 75°C inside (no pink, juices clear). Overcooking is what makes it dry.','Wedges back in for the last 3 min. Broccoli in the microwave 3–4 min.','Rest the chicken on a plate under foil for 3–5 min before cutting. Don’t skip this.','Flavour: squeeze of lemon over the chicken and dip it in Nando’s Peri-Peri Sauce (Lemon & Herb, or Medium if you like heat). Ketchup or BBQ sauce for the wedges.'],
    p:'220 g raw chicken (≈165 g cooked) + 300 g wedges + 150 g broccoli · ≈650 kcal / 58P',r:'180 g raw chicken (≈135 g cooked) + 250 g wedges + 150 g broccoli · ≈560 kcal / 48P'},
  {id:'m6',slot:'Dinner',n:'Air-Fryer Beef Burgers & Sweet Potato Fries',how:'Air fryer only',
    d:'M&S Grill Beef Burgers 3% Fat, Tesco Sweet Potato Oven Chips, wholemeal bun, salad.',
    batch:'Cook for two: 2 packs M&S Grill 2 Beef Burgers 3% Fat (4 burgers), 350 g Tesco Sweet Potato Oven Chips, 2 buns',
    steps:['Season both sides of each burger with a pinch of salt, black pepper and ½ tsp smoked paprika. Don’t squash them down (squashing squeezes the juice out).','Air fryer 200°C. Sweet potato fries from frozen for 4 min first.','Add the burgers (3% fat is lean, so no oil needed). Cook 10–12 min, flip halfway, until no pink and 75°C inside. Don’t overcook or they go dry. Rest 2 min.','Shake the fries once. Toast the buns for the last 2 min.','Build: bun, burger sauce (1 tbsp ketchup + 1 tbsp Hellmann’s Light mayo + 1 tsp BBQ sauce), lettuce, sliced tomato. A slice of reduced-fat cheese on top for the last minute is optional. The sauce is what keeps it juicy.','Paul: 2 burgers. Ryan: 1½ (cut one in half). Check the pack weight.'],
    p:'1 pack (2 burgers, ≈225 g) + bun + 200 g fries + salad · ≈700 kcal / 58P',r:'1½ burgers (≈170 g) + bun + 150 g fries + salad · ≈580 kcal / 46P'},
  {id:'m7',slot:'Dinner',n:'Air-Fryer Chicken Fajita Tray',how:'Air fryer only',
    d:'Chicken strips with frozen peppers & onions, Schwartz Fajita Seasoning, wraps, light cheese, salsa.',
    batch:'Cook for two: 370 g raw chicken strips, 300 g frozen peppers & onions, 4 wraps',
    steps:['Mix the Schwartz Fajita Seasoning with 1 tbsp water and the juice of ½ lemon into a paste. Coat the chicken strips in it (10 min, or in the morning) so it stays juicy.','Toss the frozen peppers and onions with cooking spray. Air fryer 200°C, chicken and veg together in one layer, 10–12 min, shaking at 6 min. Take the chicken out at 75°C inside.','Warm the wraps 20 sec in the microwave. Fill with chicken, veg, shredded lettuce, salsa and grated cheese. Squeeze lemon over the top.'],
    p:'200 g raw chicken + 2 wraps + 30 g cheese + salsa · ≈640 kcal / 64P',r:'170 g raw chicken + 2 wraps + 30 g cheese + salsa · ≈560 kcal / 57P'},
  {id:'m10',slot:'Dinner',n:'Air-Fryer Chicken Tikka Rice Bowl',how:'Air fryer + microwave rice pouch',
    d:'Patak’s Tikka Masala coated chicken on Tesco Microwave Basmati Rice, with salad and a lemon & mint dip.',
    batch:'Cook for two: 400 g diced raw chicken, 2 tbsp Patak’s Tikka Masala Paste + 1–2 tbsp water + a squeeze of lemon juice, 2 pouches Tesco Microwave Basmati Rice (250 g)',
    steps:['Mix the paste with the water and lemon juice into a thick coating. Coat the diced chicken and leave 10 min (or the morning before, in the fridge). No yoghurt needed. Nando’s Medium Quick Marinade also works.','Air fryer 200°C, single layer, 10–12 min, shaking once. Check at 10 min and take it out at 75°C inside. Rest 3 min.','Microwave the rice 2 min, squeeze lemon into it. Spoon any juices from the chicken tray over the rice. Dip: Hellmann’s Light mayo with a little mint sauce and a squeeze of lemon juice.','Optional: 1 tsp mango chutney on the side for sweetness.'],
    p:'220 g raw chicken + 1 full rice pouch (250 g) + salad · ≈690 kcal / 60P',r:'180 g raw chicken + ¾ rice pouch + salad · ≈580 kcal / 50P'},
  {id:'m11',slot:'Lunch',n:'Quick Lunch: Protein Bar & Chicken Pack',how:'Nothing to make · open and eat at work',
    d:'Barebells Protein Bar (Tesco), Sliced Roast Chicken Breast straight from the pack, 1 wholemeal wrap, cucumber sticks.',
    batch:'Make: 0 min. Just put the pack, bar and wrap in the bag with an ice pack',
    steps:['Bag: 1 bar, 1 pack of sliced chicken, 1 wholemeal wrap, a few cucumber sticks or cherry tomatoes.','Put 1 tbsp Thai sweet chilli or Nando’s sauce in a tiny pot (or a sachet) to dip or drizzle so the chicken isn’t dry.','At work: roll the chicken in the wrap with the sauce, eat the bar after. Keep the chicken in the fridge or an ice-pack bag until lunch.','Paul: about 150 g. Ryan: about 125 g.'],
    p:'1 Barebells bar + 150 g chicken + 1 wrap + cucumber · ≈520 kcal / 60P (estimate)',r:'1 Barebells bar + 125 g chicken + 1 wrap + cucumber · ≈480 kcal / 53P (estimate)'},
  {id:'m8',slot:'Snack',n:'Chicken Slices & Cheese Pot',how:'Nothing to cook · eat cold at work',
    d:'Sliced Roast Chicken Breast, cubed reduced-fat cheese, cherry tomatoes, cucumber sticks.',
    batch:'Make: 3 min, no cooking',
    steps:['Cube the cheese. Cut cucumber into sticks, halve the tomatoes.','Put the chicken slices, cheese and veg in a pot with a lid. Sprinkle black pepper and smoked paprika on the chicken.','Add a tiny pot of salsa or sweet chilli sauce for dipping. Ice pack in the bag.'],
    p:'120 g chicken + 30 g cheese + veg · ≈280 kcal / 45P',r:'100 g chicken + 30 g cheese + veg · ≈245 kcal / 39P'},
  {id:'m9',slot:'Snack',n:'Greek Yoghurt & Granola Pot',how:'Nothing to cook · eat cold at work',
    d:'Tesco 0% Fat Greek Style Yogurt, a scoop of granola, a little honey.',
    batch:'Make: 2 min, no cooking',
    steps:['Spoon the yoghurt into a pot and stir in 1 tsp honey.','Put the granola in a small bag and add it at work so it stays crunchy.'],
    p:'200 g yoghurt + 25 g granola + 1 tsp honey · ≈250 kcal / 23P',r:'150 g yoghurt + 20 g granola + 1 tsp honey · ≈200 kcal / 17P'}
];

const TREATS = [
  {n:'Minstrels',d:'Small share bag ≈ 40 g',k:'≈200 kcal'},
  {n:'M&Ms',d:'Small bag ≈ 45 g',k:'≈220 kcal'},
  {n:'Wispa Bites',d:'About 8 bites',k:'≈200 kcal'},
  {n:'Salt & Vinegar crisps',d:'Standard 25 g bag',k:'≈130 kcal'},
  {n:'Thai Sweet Chilli Sensations',d:'Standard 28 g bag',k:'≈135 kcal'}
];

// ---------- Shopping list (M&S and Tesco only) ----------
// buy = combined weekly amount for 5 prepped days. p / r = per-serving split. Product names checked on M&S/Tesco listings, stock varies by store.
const SHOP = [
  {store:'M&S',cats:[
    {c:'Beef burgers',items:[
      {id:'ms3',for:'Beef Burgers (Day 2)',keep:'Fresh: cook within 1–2 days or freeze on the day you buy, defrost overnight in the fridge.',n:'M&S Grill 2 Beef Burgers 3% Fat',buy:'2 packs (4 burgers)',p:'1 pack (2 burgers)',r:'1½ burgers'}
    ]},
    {c:'Salad',items:[
      {id:'ms4',for:'Lunch wraps/sandwiches and snack pots (Days 1–5)',keep:'Cucumber and tomatoes keep about a week in the fridge.',n:'Cherry tomatoes + cucumber',buy:'2 + 2',p:'Free portion',r:'Free portion'}
    ]},
    {c:'Planned treats',items:[
      {id:'ms6',for:'Treats, gym days only (Days 1–7)',keep:'Long date. No rush.',n:'Salt & vinegar crisps (standard bags)',buy:'3 bags',p:'1 bag, 2–3×/week',r:'1 bag, 2–3×/week'}
    ]}
  ]},
  {store:'Tesco',cats:[
    {c:'Chicken (dinners)',items:[
      {id:'t1',for:'Dinners: Chicken & Wedges (Day 1, Day 5), Fajita Tray (Day 3), Tikka Bowl (Day 4)',keep:'Fresh: cook Day 1 portion within a day or two. Freeze the Day 3–5 portions on the day you buy, then defrost in the fridge overnight.',n:'Tesco British chicken breast fillets (family pack)',buy:'1.6 kg',p:'220 g raw / dinner (≈51P)',r:'180 g raw / dinner (≈41P)'}
    ]},
    {c:'Cooked chicken slices (lunches and snacks)',items:[
      {id:'t38',for:'Quick lunch (if you switch it on) and rest-day chicken & cheese snack pots',keep:'Eat in use-by order. Freeze the packs for Days 4–5 on the day you buy if the pack says suitable for freezing. Check the label for protein: look for about 18 g or more per 100 g.',n:'Eastman’s Sliced Cooked Chicken 240 g (cheapest). Or Tesco Sliced Roast Chicken 240 g / Tesco Roast Chicken Slices 360 g',buy:'2 packs (more only if you use quick lunches)',p:'150 g lunch · 120 g snack',r:'125 g lunch · 100 g snack'}
    ]},
    {c:'Dairy',items:[
      {id:'t3',for:'Yoghurt jars, cookie dough oats, snack pots, (Days 1–7)',keep:'0% fat. Keep in the fridge, check the date. Pick the third tub up last.',n:'Tesco 0% Fat Greek Style Yogurt 1 kg (or Fage Total 0% 950 g if you like it thicker)',buy:'3 tubs',p:'100–300 g per use',r:'100–250 g per use'},
      {id:'t39',for:'Omelette lunches (Days 1–5)',keep:'Fridge. Check the date. Eggs keep about 3 weeks.',n:'Tesco Large Free Range Eggs (15 pack)',buy:'2 packs (25 eggs)',p:'3 eggs / lunch',r:'2 eggs / lunch'},
      {id:'t40',for:'Omelette lunches (Days 1–5): adds lots of protein, no fat',keep:'Fridge. Once opened, use within about 3 days (check the carton), so open one at a time.',n:'Two Chicks Liquid Egg Whites 500 g',buy:'3 cartons',p:'150 g / lunch',r:'150 g / lunch'},
      {id:'t41',for:'Omelette wraps (salsa) and sandwiches',keep:'Fridge once opened.',n:'Tesco chunky salsa (2nd jar)',buy:'1 extra jar',p:'1 tbsp',r:'1 tbsp'},
      {id:'t13',for:'Cookie dough overnight oats (alternate mornings)',keep:'Semi-skimmed cow’s milk is fine. Check the date, about a week once opened.',n:'Tesco Semi-Skimmed Milk 4 pints',buy:'1',p:'200 ml per jar',r:'150 ml per jar'},
      {id:'t5',for:'Omelette lunches (Days 1–5), Fajita Tray (Day 3), snack pots',keep:'Seal the bag after opening.',n:'Tesco reduced-fat Cheddar (grated is easiest for omelettes)',buy:'2 × 250 g',p:'30 g',r:'30 g'}
    ]},
    {c:'Breakfast',items:[
      {id:'t14',for:'Cookie dough overnight oats (alternate mornings)',keep:'Long date. No rush.',n:'Tesco Porridge Oats 1 kg',buy:'1 bag',p:'70 g',r:'60 g'},
      {id:'t15',for:'Yoghurt jars + snack pots (Days 1–7)',keep:'Long date once sealed.',n:'Plain granola (nothing with fruit or peanut butter)',buy:'1 bag',p:'25–40 g',r:'20–30 g'},
      {id:'t16',for:'Cookie dough overnight oats (alternate mornings)',keep:'Long date. Keep sealed.',n:'Tesco Milk Chocolate Chips 100 g (baking aisle)',buy:'1 bag',p:'15 g per jar',r:'10 g per jar'},
      {id:'t17',for:'Cookie dough overnight oats (alternate mornings)',keep:'Long date.',n:'Vanilla extract (baking aisle, “extract” not “flavouring”)',buy:'1 small bottle',p:'½ tsp per jar',r:'½ tsp per jar'}
    ]},
    {c:'Quick lunch protein bars',items:[
      {id:'t31',for:'Quick lunch (any day you have no time): bar + chicken + wrap',keep:'Long date. No rush. Check the label for allergens (some flavours contain nuts).',n:'Barebells Protein Bar, Cookies & Cream 55 g (≈190 kcal / 20 g protein). Caramel Cashew is the alternative',buy:'5 bars (1 per quick-lunch day)',p:'1 bar',r:'1 bar'}
    ]},
    {c:'Flavour & sauces (keeps meals from being dry)',items:[
      {id:'t32',for:'Dipping sauce for chicken (Day 1, 5), lunch wrap/sandwich mixes, snack pots',keep:'Fridge once opened.',n:'Nando’s Peri-Peri Sauce, Lemon & Herb (125 g) or Medium',buy:'1 bottle',p:'1 tsp–1 tbsp',r:'1 tsp–1 tbsp'},
      {id:'t33',for:'Lunch wrap/sandwich mix, quick lunch and snack dip',keep:'Long date.',n:'Thai sweet chilli sauce (Tesco or Blue Dragon)',buy:'1 bottle',p:'1 tsp',r:'1 tsp'},
            {id:'t35',for:'Burgers (Day 2) and burger seasoning, chicken snack pot',keep:'Long date.',n:'Schwartz Smoked Paprika',buy:'1 jar',p:'½ tsp',r:'½ tsp'},
      {id:'t36',for:'Fajita Tray (Day 3), tikka bowl (Day 4), chicken (Day 1, 5)',keep:'Keeps about a week in the fridge.',n:'Lemons',buy:'3',p:'A squeeze',r:'A squeeze'},
      {id:'t37',for:'Wraps, sandwiches, burgers, fajitas (Days 1–5)',keep:'Fridge, 5–6 days.',n:'Little Gem or iceberg lettuce',buy:'2',p:'Free portion',r:'Free portion'}
    ]},
    {c:'Bread & wraps',items:[
      {id:'t7',for:'Lunch wraps (Days 1–5) + Fajita Tray (Day 3)',keep:'Use Days 1–3 first, freeze the 2nd pack until you need it.',n:'Tesco Wholemeal Wraps (8 pack)',buy:'2 packs',p:'2 wraps / meal',r:'2 wraps / meal'},
      {id:'t18',for:'Sandwich lunches (alternate days)',keep:'Freeze half the loaf on the day you buy.',n:'Tesco Wholemeal Bread (sliced loaf)',buy:'1 loaf',p:'3 slices',r:'2 slices'},
      {id:'t8',for:'Beef Burgers (Day 2)',keep:'Freeze spare buns on the day you buy.',n:'Tesco Wholemeal Burger Buns',buy:'1 pack',p:'1 bun',r:'1 bun'}
    ]},
    {c:'Frozen (air fryer)',items:[
      {id:'t19',for:'Chicken & Wedges (Day 1 and Day 5)',keep:'Frozen. Straight into the air fryer.',n:'McCain Lightly Spiced Potato Wedges 650 g',buy:'2 bags',p:'300 g',r:'250 g'},
      {id:'t20',for:'Beef Burgers & Fries (Day 2)',keep:'Frozen. Straight into the air fryer, 200°C 12–14 min. (Strong Roots Sweet Potato Fries 500 g is the pricier alternative.)',n:'Tesco Sweet Potato Oven Chips 500 g',buy:'1 bag',p:'200 g',r:'150 g'},
      {id:'t21',for:'Fajita Tray (Day 3)',keep:'Frozen. Straight into the air fryer.',n:'Tesco frozen peppers & onions',buy:'1 bag',p:'150 g',r:'150 g'},
      {id:'t22',for:'Chicken & Wedges sides (Day 1, Day 5)',keep:'Frozen. Microwave 3–4 min.',n:'Tesco frozen broccoli florets',buy:'1 bag',p:'150 g',r:'150 g'}
    ]},
    {c:'Rice, seasonings & sauces',items:[
      {id:'t6',for:'Tikka Rice Bowl (Day 4)',keep:'Long date. Microwave 2 min at home. Basmati is the easiest.',n:'Tesco Microwave Basmati Rice 250 g (Ben’s Original Basmati 220 g if you prefer)',buy:'2 pouches',p:'1 pouch',r:'¾ pouch'},
      {id:'t12',for:'Tikka Rice Bowl (Day 4)',keep:'Fridge once opened.',n:'Patak’s Tikka Masala Curry Paste 283 g',buy:'1 jar',p:'1 tbsp',r:'1 tbsp'},
      {id:'t23',for:'Chicken & Wedges (Day 1, Day 5): marinade keeps the chicken moist',keep:'Fridge once opened, use within a few weeks. Sold in the sauces/marinades aisle. Can’t find it? Buy the Medium marinade instead.',n:'Nando’s Peri-Peri Quick Marinade, Lemon & Herb (260 g jar)',buy:'1 jar',p:'1 tbsp per breast',r:'1 tbsp per breast'},
      {id:'t30',for:'Back-up for Chicken & Wedges if no marinade',keep:'Long date.',n:'Nando’s Peri-Peri Rub, Medium (25 g)',buy:'1 pot',p:'1 tsp per breast',r:'1 tsp per breast'},
      {id:'t10',for:'Fajita Tray (Day 3)',keep:'Long date.',n:'Schwartz Fajita Seasoning Mix',buy:'1 sachet',p:'½ sachet',r:'½ sachet'},
      {id:'t24',for:'Fajita Tray (Day 3)',keep:'Fridge once opened.',n:'Tesco chunky salsa',buy:'1 jar',p:'2 tbsp',r:'2 tbsp'},
      {id:'t25',for:'Wraps/sandwiches (Days 1–5), burger sauce (Day 2)',keep:'Fridge once opened. Lasts the week.',n:'Hellmann’s Light Mayonnaise',buy:'1 jar',p:'1 tbsp / lunch',r:'1 tbsp / lunch'},
      {id:'t26',for:'Chicken & Wedges + burger sauce (Day 1, 2, 5)',keep:'Long date.',n:'Heinz Tomato Ketchup or BBQ sauce',buy:'1 bottle',p:'1 tbsp',r:'1 tbsp'},
      {id:'t27',for:'Chicken, wedges and fajita trays (all air fryer nights)',keep:'Long date.',n:'Low-calorie cooking spray (e.g. Fry Light)',buy:'1 can',p:'A few sprays',r:'A few sprays'}
    ]},
    {c:'Planned treats',items:[
      {id:'t28',for:'Treats on gym days (Days 1–7)',keep:'Long date. No rush.',n:'Minstrels, M&Ms, Wispa Bites',buy:'1 small bag each',p:'1 treat, 2–3×/week',r:'1 treat, 2–3×/week'},
      {id:'t29',for:'Treats on gym days (Days 1–7)',keep:'Long date. No rush.',n:'Walkers Thai Sweet Chilli Sensations (multipack)',buy:'1 multipack',p:'1 bag',r:'1 bag'}
    ]}
  ]}
];
