/* The last screen before the tasters: Decorate for desserts, Finish for everything else. You pick a tool, then draw on the dish: drag to spread frosting or drizzle,
 * tap to drop a topping. "Do it for me" does the same without drawing, for a keyboard, a controller or tired hands.
 * What the heat does to it is worked out in engine/deco.js. This file only collects strokes and shows them.
 * K is how it talks to kitchen.js: plan() look() rect() say() save() calm() changed() and the drawing tools.
 */
(function () {
"use strict";
const TK = window.TK, D = window.DRAW, SND = window.SND, $ = i => document.getElementById(i), PIP = TK.decoPip, r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
window.DECORATE = K => {
  let tool = 'frosting', icing = 'vanilla', dish = null, place = null, born = [], hist = [], line = null, last = '', tick = 0, warned = {}, picks = false, shelf = 'sweet';
  const base = document.createElement('canvas'), live = document.createElement('canvas'), deco = () => K.plan().deco, coat = () => tool in TK.coats, heat = at => TK.topHeat(K.plan(), at === undefined ? deco().at : at);
  const SOME = { butter: 1, ghee: 1, shiro: 1, salsa: 1, lime: 2, radish: 5, salt: 10, cinsugar: 16, cilantro: 9, onion: 9, chip: 5, flakes: 12, oregano: 12 }; // how many "Add some for me" puts on
  const once = k => { if (warned[k]) return; warned[k] = 1; K.say(PIP[k]); };
  const busy = () => TK.decked(deco()) || K.wraps() > 0;

  // ---- the buttons
  $('icing').innerHTML = Object.keys(TK.coats).map(k => `<button data-t="${k}"><canvas aria-hidden="true"></canvas><span>${TK.coats[k].name}</span></button>`).join('');
  $('flav').innerHTML = Object.keys(TK.icings).map(k => `<button data-c="${k}" aria-label="${TK.icings[k].name}" title="${TK.icings[k].name}"><i style="background:${D.css(D.pop(TK.icings[k].color))}"></i></button>`).join('');
  $('tops').innerHTML = '<button id="tset"></button><button id="tfl"></button>' + Object.keys(TK.toppings).map(k => `<button data-t="${k}"><canvas aria-hidden="true"></canvas><span>${TK.toppings[k].name}</span></button>`).join('') + Object.keys(TK.fillings).map(k => `<button data-f="${k}"><canvas aria-hidden="true"></canvas><span>${TK.fillings[k].name}</span></button>`).join('');
  $('tly').innerHTML = '<svg viewBox="0 0 48 40" aria-hidden="true"><g stroke="#4a2358" stroke-width="2.6" stroke-linejoin="round"><path d="M7 29h34v6q0 2-2 2H9q-2 0-2-2z" fill="#f3c27a"/><path d="M7 15h34v8H7z" fill="#f3c27a"/><path d="M5 23h38v2q0 4-4 4-3 0-4-2-2 5-6 1-3 4-6 0-4 4-7-1-3 3-6 1-5 0-5-3z" fill="#e5487f"/><path d="M7 15q0-5 5-5h24q5 0 5 5 0 4-4 4-3 0-4-2-2 4-6 1-3 4-6 0-4 3-6-1-4 3-6 0-2 1-2-2z" fill="#fff"/><circle cx="24" cy="7" r="4" fill="#e5383b"/></g></svg><b></b>';
  // the toppings come on two shelves, so nobody has to scroll past the gummy bears to find the salt
  let was = 'sweet'; // the shelf to go back to after stacking
  const shelve = k => { if (k !== 'layers') was = k; shelf = k; $('tset').textContent = k === 'layers' ? 'Back to toppings' : k === 'sweet' ? 'See savory' : 'See sweet'; for (const b of document.querySelectorAll('#tops [data-t]')) b.hidden = TK.toppings[b.dataset.t].set !== k; for (const b of document.querySelectorAll('#tops [data-f]')) b.hidden = k !== 'layers'; $('tops').scrollTop = $('tops').scrollLeft = 0; picks = false; pictures(); };
  $('wrap').onclick = () => { const n = tacos(); if (n >= MANY) return K.say(PIP.plenty); mark(); fold((n + 1) * 2); SND.pour('chunk'); touched(); K.say(n ? PIP.taco2 : PIP.taco1); };
  $('tset').onclick = () => { if (shelf === 'sweet' && coat()) tool = K.garnish() || 'salt'; shelve(shelf === 'layers' ? was : shelf === 'sweet' ? 'savory' : 'sweet'); panel(); SND.tap(); };
  $('tly').onclick = () => { if (!TK.stacks(dish)) return K.say(PIP[noStack()]); if ((deco().l || []).length >= TK.mostLayers - 1) return K.say(PIP.full); K.say(PIP.pick); shelve('layers'); panel(); SND.tap(); document.querySelector('#tops [data-f]').focus({ preventScroll: true }); };
  function pictures() { // each button shows the real thing, in the flavor you picked
    for (const b of document.querySelectorAll('#icing button, #tops [data-t]')) {
      const k = b.dataset.t, p = b.firstChild; if (!p.clientWidth || picks && k !== 'dollop' && !(k in TK.coats)) continue; const [g, w, h] = K.fit(p), F = TK.toppings[k], col = TK.icings[icing].color;
      if (!F) { const y = k === 'frosting' ? [.5, .62, .4, .62, .4, .5] : [.2, .85, .15, .85, .15, .8], z = h / (k === 'frosting' ? 4.4 : 3.6), W = w / z / 2 - (k === 'frosting' ? 1.7 : .7); D.dress(g, { form: 'swirl', h: 1, lift: 1, seed: 1, fall: 0, boiledOff: 0, spread: 1, deco: { s: [{ k, color: col, m: 0, p: y.flatMap((v, i) => [-W + 2 * W * i / 5, v * h / z / 11]) }], t: [] } }, w / 2, h, z); continue; }
      const q = h * { candle: .16, cherry: .27, dollop: .3, bits: .36, bear: .3, fish: .25, tree: .4, pillow: .36, berry: .42, drop: .4, specks: .36, pat: .46, gloss: .44, spoonful: .42, leaf: .4, dice: .36, round: .5, wedge: .48, chip: .42 }[F.shape]; if (F.many) { for (let i = 0; i < 6; i++) D.piece(g, { shape: F.shape, color: k === 'salt' ? [176, 190, 226] : F.color, melt: 0, brown: 0, heat: 70 }, i, w / 2 + (i % 3 - 1) * w * .22, h * (i < 3 ? .36 : .68), h * .2, i, h / 13); continue; }
      D.piece(g, { shape: F.shape, color: k === 'dollop' ? col : F.color, melt: 0, brown: 0, heat: 70 }, 0, w / 2, h * { candle: .94, cherry: .66, dollop: .74, bear: .56 }[F.shape] || h / 2, q, 0, h / 13);
    }
    if (shelf === 'layers') for (const b of document.querySelectorAll('#tops [data-f]')) { // a little sandwich of each
      const F = TK.fillings[b.dataset.f], p = b.firstChild; if (!p.clientWidth) continue; const [g, w, h] = K.fit(p), W = Math.min(w * .8, h * 1.7), x = (w - W) / 2, y = h * .5, s = h * .16, col = F.icing ? TK.icings[icing].color : F.color, bar = (yy, hh, r, k) => { g.beginPath(); g.roundRect(x - (k ? W * .04 : 0), yy, W + (k ? W * .08 : 0), hh, r); g.fillStyle = D.css(k || [226, 158, 82]); g.fill(); g.strokeStyle = D.INK; g.lineWidth = 2; g.stroke(); };
      bar(y - s - h * .27, h * .27, h * .07); bar(y + s, h * .27, h * .07); bar(y - s, s * 2, s * .9, D.pop(col)); if (F.bit) for (let i = 0; i < 3; i++) D.piece(g, { shape: F.bit.shape, color: F.bit.color, melt: 0, brown: 0, heat: 70, soft: 0 }, i * 3 + 1, w / 2 + (i - 1) * W * .3, y, h * (F.bit.shape === 'fish' ? .1 : .13), 0, h / 14);
    }
    picks = true;
  }
  // a taco has no layers button. A dish that could have been a cake keeps it, and says what is in the way
  const served = () => !!D.FORMS[dish.form] && dish.form !== 'muffins' || dish.form === 'swirl' || !K.dessert() && !TK.stacks(dish);
  // frosting and flavors come with the sweet shelf. Nobody is offered frosted soup or frosted whipped cream
  const frosts = () => shelf !== 'savory' && !/^(swirl|bowl|mortar)$/.test(dish.form);
  const tacos = () => K.wraps() / 2, MANY = 4;
  function fold(n) { const look = K.wrap(n); dish = { ...look, deco: null }; place = null; last = ''; }
  const noStack = () => dish.form === 'muffins' ? 'noMuffins' : dish.volcano ? 'noFlow' : dish.sheet ? 'noSheet' : dish.form === 'solid' ? 'noRaw' : 'noSoft';
  function panel() {
    const d = deco(), T = Math.round(heat()), ice = T < 60; for (const b of document.querySelectorAll('#icing button, #tops [data-t]')) b.setAttribute('aria-pressed', b.dataset.t === tool); for (const b of $('flav').children) b.setAttribute('aria-pressed', b.dataset.c === icing);
    $('dc').innerHTML = `<i class="th"><u style="height:${Math.max(6, Math.min(100, (T - 20) / 1.6))}%;background:${T > 115 ? '#e5383b' : T > 95 ? '#ff9a2e' : '#4aa8ee'}"></u></i><span><b>${T}°F, ${dish.frost > .3 ? 'frozen' : ice ? 'cold' : T > 115 ? 'hot' : T > 95 ? 'warm' : 'cool'}</b><small>${ice || T < 76 || d.at >= TK.coolest ? T > 95 ? 'Cool as it gets' : shelf === 'sweet' ? 'Ready to frost' : 'Ready to top' : 'Let it cool 30 min'}</small></span>`; $('dc').disabled = ice || T < 76 || d.at >= TK.coolest;
    $('dy').textContent = coat() ? (tool === 'frosting' ? 'Frost it for me' : 'Drizzle it for me') : 'Add some for me'; const can = TK.stacks(dish), L = (d.l || []).length, top = L >= TK.mostLayers - 1; $('tly').hidden = served(); $('tly').setAttribute('aria-disabled', !can || top); $('tly').setAttribute('aria-pressed', shelf === 'layers'); $('tly').lastChild.textContent = top ? `${L + 1} layers` : L ? 'Add a 3rd layer' : 'Add a layer'; $('tfl').hidden = shelf !== 'layers' && !(can && (L || d.flat)); $('tops').classList.toggle('two', !$('tfl').hidden); $('tfl').textContent = d.flat ? 'Tops are trimmed' : 'Trim the tops flat'; $('tfl').setAttribute('aria-pressed', !!d.flat); { const n = tacos(), w = $('wrap'); w.hidden = n < 0; if (n >= 0) { w.innerHTML = `${window.ART.icon('tortilla', 'aria-hidden="true"')}<b>${n < 1 ? 'Fill a tortilla' : n >= MANY ? `${n} tacos` : 'Fill another'}</b>`; w.setAttribute('aria-disabled', n >= MANY); w.classList.toggle('need', n < K.wanted() / 2); } } $('icing').hidden = $('flav').hidden = $('dc').hidden = !frosts(); $('tfl').classList.toggle('need', !!dish.stack && tips(dish.stack)); for (const b of document.querySelectorAll('#tops [data-f]')) b.setAttribute('aria-disabled', top); $('du').disabled = !hist.length; $('dw').disabled = !busy();
  }
  $('icing').onclick = $('tops').onclick = e => { const f = e.target.closest('[data-f]'); if (f) return f.getAttribute('aria-disabled') === 'true' ? K.say(PIP.full) : heapOn(f.dataset.f); if (e.target.closest('#tfl')) return trim(); const b = e.target.closest('[data-t]'); if (!b) return; tool = b.dataset.t; panel(); };
  $('flav').onclick = e => { const b = e.target.closest('button'); if (!b) return; icing = b.dataset.c; if (!coat() && tool !== 'dollop') tool = 'frosting'; pictures(); panel(); };
  $('dc').onclick = () => { const d = deco(); d.at = Math.min(TK.coolest, d.at + TK.coolStep); SND.wash(); const T = heat(); touched(); const S = dish.stack; K.say(leans(S) && tips(S) ? PIP.stillTops : leans(S) && S.warm > .1 ? PIP.stillSlid : T < 96 ? PIP.cool : PIP.cooler); if ($('dc').disabled) $('dy').focus({ preventScroll: true }); };
  $('du').onclick = () => { const { w, ...h } = hist.pop() || {}; if (!h.s) return; const d = deco(); if (w >= 0 && w !== K.wraps()) fold(w); const high = (d.l || []).length !== h.l.length || d.flat !== h.flat; Object.assign(d, h); born = d.s.map(() => -9); SND.back(); if (high) pile(); touched(); if (!hist.length) $('dy').focus({ preventScroll: true }); };
  $('dw').onclick = () => { const d = deco(); const one = !(d.l || []).length && !d.flat; d.s = []; d.t = []; d.l = []; d.flat = 0; born = []; hist = []; warned = {}; if (K.wraps() > 0) fold(0); if (!one) pile(); SND.wash(); touched(); K.say(PIP.wipe); $('dy').focus({ preventScroll: true }); };
  function touched() { last = ''; panel(); K.changed(); }

  // ---- putting things on
  const mark = () => { const d = deco(); hist.push({ s: d.s.slice(), t: d.t.slice(), l: (d.l || []).slice(), flat: d.flat ? 1 : 0, w: K.wraps() }); if (hist.length > 80) hist.shift(); };
  // ---- stacking. The same cake again, on top of a filling. What was on the old top is now under the new layer
  let fall = null; // the new layer on its way down: { t, S }
  function pile(drop) { const S = TK.stackOf(K.plan(), dish), { stack, ...bare } = dish; dish = S ? { ...bare, stack: S } : bare; K.stack(S); place = null; last = ''; fall = S && drop && !K.calm() ? { t: 0, S } : null; }
  function heapOn(i) {
    const d = deco(); d.l = d.l || []; if (!TK.stacks(dish) || d.l.length >= TK.mostLayers - 1) return; mark(); const H = D.high(dish), f = D.front(dish) + .02; d.l.push({ i, c: icing, t: d.at }); pile(true); const k = H / D.high(dish);
    d.s = d.s.filter(s => s.p.every((v, j) => j % 2 === 0 || v < f)).map(s => ({ ...s, p: s.p.map((v, j) => j % 2 ? r3(v * k) : v) })); d.t = d.t.filter(t => t.r || t.y < f).map(t => ({ ...t, y: r3(t.y * k) })); born = d.s.map(() => -9);
    SND.pour('wet'); shelve(was); touched(); $('tly').focus({ preventScroll: true }); const S = dish.stack, g = Math.max(...S.gaps.map(q => q.out)); K.say(S.warm > .4 && Math.abs(S.lean) > .05 ? PIP.slip : tips(S) ? PIP.wobble : g > .55 ? PIP.ooze : i === 'sardine' ? PIP.sardines : S.n > 2 ? PIP.layer3 : PIP.layer2);
  }
  // is it the round tops that make it lean? If not, the filling slid while it was warm, and cooling it now is too late
  const tips = S => S.n > 1 && !S.flat && .24 * S.bump * (S.n - 1) > .03, leans = S => !!S && S.n > 1 && Math.abs(S.lean) > .03;
  function trim() { if (!TK.stacks(dish)) return; const d = deco(); mark(); d.flat = d.flat ? 0 : 1; pile(); SND.saw('soft'); touched(); K.say(d.flat ? PIP.trim : PIP.untrim); }
  function aim(x, y) { // the nearest spot on the dish or its plate
    x = Math.max(-14.4, Math.min(14.4, x)); let r = D.reach(dish, x); while (!r && Math.abs(x) > 1) { x *= .97; r = D.reach(dish, x); } return { x, y: Math.max(r.lo, Math.min(r.hi, y)), on: r.on && y > -.2 };
  }
  const full = () => { const d = deco(); return d.s.length >= 60 || d.s.reduce((a, s) => a + s.p.length, 0) > 2400; };
  function begin(x, y) { if (full()) return K.say(PIP.many); mark(); const a = aim(x, y); line = { k: tool, c: icing, t: deco().at, p: [r2(a.x), r3(a.y / D.high(dish))] }; deco().s.push(line); born.push(tick); SND.pour('wet'); last = ''; }
  function more(x, y) { const a = aim(x, y), H = D.high(dish), p = line.p, n = p.length; if (Math.hypot(a.x - p[n - 2], a.y - p[n - 1] * H) < .5) return; if (n >= 240) { const c = [p[n - 2], p[n - 1]]; if (full()) return; line = { ...line, p: c }; deco().s.push(line); born.push(tick); } line.p.push(r2(a.x), r3(a.y / H)); last = ''; }
  function end() { if (!line) return; const h = TK.coatOn(K.plan(), line.k, line.t), sunk = dish.form === 'pool' && !dish.blobs && !dish.frost; const k = line.k; line = null; panel(); K.changed(); once(sunk ? 'sink' : k === 'frosting' ? h.melt > .6 ? 'melt' : h.melt > TK.coats.frosting.bad ? 'soft' : 'good' : h.melt > TK.coats.drizzle.bad ? 'run' : 'drips'); }
  const sticky = (x, y) => { const H = D.high(dish); if (dish.form !== 'solid' || dish.raw > .5) return true; return deco().s.some(s => { const w = s.k === 'frosting' ? 1.7 : .8; for (let i = 0; i < s.p.length; i += 2) { const a = i ? i - 2 : 0, ax = s.p[a], ay = s.p[a + 1] * H, bx = s.p[i], by = s.p[i + 1] * H, L = (bx - ax) ** 2 + (by - ay) ** 2, t = L ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L)) : 0; if (Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t) < w) return true; } return false; }); };
  function drop(x, y, quiet) {
    const d = deco(); if (d.t.length >= 90) return K.say(PIP.many); const a = aim(x, y), F = TK.toppings[tool], H = D.high(dish), side = !dish.sheet && dish.form === 'solid' && a.on && a.y < D.front(dish) * H - .4; let fell = 0;
    if (a.on && !sticky(a.x, a.y) && (F.light || side)) { fell = 1; const n = d.t.length; if (dish.sheet) a.y = Math.max(-1.6, a.y - 3.6 - n % 3 * .5); else { a.x = Math.max(-11, Math.min(11, a.x * 1.1 + (n % 5 - 2) * .9)); a.y = -1.1 - (n * 7 % 5) * .3; } }
    d.t.push({ i: tool, c: icing, t: d.at, x: r2(a.x), y: r3(a.y / H), r: fell }); last = ''; if (!quiet) SND.pour('chunk'); once(fell ? 'roll' : { candle: 'candle', broccoli: 'odd', sardine: 'fish' }[tool] || (d.t.length > 60 ? 'many' : 'none'));
  }
  PIP.none = ''; const talk = K.say; K.say = t => t && talk(t);
  $('dy').onclick = () => {
    const H = D.high(dish), spots = (D.FORMS[dish.form] || {}).spots, kind = dish.sheet || spots ? 'sheet' : dish.form === 'solid' ? 'slab' : 'blob', cookies = spots ? spots(dish) : D.SIX.map(q => [q[0], q[1] + 1.9]);
    if (coat()) { if (full()) return K.say(PIP.many); const L = TK.neat(tool, { kind, tall: H, front: D.front(dish), ring: D.ring(dish), layers: dish.stack ? dish.stack.n : 1, cookies }); mark(); const n = L.length; L.forEach((p, i) => { for (let j = 0; j < p.length; j += 2) { const a = aim(p[j], p[j + 1] * H); p[j] = r2(a.x); p[j + 1] = r3(a.y / H); } deco().s.push({ k: tool, c: icing, t: deco().at, p }); born.push(tick + (K.calm() ? 0 : i * .12)); }); SND.pour('wet'); line = deco().s[deco().s.length - 1]; end(); last = ''; return n; }
    if (deco().t.length >= 90) return K.say(PIP.many); mark(); const f = D.front(dish) * H, R = D.rng(deco().t.length * 31 + 7), own = D.FORMS[dish.form], n = SOME[tool] || (tool === 'candle' ? 5 : tool === 'sardine' || tool === 'broccoli' ? 3 : tool === 'sprinkles' ? 18 : 7);
    if (own) { const A = own.area(dish), at0 = deco().t.length; for (let i = 0; i < n; i++) { const a = (i + at0) * 2.4, q = n === 1 ? (at0 ? .55 : 0) : Math.sqrt((i + .5) / n) * .8; if (spots) { const s = cookies[(i + at0 + 2) % 3], m = n > 3 ? 1.9 : 0; drop(s[0] + Math.cos(a) * q * m, s[1] + Math.sin(a) * q * m * .5, true); } else drop(Math.cos(a) * q * A.hw, A.y + Math.sin(a) * q * A.b, true); } }
    else for (let i = 0; i < n; i++) if (kind === 'sheet') { const q = cookies[(i * 5 + 4) % 6]; drop(q[0] + (n > 6 ? (R() - .5) * 4 : 0), q[1] + (n > 6 ? (R() - .5) * 1.4 : 0), true); } else { const u = n > 1 ? 2 * i / (n - 1) - 1 : 0, x = kind === 'slab' ? u * (n < 6 ? 6.4 : 7.6) : u * 5, r = D.reach(dish, x), lo = kind === 'slab' ? f + .3 : r.hi * .45; drop(x + (n > 7 ? R() - .5 : 0), lo + (r.hi - lo) * (tool === 'sprinkles' ? R() : tool === 'candle' ? .35 : i % 2 ? .25 : .7), true); }
    SND.pour('chunk'); panel(); K.changed();
  };
  // a finger, a pen or the mouse. More than one finger can't draw, so a resting hand does no harm
  const el = $('cake'); let held = null;
  const at = e => { const y = (place.Y - e.clientY) / place.z; return [(e.clientX - place.X) / place.z - y * D.leanOf(dish), y]; };
  el.onpointerdown = e => { if (e.button || held !== null || !place) return; held = e.pointerId; el.setPointerCapture(held); const [x, y] = at(e); if (coat()) begin(x, y); else { mark(); drop(x, y); } };
  el.onpointermove = e => { if (e.pointerId !== held) return; for (const q of e.getCoalescedEvents ? e.getCoalescedEvents().concat(e) : [e]) { const [x, y] = at(q); if (line) more(x, y); else if (!coat() && deco().t.length && !TK.toppings[tool].odd && tool !== 'candle') { const t = deco().t[deco().t.length - 1], gap = TK.toppings[tool].many ? 1.6 : tool === 'sprinkles' ? 1.3 : 2.1; if (!t.r && Math.hypot(t.x - x, t.y * D.high(dish) - y) > gap) drop(x, y); } } };
  el.onpointerup = el.onpointercancel = el.onlostpointercapture = e => { if (e.pointerId !== held) return; held = null; if (line) end(); else { panel(); K.changed(); } };

  return {
    // look: the finished dish without its decorations
    enter(look) { dish = { ...look, deco: null }; const P = K.plan(), d = P.deco = P.deco || { at: 0, s: [], t: [], l: [], flat: 0 }; d.at = Math.max(0, ...d.s.map(q => q.t), ...d.t.map(q => q.t), ...(d.l || []).map(q => q.t)); if (!TK.stacks(dish)) d.l = []; { const S = TK.stackOf(P, dish); delete dish.stack; if (S) dish.stack = S; K.stack(S); fall = null; } const own = D.FORMS[dish.form], g = K.garnish(), sweet = K.dessert() && (!own || /flan|sticks|muffins|balls|round/.test(dish.form)) && dish.form !== 'swirl', fruity = K.fruity() || dish.form === 'swirl'; tool = g || (sweet ? 'frosting' : fruity ? 'sprinkles' : 'salt'); shelve(TK.toppings[tool] ? TK.toppings[tool].set : 'sweet'); born = d.s.map(() => -9); hist = []; line = null; held = null; warned = {}; last = ''; place = null; const T = heat(); talk(busy() ? PIP.back : K.wraps() === 0 ? PIP.fill : own || !K.dessert() && dish.form !== 'muffins' ? (g ? `Many people finish this one with ${TK.toppings[g].name.toLowerCase()}. You are allowed to have other ideas.` : 'Many people serve this one plain. You are allowed to have other ideas.') : T < 60 ? dish.frost > .3 ? PIP.cold : PIP.chilly : TK.stacks(dish) ? T > 95 ? PIP.hotStack : PIP.coolStack : T > 115 ? PIP.hot : T > 95 ? PIP.warm : PIP.cool); panel(); },
    refresh() { picks = false; pictures(); last = ''; place = null; },
    leave() { if (line) end(); held = null; const P = K.plan(); if (P.deco && !busy()) delete P.deco; },
    tool(k) { tool = k; panel(); },
    draw(c, cv, w, h, dt, put) { // put(ctx, food) draws the plate and the food, and says where the food stands
      tick += dt; dish.coated = !!dish.stack && D.coated(deco().s); const sized = [cv.width, cv.height, w, h, dish.coated].join(), k = sized + JSON.stringify(put(null)); if (base.key !== k || base.of !== dish) { base.key = k; base.of = dish; for (const q of [base, live]) { q.width = cv.width; q.height = cv.height; } const b = base.getContext('2d'); b.scale(cv.width / w, cv.height / h); place = put(b, dish); last = ''; }
      if (fall) { // the new layer comes down, lands, and only then starts to slide
        fall.t += dt; const a = Math.min(1, fall.t / .5), g = Math.max(0, Math.min(1, (fall.t - .55) / 1.6)), e = g * g * (3 - 2 * g), end = fall.t > 2.2 || (a === 1 && Math.abs(fall.S.lean) < .01 && fall.S.gaps.every(q => q.out < .15)); if (a === 1 && !fall.hit) { fall.hit = 1; SND.pour('chunk'); }
        const now = end ? dish : { ...dish, stack: { ...fall.S, air: 5 * (1 - a * a), grow: e } }, b = base.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, base.width, base.height); b.scale(cv.width / w, cv.height / h); put(b, now); last = ''; if (end) fall = null; else { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(base, 0, 0); c.restore(); return; }
      }
      const d = deco(); if (!d) return; const going = born.some((t, i) => tick - t < 2.7 && d.s[i]);
      if (!last || going || line) { last = 'x'; const g = live.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, live.width, live.height); g.scale(cv.width / w, cv.height / h); if (busy()) D.dress(g, { ...dish, deco: TK.dress(K.plan()) }, place.X, place.Y, place.z, i => { const t = K.calm() ? 1 : Math.max(0, Math.min(1, (tick - born[i] - .2) / 2.4)); return t * t * (3 - 2 * t); }); }
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(base, 0, 0); c.drawImage(live, 0, 0); c.restore();
    }
  };
};
})();
