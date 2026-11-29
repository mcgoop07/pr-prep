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

// ---------- Meals (no-cook or air-fryer only) ----------
const MEALS = [
  {id:'m1',slot:'Breakfast',n:'Protein Yoghurt Bowl',how:'No cook',
    d:'0% Greek yoghurt, granola, drizzle of honey.',
    p:'300 g yoghurt + 40 g granola · ≈480 kcal / 38P',r:'250 g yoghurt + 30 g granola · ≈400 kcal / 32P'},
  {id:'m2',slot:'Breakfast',n:'Overnight Oats',how:'No cook · prep the night before',
    d:'Oats, yoghurt, milk, a little honey. Make 3 jars at once.',
    p:'70 g oats, 200 g yoghurt, 200 ml milk, 1 tsp honey · ≈500 kcal / 36P',r:'60 g oats, 170 g yoghurt, 150 ml milk, 1 tsp honey · ≈420 kcal / 30P'},
  {id:'m3',slot:'Lunch',n:'M&S Chicken Salad Wraps',how:'No cook',
    d:'Wholemeal wraps, ready-cooked M&S chicken, light mayo, crunchy salad.',
    p:'2 wraps + 150 g chicken + 1 tbsp light mayo + salad · ≈540 kcal / 56P',r:'2 wraps + 125 g chicken + 1 tbsp light mayo + salad · ≈500 kcal / 49P'},
  {id:'m4',slot:'Lunch',n:'Chicken & Rice Bowl',how:'Microwave pouch',
    d:'Microwave rice, ready-cooked chicken, frozen veg (microwaved), sweet chilli.',
    p:'1 pouch + 175 g chicken · ≈680 kcal / 62P',r:'1 pouch + 150 g chicken · ≈600 kcal / 54P'},
  {id:'m5',slot:'Dinner',n:'Air-Fryer Chicken & Wedges',how:'Air fryer · 18 min · one batch',
    d:'Seasoned chicken breast and potato wedges, microwave broccoli on the side.',
    batch:'Cook for two: 400 g raw chicken breast, 550 g wedges, 2 bags steam-in-bag broccoli',
    steps:['Air fryer 200°C. Wedges in first for 8 min, shake.','Add chicken (rub with oil, paprika, garlic, salt), 12–14 min, until 75°C inside.','Microwave the broccoli for 3 min while it rests.'],
    p:'220 g raw chicken (≈165 g cooked) + 300 g wedges + 150 g broccoli · ≈650 kcal / 58P',r:'180 g raw chicken (≈135 g cooked) + 250 g wedges + 150 g broccoli · ≈560 kcal / 48P'},
  {id:'m6',slot:'Dinner',n:'Air-Fryer Beef Burgers & Sweet Potato Fries',how:'Air fryer · 15 min',
    d:'Lean 5% fat beef burgers, sweet potato fries, bun, salad.',
    batch:'Cook for two: 390 g 5% beef burgers (about 4 pre-formed, or mince shaped into 4 patties), 350 g sweet potato fries, 2 buns',
    steps:['If using mince, shape 4 patties (Paul’s 2 are 100 g each, Ryan’s 2 are 85 g) with salt, pepper, garlic powder.','Fries in the air fryer 200°C for 6 min, then add burgers for 10–12 min, flipping once, until cooked through.','Toast the buns for the last 2 min.'],
    p:'200 g beef (2 patties) + bun + 200 g fries + salad · ≈710 kcal / 52P',r:'170 g beef (2 patties) + bun + 150 g fries + salad · ≈605 kcal / 45P'},
  {id:'m7',slot:'Dinner',n:'Air-Fryer Chicken Fajita Tray',how:'Air fryer · 12 min',
    d:'Chicken strips with frozen peppers & onions, fajita seasoning, wraps, light cheese, salsa.',
    batch:'Cook for two: 370 g raw chicken strips, 300 g frozen peppers & onions, 4 wraps',
    steps:['Toss chicken and frozen veg with oil and fajita seasoning.','Air fryer 200°C for 12 min, shaking at 6 min.','Warm the wraps 20 sec in the microwave and build.'],
    p:'200 g raw chicken + 2 wraps + 30 g cheese + salsa · ≈640 kcal / 64P',r:'170 g raw chicken + 2 wraps + 30 g cheese + salsa · ≈560 kcal / 57P'},
  {id:'m10',slot:'Dinner',n:'Air-Fryer Chicken Tikka Rice Bowl',how:'Air fryer · 14 min',
    d:'Tikka-marinated chicken pieces on microwave rice with salad and a yoghurt dip.',
    batch:'Cook for two: 400 g diced raw chicken, 2 tbsp tikka paste + 3 tbsp yoghurt, 2 rice pouches',
    steps:['Marinate the chicken in tikka paste and yoghurt for 10 min (or the morning before).','Air fryer 200°C for 12–14 min, shaking once.','Microwave rice 2 min. Dip: yoghurt, mint, lemon.'],
    p:'220 g raw chicken + 1 full rice pouch + salad · ≈690 kcal / 60P',r:'180 g raw chicken + ¾ rice pouch + salad · ≈580 kcal / 50P'},
  {id:'m8',slot:'Snack',n:'Chicken Bites & Cheese Pot',how:'No cook',
    d:'Cooked chicken pieces, cubed reduced-fat cheese, cherry tomatoes, cucumber.',
    p:'120 g chicken + 30 g cheese + veg · ≈280 kcal / 45P',r:'100 g chicken + 30 g cheese + veg · ≈245 kcal / 39P'},
  {id:'m9',slot:'Snack',n:'Greek Yoghurt & Granola Pot',how:'No cook',
    d:'0% Greek yoghurt, a scoop of granola, a little honey.',
    p:'200 g yoghurt + 25 g granola + 1 tsp honey · ≈250 kcal / 23P',r:'150 g yoghurt + 20 g granola + 1 tsp honey · ≈200 kcal / 17P'}
];

const TREATS = [
  {n:'Minstrels',d:'Small share bag ≈ 40 g',k:'≈200 kcal'},
  {n:'M&Ms',d:'Small bag ≈ 45 g',k:'≈220 kcal'},
  {n:'Wispa Bites',d:'About 8 bites',k:'≈200 kcal'},
  {n:'Salt & Vinegar crisps',d:'Standard 25 g bag',k:'≈130 kcal'},
  {n:'Thai Sweet Chilli Sensations',d:'Standard 28 g bag',k:'≈135 kcal'}
];

// ---------- Shopping list (grouped by shop) ----------
// buy = combined weekly amount for ~5 prepped days. p / r = per-serving split.
const SHOP = [
  {store:'M&S',cats:[
    {c:'Ready-to-eat protein',items:[
      {id:'ms1',for:'Lunch wraps & chicken rice bowls, snack pots (Days 1–5)',keep:'Eat in use-by order. Open packs for Days 1–3 first; freeze any pack you won\'t open by its date, on the day you buy it.',n:'M&S cooked chicken breast slices / pieces',buy:'6 packs',p:'150–175 g per meal (≈46–54P)',r:'125–150 g (≈39–46P)'},
      {id:'ms2',for:'Chicken bites & cheese snack (Days 1–5)',keep:'Check the date; eat within 2–3 days of the use-by or freeze.',n:'M&S chicken bites / mini fillets',buy:'2 packs',p:'120 g snack (≈37P)',r:'100 g snack (≈31P)'},
      {id:'ms7',for:'Lunch Chicken Salad Wraps (Days 1–5)',keep:'Fridge once opened. Lasts the week.',n:'Light mayo',buy:'1 jar',p:'1 tbsp / wrap meal',r:'1 tbsp / wrap meal'}
    ]},
    {c:'Fresh',items:[
      {id:'ms4',for:'Snack pots & wrap salad (Days 1–5)',keep:'Cucumber and tomatoes keep about a week in the fridge.',n:'Cherry tomatoes & cucumber',buy:'2 + 2',p:'Free portion',r:'Free portion'},
    ]},
    {c:'Planned treats',items:[
      {id:'ms6',for:'Treats, gym days only (Days 1–7)',keep:'Long date. No rush.',n:'Salt & vinegar crisps (standard bags)',buy:'3 bags',p:'1 bag, 2–3×/week',r:'1 bag, 2–3×/week'}
    ]}
  ]},
  {store:'Tesco',cats:[
    {c:'Protein',items:[
      {id:'t1',for:'Dinners: Chicken & Wedges (Day 1, Day 5), Fajita Tray (Day 3), Tikka Bowl (Day 4)',keep:'Fresh: cook Day 1 portion within a day or two. Freeze the Day 3–5 portions on the day you buy, then defrost in the fridge overnight.',n:'Tesco chicken breast fillets (fresh, for air fryer)',buy:'1.6 kg',p:'220 g raw / dinner (≈51P)',r:'180 g raw / dinner (≈41P)'}
    ]},
    {c:'Dairy',items:[
      {id:'t3',for:'Breakfast bowl, overnight oats, mid-morning snack (Days 1–7)',keep:'Keep in the fridge, check the date. Third tub can go in last.',n:'0% Greek-style yoghurt (1 kg)',buy:'3 tubs',p:'250–300 g',r:'200–250 g'},
      {id:'t5',for:'Fajita Tray (Day 3) + chicken cheese snack (Days 1–5)',keep:'Fresh. Seal the bag after opening.',n:'Reduced-fat grated cheese',buy:'1 bag',p:'30 g',r:'30 g'}
    ]},
    {c:'Carbs & wraps',items:[
      {id:'t6',for:'Chicken & Rice Bowl lunches + Tikka Bowl (Day 4)',keep:'Long date. No rush.',n:'Microwave rice pouches',buy:'6 pouches',p:'1 pouch',r:'1 pouch'},
      {id:'t7',for:'Lunch wraps (Days 1–5) + Fajita Tray (Day 3)',keep:'Use Days 1–3 first, freeze the 2nd pack until you need it.',n:'Wholemeal wraps (8 pack)',buy:'2 packs',p:'2 wraps / meal',r:'2 wraps / meal'},
      {id:'t8',for:'Beef Burgers (Day 2)',keep:'Freeze spare buns on the day you buy.',n:'Burger buns (wholemeal)',buy:'1 pack',p:'1 bun',r:'1 bun'},
    ]},
    {c:'Planned treats',items:[
      {id:'t12',for:'Tikka Bowl (Day 4)',keep:'Keep in the fridge once opened.',n:'Tikka paste',buy:'1 jar',p:'—',r:'—'},
      {id:'t10',for:'Gym-day treats (Days 1–7)',keep:'Long date. No rush.',n:'Minstrels, M&Ms, Wispa Bites',buy:'1 small bag each',p:'1 treat, 2–3×/week',r:'1 treat, 2–3×/week'},
      {id:'t11',for:'Treats, 1 bag at a time (Days 1–7)',keep:'Long date. No rush.',n:'Walkers Thai Sweet Chilli Sensations',buy:'Multipack',p:'1 bag',r:'1 bag'}
    ]}
  ]},
  {store:'Aldi',cats:[
    {c:'Frozen (air fryer & microwave)',items:[
      {id:'a1',for:'Chicken & Wedges (Day 1, Day 5)',keep:'Frozen. Straight into the air fryer.',n:'Potato wedges',buy:'1 kg',p:'300 g',r:'250 g'},
      {id:'a2',for:'Beef Burgers & Fries (Day 2)',keep:'Frozen. Straight into the air fryer.',n:'Sweet potato fries',buy:'1 kg',p:'200 g',r:'150 g'},
      {id:'a3',for:'Fajita Tray (Day 3)',keep:'Frozen. Straight into the air fryer.',n:'Peppers & onions mix',buy:'1 bag',p:'150 g',r:'150 g'},
      {id:'a4',for:'Sides with Chicken & Wedges (Day 1, Day 5)',keep:'Frozen. Straight into the microwave.',n:'Broccoli florets',buy:'1 bag',p:'150 g',r:'150 g'}
    ]},
    {c:'Pantry & fresh',items:[
      {id:'a11',for:'Beef Burgers (Day 2)',keep:'Fresh: cook within 1–2 days, or freeze on the day you buy and defrost overnight in the fridge.',n:'5% fat beef burgers (or 5% beef mince)',buy:'About 400 g',p:'200 g, 2 burgers (≈42P)',r:'170 g (≈36P)'},
      {id:'a5',for:'Overnight oats breakfasts (every other day)',keep:'Long date. No rush.',n:'Porridge oats (1 kg)',buy:'1 bag',p:'70 g',r:'60 g'},
      {id:'a6',for:'Yoghurt bowl breakfasts + mid-morning snack (Days 1–7)',keep:'Long date once sealed.',n:'Lower-sugar granola',buy:'1 bag',p:'40 g',r:'30 g'},
      {id:'a7',for:'Breakfast bowl, oats, snack pots (Days 1–7)',keep:'Long date. No rush.',n:'Honey',buy:'1 jar',p:'1 tsp',r:'1 tsp'},
      {id:'a9',for:'Overnight oats (every other day)',keep:'Check the date. Usually good for about a week, freeze a bottle if short.',n:'Semi-skimmed milk',buy:'2 L',p:'200 ml',r:'150 ml'},
      {id:'a10',for:'Fajita Tray (Day 3)',keep:'Salsa: fridge once opened.',n:'Fajita seasoning & salsa',buy:'1 + 1',p:'—',r:'—'}
    ]}
  ]}
];
