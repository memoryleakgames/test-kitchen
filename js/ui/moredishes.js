/* Drawings for the second wave: fruit, cheese, nuts, popcorn and ice as pieces, and four dishes of their own (a wobbling
 * gelatin, a bowl of popcorn, melted cheese, lacy cheese crisps). Same rules as dishes.js.
 */
(function (root) {
"use strict";
const TK = root.TK, D = root.DRAW, cl = TK.cl, mix = TK.mixColor, { css, pop, pale, dark, rng, ink, backing, INK, PIECE, FORMS } = D, { make, oval, vert, wide, fill, dot, line, within, put } = D.kit, TAU = 6.2832;
const gleam = (c, x, y, a, b, r = 0) => dot(c, x, y, a, b, 'rgba(255,255,255,.8)', r);

// ================= pieces. P.soft: how much juice ran out. P.ooze: how melted. P.pop: how much of the popcorn has popped
const puffed = (c, q, col, j) => {
  const k = 4 + j % 2, p = make(s => { for (let i = 0; i < k; i++) { const a = i / k * TAU + j * 1.3, r = q * .62, b = q * (.62 + .16 * ((i * 7 + j) % 3) / 2); s.moveTo(Math.cos(a) * r + b, Math.sin(a) * r * .85); s.ellipse(Math.cos(a) * r, Math.sin(a) * r * .85, b, b * .88, 0, 0, TAU); } });
  c.stroke(p); fill(c, p, col); dot(c, 0, 0, q * .62, q * .5, css(col)); dot(c, q * .12, q * .1, q * .3, q * .24, css(mix(col, [214, 140, 40], .7)));
  c.lineWidth *= .5; c.strokeStyle = css(dark(col, .28)); for (const a of [j, j + 2.2, j + 4.1]) { c.beginPath(); c.arc(Math.cos(a) * q * .6, Math.sin(a) * q * .5, q * .3, a - 1.2, a + 1); c.stroke(); } gleam(c, -q * .5, -q * .55, q * .22, q * .13, -.5);
};
Object.assign(PIECE, {
  shred(c, q, P, col, j) { // a shred of cheese, then a melted blob
    const m = P.ooze || 0; if (m > .5) { const p = make(s => { s.moveTo(-q * 1.2, q * .1); s.bezierCurveTo(-q * 1.1, -q * .55, -q * .2, -q * .5, q * .1, -q * .55); s.bezierCurveTo(q * .8, -q * .6, q * 1.3, -q * .2, q * 1.15, q * .15); s.bezierCurveTo(q * .9, q * .6, -q * .9, q * .65, -q * 1.2, q * .1); }); c.lineWidth *= .8; fill(c, p, col); c.stroke(p); gleam(c, -q * .4, -q * .2, q * .3, q * .1, -.15); return; }
    const p = make(s => { s.moveTo(-q * 1.2, -q * .1); s.quadraticCurveTo(0, -q * (.55 + .2 * (j % 2)), q * 1.2, -q * .22); s.lineTo(q * 1.2, q * .22); s.quadraticCurveTo(0, -q * .05, -q * 1.2, q * .32); s.closePath(); }); c.lineWidth *= .8; fill(c, p, col); c.stroke(p);
  },
  straw(c, q, P, col, j) { // half a strawberry, cut side up, or its red outside
    const p = make(s => { s.moveTo(0, q * .95); s.bezierCurveTo(-q * .95, q * .4, -q * .95, -q * .75, -q * .35, -q * .72); s.quadraticCurveTo(0, -q * .62, q * .35, -q * .72); s.bezierCurveTo(q * .95, -q * .75, q * .95, q * .4, 0, q * .95); }), s = P.soft || 0, k = mix(col, dark(col, .3), s); fill(c, p, k);
    if (j % 3) { const w = make(t => { t.moveTo(0, q * .66); t.bezierCurveTo(-q * .62, q * .26, -q * .6, -q * .5, 0, -q * .46); t.bezierCurveTo(q * .6, -q * .5, q * .62, q * .26, 0, q * .66); }); fill(c, w, mix([255, 176, 184], k, s * .6)); dot(c, 0, -q * .02, q * .14, q * .34, css(mix([255, 246, 240], k, s * .5))); }
    else for (const [x, y] of [[-.4, -.35], [.05, -.42], [.42, -.28], [-.2, .02], [.24, .08], [0, .46]]) dot(c, x * q, y * q, q * .06, q * .1, '#ffe08a'); c.stroke(p); gleam(c, -q * .5, -q * .3, q * .08, q * .2, .2);
  },
  apple(c, q, P, col, j) { // a wedge with a red edge
    const p = make(s => { s.moveTo(-q * .95, -q * .2); s.quadraticCurveTo(0, -q * .85, q * .95, -q * .2); s.quadraticCurveTo(q * .5, q * .7, 0, q * .62); s.quadraticCurveTo(-q * .6, q * .7, -q * .95, -q * .2); }); fill(c, p, mix(col, [214, 160, 80], (P.soft || 0) * .45)); within(c, p, () => { c.strokeStyle = css(mix([222, 56, 54], [150, 60, 40], cl(P.brown / 3))); c.lineWidth = q * .3; c.beginPath(); c.moveTo(-q * .98, -q * .2); c.quadraticCurveTo(0, -q * .85, q * .98, -q * .2); c.stroke(); }); c.lineWidth = Math.max(1, q * .15); c.strokeStyle = INK; c.stroke(p); gleam(c, -q * .25, q * .1, q * .2, q * .07, .4);
  },
  tidbit(c, q, P, col) { // a chunk of pineapple
    const p = make(s => { s.moveTo(-q * .85, -q * .3); s.quadraticCurveTo(0, -q * .85, q * .85, -q * .3); s.lineTo(q * .5, q * .6); s.quadraticCurveTo(0, q * .38, -q * .5, q * .6); s.closePath(); }); fill(c, p, mix(col, [230, 150, 30], (P.soft || 0) * .4)); within(c, p, () => { for (const k of [-.5, -.18, .16, .5]) line(c, q * .09, css(dark(col, .28), .8), [k * q * 1.3, -q * .7], [k * q * .7, q * .5]); }); c.lineWidth = Math.max(1, q * .16); c.strokeStyle = INK; c.stroke(p); gleam(c, -q * .3, -q * .32, q * .2, q * .08, -.3);
  },
  raisin(c, q, P, col) { const b = 1 + (P.plump || 0) * .28, p = oval(0, 0, q * .85 * b, q * .62 * b); fill(c, p, mix(col, [130, 70, 90], (P.plump || 0) * .4)); if ((P.plump || 0) < .7) { c.save(); c.lineWidth *= .5; c.strokeStyle = 'rgba(30,8,18,.8)'; c.beginPath(); c.moveTo(-q * .5, -q * .1); c.quadraticCurveTo(-q * .2, -q * .35, 0, 0); c.moveTo(q * .1, q * .25); c.quadraticCurveTo(q * .35, q * .3, q * .5, 0); c.stroke(); c.restore(); } c.stroke(p); gleam(c, -q * .35, -q * .25, q * .16, q * .09); },
  pecan(c, q, P, col) { const p = make(s => { s.moveTo(-q * 1.1, 0); s.bezierCurveTo(-q * .9, -q * .7, q * .9, -q * .7, q * 1.1, 0); s.bezierCurveTo(q * .9, q * .7, -q * .9, q * .7, -q * 1.1, 0); }); c.fillStyle = vert(c, -q * .6, q * .6, pale(col, .3), col, dark(col, .3)); c.fill(p); c.stroke(p); line(c, q * .13, css(dark(col, .5)), [-q * .95, 0], [q * .95, 0]); for (const s of [-1, 1]) line(c, q * .08, css(dark(col, .4)), [-q * .7, s * q * .22], [-q * .35, s * q * .42, 0, s * q * .22], [q * .35, s * q * .42, q * .7, s * q * .2]); },
  pretzel(c, q, P, col) {
    const p = make(s => { s.moveTo(0, q * .62); s.bezierCurveTo(-q * 1.2, q * .5, -q * 1.1, -q * .7, -q * .55, -q * .62); s.bezierCurveTo(-q * .1, -q * .55, 0, 0, q * .5, q * .5); s.moveTo(0, q * .62); s.bezierCurveTo(q * 1.2, q * .5, q * 1.1, -q * .7, q * .55, -q * .62); s.bezierCurveTo(q * .1, -q * .55, 0, 0, -q * .5, q * .5); }), w = q * .3; c.lineCap = 'round'; c.lineWidth = w + Math.max(1.2, q * .2); c.stroke(p); c.lineWidth = w; c.strokeStyle = css(col); c.stroke(p); c.lineWidth = w * .3; c.strokeStyle = css(pale(col, .5)); c.stroke(p);
    if ((P.limp || 0) < .7) for (const [x, y] of [[-.8, -.1], [-.55, -.58], [.6, -.6], [.8, .05], [0, .6], [-.35, .5], [.4, .4]]) { c.fillStyle = '#fff'; c.fillRect(x * q - q * .06, y * q - q * .06, q * .13, q * .13); }
  },
  bacon(c, q, P, col) { const b = P.limp ? 1 - P.limp * .6 : 1, y = (x, o) => (o + .2 * b * Math.sin(x * 4.4)) * q, p = make(s => { for (let i = 0; i <= 12; i++) { const x = i / 6 - 1; s[i ? 'lineTo' : 'moveTo'](x * q * 1.15, y(x, -.38)); } for (let i = 12; i >= 0; i--) { const x = i / 6 - 1; s.lineTo(x * q * 1.15, y(x, .38)); } s.closePath(); }); fill(c, p, col); within(c, p, () => { for (const [o, w, k] of [[-.12, .17, pale([255, 214, 186], .1)], [.18, .1, dark(col, .4)]]) { c.strokeStyle = css(mix(k, [30, 22, 20], cl(P.brown / 6))); c.lineWidth = q * w; c.beginPath(); for (let i = 0; i <= 12; i++) { const x = i / 6 - 1; c[i ? 'lineTo' : 'moveTo'](x * q * 1.2, y(x, o)); } c.stroke(); } }); c.lineWidth = Math.max(1, q * .15); c.strokeStyle = INK; c.stroke(p); },
  kern(c, q, P, col, j) { // a kernel. Some have popped
    if (((j * 37 + 11) % 100) / 100 < (P.pop || 0)) return puffed(c, q * 1.35, TK.toast([255, 250, 234], Math.max(0, P.brown - 1) * .5), j);
    const p = make(s => { s.moveTo(0, q * .85); s.bezierCurveTo(-q * .8, q * .6, -q * .8, -q * .7, 0, -q * .75); s.bezierCurveTo(q * .8, -q * .7, q * .8, q * .6, 0, q * .85); }); fill(c, p, TK.toast(col, P.brown * .4)); c.stroke(p); gleam(c, -q * .22, -q * .25, q * .13, q * .2); dot(c, 0, q * .56, q * .16, q * .14, '#fff4d0');
  },
  cube(c, q, P, col) { const p = make(s => { s.moveTo(-q * .75, -q * .4); s.lineTo(0, -q * .8); s.lineTo(q * .75, -q * .4); s.lineTo(q * .75, q * .45); s.lineTo(0, q * .85); s.lineTo(-q * .75, q * .45); s.closePath(); }); fill(c, p, 'rgba(214,240,255,.88)'); within(c, p, () => { const s = make(t => { t.moveTo(q * .75, -q * .4); t.lineTo(0, 0); t.lineTo(0, q * .85); t.lineTo(q * .8, q * .5); t.closePath(); }); fill(c, s, 'rgba(120,190,232,.6)'); }); line(c, q * .07, '#6fb3dd', [-q * .75, -q * .4], [0, 0], [q * .75, -q * .4]); line(c, q * .07, '#6fb3dd', [0, 0], [0, q * .85]); gleam(c, -q * .42, q * .05, q * .1, q * .25); c.lineWidth = Math.max(1, q * .13); c.strokeStyle = INK; c.stroke(p); }
});

// ================= gelatin, turned out of its mold. You can see right through it
function jelly(c, d, X, Y, z, cut, t, bare) {
  const R = rng(d.seed + 1), col = pop(mix(d.inside, [255, 255, 255], .05)), sway = (t ? Math.sin(t * 9) * .16 * (1 - d.bounce * .6) : 0) * z, a = 9, b = 6.2, H = 7.4, y1 = Y - H * z, k = .32, n = 7; if (cut) Y += .6 * z;
  const base = oval(X, Y + .1 * z, 10 * z, 3.3 * z), top = oval(X + sway * 2, y1, b * z, b * k * z);
  const side = make(p => { p.moveTo(X - b * z + sway * 2, y1); p.bezierCurveTo(X - (b + 1.4) * z + sway * 2, y1 + .4 * z, X - (a + .2) * z + sway, Y - 2.6 * z, X - a * z, Y); if (cut) p.lineTo(X + a * z, Y); else p.ellipse(X, Y, a * z, a * k * z, 0, Math.PI, 0, true); p.bezierCurveTo(X + (a + .2) * z + sway, Y - 2.6 * z, X + (b + 1.4) * z + sway * 2, y1 + .4 * z, X + b * z + sway * 2, y1); p.ellipse(X + sway * 2, y1, b * z, b * k * z, 0, 0, Math.PI, true); p.closePath(); });
  if (!bare) backing(c, z, [side, base], .34); dot(c, X, Y + .7 * z, a * 1.12 * z, a * .34 * z, css(col, .35));
  fill(c, side, wide(c, X - a * z, X + a * z, css(pale(col, .5), .95), css(pale(col, .22), .95), css(col, .95), css(dark(col, .2), .95)));
  within(c, side, () => {
    const L = []; for (const P of d.pieces) for (let j = 0; j < Math.min(16, Math.ceil(P.n * 4)); j++) L.push([P, j]);
    L.forEach(([P, j], i) => { const u = ((i * .618 + .3) % 1 * 2 - 1) * .74, v = .12 + ((i * .37 + .2) % 1) * .72; put(c, P, j, X + u * a * z * (1 - v * .2) + sway * v * 2, Y + (cut ? -.2 : 1.2) * z - v * H * z, z, 1.15, (R() - .5) * 2); });
    c.fillStyle = css(col, .34); c.fill(side); // it is seen through the jelly
    if (!cut) for (let i = 1; i < n; i++) { const u = -Math.cos(Math.PI * i / n); line(c, z * .5, css(dark(col, .25), .32), [X + u * b * z + sway * 2, y1 + Math.sqrt(1 - u * u) * b * k * z], [X + u * (a + .6) * z + sway, Y - 2.4 * z, X + u * a * z, Y + Math.sqrt(1 - u * u) * a * k * z]); line(c, z * .22, 'rgba(255,255,255,.5)', [X + u * b * z + sway * 2 + .5 * z, y1 + Math.sqrt(1 - u * u) * b * k * z + .4 * z], [X + u * (a + .6) * z + sway + .5 * z, Y - 2.4 * z, X + u * a * z + .5 * z, Y + Math.sqrt(1 - u * u) * a * k * z]); }
    for (let i = 0; i < 12; i++) { const r = z * (.08 + R() * .16); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = z * .07; c.beginPath(); c.arc(X + (R() * 1.6 - .8) * a * z, Y - R() * H * .9 * z, r, 0, TAU); c.stroke(); }
    line(c, z * .55, 'rgba(255,255,255,.75)', [X - (a - 1.3) * z, Y - 1.4 * z], [X - (a - 1) * z + sway, Y - 4 * z, X - (b + .1) * z + sway * 2, y1 + 1.5 * z]);
  });
  ink(c, z, side); fill(c, top, vert(c, y1 - b * k * z, y1 + b * k * z, pale(col, .62), pale(col, .28))); within(c, top, () => line(c, z * .4, 'rgba(255,255,255,.9)', [X - 4.4 * z + sway * 2, y1 + .1 * z], [X - 3.4 * z + sway * 2, y1 - 1.1 * z, X - .8 * z + sway * 2, y1 - 1.3 * z])); ink(c, z, top);
}
FORMS.jelly = { baking: 'pool', draw: jelly, foot: 2, open: 'knife', tall: () => 9.8, area: () => ({ hw: 5.6, y: 7.4, b: 1.5 }) };

// ================= popcorn, in a striped bowl
const cornOf = d => d.pieces.filter(P => P.shape === 'kern')[0] || { shape: 'kern', color: [244, 176, 37], pop: d.pop, brown: d.brown, n: 3, melt: 0, heat: 300 };
function popcorn(c, d, X, Y, z, cut, t, bare) {
  const R = rng(d.seed + 6), P = cornOf(d), up = Y - 6.6 * z, w = 9.6, m = 2.6, heap = cl(d.pop * 1.2), k = .5 + heap * .5, others = d.pieces.filter(q => q !== P);
  const body = make(p => { p.moveTo(X - w * z, up); p.lineTo(X - 6.4 * z, Y - .4 * z); p.quadraticCurveTo(X - 6.1 * z, Y + .8 * z, X - 4.6 * z, Y + 1.1 * z); p.quadraticCurveTo(X, Y + 1.9 * z, X + 4.6 * z, Y + 1.1 * z); p.quadraticCurveTo(X + 6.1 * z, Y + .8 * z, X + 6.4 * z, Y - .4 * z); p.lineTo(X + w * z, up); p.ellipse(X, up, w * z, m * z, 0, 0, Math.PI); p.closePath(); }), mouth = oval(X, up, w * z, m * z), top = 3.6 * heap;
  const L = [], n = heap > .4 ? 78 : 60; for (let i = 0; i < n; i++) { const r = Math.sqrt((i + .5) / n), a = i * 2.4; L.push([i, X + Math.cos(a) * r * (w - .6) * z, up + (Math.sin(a) * r * (m - .3) - top * (1 - r * r)) * z + (heap > .4 ? 0 : .6 * z)]); } L.sort((a, b) => a[2] - b[2]);
  const crown = make(p => { p.moveTo(X - w * z, up); p.bezierCurveTo(X - w * .8 * z, up - top * 1.5 * z, X + w * .8 * z, up - top * 1.5 * z, X + w * z, up); p.closePath(); });
  if (!bare) backing(c, z, [body, mouth, crown], .4); fill(c, mouth, '#8a2f45'); ink(c, z, mouth); if (heap > .2) fill(c, crown, [240, 208, 140]);
  const one = ([i, x, y]) => { const o = others.length && i % 6 === 2 ? others[(i / 6 | 0) % others.length] : P; put(c, o, i, x, y, z, o === P ? 1.55 * k : 1, (i * 1.9) % 3 - 1.5); }; if (heap > .4) L.forEach(one); else { c.save(); c.clip(mouth); L.forEach(one); c.restore(); }
  fill(c, body, wide(c, X - w * z, X + w * z, '#ffffff', '#fff4ee', '#e6d3dc')); within(c, body, () => { for (let i = -3; i <= 3; i++) { const p = make(q => { q.moveTo(X + (i * 2.8 - .75) * z, up - z); q.lineTo(X + (i * 2.8 + .75) * z, up - z); q.lineTo(X + (i * 1.95 + .5) * z, Y + 2 * z); q.lineTo(X + (i * 1.95 - .5) * z, Y + 2 * z); q.closePath(); }); fill(c, p, '#ec4a5e'); } c.fillStyle = 'rgba(74,35,88,.1)'; c.fillRect(X + 5.4 * z, up, 6 * z, 10 * z); });
  if (cut) within(c, body, () => { // the front is cut away so you can see the ones that never popped, at the bottom
    const hole = make(p => { p.moveTo(X - 6.6 * z, up + 1.9 * z); p.quadraticCurveTo(X, up + 3.4 * z, X + 6.6 * z, up + 1.9 * z); p.lineTo(X + 5 * z, Y - .2 * z); p.quadraticCurveTo(X, Y + .8 * z, X - 5 * z, Y - .2 * z); p.closePath(); }); fill(c, hole, [214, 160, 84]); within(c, hole, () => { for (let i = 0; i < 46; i++) { const v = (i + .5) / 46; put(c, v > .8 ? { ...P, pop: d.pop > .97 ? .3 : 0 } : P, i, X + (R() * 2 - 1) * (6.4 - v * 1.6) * z, up + (2.2 + v * 4.2) * z, z, v > .8 ? 1 : 1.35 * k, R() * 3); } }); ink(c, z, hole, .8); });
  ink(c, z, body); line(c, z * .4, 'rgba(255,255,255,.8)', [X - 8 * z, up + 2.6 * z], [X - 6.6 * z, Y - 1.4 * z]);
}
FORMS.popcorn = { draw: popcorn, foot: .4, open: 'spoon', tall: d => 9.4 + 3.4 * cl(d.pop * 1.2), area: d => ({ hw: 8, y: 7.4 + 1.6 * cl(d.pop * 1.2), b: 1.9 }) };
// in the pot: kernels sit in the oil, then jump and pile up
D.popping = (c, d, X, base, w, z, tick, warm) => {
  const P = cornOf(d), R = rng(7), n = 74, others = d.pieces.filter(q => q !== P); for (let i = 0; i < n; i++) {
    const done = ((i * 37 + 11) % 100) / 100 < d.pop, u = R() * 2 - 1, v = R(), s = R(), h = done ? .6 + v * 9 * cl(d.pop * 1.1) : .45 + v * .5, near = tick && d.pop > .02 && d.pop < .97 && (i * 13 + Math.floor(tick * 5)) % 11 === 0 ? Math.sin((tick * 5 % 1) * Math.PI) * 2.6 : tick && !done && warm > .7 ? Math.abs(Math.sin(tick * 11 + i)) * .12 : 0;
    put(c, !done && others.length && i % 9 === 4 ? others[i % others.length] : P, i, X + u * (w - 1.4 * z), base - (h + near) * z, z, done ? 1.5 : 1.15, s * 3); }
};

// ================= melted cheese on a plate. Mozzarella pulls into strings, cheddar sits in its own oil
function melt(c, d, X, Y, z, cut, t, bare) {
  const R = rng(d.seed + 2), col = pop(TK.toast(d.top, d.brown * .2)), edge = (a, b, w) => make(p => { const N = 14; const at = i => { const q = i / N * TAU, r = 1 + w * Math.sin(i * 2.4 + d.seed); return [X + Math.cos(q) * a * r * z, Y - .8 * z + Math.sin(q) * b * r * z]; }; for (let i = 0; i <= N; i++) { const A = at(i), B = at(i + 1), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; i ? p.quadraticCurveTo(...A, ...M) : p.moveTo(...M); } });
  const oil = d.split > .3 && d.stringy < .4, pool = oil ? edge(11.2, 3.9, .05) : null, blob = edge(oil ? 8.2 : 9.8, oil ? 2.7 : 3.3, .06), rise = make(p => { p.moveTo(X - 8 * z, Y - 1 * z); p.bezierCurveTo(X - 6 * z, Y - 5 * z, X + 5 * z, Y - 5.4 * z, X + 8 * z, Y - 1 * z); p.closePath(); });
  if (!bare) backing(c, z, pool ? [pool, blob] : [blob], .4); if (pool) { fill(c, pool, vert(c, Y - 5 * z, Y + 3 * z, '#ffe48a', '#f0a52a')); ink(c, z, pool, .8); for (let i = 0; i < 16; i++) { const q = R() * TAU, r = .8 + R() * .16; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = z * .09; c.beginPath(); c.ellipse(X + Math.cos(q) * 11 * r * z, Y - .8 * z + Math.sin(q) * 3.8 * r * z, z * .3, z * .17, 0, 0, TAU); c.stroke(); } }
  fill(c, blob, vert(c, Y - 4 * z, Y + 3 * z, pale(col, .45), col, dark(col, .16))); within(c, blob, () => { fill(c, rise, css(pale(col, .4), .6)); for (let i = 0; i < 26; i++) { const q = R() * TAU, r = Math.sqrt(R()) * .85, x = X + Math.cos(q) * r * 9 * z, y = Y - .8 * z + Math.sin(q) * r * 2.8 * z, s = z * (.2 + R() * .5); dot(c, x, y, s, s * .5, css(dark(col, .12), .6)); dot(c, x - s * .2, y - s * .15, s * .6, s * .25, css(pale(col, .7), .8)); if (d.brown > .15 && i % 3 === 0) dot(c, x, y, s * 1.1, s * .5, css([190, 110, 40], .35 + .3 * cl(d.brown))); } line(c, z * .4, 'rgba(255,255,255,.85)', [X - 7.4 * z, Y - .9 * z], [X - 6 * z, Y - 2.8 * z, X - 2.6 * z, Y - 3.2 * z]); });
  let k = 0; for (const P of d.pieces) if (P.shape !== 'shred') for (let j = 0; j < Math.min(6, Math.ceil(P.n * 2)); j++, k++) put(c, P, j, X + Math.cos(k * 2.4) * (2 + k % 3 * 2) * z, Y - .8 * z + Math.sin(k * 2.4) * 1.7 * z, z, 1, k); ink(c, z, blob);
  if (cut && d.stringy > .3) { // a lifted piece, with strings all the way down
    const y = Y - 9.4 * z, lift = make(p => { p.moveTo(X - 4.6 * z, y + .2 * z); p.bezierCurveTo(X - 4 * z, y - 1.7 * z, X + 3.6 * z, y - 1.8 * z, X + 4.8 * z, y); p.bezierCurveTo(X + 4 * z, y + 1.5 * z, X - 3.8 * z, y + 1.6 * z, X - 4.6 * z, y + .2 * z); }), S = [-3.4, -2, -.7, .8, 2.2, 3.5]; if (!bare) backing(c, z, [lift], .4);
    for (const [col2, a] of [[INK, .5], [css(pale(col, .35)), 0]]) S.forEach((u, i) => { const w = (.42 + .3 * (i % 2)) * z + a * z; c.strokeStyle = col2; c.lineCap = 'round'; c.lineWidth = w; c.beginPath(); c.moveTo(X + u * z, y + .8 * z); c.bezierCurveTo(X + u * .55 * z, y + 3.4 * z, X + u * .6 * z, Y - 4.8 * z, X + u * 1.5 * z, Y - 1.4 * z); c.stroke(); });
    fill(c, lift, vert(c, y - 1.6 * z, y + 1.5 * z, pale(col, .5), col)); line(c, z * .3, 'rgba(255,255,255,.85)', [X - 3 * z, y - .3 * z], [X - 1.6 * z, y - 1 * z, X + .6 * z, y - 1 * z]); ink(c, z, lift);
  }
}
FORMS.melt = { baking: 'pool', draw: melt, foot: 1.2, open: 'spoon', tall: (d, cut) => cut && d.stringy > .3 ? 11.8 : 4.6, area: () => ({ hw: 8.4, y: .9, b: 2.4 }) };

// ================= lacy cheese crisps
function crisp(c, d, x, y, r, z, seed, col, snap) {
  const R = rng(seed), N = 22, at = i => { const a = i / N * TAU, k = 1 + .07 * Math.sin(i * 3.1 + seed) + .05 * Math.sin(i * 5.3); return [x + Math.cos(a) * r * k * z, y + Math.sin(a) * r * .44 * k * z]; };
  const p = make(s => { for (let i = 0; i <= N; i++) { const A = at(i), B = at(i + 1), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; i ? s.quadraticCurveTo(...A, ...M) : s.moveTo(...M); } s.closePath(); }), low = new Path2D; low.addPath(p, new DOMMatrix().translateSelf(0, .5 * z));
  backing(c, z, [p, low], .3); fill(c, low, dark(col, .3)); ink(c, z, low, .7); c.fillStyle = vert(c, y - r * .4 * z, y + r * .4 * z, pale(col, .35), col, dark(col, .12)); c.fill(p);
  within(c, p, () => { for (let i = 0; i < 34; i++) { const a = R() * TAU, q = Math.sqrt(R()) * .88, X = x + Math.cos(a) * q * r * z, Y = y + Math.sin(a) * q * r * .44 * z, s = z * (.12 + R() * .3); dot(c, X, Y, s * 1.2, s * .66, css(dark(col, .42))); dot(c, X, Y + s * .2, s, s * .42, css(mix(col, [255, 246, 220], .75))); } line(c, z * .28, 'rgba(255,255,255,.75)', [x - r * .72 * z, y - .1 * z], [x - r * .5 * z, y - r * .3 * z, x - r * .1 * z, y - r * .33 * z]); });
  if (snap) line(c, z * .3, INK, [x + .3 * z, y - r * .47 * z], [x - .3 * z, y - r * .2 * z], [x + .5 * z, y], [x - .1 * z, y + r * .5 * z]); ink(c, z, p);
}
function lace(c, d, X, Y, z, cut) { const col = pop(TK.toast(mix(d.top, [240, 150, 40], .25), .15 + d.brown * .35)); [[-5.6, -2.6, 4.6, 3], [5.8, -2.4, 4.5, 14], [0, .6, 5, 25]].forEach(([x, y, r, s], i) => crisp(c, d, X + x * z, Y + (y - (cut && i === 2 ? .4 : 0)) * z, r, z, s + d.seed, col, cut && i === 2)); }
FORMS.lace = { baking: 'pool', draw: lace, foot: 1, open: 'hand', tall: () => 5.4, area: () => ({ hw: 8, y: 1.4, b: 1.8 }) };
})(window);
