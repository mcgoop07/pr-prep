'use strict';
const KEY = 'prprep.v1';
const NAMES = {paul:'Paul', ryan:'Ryan'};
const TYPES = ['upper','lower','both'];
const $ = s => document.querySelector(s);

// ---------- State ----------
const DEF = () => ({user:'paul', tab:'today', foodTab:'meals',
  gym:{}, sel:{}, checks:{}, rec:{}, sets:{}, w:{}, prep:{}, shop:{},
  stock:{creatine:588, whey:30, pre:30, omega:180},
  times:{creatine:'08:00', omega:'13:00', pre:'19:05', whey:'20:30'},
  dose:{paul:2, ryan:2}, notif:false,
  plan:['m5','m6','m7','m10','m5'], cooked:{}, wlog:{}, coach:{}, bw:{paul:{}, ryan:{}}, cardio:{}, steps:{},
  sched:{wake:'07:00', gym:'19:30', dinner:'20:30', bed:'22:30', shopDay:2, start:'2026-12-02', quick:0}});
function load() {
  const d = DEF();
  try {
    const o = JSON.parse(localStorage.getItem(KEY)) || {};
    for (const k in d) if (o[k] !== undefined) d[k] = (typeof d[k] === 'object' && !Array.isArray(d[k]) && ['stock','times','dose','sched'].includes(k)) ? Object.assign(d[k], o[k]) : o[k];
    if (!(o.sched && o.sched.start)) d.sched.shopDay = 2;
    if (o.sched && o.sched.start === '2026-12-01') { d.sched.start = '2026-12-02'; d.sched.shopDay = 2; }
    if (!(o.sched && o.sched.gym)) { d.times.pre = '19:05'; d.times.whey = '20:30'; }
  } catch (e) {}
  return d;
}
let S = load();
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const nest = (o, ...k) => { for (const x of k) o = (o[x] ??= {}); return o; };

// ---------- Dates ----------
const pad = n => String(n).padStart(2, '0');
const fmt = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const D = () => fmt(new Date());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const weekKey = s => { const d = parse(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return fmt(d); };
const pretty = s => parse(s).toLocaleDateString('en-GB', {weekday:'short', day:'numeric', month:'short'});

const WHY = [
  'Lifting weights tells your muscles to grow. The protein you eat tonight is what they rebuild with.',
  'Every session makes you a little stronger. Strength built now makes everyday life easier for decades.',
  'Muscle burns more energy than fat, even at rest, so each session makes it easier to stay lean.',
  'Exercise is one of the most reliable mood boosters there is. Most people feel calmer and sharper after training.',
  'Training improves your sleep, and sleep is when most of your muscle repair happens.',
  'Strength training builds stronger bones and joints as well as bigger muscles.',
  'Regular exercise strengthens your heart and lowers blood pressure over time.',
  'Showing up on a day you didn’t feel like it is what builds the habit. Consistency beats any single great workout.',
  'Training helps your body handle carbs better, which helps keep your waist down.',
  'You’re one session closer to the goal. Results come from stacking ordinary days like this one.'
];
const CARDIO = ['run5', 'wk3', 'warm'];
const STEP_GOAL = 8000;
const stepsOn = (d, u) => ((S.steps || {})[d] || {})[u] || 0;
const speed = c => c && c.min > 0 && c.km > 0 ? (Math.round(c.km / (c.min / 60) * 10) / 10).toFixed(1) : '';
const cardioText = c => [c.min ? c.min + ' min' : '', c.km ? c.km + ' km' : '', speed(c) ? speed(c) + ' km/h' : ''].filter(Boolean).join(' · ');
const cardioLog = u => Object.keys(S.cardio || {}).filter(d => S.cardio[d][u] && (S.cardio[d][u].min || S.cardio[d][u].km)).sort().map(d => ({d, c:S.cardio[d][u]}));
const lastCardio = (u, before) => cardioLog(u).filter(x => x.d < before).pop();
// ---------- Gym logic ----------
const going = (u = S.user) => !!(S.gym[D()] && S.gym[D()][u]);
function hist(u) {
  return Object.keys(S.gym).filter(d => S.gym[d][u]).sort().reverse().map(d => ({date:d, type:S.gym[d][u].type}));
}
function suggest(u) {
  const h = hist(u).filter(x => x.date < D());
  if (!h.length) return {type:'both', why:'No sessions logged yet — start with a full-body day.'};
  const gap = diffDays(h[0].date, D());
  if (gap >= 3) return {type:'both', why:`${gap} days since your last session — a full-body “Both” day fits.`};
  const l = h[0].type;
  if (l === 'upper') return {type:'lower', why:`Last session was Upper (${gap === 1 ? 'yesterday' : gap + ' days ago'}) — go Lower today.`};
  if (l === 'lower') return {type:'upper', why:`Last session was Lower (${gap === 1 ? 'yesterday' : gap + ' days ago'}) — go Upper today.`};
  const t = u === 'paul' ? 'upper' : 'lower';
  return {type:t, why:`Last session was a full-body day — today hit your priority: ${t === 'upper' ? 'chest & arms' : 'glutes & posterior chain'}.`};
}
function getType(u = S.user) {
  const s = S.sel[u];
  return s && s.date === D() ? s.type : suggest(u).type;
}
function streak(u) {
  const weeks = new Set(hist(u).map(x => weekKey(x.date)));
  const w = parse(weekKey(D())); let n = 0;
  if (!weeks.has(fmt(w))) w.setDate(w.getDate() - 7);
  while (weeks.has(fmt(w))) { n++; w.setDate(w.getDate() - 7); }
  return n;
}
function setGoing(on) {
  const d = D(), u = S.user;
  if (on) nest(S.gym, d)[u] = {type:getType(u)};
  else {
    if (S.gym[d]) { delete S.gym[d][u]; if (!Object.keys(S.gym[d]).length) delete S.gym[d]; }
    for (const id of ['pre', 'whey']) if (S.checks[d] && S.checks[d][u] && S.checks[d][u][id]) toggleSupp(id, u);
  }
  save(); render();
}

// ---------- Supplements ----------
const isDone = (id, u) => !!(S.checks[D()] && S.checks[D()][u] && S.checks[D()][u][id]);
function toggleSupp(id, u) {
  const c = nest(S.checks, D(), u);
  if (c[id]) { S.stock[id] += c[id]; delete c[id]; }
  else { const a = id === 'omega' ? S.dose[u] : 1; c[id] = a; S.stock[id] = Math.max(0, S.stock[id] - a); }
}
function activeSupps(u) {
  const g = going(u);
  return Object.keys(SUPP).filter(id => !SUPP[id].gym || g);
}
function perWeekUse(id) {
  if (id === 'creatine') return 14;
  if (id === 'omega') return (S.dose.paul + S.dose.ryan) * 7;
  const cut = fmt(new Date(Date.now() - 28 * 864e5));
  let n = 0;
  for (const d in S.gym) if (d >= cut) n += Object.keys(S.gym[d]).length;
  return n >= 4 ? n / 4 : 6;
}
const daysLeft = id => Math.floor(S.stock[id] / (perWeekUse(id) / 7));
const lowIds = () => Object.keys(SUPP).filter(id => S.stock[id] <= SUPP[id].low);
const doseText = (id, u) => id === 'omega' ? `${S.dose[u]} softgel${S.dose[u] > 1 ? 's' : ''}` : SUPP[id].dose;

// ---------- Rest timer ----------
const T = {end:0, tot:0};
function startRest(s) { if (!s) return; T.end = Date.now() + s * 1000; T.tot = s; tick(); }
function beep() {
  try {
    const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain();
    o.connect(g); g.connect(a.destination); o.frequency.value = 880; g.gain.value = .15; o.start(); o.stop(a.currentTime + .25);
  } catch (e) {}
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
}
function tick() {
  const el = $('#rest');
  if (!T.end) { el.hidden = true; return; }
  const left = Math.ceil((T.end - Date.now()) / 1000);
  if (left <= 0) { T.end = 0; el.hidden = true; beep(); return; }
  el.hidden = false;
  $('#restTime').textContent = Math.floor(left / 60) + ':' + pad(left % 60);
  $('#restBar').style.width = (100 * left / T.tot) + '%';
}
setInterval(tick, 250);

// ---------- Coach: strict daily orders ----------
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const fromMin = n => { n = ((n % 1440) + 1440) % 1440; return pad(Math.floor(n / 60)) + ':' + pad(n % 60); };
const addM = (t, n) => fromMin(toMin(t) + n);
const nowM = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const mealById = id => MEALS.find(m => m.id === id);
function dinnerId() {
  const c = nest(S.coach, D());
  if (!c.dinnerId) { const i = S.plan.findIndex((_, k) => !S.cooked[k]); c.dinnerId = S.plan[i < 0 ? 0 : i]; c.dinnerIdx = i < 0 ? 0 : i; save(); }
  return c.dinnerId;
}
const lunchId = di => S.sched.quick ? 'm11' : ['m3', 'm4'][di % 2];
const dayMeals = ds => { const di = Math.round(parse(ds) / 864e5); return {b:mealById(['m1', 'm2'][di % 2]), l:mealById(lunchId(di)), s:mealById('m9')}; };
function coachItems(u) {
  const g = going(u), T = S.times, P = S.sched, k = u === 'paul' ? 'p' : 'r', di = Math.round(parse(D()) / 864e5);
  const eat = id => `${mealById(id).n} — ${mealById(id)[k]}`;
  const L = [], add = (id, t, title, what, o = {}) => L.push(Object.assign({id, t, title, what}, o));
  { const ds = Object.keys((S.bw || {})[u] || {}).sort(), last = ds[ds.length - 1];
    if (!last || last === D() || diffDays(last, D()) >= 7) add('weigh', P.wake, 'Weekly weigh-in', 'Before the water: after the toilet, before food or drink, same scales, minimal clothes. Log it in the History tab.', {bw:true}); }
  add('water', P.wake, 'Wake up. Water first', '500 ml water before coffee or food.');
  add('bfast', T.creatine, 'Breakfast. No skipping', eat(['m1', 'm2'][di % 2]));
  add('creatine', T.creatine, 'Creatine', doseText('creatine', u) + ' with breakfast.', {supp:'creatine'});
  add('snackam', addM(T.omega, -120), 'Mid-morning snack', eat('m9'));
  add('lunch', T.omega, 'Lunch. Eat all of it', eat(lunchId(di)));
  add('omega', T.omega, 'Omega-3', doseText('omega', u) + ' with lunch (needs the fat).', {supp:'omega'});
  add('water2', addM(T.omega, 150), 'Water check', 'You should be at 1.5 L by now. Finish 2.5–3 L before bed.');
  if (g) add('dinner', addM(T.pre, -95), 'Dinner. Eat before the gym', eat(dinnerId()) + '. This is your dinner today. Clear the plate.');
  else add('snackpm', addM(T.omega, 200), 'Afternoon snack', eat('m8'));
  if (g) {
    add('pre', T.pre, 'Pre-workout', doseText('pre', u) + ' now, 20–30 min before training.', {supp:'pre'});
    add('gym', addM(T.pre, 25), 'Train at The Bowfield', `${getType(u)[0].toUpperCase() + getType(u).slice(1)} session. Open the Gym tab and log every set.`);
    add('whey', T.whey, 'Whey isolate', doseText('whey', u) + ' straight after training.', {supp:'whey'});
    add('rec', addM(T.whey, 10), 'Recovery circuit', 'Shower, steam, sauna, swim, 500 ml+ water. Tap to open.', {rec:1});
  }
  if (!g) add('dinner', P.dinner, 'Dinner. Ryan cooks', eat(dinnerId()) + '. Clear the plate, no seconds.');
  if (g) add('treat', addM(T.whey, 80), 'Treat slot', 'One treat from the Food tab’s list. Then stop.', {opt:1});
  { const n = stepsOn(D(), u), left = STEP_GOAL - n;
    add('steps', '21:00', 'Steps', !n ? 'Goal 8,000+. Enter today’s count from your phone’s Health app.' : left > 0 ? `${n.toLocaleString('en-GB')} so far, ${left.toLocaleString('en-GB')} to go. Walk now.` : `${n.toLocaleString('en-GB')} steps. Goal hit.`, {stepsItem:true}); }
  { const tm = new Date(); tm.setDate(tm.getDate() + 1); const dm = dayMeals(fmt(tm));
    add('prep', g ? addM(T.whey, 70) : addM(P.dinner, 15), `Prep tomorrow (${dm.l.cook ? '15' : '5'} min)`, dm.l.cook ? `Make: ${dm.b.n} and cook the omelettes for ${dm.l.n} (hob 4–5 min each). Pack: ${dm.s.n}. Steps are in the Food tab.` : `Make: ${dm.b.n}. Pack: ${dm.l.n} + ${dm.s.n}. Steps are in the Food tab.`); }
  if (S.sched.shopDay === (new Date().getDay() + 1) % 7) add('shopcheck', '18:00', 'Shopping list check', 'Shop day is tomorrow. Open Food > Shopping and know what you’re buying.');
  add('bed', P.bed, 'Lights out', '7.5–8 hours. Phone down 30 minutes before.');
  return L.map((x, i) => (x.i = i, x)).sort((a, b) => toMin(a.t) - toMin(b.t) || a.i - b.i);
}
function itemDone(i, u) {
  if (i.stepsItem) return stepsOn(D(), u) >= STEP_GOAL;
  if (i.bw) return !!((S.bw || {})[u] || {})[D()];
  if (i.supp) return isDone(i.supp, u);
  if (i.rec) { const r = (S.rec[D()] || {})[u] || {}; return RECOVERY.every(x => r[x.id]); }
  return !!((S.coach[D()] || {})[u] || {})[i.id];
}
function orderRow(i, u, nm, nextId) {
  const done = itemDone(i, u), late = !done && !i.opt && toMin(i.t) < nm;
  if (i.stepsItem) return `<div class="item order ${done ? 'done' : ''} ${late ? 'late' : ''} ${i.id === nextId ? 'nxt' : ''}"><span class="otime">${i.t}</span>
    <span class="grow"><b>${i.title}</b><small>${i.what}</small></span>
    <input type="number" inputmode="numeric" min="0" max="100000" step="1" placeholder="steps" value="${stepsOn(D(), u) || ''}" data-st="${u}" aria-label="Steps today" style="width:96px;height:46px;border-radius:14px;border:1px solid var(--line);background:rgba(0,0,0,.35);color:var(--txt);padding:0 10px;font-size:16px"></div>`;
  const act = i.supp ? `data-a="supp" data-v="${i.supp}" data-u="${u}"` : i.rec ? 'data-a="torec"' : `data-a="coach" data-v="${i.id}" data-u="${u}"`;
  return `<button class="item order ${done ? 'done' : ''} ${late ? 'late' : ''} ${i.id === nextId ? 'nxt' : ''}" ${act}><span class="otime">${i.t}</span>
    <span class="grow"><b>${i.title}</b>${i.opt ? ' <em class="tag">Optional</em>' : ''}<small>${i.what}</small></span><span class="tick"></span></button>`;
}
function coachSummary(u) {
  const items = coachItems(u), nm = nowM(), req = items.filter(i => !i.opt), pend = req.filter(i => !itemDone(i, u));
  const late = pend.filter(i => toMin(i.t) < nm), next = late[0] || pend[0];
  return {items, nm, req, pend, late, next, done:req.length - pend.length};
}

// ---------- Reminders (best effort, only while app is open) ----------
const fired = {};
setInterval(() => {
  if (!S.notif || !('Notification' in window) || Notification.permission !== 'granted') return;
  const now = new Date(), hm = pad(now.getHours()) + ':' + pad(now.getMinutes()), u = S.user;
  for (const i of coachItems(u)) {
    const k = D() + i.id + u;
    if (i.t === hm && !fired[k] && !itemDone(i, u)) {
      fired[k] = 1;
      new Notification(`${i.title} — ${NAMES[u]}`, {body:i.what, icon:'icons/icon-192.png'});
    }
  }
}, 20000);

// ---------- Views ----------
const bar = (v, m) => `<div class="meter"><i style="width:${Math.min(100, 100 * v / m)}%"></i></div>`;

function recCard(u) {
  const d = nest(S.rec, D(), u), n = RECOVERY.filter(r => d[r.id]).length;
  return `<section id="recCard" class="card glass span2"><div class="row"><h3>Bowfield recovery circuit</h3><span class="chip">${n}/${RECOVERY.length}</span></div>
  ${RECOVERY.map(r => `<button class="item ${d[r.id] ? 'done' : ''}" data-a="rec" data-v="${r.id}">
    <span class="tick"></span><span class="grow"><b>${r.n}</b>${r.rec ? ' <em class="tag">Recommended for recovery & cardio boost</em>' : ''}<small>${r.d}</small></span></button>`).join('')}
  </section>`;
}

function suppRow(id, u) {
  const done = isDone(id, u), t = S.times[id];
  return `<button class="item ${done ? 'done' : ''}" data-a="supp" data-v="${id}" data-u="${u}">
    <span class="tick"></span><span class="grow"><b>${SUPP[id].n}</b><small>${doseText(id, u)} · ${SUPP[id].when}</small></span><span class="time">${t}</span></button>`;
}

function shopBanner() {
  const wd = new Date().getDay(), sd = S.sched.shopDay;
  if (sd !== wd && sd !== (wd + 1) % 7) return '';
  const left = SHOP.reduce((n, s) => n + s.cats.reduce((m, c) => m + c.items.filter(i => !S.shop[i.id]).length, 0), 0);
  return `<section class="card alert span2"><b>${sd === wd ? 'SHOP TODAY' : 'SHOP TOMORROW'}</b><span>${sd === wd ? 'Tesco and M&S. No excuses.' : 'Plan your route tonight: Tesco and M&S.'} ${left} items still on the list.</span><button class="btn" data-a="tosh">Open shopping list</button></section>`;
}
function nextCard(cs, u) {
  if (!cs.next) return `<section class="card glass span2 hero on"><div class="grow"><div class="eyebrow">Coach</div><h2>All done. Good.</h2><p>${NAMES[u]}, every order is complete today. Sleep well.</p></div></section>`;
  const n = cs.next, diff = toMin(n.t) - cs.nm;
  const when = diff < 0 ? `OVERDUE by ${-diff >= 60 ? Math.floor(-diff / 60) + 'h ' + (-diff % 60) + 'm' : -diff + ' min'}. Do it now.` : diff === 0 ? 'NOW.' : `In ${diff >= 60 ? Math.floor(diff / 60) + 'h ' + (diff % 60) + 'm' : diff + ' min'}.`;
  return `<section class="card glass span2 coach ${diff < 0 ? 'late' : ''}"><div class="eyebrow">${NAMES[u]} · next order · ${n.t}</div><h2>${n.title}</h2><p>${n.what}</p><div class="when">${when}</div>${cs.late.length > 1 ? `<p class="sm coral">${cs.late.length} orders overdue. Catch up.</p>` : ''}</section>`;
}
function settingsCard() {
  const P = S.sched, days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return `<section class="card glass span2"><h3>Coach settings</h3>
    <div class="srow"><span>Plan starts</span><input type="date" data-s="start" value="${P.start}"></div>
    <div class="srow"><span>Wake up</span><input type="time" data-s="wake" value="${P.wake}"></div>
    <div class="srow"><span>Gym start</span><input type="time" data-s="gym" value="${P.gym}"></div>
    <div class="srow"><span>Dinner (rest days)</span><input type="time" data-s="dinner" value="${P.dinner}"></div>
    <div class="srow"><span>Lights out</span><input type="time" data-s="bed" value="${P.bed}"></div>
    <div class="srow"><span>Quick lunches (bar + chicken)</span><select data-s="quick"><option value="0" ${!P.quick ? 'selected' : ''}>Off: wraps/sandwiches</option><option value="1" ${P.quick ? 'selected' : ''}>On: no-prep lunch</option></select></div>
    <div class="srow"><span>Shop day</span><select data-s="shopDay">${days.map((d, i) => `<option value="${i}" ${P.shopDay === i ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
    <p class="sm dim">Breakfast, lunch and pre-workout times follow your Supps tab times. You’ll get a shop reminder the day before and on the day.</p></section>`;
}

function vPre() {
  const u = S.user, k = u === 'paul' ? 'p' : 'r', days = diffDays(D(), S.sched.start), dm = dayMeals(S.sched.start);
  const left = SHOP.reduce((n, s) => n + s.cats.reduce((m, c) => m + c.items.filter(i => !S.shop[i.id]).length, 0), 0);
  const meal = m => `<div class="item static"><span class="grow"><b>${m.slot}: ${m.n}</b><small>${m[k]}</small><ol class="steps">${(m.steps || []).map(x => `<li>${x}</li>`).join('')}</ol></span></div>`;
  return `<div class="grid">
  <section class="card glass coach span2"><div class="eyebrow">${NAMES[u]} · PR & Prep starts ${pretty(S.sched.start)}</div><h2>${days === 1 ? 'Starts tomorrow' : 'Starts in ' + days + ' days'}</h2>
    <p>${days === 1 ? 'Today: food shop. Tonight: freeze, portion and prep.' : 'Get the shopping done and get ready.'}</p></section>
  <section class="card alert span2"><b>${left ? 'SHOP: ' + left + ' ITEMS LEFT' : 'SHOP DONE'}</b><span>Tesco and M&S. Tick items as they go in the trolley.</span><button class="btn" data-a="tosh">Open shopping list</button></section>
  <section class="card glass span2"><h3>When you get home</h3>
    <div class="item static"><span class="grow"><b>Freeze</b><small>Tesco chicken: 3 bags for Day 3, 4 and 5 (370 g, 400 g, 400 g). Spare buns, half the bread loaf, and any sliced chicken packs for Days 4–5 if the pack says freezable.</small></span></div>
    <div class="item static"><span class="grow"><b>Fridge</b><small>Day 1 chicken, burgers, yoghurt, milk, sliced chicken for Days 1–3, salad.</small></span></div></section>
  <section class="card glass span2"><h3>Tonight: prep tomorrow</h3>${meal(dm.b)}${meal(dm.l)}${meal(dm.s)}</section>
  <section class="card glass span2"><h3>Tomorrow’s first orders</h3><p class="sm">07:00 water, then breakfast, creatine at ${S.times.creatine}. Dinner tomorrow is Night 1: Air-Fryer Chicken &amp; Wedges, so defrost nothing — it’s fresh.</p></section>
  ${settingsCard()}</div>`;
}

function vToday() {
  if (D() < S.sched.start) return vPre();
  const u = S.user, g = going(u), sg = suggest(u), type = getType(u), tg = TARGETS[u][g ? 'gym' : 'rest'];
  const cs = coachSummary(u), low = lowIds(), h = hist(u), last = h.find(x => x.date !== D());
  const wk = h.filter(x => weekKey(x.date) === weekKey(D())).length;
  const alerts = low.length ? `<section class="card alert span2"><b>Low stock</b><span>${low.map(id => `${SUPP[id].n.replace('Impact ', '').replace('Essential ', '')} (${S.stock[id]} ${SUPP[id].unit})`).join(' · ')}</span></section>` : '';
  return `<div class="grid">
  <section class="card glass hero span2 ${g ? 'on' : ''}">
    <div class="grow"><div class="eyebrow">${NAMES[u]} · ${pretty(D())}</div><h2>Going to The Bowfield today</h2>
    <p>${g ? 'Session unlocked. Pre-workout and whey are on today’s list.' : 'Rest day. Pre-workout hidden — creatine & omega-3 still on.'}</p></div>
    <button class="switch ${g ? 'on' : ''}" data-a="going" aria-label="Toggle gym today"><i></i></button>
  </section>
  ${alerts}
  ${shopBanner()}
  ${nextCard(cs, u)}
  ${g ? (() => { const st = (S.sets[D()] || {})[u] || {}, n = Object.values(st).reduce((x, a) => x + (Array.isArray(a) ? a.filter(Boolean).length : 0), 0);
    return `<section class="card glass span2">
    <div class="eyebrow">Today’s session · ${type[0].toUpperCase() + type.slice(1)}${n ? ' · ' + n + ' sets logged' : ''}</div>
    <h2>Well done on going to the gym today, ${NAMES[u]} 💪</h2>
    <p class="sm"><b>Why it matters:</b> ${WHY[Math.round(parse(D()) / 864e5) % WHY.length]}</p>
    <button class="btn" data-a="opengym">Open workout →</button></section>`; })()
  : `<section class="card glass">
    <div class="eyebrow">Next suggestion</div>
    <div class="big coral">${type[0].toUpperCase() + type.slice(1)}</div>
    <p class="sm">${sg.why}</p>
    <button class="btn ghost" data-a="going">Log gym session</button>
  </section>`}
  <section class="card glass">
    <div class="eyebrow">Gym streak</div>
    <div class="big">${streak(u)}<small> wk</small></div>
    <p class="sm">${wk} this week · ${last ? 'last ' + pretty(last.date) : (g ? 'first session today' : 'no sessions yet')}</p>
  </section>
  <section class="card glass span2">
    <div class="row"><h3>${g ? 'Gym day' : 'Rest day'} guidance</h3><span class="chip">${tg.kcal} kcal</span></div>
    <div class="macros"><div><b>${tg.p}g</b><small>Protein</small></div><div><b>${tg.c}g</b><small>Carbs</small></div><div><b>${tg.f}g</b><small>Fat</small></div></div>
    <p class="sm">${g ? 'Extra carbs around training.' : 'About 60 g fewer carbs than a gym day. Prioritise M&S/Tesco chicken over whey.'} Estimates only.</p>
  </section>
  <section class="card glass span2"><div class="row"><h3>Today’s orders</h3><span class="chip">${cs.done}/${cs.req.length}</span></div>
    ${cs.items.map(i => orderRow(i, u, cs.nm, cs.next && cs.next.id)).join('')}
    ${g ? '' : '<p class="sm dim">Rest day: no pre-workout or whey. Chicken first.</p>'}
  </section>
  ${g ? recCard(u) : ''}
  ${settingsCard()}
  </div>`;
}

function vGym() {
  const u = S.user, g = going(u), type = getType(u), sg = suggest(u).type, plan = PLANS[u][type], d = D();
  const sets = nest(S.sets, d, u), w = nest(S.w, u);
  let total = 0, done = 0;
  const ex = plan.map(id => {
    const e = LIB[id], arr = sets[id] || [];
    total += e.s; done += arr.filter(Boolean).length;
    const last = w[id];
    if (CARDIO.includes(id)) {
      const c = ((S.cardio[d] || {})[u]) || {}, sp = speed(c), prev = lastCardio(u, d);
      return `<section class="card glass ex ${arr[0] ? 'done' : ''}">
      <div class="row"><b class="grow">Treadmill</b><span class="chip" data-sp ${sp ? '' : 'hidden'}>${sp} km/h avg</span></div>
      <div class="srow"><span>Time (min)</span><input type="number" inputmode="decimal" step="0.5" min="0" max="300" placeholder="min" value="${c.min ?? ''}" data-c="min" data-v="${id}" style="width:110px" ${g ? '' : 'disabled'}></div>
      <div class="srow"><span>Distance (km)</span><input type="number" inputmode="decimal" step="0.01" min="0" max="50" placeholder="km" value="${c.km ?? ''}" data-c="km" data-v="${id}" style="width:110px" ${g ? '' : 'disabled'}></div>
      ${prev ? `<small class="dim">Last time: ${cardioText(prev.c)} · ${pretty(prev.d)}</small>` : ''}
    </section>`;
    }
    return `<section class="card glass ex ${arr.filter(Boolean).length === e.s ? 'done' : ''}">
      <div class="row"><div class="grow"><b>${e.n}</b><small>${e.s} × ${e.r}${e.rest ? ' · rest ' + e.rest + 's' : ''}</small></div>
      ${e.nw ? '' : `<label class="wt"><input type="number" inputmode="decimal" step="0.5" min="0" placeholder="kg" value="${last ? last.kg : ''}" data-w="${id}" ${g ? '' : 'disabled'}><span>kg</span></label>`}</div>
      <div class="sets">${Array.from({length:e.s}, (_, i) => `<button class="set ${arr[i] ? 'on' : ''}" data-a="set" data-v="${id}" data-i="${i}" ${g ? '' : 'disabled'}>${e.nw && e.s === 1 ? '✓' : i + 1}</button>`).join('')}</div>
      ${e.t ? `<small class="tip">${e.t}</small>` : ''}
      ${last && !e.nw ? `<small class="dim">Last logged: ${last.kg} kg · ${pretty(last.date)}</small>` : ''}
    </section>`;
  }).join('');
  return `<div class="grid">
  <section class="card glass span2"><div class="seg full">${TYPES.map(t => `<button class="${t === type ? 'on' : ''}" data-a="type" data-v="${t}">${t[0].toUpperCase() + t.slice(1)}${t === sg ? '<i class="dot"></i>' : ''}</button>`).join('')}</div>
    <p class="sm">${FOCUS[u][type]}</p><p class="sm dim"><i class="dot"></i> = suggested next</p></section>
  ${g ? '' : `<section class="card alert span2"><b>Workout locked</b><span>Toggle “Going to The Bowfield” to unlock and log today.</span><button class="btn" data-a="going">Unlock session</button></section>`}
  <section class="card glass span2"><div class="row"><h3>${NAMES[u]} · ${type} session</h3><span class="chip">${done}/${total} sets</span></div>${bar(done, total)}
    <div class="chips">${[60, 90, 120].map(s => `<button class="chip btnchip" data-a="rest" data-v="${s}">Rest ${s}s</button>`).join('')}</div></section>
  </div><div class="stack">${ex}</div>
  <div class="grid">${recCard(u).replace('span2', 'span2' + (g ? '' : ' lockd'))}</div>`;
}

function planCard() {
  const next = S.plan.findIndex((_, i) => !S.cooked[i]);
  const nm = id => MEALS.find(m => m.id === id).n;
  return `<section class="card glass"><div class="row"><h3>Ryan’s dinner plan</h3><span class="chip">${Object.values(S.cooked).filter(Boolean).length}/${S.plan.length} cooked</span></div>
  <p class="sm">Five dinners a week, in any order. No fixed days: do the next uncooked one when you’re home. Tap the meal to swap it.</p>
  ${S.plan.map((id, i) => `<div class="item ${S.cooked[i] ? 'done' : ''}"><button class="tick" data-a="cooked" data-v="${i}" aria-label="Cooked"></button>
    <button class="grow" data-a="swap" data-v="${i}"><b>Night ${i + 1}: ${nm(id)}</b>${i === next ? ' <em class="tag">Next up</em>' : ''}<small>${MEALS.find(m => m.id === id).batch.replace('Cook for two: ', '')}</small></button></div>`).join('')}
  <p class="sm dim">Sunday shortcut: marinate the tikka chicken and shape the burger patties in one go, then store them in the fridge. Shopping list is sized for these five nights.</p></section>`;
}

function shopKey() {
  const wk = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], sd = S.sched.shopDay;
  return `<section class="card glass"><div class="eyebrow">Day key (shop day: ${wk[sd]})</div><p class="sm">${[1, 2, 3, 4, 5, 6, 7].map(n => `<b>Day ${n}</b> = ${wk[(sd + n) % 7]}`).join(' · ')}</p>
  <p class="sm dim">Dinner nights run in order on Days 1–5 (see Ryan’s plan). Eat fresh items first and freeze anything you won’t reach before its date.</p></section>`;
}

function vFood() {
  const ft = S.foodTab;
  const tabs = `<div class="seg full">${[['meals', 'Meals'], ['shop', 'Shopping'], ['treats', 'Treats']].map(([k, l]) => `<button class="${ft === k ? 'on' : ''}" data-a="foodtab" data-v="${k}">${l}</button>`).join('')}</div>`;
  let body = '';
  if (ft === 'meals') {
    const card = m => `
    <button class="card glass meal ${S.prep[m.id] ? 'done' : ''}" data-a="prep" data-v="${m.id}">
      <div class="row"><span class="tag">${m.slot}</span><span class="tick"></span></div>
      <b>${m.n}</b><small>${m.how}</small><p class="sm">${m.d}</p>
      ${m.batch ? `<p class="sm coral">${m.batch}</p>` : ''}${m.steps ? `<p class="sm"><b>How to make it</b></p><ol class="steps">${m.steps.map(s => `<li>${s}</li>`).join('')}</ol>` : ''}
      <div class="split"><div><em>Paul’s plate</em>${m.p}</div><div><em>Ryan’s plate</em>${m.r}</div></div></button>`;
    const day = MEALS.filter(m => m.slot !== 'Dinner'), din = MEALS.filter(m => m.slot === 'Dinner');
    body = `<h3 class="store">At work · zero cook</h3><p class="sm dim">Breakfast, lunch and snacks: nothing to cook, grab and go. Tick when prepped or packed.</p>` + day.map(card).join('') +
      `<h3 class="store">Dinner · Ryan cooks</h3>${planCard()}<p class="sm dim">Same meal for both of you. Cook one batch, then plate by the weights below (cooked weights ≈ 75% of raw for chicken).</p>` + din.map(card).join('') +
      `<button class="btn ghost" data-a="resetprep">Reset week</button>`;
  } else if (ft === 'shop') {
    body = shopKey() + SHOP.map(s => `<h3 class="store">${s.store}</h3>` + s.cats.map(c => `<section class="card glass"><div class="eyebrow">${c.c}</div>` +
      c.items.map(i => `<button class="item ${S.shop[i.id] ? 'done' : ''}" data-a="shop" data-v="${i.id}"><span class="tick"></span>
        <span class="grow"><b>${i.n}</b> <em class="tag">${i.buy}</em><small>Paul: ${i.p}<br>Ryan: ${i.r}</small>${i.for ? `<small class="use"><b>Used for:</b> ${i.for}<br><b>Dates:</b> ${i.keep}</small>` : ''}</span></button>`).join('') + `</section>`).join('')).join('') +
      `<button class="btn ghost" data-a="resetshop">Clear ticks</button>`;
  } else {
    body = `<section class="card glass"><div class="eyebrow">Planned treats</div><p class="sm">Pick one, 2–3× a week, ideally on a gym day after training. Fits inside your calories — no guilt.</p>` +
      TREATS.map(t => `<div class="item static"><span class="grow"><b>${t.n}</b><small>${t.d}</small></span><span class="chip">${t.k}</span></div>`).join('') + `</section>`;
  }
  return `<div class="stack">${tabs}${body}</div>`;
}

function vSupps() {
  const d = D(), notif = S.notif && 'Notification' in window && Notification.permission === 'granted';
  const cards = Object.keys(SUPP).map(id => {
    const s = SUPP[id], st = S.stock[id], isLow = st <= s.low;
    return `<section class="card glass ${isLow ? 'lowc' : ''}">
    <div class="row"><div class="grow"><b>${s.n}</b><small>${s.sub}</small></div><label class="wt"><input type="time" data-t="${id}" value="${S.times[id]}"></label></div>
    <p class="sm">${s.dose ? s.dose + ' · ' : ''}${s.when}</p>
    <div class="stock"><button class="rnd" data-a="stock" data-v="${id}" data-d="-1">−</button>
      <button class="stocknum" data-a="stockset" data-v="${id}"><b>${st}</b><small>${s.unit} left · ~${daysLeft(id)} days</small></button>
      <button class="rnd" data-a="stock" data-v="${id}" data-d="1">+</button></div>
    ${bar(st, s.total)}${isLow ? '<p class="sm coral">Low stock — reorder soon.</p>' : ''}
    ${id === 'omega' ? `<div class="row sm">${['paul', 'ryan'].map(u => `<span>${NAMES[u]}: <span class="seg mini">${[1, 2].map(n => `<button class="${S.dose[u] === n ? 'on' : ''}" data-a="dose" data-u="${u}" data-v="${n}">${n}</button>`).join('')}</span></span>`).join('')}</div>` : ''}
    <div class="who">${['paul', 'ryan'].map(u => {
      const off = s.gym && !going(u);
      return `<button class="whoi ${isDone(id, u) ? 'done' : ''}" data-a="supp" data-v="${id}" data-u="${u}" ${off ? 'disabled' : ''}><span class="tick"></span>${NAMES[u]}${off ? '<small>rest day</small>' : ''}</button>`;
    }).join('')}</div></section>`;
  }).join('');
  return `<div class="stack">
  <p class="sm dim">Check-offs are for today (${pretty(d)}) and update stock automatically. Shared tubs.</p>${cards}
  <section class="card glass"><div class="row"><h3>Reminders</h3><button class="switch ${notif ? 'on' : ''}" data-a="notif"><i></i></button></div>
    <p class="sm dim">Alerts fire at the times above while the app is open. iPhone web apps can’t send background alerts — use the times as a guide or add phone alarms.</p></section>
  <section class="card glass"><h3>Backup</h3><div class="chips">
    <button class="chip btnchip" data-a="export">Copy data</button><button class="chip btnchip" data-a="import">Paste data</button><button class="chip btnchip" data-a="reset">Reset all</button></div>
    <p class="sm dim">Data lives on this phone only. Use this to move it to another device.</p></section></div>`;
}

function bwCard(u) {
  const log = (S.bw[u] = S.bw[u] || {}), ds = Object.keys(log).sort(), pts = ds.map(d => ({d, kg:log[d]}));
  const first = pts[0], last = pts[pts.length - 1], f1 = n => (Math.round(n * 10) / 10).toFixed(1);
  let chart = '';
  if (pts.length) {
    const W = 320, H = 170, L = 38, R = 12, T = 14, B = 26, t0 = parse(first.d), t1 = parse(last.d), span = Math.max(t1 - t0, 1);
    let lo = Math.min(...pts.map(p => p.kg)), hi = Math.max(...pts.map(p => p.kg)); const pad = Math.max(1, (hi - lo) * .15); lo = Math.floor(lo - pad); hi = Math.ceil(hi + pad);
    const X = p => pts.length === 1 ? L + (W - L - R) / 2 : L + (parse(p.d) - t0) / span * (W - L - R), Y = kg => T + (hi - kg) / (hi - lo) * (H - T - B);
    const grid = [hi, (hi + lo) / 2, lo].map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(255,255,255,.1)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="rgba(244,244,247,.55)">${f1(v)}</text>`).join('');
    const line = pts.length > 1 ? `<polyline points="${pts.map(p => X(p) + ',' + Y(p.kg)).join(' ')}" fill="none" stroke="#ff5a63" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>` : '';
    const dots = pts.map((p, i) => `<circle cx="${X(p)}" cy="${Y(p.kg)}" r="${i === pts.length - 1 ? 5 : 3.5}" fill="${i === pts.length - 1 ? '#ff5a63' : '#ff8a7a'}"/>`).join('');
    const sd = d => { const x = new Date(parse(d)); return x.getDate() + ' ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][x.getMonth()]; };
    const xl = `<text x="${L}" y="${H - 6}" font-size="11" fill="rgba(244,244,247,.55)">${sd(first.d)}</text>` + (pts.length > 1 ? `<text x="${W - R}" y="${H - 6}" text-anchor="end" font-size="11" fill="rgba(244,244,247,.55)">${sd(last.d)}</text>` : '');
    chart = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Bodyweight over time" style="margin-top:10px">${grid}${line}${dots}${xl}</svg>`;
  }
  const ch = pts.length > 1 ? last.kg - first.kg : 0, wks = pts.length > 1 ? diffDays(first.d, last.d) / 7 : 0;
  const stats = pts.length > 1 ? `<div class="hrow"><span>Start · ${pretty(first.d)}</span><b>${f1(first.kg)} kg</b></div><div class="hrow"><span>Latest · ${pretty(last.d)}</span><b>${f1(last.kg)} kg</b></div><div class="hrow"><span>Total change</span><b>${ch > 0 ? '+' : ''}${f1(ch)} kg</b></div>${wks >= 1 ? `<div class="hrow"><span>Average per week</span><b>${ch / wks > 0 ? '+' : ''}${f1(ch / wks)} kg</b></div>` : ''}` : '';
  const recent = pts.slice(-6).reverse().map(p => `<div class="hrow"><span>${pretty(p.d)}</span><b>${f1(p.kg)} kg <button class="chip" data-a="bwdel" data-v="${p.d}" aria-label="Delete ${p.d}">✕</button></b></div>`).join('');
  return `<section class="card glass"><div class="row"><h3>Bodyweight</h3><span class="chip">${NAMES[u]}</span></div>
    <div class="srow"><span>Weigh-in date</span><input type="date" id="bwDate" value="${D()}" max="${D()}"></div>
    <div class="srow"><span>Weight (kg)</span><input type="number" inputmode="decimal" step="0.1" min="30" max="250" id="bwKg" placeholder="${last ? f1(last.kg) : 'e.g. 98'}" style="width:110px"></div>
    <button class="btn" data-a="bwsave">Save weigh-in</button>
    ${pts.length ? chart : '<p class="sm dim" style="margin-top:10px">No weigh-ins yet. Add today’s and the graph starts here.</p>'}
    ${pts.length === 1 ? '<p class="sm dim">Add your next weigh-in and the line starts.</p>' : ''}
    ${stats}
    ${recent ? '<details><summary class="sm">Recent weigh-ins</summary>' + recent + '</details>' : ''}
    <p class="sm dim">Every weigh-in is kept on this phone, with no time limit. Weigh in once a week, same day, first thing in the morning. Daily weight jumps around by 1–2 kg with water and food, so the weekly line is what matters.</p></section>`;
}

function stepsCard(u) {
  const L = Object.keys(S.steps || {}).filter(d => S.steps[d][u]).sort().map(d => ({d, n:S.steps[d][u]}));
  if (!L.length) return '';
  const f = n => n.toLocaleString('en-GB'), wk = L.filter(x => diffDays(x.d, D()) < 7), avg = Math.round(wk.reduce((a, x) => a + x.n, 0) / Math.max(wk.length, 1));
  const best = L.slice().sort((a, b) => b.n - a.n)[0], hit = L.filter(x => x.n >= STEP_GOAL).length;
  return `<section class="card glass"><div class="row"><h3>Steps</h3><span class="chip">${NAMES[u]}</span></div>
    ${wk.length ? `<div class="hrow"><span>Last 7 days average</span><b>${f(avg)}</b></div>` : ''}
    <div class="hrow"><span>Days at 8,000+</span><b>${hit} of ${L.length}</b></div>
    <div class="hrow"><span>Best day<small>${pretty(best.d)}</small></span><b>${f(best.n)}</b></div>
    <details><summary class="sm">Recent days</summary>${L.slice(-10).reverse().map(x => `<div class="hrow"><span>${pretty(x.d)}</span><b>${f(x.n)}${x.n >= STEP_GOAL ? ' ✓' : ''}</b></div>`).join('')}</details></section>`;
}

function cardioCard(u) {
  const L = cardioLog(u);
  if (!L.length) return '';
  const km = L.reduce((a, x) => a + (x.c.km || 0), 0), min = L.reduce((a, x) => a + (x.c.min || 0), 0);
  const far = L.filter(x => x.c.km).sort((a, b) => b.c.km - a.c.km)[0], fast = L.filter(x => speed(x.c)).sort((a, b) => speed(b.c) - speed(a.c))[0];
  return `<section class="card glass"><div class="row"><h3>Treadmill</h3><span class="chip">${NAMES[u]}</span></div>
    <div class="hrow"><span>Sessions</span><b>${L.length}</b></div>
    <div class="hrow"><span>Total</span><b>${Math.round(km * 10) / 10} km · ${Math.round(min)} min</b></div>
    ${far ? `<div class="hrow"><span>Longest<small>${pretty(far.d)}</small></span><b>${far.c.km} km</b></div>` : ''}
    ${fast ? `<div class="hrow"><span>Fastest average<small>${pretty(fast.d)}</small></span><b>${speed(fast.c)} km/h</b></div>` : ''}
    <details><summary class="sm">Recent treadmill sessions</summary>${L.slice(-8).reverse().map(x => `<div class="hrow"><span>${pretty(x.d)}</span><b>${cardioText(x.c)}</b></div>`).join('')}</details></section>`;
}

function vHist() {
  const u = S.user, h = hist(u), cnt = {upper:0, lower:0, both:0};
  h.forEach(x => cnt[x.type] = (cnt[x.type] || 0) + 1);
  const month = D().slice(0, 7), pr = {};
  const add = (id, kg, date) => { if (!pr[id] || kg > pr[id].kg) pr[id] = {kg, date}; };
  for (const d in S.wlog) if (S.wlog[d][u]) for (const id in S.wlog[d][u]) add(id, S.wlog[d][u][id], d);
  for (const id in (S.w[u] || {})) add(id, S.w[u][id].kg, S.w[u][id].date);
  const prs = Object.keys(pr).filter(id => LIB[id]).sort((a, b) => pr[b].kg - pr[a].kg).slice(0, 8);
  const sess = h.map(x => {
    const sets = (S.sets[x.date] || {})[u] || {}, wl = (S.wlog[x.date] || {})[u] || {};
    const ids = Object.keys(sets).filter(id => LIB[id] && !CARDIO.includes(id) && sets[id].some(Boolean));
    const n = ids.reduce((a, id) => a + sets[id].filter(Boolean).length, 0);
    const rec = Object.values((S.rec[x.date] || {})[u] || {}).filter(Boolean).length;
    const cd = ((S.cardio[x.date] || {})[u]);
    return `<details class="card glass"><summary><div class="grow"><b>${pretty(x.date)}</b><small>${n} sets · recovery ${rec}/${RECOVERY.length}</small></div><span class="chip">${x.type[0].toUpperCase() + x.type.slice(1)}</span></summary>
      ${cd && (cd.min || cd.km) ? `<div class="hrow"><span>Treadmill</span><b>${cardioText(cd)}</b></div>` : ''}
      ${ids.length ? ids.map(id => `<div class="hrow"><span>${LIB[id].n}</span><b>${sets[id].filter(Boolean).length}/${LIB[id].s}${wl[id] ? ' · ' + wl[id] + ' kg' : ''}</b></div>`).join('') : '<p class="sm dim">No sets logged for this session.</p>'}
    </details>`;
  }).join('');
  return `<div class="stack">${bwCard(u)}${stepsCard(u)}${cardioCard(u)}<div class="grid">
    <section class="card glass"><div class="eyebrow">Total sessions</div><div class="big">${h.length}</div><p class="sm">${h.filter(x => x.date.startsWith(month)).length} this month</p></section>
    <section class="card glass"><div class="eyebrow">By type</div><p class="sm" style="margin-top:6px">Upper ${cnt.upper}<br>Lower ${cnt.lower}<br>Both ${cnt.both}</p></section></div>
    ${prs.length ? `<section class="card glass"><div class="row"><h3>Heaviest logged</h3><span class="chip">${NAMES[u]}</span></div>${prs.map(id => `<div class="hrow"><span>${LIB[id].n}<small>${pretty(pr[id].date)}</small></span><b>${pr[id].kg} kg</b></div>`).join('')}</section>` : ''}
    <h3 class="store">Sessions</h3>${sess || '<section class="card glass"><p class="sm">No sessions yet. Toggle “Going to The Bowfield” on the Today tab to start your history.</p></section>'}</div>`;
}

function render() {
  $('#date').textContent = pretty(D());
  $('#view').innerHTML = ({today:vToday, gym:vGym, food:vFood, supps:vSupps, hist:vHist})[S.tab]();
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === S.tab));
  document.querySelectorAll('#userSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === S.user));
}

// ---------- Events ----------
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  const a = b.dataset.a, v = b.dataset.v, u = b.dataset.u || S.user;
  switch (a) {
    case 'tab': S.tab = v; window.scrollTo(0, 0); break;
    case 'opengym': S.tab = 'gym'; window.scrollTo(0, 0); break;
    case 'user': S.user = v; break;
    case 'going': setGoing(!going()); return;
    case 'type': S.sel[S.user] = {date:D(), type:v}; if (going()) S.gym[D()][S.user].type = v; break;
    case 'supp': toggleSupp(v, u); break;
    case 'coach': {
      const c = nest(S.coach, D(), u); c[v] = !c[v];
      if (v === 'dinner') { const dd = nest(S.coach, D()); const any = ['paul', 'ryan'].some(x => dd[x] && dd[x].dinner); if (dd.dinnerIdx !== undefined) S.cooked[dd.dinnerIdx] = any; }
      break;
    }
    case 'torec': { const el = document.getElementById('recCard'); if (el) el.scrollIntoView({behavior:'smooth', block:'center'}); return; }
    case 'bwsave': { const kg = parseFloat($('#bwKg').value), d = $('#bwDate').value || D();
      if (isNaN(kg) || kg < 30 || kg > 250) { alert('Enter your weight in kg, e.g. 97.4'); return; }
      nest(S.bw, u)[d] = Math.round(kg * 10) / 10; break; }
    case 'bwdel': if (!confirm('Delete the weigh-in for ' + pretty(v) + '?')) return; delete nest(S.bw, u)[v]; break;
    case 'tosh': S.tab = 'food'; S.foodTab = 'shop'; window.scrollTo(0, 0); break;
    case 'rec': { const r = nest(S.rec, D(), S.user); r[v] = !r[v]; break; }
    case 'set': {
      const arr = nest(S.sets, D(), S.user)[v] ||= [], i = +b.dataset.i;
      arr[i] = !arr[i];
      if (arr[i]) startRest(LIB[v].rest);
      break;
    }
    case 'rest': startRest(+v); return;
    case 'restadd': if (T.end) { T.end += 15000; T.tot += 15; tick(); } return;
    case 'restskip': T.end = 0; tick(); return;
    case 'foodtab': S.foodTab = v; break;
    case 'prep': S.prep[v] = !S.prep[v]; break;
    case 'shop': S.shop[v] = !S.shop[v]; break;
    case 'cooked': S.cooked[v] = !S.cooked[v]; break;
    case 'swap': { const ds = MEALS.filter(m => m.slot === 'Dinner').map(m => m.id); S.plan[+v] = ds[(ds.indexOf(S.plan[+v]) + 1) % ds.length]; break; }
    case 'resetprep': S.prep = {}; S.cooked = {}; break;
    case 'resetshop': S.shop = {}; break;
    case 'stock': S.stock[v] = Math.max(0, S.stock[v] + +b.dataset.d); break;
    case 'stockset': { const n = prompt(`${SUPP[v].n}: ${SUPP[v].unit} remaining`, S.stock[v]); if (n !== null && !isNaN(+n) && n !== '') S.stock[v] = Math.max(0, Math.round(+n)); break; }
    case 'dose': S.dose[u] = +v; break;
    case 'notif':
      if (S.notif) S.notif = false;
      else if ('Notification' in window) S.notif = (await Notification.requestPermission()) === 'granted';
      else alert('Notifications aren’t supported here.');
      break;
    case 'export': try { await navigator.clipboard.writeText(JSON.stringify(S)); alert('Copied to clipboard.'); } catch (x) { prompt('Copy this:', JSON.stringify(S)); } return;
    case 'import': { const t = prompt('Paste exported data (replaces current data):'); if (t) { try { localStorage.setItem(KEY, JSON.stringify(JSON.parse(t))); S = load(); } catch (x) { alert('That didn’t look like valid data.'); return; } } break; }
    case 'reset': if (confirm('Erase ALL data on this phone?')) S = DEF(); else return; break;
  }
  save(); render();
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.w) {
    const v = parseFloat(t.value);
    const w = nest(S.w, S.user);
    if (isNaN(v)) { delete w[t.dataset.w]; delete nest(S.wlog, D(), S.user)[t.dataset.w]; } else { w[t.dataset.w] = {kg:v, date:D()}; nest(S.wlog, D(), S.user)[t.dataset.w] = v; }
    save();
  } else if (t.dataset.s) { S.sched[t.dataset.s] = (t.dataset.s === 'shopDay' || t.dataset.s === 'quick') ? +t.value : (t.value || S.sched[t.dataset.s]);
    if (t.dataset.s === 'gym' && t.value) { S.times.pre = addM(t.value, -25); S.times.whey = addM(t.value, 60); }
    save(); render();
  } else if (t.dataset.st) {
    const v = parseInt(t.value, 10), o = nest(S.steps, D());
    if (isNaN(v) || v <= 0) delete o[t.dataset.st]; else o[t.dataset.st] = Math.min(v, 100000);
    save(); render();
  } else if (t.dataset.c) {
    const c = nest(S.cardio, D(), S.user), v = parseFloat(t.value);
    if (isNaN(v) || v <= 0) delete c[t.dataset.c]; else c[t.dataset.c] = v;
    nest(S.sets, D(), S.user)[t.dataset.v] = [!!(c.min && c.km)];
    save();
    const card = t.closest('.ex'), sp = speed(c), chip = card && card.querySelector('[data-sp]');
    if (card) card.classList.toggle('done', !!(c.min && c.km));
    if (chip) { chip.hidden = !sp; chip.textContent = sp + ' km/h avg'; }
  } else if (t.dataset.t) { S.times[t.dataset.t] = t.value || S.times[t.dataset.t]; save(); }
});

// refresh at midnight / when app returns to foreground
let lastDay = D();
document.addEventListener('visibilitychange', () => { if (!document.hidden && D() !== lastDay) { lastDay = D(); render(); } });

render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
