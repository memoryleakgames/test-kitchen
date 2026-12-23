/* Draws food from its description (js/engine/describe.js) and nothing else.
 * Style (Dec 21, 2026): a sticker outside, true to life inside. White die-cut edge, thick plum outline, glossy color,
 * and a cut face where every pore, streak and raw patch comes from the engine. Faces go on plates and machines, never on food.
 * The camera sits a little high, so you see the top of things as well as the front.
 * Units are centimeters, scaled by z to the canvas.
 */
(function (root) {
"use strict";
const TK = root.TK, cl = TK.cl, mix = TK.mixColor, TAU = 6.2832, INK = '#4a2358';
const css = (c, a = 1) => `rgba(${c.map(v => Math.round(Math.max(0, Math.min(255, v)))).join()},${a})`;
const rng = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const VZ = 1.6; // drawn a bit taller than life so rises and falls read clearly
// stickers like their colors a little louder than life
const pop = c => { const m = (c[0] + c[1] + c[2]) / 3; return c.map(v => m + (v - m) * 1.22); };
const dark = (c, k) => mix(c, [74, 26, 28], k), pale = (c, k) => mix(c, [255, 252, 238], k);
const outline = z => Math.max(1.6, z * .24), halo = z => Math.max(3, z * 1.05);

// height of the food at u (left to right, -1 to 1) and v (0 at the cut, 1 at the back)
function edge(d, u, flat, v = 0) {
  if (d.stack) { const q = pile(d); return q.top / VZ + edge(q.parts[q.parts.length - 1].d, u, flat, v); }
  const H = d.h * d.lift, e = Math.max(0, 1 - u * u - v * v), wob = Math.sin(u * 7 + d.seed) * .018 * H * (1 - flat);
  if (flat) return Math.max(.35, d.h * (1 - .75 * d.boiledOff));
  if (d.sheet) return Math.max(.12, H * Math.pow(e, .32) + wob * e);
  if (d.round && !d.level) { const q = Math.min(1, u * u + v * v); return Math.max(.2, d.h * (1 + (d.lift - 1) * .55) + (H - d.h) * .75 * (1 - q) - d.fall * H * .62 * Math.exp(-2.4 * q) + wob * (1 - .8 * q)); }
  if (d.level) return Math.max(.2, d.h * (1 + (d.lift - 1) * .55) + Math.min(0, (H - d.h) * .75 - d.fall * H * .62) + wob * .4); // trimmed flat
  return Math.max(.2, d.h * (1 + (d.lift - 1) * .55) + ((H - d.h) * .75 * (1 - u * u) - d.fall * H * .62 * Math.exp(-Math.pow(u * 1.55, 2))) * (1 - v * v * .8) + wob);
}
/* A stack (TK.stackOf) is the same slab several times. Where each one stands: y up from the plate, x to the side. The last
 * one's top is the top of the cake, so edge() answers for the whole stack and frosting, knife and toppings need no changes.
 * grow: how far it has settled, from 0 to 1. air: how high the new layer still is, while it comes down */
function pile(d) {
  if (d._p) return d._p; const S = d.stack, parts = [], k = S.lean * (S.grow === undefined ? 1 : S.grow); let y = 0;
  for (let i = 0; i < S.n; i++) {
    const q = { ...d, stack: null, deco: null, level: S.flat, h: d.h * (1 - S.squash[i]), seed: d.seed + i * 7, part: i + 1 }, last = i === S.n - 1, g = S.gaps[i]; if (last) y += S.air || 0; let hi = 0; for (let j = -10; j <= 10; j++) hi = Math.max(hi, VZ * edge(q, j / 10, false));
    parts.push({ d: q, y, x: i ? k * (y + hi * .45) : 0, hi }); if (!last) y += hi + (g.bit ? 1.5 : 1.05) * (1 - .5 * g.out);
  }
  const out = { parts, top: y, k }; Object.defineProperty(d, '_p', { value: out }); return out;
}
/* A round cake is the same slab with a curve to it. RB: how far the middle of the front (or back) stands out from the line
 * between its two sides. bow is that, at u. Once it is cut, the front is the flat face of the slice, so there is no bow. */
const RB = 2.9, side = u => Math.sqrt(Math.max(0, 1 - u * u)), bow = (d, u, cut) => d.round && !d.sheet && !cut ? RB * side(u) : 0;
// the front rim of the top, before the bow: a dome is lower there than in the middle
const rimAt = (d, u, flat) => VZ * edge(d, u, flat, d.round ? side(u) : 0);
const PAN = 5.2; // how tall a pan is. Low enough that you look down into it and see the batter
const FIT = (h, on) => on ? .13 * Math.min(PAN, Math.max(0, h)) : 0; // a pan is wider at the top
const RISE = 2.1; // a round cake stands this much farther up the plate, so its front stays on it
const DEEP = 3.7, TILT = .36; // how far back a slab goes, and how squashed a cookie looks, from a slightly high camera
// a white die-cut edge and a soft flat shadow behind any set of shapes
function backing(c, z, paths, k = 1) {
  c.save(); c.lineJoin = c.lineCap = 'round'; c.lineWidth = halo(z) * 2 * k;
  c.save(); c.translate(0, z * .32); c.strokeStyle = c.fillStyle = 'rgba(74,35,88,.22)'; paths.forEach(p => { c.stroke(p); c.fill(p); }); c.restore();
  c.strokeStyle = c.fillStyle = '#fff'; paths.forEach(p => { c.stroke(p); c.fill(p); }); c.restore();
}
function ink(c, z, path, k = 1) { c.strokeStyle = INK; c.lineJoin = c.lineCap = 'round'; c.lineWidth = outline(z) * k; path ? c.stroke(path) : c.stroke(); }
function shine(c, z, x, y, w, a = 0) { // two glossy dashes
  c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.roundRect(0, -z * .16, w, z * .32, z * .16); c.roundRect(w + z * .3, -z * .16, z * .5, z * .32, z * .16); c.fill(); c.restore();
}

// ---- bits you can still recognize
const BEAR = [[238, 62, 128], [72, 200, 98], [255, 190, 26], [77, 163, 240]];
const ROD = [[255, 95, 162], [255, 210, 63], [79, 195, 247], [111, 211, 106], [255, 138, 58], [165, 124, 240]];
const PIECE = {
  fish(c, q, P, col) { // silver until it has been in the heat too long, then as dark as everything else
    const k = P ? Math.max(0, Math.min(1, (P.brown - 1.4) / 3)) : 0, h = (a, b) => k ? css(mix(a, b, k)) : css(a), g = c.createLinearGradient(0, -q * .55, 0, q * .55); g.addColorStop(0, h([85, 113, 140], [26, 20, 22])); g.addColorStop(.5, h([169, 191, 208], [48, 38, 38])); g.addColorStop(1, h([239, 246, 249], [82, 68, 64])); c.fillStyle = g;
    c.beginPath(); c.moveTo(-q * 1.7, 0); c.quadraticCurveTo(-q * .6, -q * .85, q, -q * .14); c.lineTo(q * 1.8, -q * .6); c.lineTo(q * 1.55, 0); c.lineTo(q * 1.8, q * .6); c.lineTo(q, q * .14); c.quadraticCurveTo(-q * .6, q * .85, -q * 1.7, 0); c.closePath(); c.fill(); c.stroke();
    c.save(); c.lineWidth *= .5; c.globalAlpha = .55; for (const k of [-.55, -.15, .25]) { c.beginPath(); c.arc(k * q - q * .3, 0, q * .32, -.9, .9); c.stroke(); } c.restore();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-q * 1.08, -q * .1, q * .22, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(-q * 1.08, -q * .1, q * .11, 0, TAU); c.fill();
  },
  stick(c, q, P, col) { // a fat, bumpy cheese puff
    const g = c.createLinearGradient(0, -q * .8, 0, q * .7); g.addColorStop(0, css(pale(col, .35))); g.addColorStop(.5, css(col)); g.addColorStop(1, css(dark(col, .22))); c.fillStyle = g;
    c.beginPath(); c.moveTo(-q * 1.3, q * .1); c.bezierCurveTo(-q * 1.5, -q * .5, -q * .95, -q * .85, -q * .6, -q * .62); c.bezierCurveTo(-q * .3, -q * 1, q * .3, -q * .95, q * .5, -q * .6); c.bezierCurveTo(q * .9, -q * .8, q * 1.5, -q * .35, q * 1.3, q * .15); c.bezierCurveTo(q * 1.4, q * .6, q * .8, q * .8, q * .5, q * .5); c.bezierCurveTo(q * .2, q * .7, -q * .3, q * .7, -q * .5, q * .5); c.bezierCurveTo(-q * .9, q * .8, -q * 1.4, q * .6, -q * 1.3, q * .1); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = css(pale(col, .6), .9); for (const [x, y] of [[-.85, -.2], [-.4, -.42], [.15, -.55], [.6, -.25], [.95, -.05], [.1, .05]]) { c.beginPath(); c.arc(x * q, y * q, q * .09, 0, TAU); c.fill(); }
    c.strokeStyle = css(dark(col, .4), .7); c.lineWidth *= .7; c.beginPath(); c.moveTo(-q * .6, -q * .6); c.quadraticCurveTo(-q * .4, -q * .2, -q * .55, q * .05); c.moveTo(q * .5, -q * .58); c.quadraticCurveTo(q * .38, -q * .2, q * .55, q * .05); c.stroke();
  },
  pillow(c, q, P, col) { // marshmallow: a soft drum with a toasted top once it has been hot
    c.scale(1 + P.melt * .55, 1 - P.melt * .4); const soft = pale(col, .55), g = c.createLinearGradient(0, -q * .8, 0, q * .8); g.addColorStop(0, css(col)); g.addColorStop(.35, css(soft)); g.addColorStop(1, css(mix(soft, [214, 196, 232], .35))); c.fillStyle = g; c.beginPath(); c.roundRect(-q, -q * .8, q * 2, q * 1.65, q * .5); c.fill(); c.stroke();
    c.fillStyle = css(pale(col, .25)); c.beginPath(); c.ellipse(0, -q * .5, q * .78, q * .22, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.roundRect(-q * .76, -q * .12, q * .2, q * .6, q * .1); c.fill();
  },
  coin(c, q, P, col) { // a slice of banana
    c.fillStyle = css(col); c.beginPath(); c.ellipse(0, 0, q, q * .8, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = css(pale(col, .5)); c.beginPath(); c.ellipse(0, 0, q * .7, q * .55, 0, 0, TAU); c.fill();
    c.fillStyle = css(dark(col, .35)); for (const a of [0, 2.1, 4.2]) { c.beginPath(); c.ellipse(Math.cos(a) * q * .24, Math.sin(a) * q * .2, q * .11, q * .08, a, 0, TAU); c.fill(); }
  },
  bear(c, q, P, col) {
    c.scale(1 + P.melt * .4, 1 - P.melt * .25); c.fillStyle = css(col); c.beginPath();
    c.arc(-q * .42, -q * .98, q * .26, 0, TAU); c.moveTo(q * .68, -q * .98); c.arc(q * .42, -q * .98, q * .26, 0, TAU); c.moveTo(q * .52, -q * .55); c.arc(0, -q * .55, q * .52, 0, TAU); c.moveTo(q * .62, q * .4); c.ellipse(0, q * .4, q * .62, q * .72, 0, 0, TAU);
    c.stroke(); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-q * .2, -q * .72, q * .16, q * .1, -.5, 0, TAU); c.ellipse(-q * .24, q * .12, q * .12, q * .24, .2, 0, TAU); c.fill();
  },
  flake(c, q, P, col) { // a rolled oat, with its crease
    c.fillStyle = css(col); c.beginPath(); c.ellipse(0, 0, q * .85, q * .55, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = css(dark(col, .35), .8); c.lineWidth *= .7; c.beginPath(); c.moveTo(-q * .55, 0); c.lineTo(q * .55, 0); c.stroke(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-q * .2, -q * .26, q * .3, q * .1, 0, 0, TAU); c.fill();
  },
  berry(c, q, P, col) { // it bursts in the heat and stains whatever is around it
    const k = Math.max(0, Math.min(1, ((P.heat || 70) - 150) / 60)); if (k) { const g = c.createRadialGradient(0, 0, q * .4, 0, 0, q * 2.1); g.addColorStop(0, css([112, 60, 160], .75 * k)); g.addColorStop(1, css([140, 80, 180], 0)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, q * 2.1, 0, TAU); c.fill(); }
    c.scale(1 + k * .2, 1 - k * .18); c.fillStyle = css(k ? mix(col, [92, 44, 130], k * .6) : col); c.beginPath(); c.arc(0, 0, q * .8, 0, TAU); c.fill(); c.stroke(); c.fillStyle = css(dark(col, .45)); c.beginPath(); for (let i = 0; i < 10; i++) { const r = q * (i % 2 ? .14 : .34), a = i / 10 * TAU; c.lineTo(q * .12 + Math.cos(a) * r, -q * .1 + Math.sin(a) * r); } c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-q * .4, -q * .36, q * .16, q * .1, -.6, 0, TAU); c.fill();
  },
  tree(c, q, P, col) { // a floret
    c.fillStyle = css(mix(col, [214, 236, 150], .65)); c.beginPath(); c.moveTo(-q * .22, -q * .1); c.lineTo(-q * .3, q * .95); c.quadraticCurveTo(0, q * 1.12, q * .3, q * .95); c.lineTo(q * .22, -q * .1); c.closePath(); c.fill(); c.stroke();
    const L = [[-.62, -.1, .42], [.62, -.1, .42], [0, -.62, .5], [0, -.08, .44]]; for (const [x, y, r] of L) { c.fillStyle = css(col); c.beginPath(); c.arc(x * q, y * q, r * q, 0, TAU); c.fill(); c.stroke(); } c.fillStyle = css(pale(col, .4), .9); for (const [x, y] of [[-.7, -.24], [-.1, -.78], [.16, -.56], [.55, -.26], [-.06, -.2], [.76, .02]]) { c.beginPath(); c.arc(x * q, y * q, q * .09, 0, TAU); c.fill(); }
  },
  bits(c, q, P, col, j) { // sprinkles: three little rods, each its own color
    const w = c.lineWidth * .6; for (let i = 0; i < 3; i++) { const a = i * 2.1 + j, x = Math.cos(a) * q * .75, y = Math.sin(a) * q * .55; c.save(); c.translate(x, y); c.rotate(a * 1.7); c.lineWidth = w; c.fillStyle = css(P.brown > 2 ? TK.toast(ROD[(i + j) % 6], P.brown * .7) : ROD[(i + j) % 6]); c.beginPath(); c.roundRect(-q * .42, -q * .14, q * .84, q * .28, q * .14); c.fill(); c.stroke(); c.restore(); }
  },
  crisp(c, q, P, col) { // a potato chip, seen flat
    c.fillStyle = css(col); c.beginPath(); c.moveTo(-q * 1.1, 0); c.bezierCurveTo(-q, -q * .8, q * .2, -q * .9, q * .85, -q * .45); c.bezierCurveTo(q * 1.35, 0, q * .7, q * .75, 0, q * .62); c.bezierCurveTo(-q * .6, q * .72, -q * 1.1, q * .5, -q * 1.1, 0); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = css(dark(col, .3), .8); c.lineWidth *= .8; c.beginPath(); c.moveTo(-q * .65, q * .05); c.quadraticCurveTo(0, -q * .5, q * .7, -q * .1); c.moveTo(-q * .4, q * .32); c.quadraticCurveTo(q * .1, q * .05, q * .55, q * .24); c.stroke();
  },
  cherry(c, q, P, col) {
    c.save(); c.lineWidth *= 2.2; c.beginPath(); c.moveTo(0, -q * .5); c.quadraticCurveTo(q * .1, -q * 1.5, q * .9, -q * 1.9); c.stroke(); c.strokeStyle = '#6fae4a'; c.lineWidth *= .42; c.stroke(); c.restore();
    const g = c.createRadialGradient(-q * .3, -q * .35, 0, 0, 0, q * 1.05); g.addColorStop(0, css(pale(col, .4))); g.addColorStop(.45, css(col)); g.addColorStop(1, css(dark(col, .35))); c.fillStyle = g; c.beginPath(); c.moveTo(0, -q * .62); c.bezierCurveTo(q * .5, -q * 1.05, q * 1.1, -q * .5, q * .95, q * .15); c.bezierCurveTo(q * .8, q * .85, -q * .8, q * .85, -q * .95, q * .15); c.bezierCurveTo(-q * 1.1, -q * .5, -q * .5, -q * 1.05, 0, -q * .62); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(-q * .45, -q * .3, q * .13, q * .24, .5, 0, TAU); c.fill();
  },
  candle(c, q, P, col, j) { // stands on its foot, so y 0 is the bottom
    const w = q * .42, h = q * 3.4, p = new Path2D, k = [[255, 143, 189], [96, 184, 250], [255, 206, 70], [128, 214, 120]][j % 4]; p.roundRect(-w, -h, w * 2, h, w * .5); c.fillStyle = '#fff'; c.fill(p); c.save(); c.clip(p); c.strokeStyle = css(k); c.lineWidth = q * .34; for (let y = -h - q; y < q; y += q * .72) { c.beginPath(); c.moveTo(-w * 1.5, y + q * .5); c.lineTo(w * 1.5, y); c.stroke(); } c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-w * .7, -h, w * .45, h); c.restore(); c.stroke(p);
    c.beginPath(); c.moveTo(0, -h); c.lineTo(q * .04, -h - q * .35); c.stroke();
    for (const [r, f] of [[1, '#ff9a2e'], [.55, '#fff3a0']]) { const y = -h - q * .28; c.beginPath(); c.moveTo(0, y - q * 1.25 * r); c.bezierCurveTo(q * .55 * r, y - q * .55 * r, q * .42 * r, y + q * .08 * r, 0, y + q * .08 * r); c.bezierCurveTo(-q * .42 * r, y + q * .08 * r, -q * .5 * r, y - q * .5 * r, 0, y - q * 1.25 * r); c.closePath(); if (r === 1) c.stroke(); c.fillStyle = f; c.fill(); }
  },
  dollop(c, q, P, col) { // a piped star of frosting. It slumps when it is warm
    const m = P.melt, L = [[1.25 + m * .5, .55, 0], [.92 + m * .3, .5, .52 * (1 - m * .7)], [.55, .42, .98 * (1 - m * .75)]]; for (const [a, b, y] of L) { const g = c.createLinearGradient(-q, 0, q, 0); g.addColorStop(0, css(pale(col, .5))); g.addColorStop(.5, css(col)); g.addColorStop(1, css(dark(col, .16))); c.fillStyle = g; c.beginPath(); c.ellipse(0, -y * q, a * q, b * q, 0, 0, TAU); c.fill(); c.stroke(); c.save(); c.globalAlpha = .45 * (1 - m); c.strokeStyle = css(dark(col, .3)); c.lineWidth *= .7; for (const k of [-.55, -.1, .4]) { c.beginPath(); c.moveTo((k - .12) * a * q, (b * .7 - y) * q); c.quadraticCurveTo(k * a * q, -y * q, (k + .25) * a * q, (-b * .7 - y) * q); c.stroke(); } c.restore(); }
    if (m < .6) { c.fillStyle = css(pale(col, .4)); c.beginPath(); c.moveTo(-q * .34, -q * 1.15); c.quadraticCurveTo(-q * .1, -q * 1.35, q * .06, -q * 1.85 * (1 - m * .3)); c.quadraticCurveTo(q * .22, -q * 1.4, q * .34, -q * 1.15); c.closePath(); c.fill(); c.stroke(); }
  },
  drop(c, q, P, col) {
    c.scale(1 + P.melt * .35, 1 - P.melt * .2); c.fillStyle = css(col); c.beginPath(); c.moveTo(-q * .85, q * .4); c.bezierCurveTo(-q * .7, -q * .2, -q * .2, -q * .3, q * .05, -q * 1); c.bezierCurveTo(q * .25, -q * .35, q * .8, -q * .2, q * .85, q * .4); c.quadraticCurveTo(0, q * .85, -q * .85, q * .4); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,235,215,.55)'; c.beginPath(); c.ellipse(-q * .3, 0, q * .12, q * .24, .5, 0, TAU); c.fill();
  }
};
function piece(c, P, j, x, y, q, a, z) {
  const col = P.shape === 'bear' ? TK.toast(BEAR[j % 4], P.brown * .8) : pop(P.color);
  c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = INK; c.lineJoin = 'round'; c.lineWidth = Math.max(1, Math.min(outline(z) * .6, q * .24)); PIECE[P.shape](c, q, P, col, j); c.restore();
}

// ---- the inside of a slice
function pore(c, x, y, a, base, k, R, fine) {
  const an = R() * .8 - .4; c.fillStyle = css(mix(base, [105, 50, 15], k)); c.beginPath(); c.ellipse(x, y, a * 1.25, a * .85, an, 0, TAU); c.fill(); if (!fine) return;
  c.fillStyle = css(dark(base, k), .5); c.beginPath(); c.ellipse(x, y - a * .22, a * .95, a * .5, an, 0, TAU); c.fill();
  c.strokeStyle = css(pale(base, .75), .9); c.lineWidth = Math.max(.8, a * .24); c.beginPath(); c.ellipse(x, y, a * 1.25, a * .85, an, .4, 2.7); c.stroke();
}
function inside(c, d, x0, Y, hw, z, T, F, R, small) {
  const base = pop(d.inside), tall = T(0) * z, g = c.createLinearGradient(0, Y - tall * 1.15, 0, Y); const deep = (base[0] + base[1] + base[2]) / 3 < 135; g.addColorStop(0, css(pale(base, deep ? .03 : .22))); g.addColorStop(1, css(dark(base, deep ? .16 : .07))); c.fillStyle = g; c.fill(F); // a dark crumb stays dark
  const spot = (lo, hi) => { const u = R() * 1.94 - .97, v = lo + R() * (hi - lo); return [x0 + u * hw * z, Y - v * T(u) * z]; };
  const area = Math.min(260, 2 * hw * T(.4)), tight = d.bubbles < .13 && !d.tunnels, wild = d.bubbles, few = small ? .3 : 1;
  for (let i = area * (tight ? 3 : 7.5) * few; i > 0; i--) { const [x, y] = spot(0, 1); pore(c, x, y, (.035 + R() * .07) * z, base, .16 + R() * .16, R, false); }
  for (let i = area * (tight ? .12 : 1.25) * few; i > 0; i--) { const [x, y] = spot(.04, .92); pore(c, x, y, (.09 + R() * R() * (.16 + .42 * wild)) * z, base, .26 + R() * .16, R, !small); }
  if (wild > .45) for (let i = area * .13 * (wild - .3) / .5; i > 0; i--) { const [x, y] = spot(.25, .85); pore(c, x, y, (.3 + R() * .5) * z, base, .42, R, true); }
  if (d.tunnels) for (let i = 0; i < 13; i++) { // overmixed: long holes that all point up
    const u = -.86 + i / 12 * 1.72 + R() * .06, q = T(u) * z, x = x0 + u * hw * z, y = Y - q * (.35 + R() * .3), h = q * (.12 + R() * .16), a = (R() - .5) * .35;
    c.fillStyle = css(mix(base, [105, 50, 15], .5)); c.beginPath(); c.ellipse(x, y, z * .2, h, a, 0, TAU); c.fill(); c.strokeStyle = css(pale(base, .75)); c.lineWidth = z * .08; c.beginPath(); c.ellipse(x, y, z * .2, h, a, -1.2, 1.5); c.stroke(); }
  if (d.layers > .3) for (let i = 1; i < 6; i++) { // a flaky biscuit: thin sheets with air between them, where the cold butter was
    const v = i / 6, S = rng(i * 13 + 5), line = dy => { c.beginPath(); for (let j = 0; j <= 14; j++) { const u = -.94 + 1.88 * j / 14, y = Y - T(u) * z * (v + .035 * Math.sin(j * 1.9 + i * 2)) + dy * z; j ? c.lineTo(x0 + u * hw * z, y) : c.moveTo(x0 + u * hw * z, y); } c.stroke(); };
    c.lineCap = 'round'; c.setLineDash([z * (1.2 + S()), z * .25]); c.strokeStyle = css(mix(base, [150, 88, 30], .62)); c.lineWidth = z * .13; line(0); c.strokeStyle = css(pale(base, .7)); c.lineWidth = z * .1; line(.12); c.setLineDash([]); }
  if (d.lumps) for (let i = 0; i < d.lumps * 20; i++) { // dry flour that never met the milk
    const [x, y] = spot(.12, .85), w = z * (.3 + R() * .5); c.fillStyle = '#fffdf4'; c.strokeStyle = css(mix(base, [130, 95, 60], .55)); c.lineWidth = Math.max(1, z * .09); c.beginPath(); c.ellipse(x, y, w, w * .75, R() * 3, 0, TAU); c.fill(); c.stroke(); c.fillStyle = css(mix(base, [170, 140, 100], .4), .7); for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(x + (R() - .5) * w, y + (R() - .5) * w * .7, z * .05, 0, TAU); c.fill(); } }
}
function rawPatch(c, d, x0, Y, hw, z, T, R) {
  let all = 0, at = 0, sum = 0; d.slices.forEach(s => { const w = (1 - s.set) * s.d; all += w; at += w * (sum + s.d / 2); sum += s.d; }); at = all ? at / all / sum : .5; all /= sum; if (all <= .02) return;
  const q = Math.sqrt(all), cy = Y - T(0) * z * (1 - at) * .9, rx = hw * z * .94 * q, ry = T(0) * z * .56 * q, col = pop(d.wetColor), p = new Path2D, n = 18, k = [];
  for (let i = 0; i < n; i++) k.push(1 + .05 * Math.sin(i * 2.1 + d.seed) + R() * .06); for (let i = 0; i <= n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, r = k[i % n], s = k[(i + 1) % n], P = [x0 + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r], Q = [x0 + Math.cos(b) * rx * s, cy + Math.sin(b) * ry * s]; i ? p.quadraticCurveTo(...P, (P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2) : p.moveTo((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2); }
  const g = c.createLinearGradient(0, cy - ry, 0, cy + ry); g.addColorStop(0, css(pale(col, .3))); g.addColorStop(1, css(dark(col, .06))); c.fillStyle = g; c.fill(p); c.strokeStyle = css(dark(col, .35)); c.lineWidth = Math.max(1.2, z * .17); c.stroke(p);
  if (rx > z) { c.strokeStyle = 'rgba(255,255,255,.88)'; c.lineCap = 'round'; c.lineWidth = Math.min(z * .32, ry * .2); c.beginPath(); c.ellipse(x0 - rx * .1, cy, rx * .7, ry * .62, 0, 3.5, 4.45); c.stroke(); c.beginPath(); c.ellipse(x0 - rx * .1, cy, rx * .7, ry * .62, 0, 4.65, 4.78); c.stroke(); }
}
function crust(c, d, x0, Y, hw, z, T, path, R) { // color comes from top and bottom on their own, thickness from how long it browned
  const g = f => { const q = c.createLinearGradient(0, Y - T(0) * z, 0, Y); q.addColorStop(0, css(f(pop(d.top)))); q.addColorStop(.6, css(f(pop(d.top)))); q.addColorStop(1, css(f(pop(d.bottom)))); return q; }, w = (.42 + d.crust * 3.2) * z * (d.sheet ? .55 : 1); c.lineJoin = 'round';
  for (const [k, f, a] of [[2.3, v => mix(v, pop(d.inside), .5), .6], [1.45, v => pale(v, .1), 1], [.6, v => dark(v, .22), 1]]) { c.globalAlpha = a; c.strokeStyle = g(f); c.lineWidth = w * k; c.stroke(path); } c.globalAlpha = 1;
  if (z > 7) for (let i = 0; i < hw * 14; i++) { const u = R() * 1.96 - .98, y = Y - T(u) * z + R() * w * .6; c.fillStyle = R() < .5 ? css(dark(pop(d.top), .4), .5) : css(pale(pop(d.top), .5), .6); c.beginPath(); c.ellipse(x0 + u * hw * z, y, z * (.04 + R() * .09), z * (.03 + R() * .05), 0, 0, TAU); c.fill(); }
}
function outside(c, d, x0, Y, hw, z, T, path, R) {
  const B = u => bow(d, u) * z; // the browned side of an uncut slab
  const top = pop(d.top), g = c.createLinearGradient(0, Y - T(0) * z, 0, Y); g.addColorStop(0, css(pale(top, .16))); g.addColorStop(.5, css(top)); g.addColorStop(1, css(pop(d.bottom))); c.fillStyle = g; c.fill(path);
  if (z > 7) for (let i = 0; i < hw * T(0) * 1.6; i++) { const u = R() * 1.9 - .95, y = Y - R() * T(u) * z + B(u); c.fillStyle = R() < .5 ? css(dark(top, .35), .3) : css(pale(top, .6), .5); c.beginPath(); c.ellipse(x0 + u * hw * z, y, z * (.05 + R() * .12), z * (.04 + R() * .07), 0, 0, TAU); c.fill(); }
  if (d.cracks && !d.sheet) { c.strokeStyle = css(dark(top, .5), .6); c.lineWidth = Math.max(1, z * .1); c.lineCap = c.lineJoin = 'round'; for (let i = 0; i < 4; i++) { const u = -.7 + i * .45 + R() * .15; let x = x0 + u * hw * z, y = Y - T(u) * z + B(u); c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++) c.lineTo(x += (R() - .5) * z * 1.4, y += T(0) * z * .13); c.stroke(); } }
  if (d.round && !d.sheet) { // light comes from the left, and the sides turn away from it
    const q = c.createLinearGradient(x0 - hw * z, 0, x0 + hw * z, 0); for (const [k, v] of [[0, css(dark(top, .5), .6)], [.16, css(dark(top, .4), .12)], [.32, css(pale(top, .6), .34)], [.5, css(top, 0)], [.8, css(dark(top, .4), .22)], [1, css(dark(top, .55), .75)]]) q.addColorStop(k, v); c.fillStyle = q; c.fill(path);
    if (hw * z > 26) shine(c, z, x0 - hw * z * .62, Y - T(-.5) * z * .8 + B(-.55), hw * z * .22, .16); return; }
  if (hw * z > 26) shine(c, z * (d.sheet ? .7 : 1), x0 - hw * z * .72, Y - T(-.62) * z * .84, hw * z * .3, -.07);
}
function frost(c, d, x0, Y, hw, z, T, path, R) {
  c.fillStyle = `rgba(206,236,255,${.5 * d.frost})`; c.fill(path); c.lineCap = 'round'; c.lineWidth = Math.max(1, z * .13);
  for (let i = 0; i < (d.sheet ? 5 : 17); i++) { const u = R() * 1.8 - .9, x = x0 + u * hw * z, y = Y - (.1 + R() * .8) * T(u) * z + (d._open ? 0 : bow(d, u) * z), q = z * (.25 + R() * .35); c.strokeStyle = `rgba(255,255,255,${.95 * d.frost})`; for (let j = 0; j < 3; j++) { const a = j * 1.047; c.beginPath(); c.moveTo(x - Math.cos(a) * q, y - Math.sin(a) * q); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); c.stroke(); } }
}

// ---- goo that slumps on the plate instead of sitting in the pan
const GOO = [[-270, 40], [-250, -30], [-190, -50], [-160, -130], [-90, -150], [-40, -110], [10, -190], [90, -190], [120, -110], [190, -120], [230, -50], [280, -10], [262, 52], [200, 66], [160, 62], [150, 112], [118, 122], [98, 72], [0, 82], [-90, 70], [-150, 86], [-210, 68]];
const SPOTS = [[-205, 20], [-120, -84], [20, -140], [165, -60], [222, 24], [60, -112], [-66, 44], [112, 34], [-150, -10], [70, -30], [-18, -78], [-60, -20], [150, 10], [0, 30]];
const isGoo = d => d.form === 'pool' && !!d.blobs;
function goo(c, d, X, Y, z) {
  const s = z / 27, p = new Path2D, n = GOO.length, at = i => [X + GOO[i % n][0] * s, Y + (GOO[i % n][1] - 40) * s], top = pop(d.top);
  for (let i = 0; i <= n; i++) { const a = at(i), b = at(i + 1), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; i ? p.quadraticCurveTo(...a, ...m) : p.moveTo(...m); }
  backing(c, z, [p], .4); const g = c.createLinearGradient(0, Y - 220 * s, 0, Y + 60 * s); g.addColorStop(0, css(pale(top, .32))); g.addColorStop(1, css(dark(top, .08))); c.fillStyle = g; c.fill(p); c.save(); c.clip(p);
  const R = rng(d.seed + 3); c.fillStyle = 'rgba(255,255,255,.28)'; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(X + (R() * 2 - 1) * 250 * s, Y + (R() * 260 - 200) * s, (3 + R() * 9) * s, 0, TAU); c.fill(); }
  let j = 0; for (const P of d.pieces) for (let i = 0; i < Math.min(14, P.n * 3) && j < SPOTS.length; i++, j++) piece(c, P, j, X + SPOTS[j][0] * s, Y + (SPOTS[j][1] - 40) * s, z * (P.shape === 'fish' ? 1 : .62), (R() - .5) * .9, z);
  c.restore(); ink(c, z, p); shine(c, z, X - 130 * s, Y - 158 * s, z * 1.1, -.35); shine(c, z, X + 14 * s, Y - 196 * s, z * 1.2, -.3);
}

// ---- the top of the food, seen from a little above
const HEAPS = { powder: heap, swirl, butter };
// whole dishes with a shape of their own, from dishes.js: { draw, tall, area, open, foot }
const FORMS = {};
// points along the back edge. A slab has squarish back corners, half a cookie is round
function behind(d, x0, Y, hw, z, flat, on) {
  const L = [], n = d.sheet || d.round ? 2 : on ? 16 : 9, deep = d.sheet ? hw * .52 : d.round ? RB : on ? 3.1 : DEEP;
  for (let i = 0; i <= 72; i++) { const u = Math.sin((i / 36 - 1) * TAU / 4), v = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), n)), 1 / n); const h = VZ * edge(d, u, flat, v); let up = h + deep * v; if (d.round && !d.sheet && !flat) for (let k = 0; k < 6; k++) up = Math.max(up, VZ * edge(d, u, false, v * k / 6) + deep * v * k / 6); L.push([x0 + u * (hw + FIT(h, on)) * z * (1 - (d.sheet || d.round ? 0 : .075) * v), Y - up * z]); }
  return L;
}
function topSide(c, d, x0, Y, hw, z, T, R, flat, on, cut) {
  const O = d.round && !d.sheet;
  const L = behind(d, x0, Y, hw, z, flat, on), p = new Path2D, N = 40, deep = (d.sheet ? hw * .52 : O ? RB : on ? 3.1 : DEEP) * z, y0 = Y - (T(0) - bow(d, 0, cut)) * z; p.moveTo(...L[0]); L.forEach(q => p.lineTo(...q)); for (let i = N; i >= 0; i--) { const u = O ? -Math.cos(Math.PI * i / N) : 2 * i / N - 1; p.lineTo(x0 + u * (hw + FIT(T(u), on)) * z, Y - (T(u) - bow(d, u, cut)) * z); } p.closePath();
  return [p, () => {
    const top = pop(d.top), hi = Math.min(...L.map(q => q[1])), g = c.createLinearGradient(0, hi, 0, y0 + deep * .3); g.addColorStop(0, css(dark(top, flat ? .06 : .16))); g.addColorStop(.25, css(pale(top, flat ? .16 : .1))); g.addColorStop(.75, css(pale(top, flat ? .34 : .26))); g.addColorStop(1, css(top)); c.fillStyle = g; c.fill(p); c.save(); c.clip(p);
    const at = O ? (u, v) => { const s = side(u) * (cut ? v : 2 * v - 1); return [x0 + u * hw * z, Y - VZ * edge(d, u, flat, Math.abs(s)) * z - deep * s]; } : (u, v) => [x0 + u * hw * z * (1 - .075 * v), Y - VZ * edge(d, u, flat, v) * z - deep * v];
    if (!flat) {
      if (O) { const q = c.createRadialGradient(0, 0, hw * z * .62, 0, 0, hw * z); q.addColorStop(0, css(top, 0)); q.addColorStop(1, css(dark(top, .4), .7)); c.save(); c.translate(x0, Y - rimAt(d, 1, flat) * z); c.scale(1, RB / hw); c.fillStyle = q; c.fillRect(-hw * z * 1.2, -hw * z * 4, hw * z * 2.4, hw * z * 6); c.restore(); }
      else for (const s of [-1, 1]) { const q = c.createLinearGradient(x0 + s * hw * z, 0, x0 + s * hw * z * .74, 0); q.addColorStop(0, css(dark(top, .4), .75)); q.addColorStop(1, css(top, 0)); c.fillStyle = q; c.fill(p); } // edges brown first
      if (d.fall > .06) { const [x, y] = at(0, .45), q = c.createRadialGradient(0, 0, 0, 0, 0, hw * z * .62); q.addColorStop(0, css(dark(top, .45), Math.min(.8, d.fall * 2.4))); q.addColorStop(1, css(dark(top, .45), 0)); c.save(); c.translate(x, y); c.scale(1, .24); c.fillStyle = q; c.fillRect(-hw * z, -hw * z, 2 * hw * z, 2 * hw * z); c.restore(); } // the sunken middle
      if (z > 6) for (let i = 0; i < hw * 11; i++) { const [x, y] = at(R() * 1.9 - .95, R() * .95); c.fillStyle = R() < .55 ? css(dark(top, .4), .35) : css(pale(top, .7), .55); c.beginPath(); c.ellipse(x, y, z * (.06 + R() * .16), z * (.03 + R() * .07), 0, 0, TAU); c.fill(); }
      if (d.cracks) for (let i = 0; i < 3; i++) { let u = -.55 + i * .42 + R() * .2, v = .12 + R() * .15; for (const [col, lw, dy] of [[css(dark(top, .55), .85), .3, 0], [css(pale(pop(d.inside), .1), .55), .11, .1]]) { const S = rng(d.seed + i * 7 + 5); let a = u, b = v; c.strokeStyle = col; c.lineWidth = z * lw; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let j = 0; j < 6; j++) { const [x, y] = at(a, b); j ? c.lineTo(x, y + dy * z) : c.moveTo(x, y + dy * z); a += (S() - .5) * .13; b += .12; } c.stroke(); } }
    } else if (d.simmer) { c.strokeStyle = `rgba(255,255,255,${.85 * d.simmer})`; c.lineWidth = z * .1; for (let i = 0; i < 14; i++) { const [x, y] = at(R() * 1.8 - .9, .1 + R() * .8), r = z * (.2 + R() * .4); c.beginPath(); c.ellipse(x, y, r, r * .5, 0, 0, TAU); c.stroke(); } }
    for (const P of d.pieces) { const n = Math.min(d.sheet ? 4 : 9, Math.ceil(P.n * (P.shape === 'fish' ? .8 : 1.4))); for (let j = 0; j < n; j++) { const [x, y] = at(((j + .5) / n * 2 - 1) * .8 + (R() - .5) * .1, .2 + R() * .6); c.save(); c.translate(x, y); c.scale(1, .62); c.translate(-x, -y); piece(c, P, j + 1, x, y, z * (P.shape === 'fish' ? 1.05 : d.sheet ? .5 : .62), (R() - .5) * 1.2, z); c.restore(); } }
    if (d.frost) { c.fillStyle = `rgba(226,240,250,${.24 * d.frost})`; c.fill(p); stars(c, z, d.sheet ? 4 : 11, d.frost, () => at(R() * 1.8 - .9, .1 + R() * .8), R, .5); }
    c.strokeStyle = `rgba(255,255,255,${flat ? .8 : .5})`; c.lineCap = 'round'; c.lineWidth = z * (flat ? .32 : .26); for (const [a, b] of [[-.78, -.38], [-.3, -.24]]) { c.beginPath(); for (let i = 0; i <= 8; i++) { const q = at(a + (b - a) * i / 8, .74); i ? c.lineTo(...q) : c.moveTo(...q); } c.stroke(); }
    c.restore();
  }];
}
function stars(c, z, n, a, at, R, squash = 1) { c.lineCap = 'round'; c.lineWidth = Math.max(1, z * .12); c.strokeStyle = `rgba(255,255,255,${.95 * a})`; for (let i = 0; i < n; i++) { const [x, y] = at(), q = z * (.25 + R() * .35); for (let j = 0; j < 3; j++) { const k = j * 1.047; c.beginPath(); c.moveTo(x - Math.cos(k) * q, y - Math.sin(k) * q * squash); c.lineTo(x + Math.cos(k) * q, y + Math.sin(k) * q * squash); c.stroke(); } } }

// a whole cookie (or puddle) lying down
function disc(c, d, x0, Y, hw, z, seed, bare) {
  const flat = d.form === 'pool', R = rng(seed), p = new Path2D, N = 36, top = u => { let m = 0; for (let v = -1; v <= 1; v += .1) if (u * u + v * v <= 1.001) m = Math.max(m, VZ * edge(d, u, flat, v) + v * hw * TILT); return m; }, Tm = VZ * edge(d, 0, flat);
  for (let i = 0; i <= N; i++) { const u = Math.cos(Math.PI * (1 - i / N)); i ? p.lineTo(x0 + u * hw * z, Y - top(u) * z) : p.moveTo(x0 - hw * z, Y - .1 * z); } p.ellipse(x0, Y, hw * z, hw * TILT * z, 0, 0, Math.PI); p.closePath();
  if (!bare) backing(c, z, [p], .4); const col = pop(d.top), cy = Y - Tm * z * .8, g = c.createRadialGradient(-hw * z * .15, -hw * z * .2, 0, 0, 0, hw * z * 1.12); g.addColorStop(0, css(pale(col, .38))); g.addColorStop(.6, css(col)); g.addColorStop(1, css(dark(pop(d.bottom), .16)));
  c.save(); c.clip(p); c.translate(x0, cy); c.scale(1, .52); c.fillStyle = g; c.fillRect(-hw * z * 1.2, -hw * z * 4, hw * z * 2.4, hw * z * 8); c.restore(); c.save(); c.clip(p);
  const at = (r, a) => [x0 + Math.cos(a) * r * hw * z, Y - VZ * edge(d, r * .8, flat) * z * .92 - Math.sin(a) * r * hw * TILT * z];
  if (!flat) { for (let i = 0; i < 26; i++) { const [x, y] = at(Math.sqrt(R()) * .92, R() * TAU); c.fillStyle = R() < .5 ? css(dark(col, .35), .4) : css(pale(col, .7), .6); c.beginPath(); c.ellipse(x, y, z * (.08 + R() * .16), z * (.04 + R() * .08), 0, 0, TAU); c.fill(); }
    c.strokeStyle = css(dark(col, .4), .55); c.lineCap = 'round'; c.lineWidth = z * .13; for (let i = 0; i < (d.cracks ? 6 : 3); i++) { const a = R() * TAU, r = .45 + R() * .3; c.beginPath(); c.moveTo(...at(r, a)); c.quadraticCurveTo(...at(r + .1, a + .25), ...at(r, a + .5)); c.stroke(); } }
  let k = 0; for (const P of d.pieces) { const n = Math.min(P.shape === 'fish' ? 2 : 7, Math.ceil(P.n * 1.7)); for (let j = 0; j < n; j++, k++) { const [x, y0] = at(j ? .3 + .34 * R() : .1, k * 2.4 + seed), y = y0 + z * .35; piece(c, P, j + bi(seed), x, y, z * (P.shape === 'fish' ? .85 : .5) * Math.min(1, hw / 3.2), (R() - .5) * 1.4, z); } }
  if (d.frost) { c.fillStyle = `rgba(214,240,255,${.5 * d.frost})`; c.fill(p); stars(c, z, 4, d.frost, () => at(R() * .8, R() * TAU), R, .6); }
  c.restore(); ink(c, z, p); c.save(); c.clip(p); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineCap = 'round'; c.lineWidth = z * .26; c.beginPath(); c.ellipse(x0, Y - Tm * z * .86, hw * z * .72, hw * TILT * z * .66, 0, 3.6, 4.3); c.stroke(); c.restore();
}
const bi = s => s % 4;

// ---- decorations (TK.dress): strokes of frosting and drizzle, then toppings. x is in units from the middle, y from 0 (the plate) to 1 (the top)
const SIX = [[-9.4, 4.7], [0, 4.9], [9.4, 4.7], [-10.4, 0], [0, -.2], [10.4, 0]]; // where the cookies lie on the sheet
const high = d => tall0(d, false), sized = d => d.sheet ? .66 : 1, WIDE = { frosting: 2.9, drizzle: .7 };
const BIG = { bits: .72, candle: 1.15, cherry: .95, dollop: 1.05, drop: .72, bear: .85, pillow: 1.02, berry: .82, tree: 1.35, fish: 1.55, specks: 1, pat: 1.7, gloss: 1.9, spoonful: 1.9, leaf: .95, dice: .8, round: 1.1, wedge: 1.5, chip: 1.7 };
// where a decoration can land: hi and lo are the top and bottom of the food at x, on is false for the bare plate next to it
function reach(d, x) {
  if (FORMS[d.form]) { const a = FORMS[d.form].area(d), u = 1 - (x / a.hw) ** 2; if (u > 0) return { hi: a.y + a.b * Math.sqrt(u), lo: a.y - a.b * Math.sqrt(u), on: true }; }
  else if (d.sheet) return Math.abs(x) < 14.6 ? { hi: 4.9 + 5 * TILT * 2 + .6, lo: -2, on: true } : null;
  const runny = d.form === 'pool' && !isGoo(d), H = high(d), a = Math.abs(x);
  if (d.form === 'solid' || runny) { const hw = runny ? 10 : 9.6; if (a < hw - .2) { if (!d._b) Object.defineProperty(d, '_b', { value: behind(d, 0, 0, hw, 1, runny, runny) }); const L = d._b; let i = 1; while (i < L.length - 1 && L[i][0] < x) i++; const p = L[i - 1], q = L[i], t = q[0] > p[0] ? cl((x - p[0]) / (q[0] - p[0])) : 0; return { hi: -(p[1] + (q[1] - p[1]) * t) - .25, lo: (runny ? VZ * edge(d, x / hw, true) : 0) - bow(d, x / hw), on: true }; } if (runny) return null; }
  else if (a < 8.6 && !FORMS[d.form]) return { hi: H * (d.form === 'swirl' ? 1 - a / 10 : Math.sqrt(1 - a * a / 90)) - .3, lo: 0, on: true };
  return a < 12.4 ? { hi: 3.6 * Math.sqrt(1 - a * a / 160), lo: -3 * Math.sqrt(1 - a * a / 160), on: false } : null;
}
const front = d => d.form === 'solid' && !d.sheet ? (rimAt(d, 0, false) - bow(d, 0)) / high(d) : .5;
// what the "do it for me" button needs to know about a round cake: how high the rim is, and how it curves
const ring = d => d.form === 'solid' && d.round && !d.sheet ? { rim: rimAt(d, 1, false), up: Math.max(0, VZ * (edge(d, 0, false) - edge(d, 1, false))), bow: RB, hw: 9.35 } : null;
function along(p, H) { // even little steps along a stroke, so drips and the cut look the same however fast it was drawn
  const L = [[p[0], p[1] * H]]; for (let i = 2; i < p.length; i += 2) { const a = L[L.length - 1], x = p[i], y = p[i + 1] * H, n = Math.floor(Math.hypot(x - a[0], y - a[1]) / .45); for (let j = 1; j <= n; j++) L.push([a[0] + (x - a[0]) * j / n, a[1] + (y - a[1]) * j / n]); } return L; }
// the points a drawn stroke really passes through, because it cuts the corners off the ones it was given
function rounded(p) { if (p.length < 6) return p; const o = [p[0], p[1]], n = p.length; let x = p[0], y = p[1]; for (let i = 2; i < n - 2; i += 2) { const a = (p[i] + p[i + 2]) / 2, b = (p[i + 1] + p[i + 3]) / 2; for (const t of [.33, .67, 1]) { const u = 1 - t; o.push(u * u * x + 2 * u * t * p[i] + t * t * a, u * u * y + 2 * u * t * p[i + 1] + t * t * b); } x = a; y = b; } o.push(p[n - 2], p[n - 1]); return o; }
// sag: how a point moves once the frosting is soft
function strokePath(p, H, X, Y, z, sag) { const q = new Path2D, at = i => [X + p[i] * z, Y - sag(p[i], p[i + 1] * H) * z]; q.moveTo(...at(0)); if (p.length < 4) { const a = at(0); q.lineTo(a[0] + .01, a[1]); return q; } for (let i = 2; i < p.length - 2; i += 2) { const a = at(i), b = at(i + 2); q.quadraticCurveTo(...a, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } q.lineTo(...at(p.length - 2)); return q; }
/* Frosting on a cake is one smooth coat, not a row of strokes. All the strokes are poured into one shape, trimmed to just
 * outside the cake, and then lit the way the cake is: a light top, a soft edge all the way around, sides that turn away. */
const OFF = [];
function spread(c, d, X, Y, z, L, o) {
  const m = c.getTransform(), H = high(d), box = [[-15, H + 4], [15, H + 4], [-15, -8], [15, -8]].map(([x, y]) => m.transformPoint({ x: X + x * z, y: Y - y * z })), W = c.canvas.width, h0 = c.canvas.height, x0 = Math.max(0, Math.floor(Math.min(...box.map(p => p.x)))), y0 = Math.max(0, Math.floor(Math.min(...box.map(p => p.y)))), w = Math.min(W, Math.ceil(Math.max(...box.map(p => p.x)))) - x0, h = Math.min(h0, Math.ceil(Math.max(...box.map(p => p.y)))) - y0; if (w < 1 || h < 1) return;
  const sheet = i => { const q = OFF[i] || (OFF[i] = document.createElement('canvas')); if (q.width < w || q.height < h || q.width > w * 3 + 400) { q.width = w; q.height = h; } const g = q.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, q.width, q.height); g.setTransform(m.a, m.b, m.c, m.d, m.e - x0, m.f - y0); g.lineCap = g.lineJoin = 'round'; return g; };
  const hw = 9.6, soft = Math.max(...L.map(q => q.m)), N = 40, rimY = u => Y - (rimAt(d, u, false) - bow(d, u)) * z, back = behind(d, X, Y, hw, z, false, false), body = new Path2D, lid = new Path2D, lip = new Path2D;
  back.forEach((q, i) => { body[i ? 'lineTo' : 'moveTo'](...q); lid[i ? 'lineTo' : 'moveTo'](...q); }); for (let i = N; i >= 0; i--) { const u = -Math.cos(Math.PI * i / N), x = X + u * hw * z; body.lineTo(x, Y + bow(d, u) * z); lid.lineTo(x, rimY(u)); lip[i === N ? 'moveTo' : 'lineTo'](x, rimY(u)); } body.closePath(); lid.closePath();
  const strokes = (g, more, ink) => { let was = ''; for (const q of L) { const col = css(q.col); if (!ink && was && was !== col) { g.strokeStyle = css(dark(q.col, .3)); g.lineWidth = (q.w + .3) * z; g.stroke(q.path); } was = col; g.strokeStyle = ink || col; g.lineWidth = q.w * z + more; g.stroke(q.path); } };
  const drips = (g, more, ink) => { for (const q of L) for (const [p, k] of q.dp) { g.strokeStyle = g.fillStyle = ink || css(q.col); g.lineWidth = k[3] * z + more; g.stroke(p); if (k[4]) { g.beginPath(); g.ellipse(X + k[0] * z, Y - k[2] * z, k[3] * (k[3] > .5 ? 2.3 : 1.5) * z + more / 2, k[3] * .75 * z + more / 2, 0, 0, TAU); g.fill(); } } };
  const cutTo = (g, fat) => { const f = sheet(2); f.fillStyle = f.strokeStyle = '#000'; f.lineWidth = fat * 2; f.stroke(body); f.fill(body); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(OFF[2], 0, 0); g.restore(); }, fat = (.55 + soft * .9) * z;
  const a = sheet(0); strokes(a, o * 2, INK); cutTo(a, fat + o); drips(a, o * 2, INK); const g = sheet(1); strokes(g, 0); cutTo(g, fat); drips(g, 0);
  // the light
  const col = L[L.length - 1].col, white = col[0] + col[1] + col[2] > 690, shade = white ? [150, 126, 204] : dark(col, .55), deep = Math.max(z, Y + bow(d, 0) * z - rimY(0)); g.globalCompositeOperation = 'source-atop';
  const under = new Path2D(); under.addPath(lip); under.lineTo(X - 16 * z, rimY(-1)); under.lineTo(X - 16 * z, Y + 9 * z); under.lineTo(X + 16 * z, Y + 9 * z); under.lineTo(X + 16 * z, rimY(1)); under.closePath();
  let q = g.createLinearGradient(0, rimY(0), 0, rimY(0) + deep); q.addColorStop(0, css(shade, white ? .1 : .12)); q.addColorStop(1, css(shade, white ? .34 : .36)); g.fillStyle = q; g.fill(under);
  if (d.round) { q = g.createLinearGradient(X - 10.2 * z, 0, X + 10.2 * z, 0); for (const [k, v] of [[0, css(shade, .42)], [.14, css(shade, .1)], [.3, 'rgba(255,255,255,.3)'], [.48, css(shade, 0)], [.78, css(shade, .16)], [1, css(shade, .5)]]) q.addColorStop(k, v); g.fillStyle = q; g.fill(under); }
  g.fillStyle = css(pale(col, .13), .75); g.fill(lid);
  if (z > 4) { // a few long passes of the spatula, most of them only a change in the light
    const S = rng(d.seed + 5), n = Math.max(2, Math.round(deep / z / 2.6)), arc = (y, s, t, c1, lw) => { g.strokeStyle = c1; g.lineWidth = lw * z; g.beginPath(); for (let j = 0; j <= 14; j++) { const u = s + (t - s) * j / 14; g[j ? 'lineTo' : 'moveTo'](X + u * hw * z, rimY(u) + y * z + Math.sin(j * .45 + y) * .07 * z); } g.stroke(); };
    for (let i = 0; i < n; i++) { const y = (i + .75) / (n + .3) * deep / z, s = -.86 + S() * .5, t = Math.min(.9, s + .7 + S() * .6); arc(y, s, t, `rgba(255,255,255,${.34 + .2 * soft})`, .2); arc(y + .3, s + .06, t + .04, css(shade, .13), .24); }
    g.lineCap = 'round'; for (const [k, s, t] of [[.72, 3.5, 5.3], [.46, .3, 2.2], [.2, 3.3, 5.6]]) { const cy = d.round ? rimY(1) - (ring(d) || { up: 0 }).up * z * (1 - k * k) : (back[36][1] + rimY(0)) / 2, ry = (d.round ? RB : (rimY(0) - back[36][1]) / z / 2) * k; for (const [dy, c1, lw] of [[.14, css(shade, .2), .26], [0, 'rgba(255,255,255,.75)', .18]]) { g.strokeStyle = c1; g.lineWidth = lw * z; g.beginPath(); g.ellipse(X, cy + dy * z, hw * k * z, Math.max(.05, ry * z), 0, s, t); g.stroke(); } }
  }
  g.save(); g.translate(0, .34 * z); g.strokeStyle = css(shade, .26); g.lineWidth = .34 * z; g.stroke(lip); g.restore(); g.strokeStyle = 'rgba(255,255,255,.72)'; g.lineWidth = .34 * z; g.stroke(lip); // the edge, where the top turns into the side
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (const i of [0, 1]) c.drawImage(OFF[i], 0, 0, w, h, x0, y0, w, h); c.restore();
}
// grown: how far along each stroke's melting is, for the few seconds when it happens in front of you
function dress(c, d, X, Y, z, grown) {
  const D = d.deco, floor = (FORMS[d.form] || {}).floor /* where a drip lands, when that isn't the plate in front */, H = high(d), sc = sized(d), F = front(d) * H, sunk = d.form === 'pool' && !isGoo(d) && !d.frost; if (!D) return; c.save(); lean(c, d, Y); c.lineCap = c.lineJoin = 'round';
  const S = D.s.map((s, i) => { const g = grown ? grown(i) : 1, m = s.m * g, f = s.k === 'frosting', w = WIDE[s.k] * sc * (1 + (f ? -.3 : .45) * m), low0 = d.sheet ? -9 : -.7, sag = (x, y) => { const low = low0 - bow(d, x / 9.6); return y < low ? y : Math.max(low, y - m * sc * (f ? (d.sheet ? .5 : 2.6) + (d.sheet ? .3 : 1.5) * Math.sin(x * 1.15 + d.seed) : .3)); }, R = rng(i * 97 + 13), drips = [];
    if (!sunk) along(f ? s.p : rounded(s.p), H).forEach(([x, y], j) => { if (j % (f ? 5 : 3) || R() > (f ? .55 * m : .3 + .4 * m)) return; const down = bow(d, x / 9.6), side = !d.sheet && y < (d.round && d.form === 'solid' ? rimAt(d, x / 9.6, false) - down : F) + .3, len = f ? m > .12 ? m * H * (.2 + R() * .7) : 0 : (side ? .5 + R() * 1.1 : 0) * sc + m * H * R() * .5, bottom = d.sheet ? y - 1.6 * m : floor ? floor(d, x) - .2 * m : -1.2 * m - .1 - down, to = Math.max(bottom, sag(x, y) - len); if (len > .3 && y > -down && sag(x, y) > to) drips.push([x + (R() - .5) * w * .5, Math.max(to, sag(x, y) - (f ? w * .35 : 0)), to, w * (f ? .28 + R() * .2 : .75), to <= bottom + .01 && m > .3 && !d.sheet]); });
    const path = strokePath(s.p, H, X, Y, z, sag), dp = drips.map(q => { const p = new Path2D; p.moveTo(X + q[0] * z, Y - q[1] * z); p.lineTo(X + q[0] * z, Y - q[2] * z); return [p, q]; });
    return { s, f, m, w, sag, path, dp, col: pop(s.color) }; });
  if (sunk) c.globalAlpha = .5;
  const cakey = d.form === 'solid' && !d.sheet;
  for (const f of [true, false]) { const L = S.filter(q => q.f === f), o = outline(z) * (f ? 1 : .8); if (f && cakey) { if (L.length) spread(c, d, X, Y, z, L, o); continue; }
    c.strokeStyle = INK; for (const q of L) { c.lineWidth = q.w * z + o * 2; c.stroke(q.path); for (const [p, k] of q.dp) { c.lineWidth = k[3] * z + o * 2; c.stroke(p); if (k[4]) { c.fillStyle = INK; c.beginPath(); c.ellipse(X + k[0] * z, Y - k[2] * z, k[3] * (k[3] > .5 ? 2.3 : 1.5) * z + o, k[3] * .75 * z + o, 0, 0, TAU); c.fill(); } } }
    for (const q of L) { const a = f ? 1 : 1 - .45 * q.m, lay = (w, col, dx = 0, dy = 0) => { c.save(); c.translate(dx * z, dy * z); c.strokeStyle = c.fillStyle = col; c.lineWidth = w * z; c.stroke(q.path); for (const [p, k] of q.dp) { c.lineWidth = k[3] * z * w / q.w; c.stroke(p); if (k[4]) { c.beginPath(); c.ellipse(X + k[0] * z, Y - k[2] * z, k[3] * (k[3] > .5 ? 2.3 : 1.5) * z, k[3] * .75 * z, 0, 0, TAU); c.fill(); } } c.restore(); };
      const low = mix(dark(q.col, .17), [196, 172, 236], q.col[0] + q.col[1] + q.col[2] > 690 ? .3 : 0); c.globalAlpha = sunk ? .5 : a; lay(q.w, css(low)); lay(q.w * .82, css(q.col), -q.w * .04, -q.w * .07); if (!f) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = q.w * .2 * z; c.save(); c.translate(-q.w * .1 * z, -q.w * .22 * z); c.stroke(q.path); c.restore(); } c.globalAlpha = sunk ? .5 : 1; }
    if (f) for (const q of L) { // the marks of the spatula: long swoops, softer as it melts
      const P = along(q.s.p, H), w = q.w; c.save(); c.globalAlpha = sunk ? .4 : 1; for (let i = 1; i < P.length; i += 6) { const e = P[Math.min(P.length - 1, i + 4)], h = P[Math.min(P.length - 1, i + 2)], at = (v, up) => [X + v[0] * z, Y - (q.sag(...v) + up * w) * z], k = i % 4 ? .06 : 0;
        for (const [up, col, lw] of [[-.27 + k, css(dark(q.col, .3), .3 * (1 - .8 * q.m)), .11], [.2 - k, `rgba(255,255,255,${.62 - .15 * q.m})`, q.m > .3 ? .13 : .08]]) { c.strokeStyle = col; c.lineWidth = lw * w * z; c.beginPath(); c.moveTo(...at(P[i], up)); c.quadraticCurveTo(...at(h, up + .16), ...at(e, up - .03)); c.stroke(); } } c.restore(); } }
  c.globalAlpha = sunk ? .8 : 1;
  // a torn or cut round bread shows only its back half, so what was near the front moves up there with it
  const A = d.cut && d.form === 'round' ? FORMS.round.area(d) : null, up = y => A ? A.y + Math.abs(y - A.y) - 1.4 : y;
  D.t.map((t, i) => [t, i]).sort((a, b) => b[0].r - a[0].r || b[0].y - a[0].y).forEach(([t, i]) => { const q = BIG[t.shape] * (d.sheet ? .72 : 1) * z, stand = t.shape === 'candle' ? .25 : 0; piece(c, { shape: t.shape, color: t.color, melt: t.m, brown: 0, heat: 70, n: 1 }, i, X + t.x * z, Y - (up(t.y * H) - stand - (t.shape === 'candle' || t.r || !D.s.some(s => s.k === 'frosting') ? 0 : t.sag || 0)) * z, q, ['candle', 'dollop', 'cherry'].includes(t.shape) ? 0 : ((i * 37) % 13 / 13 - .5) * 1.1, z); });
  c.restore();
}
// the frosting you see edge on, along the top of a cut slice and down its two ends
function layer(c, d, x0, Y, hw, z, T, shift = [0, 0]) {
  if (!d.deco) return; const H = high(d), sc = sized(d), N = 60, F = [], th = new Float32Array(N + 1), col = [], ends = [null, null];
  for (const s of (shift.length > 1 && d.sheet ? mine(d, shift) : d).deco.s) { const f = s.k === 'frosting', w = WIDE[s.k] * sc * (1 + .3 * s.m), k = (f ? 1.15 : .42) * sc * (1 - .6 * s.m); for (const [a, b] of along(s.p, H)) { const x = a - shift[0], y = b - shift[1];
    for (let i = 0; i <= N; i++) { const u = 2 * i / N - 1, dx = Math.abs(u * hw - x), top = T(u); if (dx > w / 2 || y < top - w * .5 || y > top + (f ? 2.9 * sc : .5)) continue; const v = k * Math.sqrt(1 - Math.pow(dx / (w / 2), 2)); if (v > th[i]) { th[i] = v; col[i] = s.color; } }
    if (f && !d.sheet && y < T(.9)) for (const e of [0, 1]) if (Math.abs(x - (e ? hw : -hw)) < 1.7) { const q = ends[e] = ends[e] || { lo: y, col: s.color, m: s.m }; q.lo = Math.min(q.lo, y); } } }
  const paint = (p, k) => { c.fillStyle = css(pop(k)); ink(c, z, p, 1.6); c.fill(p); };
  ends.forEach((q, e) => { if (!q) return; const s = e ? 1 : -1, x = x0 + s * hw * z, w = .8 * (1 - .5 * q.m), lo = Math.max(0, q.lo - 1.2), p = new Path2D; p.roundRect(Math.min(x, x + s * w * z) - (e ? .15 * z : 0), Y - (T(.95) + .3) * z, (w + .15) * z, (T(.95) + .3 - lo) * z, w * .45 * z); paint(p, q.col); });
  for (let i = 0; i <= N; i++) if (th[i] > .05) { const a = i; while (i < N && th[i + 1] > .05 && String(col[i + 1]) === String(col[a])) i++; const p = new Path2D, at = (j, h) => { const u = 2 * j / N - 1; return [x0 + u * hw * z, Y - (T(u) + h) * z]; }; p.moveTo(...at(a, -.1)); for (let j = a; j <= i; j++) p.lineTo(...at(j, th[j])); for (let j = i; j >= a; j--) p.lineTo(...at(j, -.1)); p.closePath(); paint(p, col[a]); c.save(); c.clip(p); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = z * .16; c.beginPath(); for (let j = a; j <= i; j++) c[j > a ? 'lineTo' : 'moveTo'](...at(j, th[j] * .7)); c.stroke(); c.restore(); }
}
const nearest = (x, y) => { let b = 0, m = 1e9; SIX.forEach((q, i) => { const e = Math.hypot(x - q[0], (y - q[1] - 1.5) * 2); if (e < m) { m = e; b = i; } }); return b; };
// the same dish with only what is on one cookie, so its neighbor's frosting doesn't come along
function mine(d, cookie) { const H = high(d), k = SIX.indexOf(cookie), s = []; for (const q of d.deco.s) { let p = []; const put = () => { if (p.length) s.push({ ...q, p }); p = []; }; for (const [x, y] of along(q.p, H)) nearest(x, y) === k ? p.push(x, y / H) : put(); put(); } return { ...d, deco: { s, t: d.deco.t.filter(t => nearest(t.x, t.y * H) === k) } }; }
// a cut cookie shows two of the six, so use the two with the most on them
function busiest(d) { const n = SIX.map((q, i) => [0, i]), H = high(d), hit = (x, y, k) => { n[nearest(x, y)][0] += k; }; d.deco.s.forEach(s => along(s.p, H).forEach(p => hit(...p, 1))); d.deco.t.forEach(t => hit(t.x, t.y * H, 4)); return n.sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 2).map(q => SIX[q[1]]); }

// what shows between two layers: a band that bulges at the ends, and runs down the front once it is soft
// frosting that goes all the way around holds the fillings in, so they stop bulging
const coated = S => { const L = S.filter(s => s.k === 'frosting').map(s => s.p.filter((v, i) => !(i % 2))); return L.filter(x => Math.min(...x) < -8 && Math.max(...x) > 8).length > 3; };
function between(c, d, g, a, b, X, Y, z, cut, i) {
  const col = pop(g.color), R = rng(d.seed + i * 31 + 9), hw = 9.6, grow = d.stack.grow === undefined ? 1 : d.stack.grow, out = g.out * grow, w = (d.coated || d.deco && coated(d.deco.s) ? .05 : .3 + 1.5 * out) * z, at = (u, y, q) => [X + (q.x + u * (hw - .1)) * z, Y - (y - bow(d, u, cut)) * z], p = new Path2D, lo = u => a.y + (cut ? VZ * edge(a.d, u, false) : rimAt(a.d, u, false)) - .2, hi = b.y + .25 - (b.d.part === d.stack.n && d.stack.air || 0), mid = Y - (hi + lo(1)) / 2 * z;
  p.moveTo(...at(-1, lo(-1), a)); for (let j = 1; j <= 24; j++) p.lineTo(...at(j / 12 - 1, lo(j / 12 - 1), a));
  const e = [at(1, lo(1), a), at(1, hi, b), at(-1, hi, b), at(-1, lo(-1), a)], R1 = Math.max(e[0][0], e[1][0]) + w * 1.35, L1 = Math.min(e[2][0], e[3][0]) - w * 1.35; p.bezierCurveTo(R1, e[0][1] + w * .3, R1, e[1][1], ...e[1]); for (let j = 1; j < 12; j++) p.lineTo(...at(1 - j / 6, hi, b)); p.lineTo(...e[2]); p.bezierCurveTo(L1, e[2][1], L1, e[3][1] + w * .3, ...e[3]); p.closePath();
  const drips = new Path2D, gloss = []; if (!cut) for (let j = 0, n = out > .2 ? Math.round(3 + out * 11) : 0; j < n; j++) { const u = ((j + .5) / n * 2 - 1) * .97 + (R() - .5) * .08, len = (.4 + R() * 3.2 * out) * z, dw = (.5 + R() * .7 * (.5 + out)) * z, [x, y] = at(u, lo(u) + .5, a); drips.roundRect(x - dw / 2, y, dw, len + .5 * z, dw / 2); if (len > z * .9) gloss.push([x - dw * .2, y + len * .45, dw * .2, len * .4]); }
  c.strokeStyle = INK; c.lineJoin = 'round'; c.lineWidth = outline(z) * 2; c.stroke(drips); c.stroke(p); c.fillStyle = css(col); c.fill(drips); const G = c.createLinearGradient(0, Y - hi * z, 0, Y - (lo(1) - .2) * z); G.addColorStop(0, css(dark(col, .16))); G.addColorStop(.35, css(pale(col, .18))); G.addColorStop(1, css(col)); c.fillStyle = G; c.fill(p);
  c.fillStyle = 'rgba(255,255,255,.6)'; for (const [x, y, w1, h1] of gloss) { c.beginPath(); c.roundRect(x, y, w1, h1, w1 / 2); c.fill(); }
  if (!g.bit) { c.save(); c.clip(p); c.strokeStyle = `rgba(255,255,255,${g.color[0] + g.color[1] + g.color[2] > 690 ? .95 : .5})`; c.lineCap = 'round'; c.lineWidth = z * .2; c.beginPath(); for (const [s, t] of [[-.92, -.2], [-.1, .12], [.5, .86]]) { for (let j = 0; j <= 8; j++) { const u = s + (t - s) * j / 8; c[j ? 'lineTo' : 'moveTo'](X + (a.x + u * hw) * z, mid + bow(d, u, cut) * z); } } c.stroke(); c.restore(); }
  else { const fish = g.bit.shape === 'fish', n = fish ? 5 : 9; for (let j = 0; j < n; j++) piece(c, { shape: g.bit.shape, color: g.bit.color, melt: 0, brown: 0, heat: 70, n: 1, soft: 0 }, j * (cut ? 3 : 1) + 1, X + ((a.x + b.x) / 2 + ((j + .5) / n * 2 - 1) * (hw - .5)) * z, mid + bow(d, (j + .5) / n * 2 - 1, cut) * z, z * (fish ? .8 : .72), fish ? 0 : (R() - .5) * .5, z); }
}
function stacked(c, d, X, Y, z, cut, t, still, bare) {
  const Q = pile(d), n = Q.parts.length, one = (q, more) => plain(c, { ...q.d, ...more }, X + q.x * z, Y - q.y * z, z, cut, t, still, true);
  if (!bare) for (const q of Q.parts) one(q, { ghost: 1 }); // the white edge goes behind everything
  Q.parts.forEach((q, i) => { one(q, i === n - 1 ? { whole: d.deco && cut ? { d, X, Y } : null } : { glaze: pop(d.stack.gaps[i].color) }); if (i < n - 1) between(c, d, d.stack.gaps[i], q, Q.parts[i + 1], X, Y, z, cut, i); });
  if (cut && d.deco) { c.save(); lean(c, d, Y); layer(c, d, X, Y, 9.6, z, u => VZ * edge(d, u, false)); c.restore(); }
}
const lean = (c, d, Y) => { if (d.stack) { const k = pile(d).k; c.transform(1, 0, -k, 1, k * Y, 0); } }; // what is on a leaning cake leans too
// bare: in a pan, so no white edge of its own. cut on a cookie sheet means one whole cookie behind and one sliced in front
function food(c, d, X, Y, z, cut, t, still, bare) { plain(c, d, X, Y, z, cut, t, still, bare); if (d.deco && (!cut || d.form !== 'solid')) dress(c, cut ? { ...d, cut } : d, X, Y, z); }
function plain(c, d, X, Y, z, cut, t, still, bare) {
  if (d.stack) return stacked(c, d, X, Y, z, cut, t, still, bare);
  if (still && isGoo(d)) return goo(c, d, X, Y, z); if (HEAPS[d.form]) return HEAPS[d.form](c, d, X, Y, z); if (FORMS[d.form]) return FORMS[d.form].draw(c, d, X, Y, z, !!cut, still ? 0 : t, bare);
  const flat = d.form === 'pool', on = bare && !d.sheet && !d.part, hw = d.sheet ? Math.min(5.1, 2.35 * d.spread) : on ? 10.2 : 9.6, small = z < 9;
  if (d.sheet && !cut) { for (const [x, y, s] of [[-9.4, -4.7, 3], [0, -4.9, 14], [9.4, -4.7, 25], [-10.4, 0, 36], [0, .2, 47], [10.4, 0, 58]]) disc(c, d, X + x * z, Y + y * z, hw, z, s + d.seed, bare); return; }
  const two = d.sheet && d.deco && cut ? busiest(d) : null, over = (q, x, y, r) => { const p = new Path2D; p.ellipse(x, y - 1.6 * z, r * 1.25 * z, r * .95 * z + 1.6 * z, 0, 0, TAU); c.save(); c.clip(p); dress(c, mine(d, q), x - q[0] * z, y + q[1] * z, z); c.restore(); };
  if (d.sheet) { disc(c, d, X - hw * .42 * z, Y - (hw * TILT + 1.7) * z, hw, z, 14 + d.seed, bare); if (two) over(two[1], X - hw * .42 * z, Y - (hw * TILT + 1.7) * z, hw); }
  const x0 = d.sheet ? X + hw * .16 * z : X, O = d.round && !d.sheet && !cut, T = u => O ? rimAt(d, u, flat) : VZ * edge(d, u, flat), path = new Path2D, N = 48, r = Math.min(.5 * z, T(.95) * z * .5); if (d.sheet) Y += .9 * z;
  if (O) { path.moveTo(x0 - hw * z, Y - r); for (let i = 0; i <= N; i++) { const u = -Math.cos(Math.PI * i / N); path.lineTo(x0 + u * (hw + FIT(T(u), on)) * z, Y - (T(u) - bow(d, u)) * z); } path.lineTo(x0 + hw * z, Y - r); path.quadraticCurveTo(x0 + hw * z, Y, x0 + .985 * hw * z, Y + bow(d, .985) * z); for (let i = N - 2; i >= 2; i--) { const u = -Math.cos(Math.PI * i / N); path.lineTo(x0 + u * hw * z, Y + bow(d, u) * z); } path.quadraticCurveTo(x0 - hw * z, Y, x0 - hw * z, Y - r); path.closePath(); } else {
  path.moveTo(x0 - hw * z + r, Y); path.quadraticCurveTo(x0 - hw * z, Y, x0 - hw * z, Y - r); for (let i = 0; i <= N; i++) { const u = -1 + 2 * i / N; path.lineTo(x0 + u * (hw + FIT(T(u), on)) * z, Math.min(Y - r * (1 - Math.abs(u) > .001 ? 0 : 1), Y - T(u) * z)); } path.lineTo(x0 + hw * z, Y - r); path.quadraticCurveTo(x0 + hw * z, Y, x0 + hw * z - r, Y); path.closePath(); }
  const R = rng(77 + d.seed), [lid, paintLid] = topSide(c, d, x0, Y, hw, z, T, rng(31 + d.seed), flat, on, cut); if (!bare || d.ghost) backing(c, z, [lid, path], .4); if (d.ghost) return; paintLid(); if (d.glaze) { c.fillStyle = css(d.glaze); c.fill(lid); } ink(c, z, lid);
  if (cut && (d.deco || d.whole) && !flat) { // only what sits on top, behind the cut
    if (two) over(two[0], x0, Y, hw); else { const p = new Path2D; p.moveTo(x0 - 20 * z, Y - T(-1) * z); for (let i = 0; i <= 40; i++) { const u = i / 20 - 1; p.lineTo(x0 + u * hw * z, Y - T(u) * z); } p.lineTo(x0 + 20 * z, Y - T(1) * z); p.lineTo(x0 + 20 * z, Y - 40 * z); p.lineTo(x0 - 20 * z, Y - 40 * z); p.closePath(); c.save(); c.clip(p); if (d.whole) dress(c, d.whole.d, d.whole.X, d.whole.Y, z); else dress(c, d, x0, Y, z); c.restore(); } }
  c.save(); c.clip(path);
  if (flat) {
    const top = pop(d.top), g = c.createLinearGradient(0, Y - T(0) * z, 0, Y); g.addColorStop(0, css(pale(top, .12))); g.addColorStop(1, css(dark(top, .16))); c.fillStyle = g; c.fill(path);
    if (d.simmer) { c.strokeStyle = `rgba(255,255,255,${.8 * d.simmer})`; c.lineWidth = z * .11; for (let i = 0; i < 18; i++) { const u = R() * 1.8 - .9; c.beginPath(); c.arc(x0 + u * hw * z, Y + bow(d, u, cut) * z - T(u) * z * (.15 + ((R() + (still ? 0 : t * .5)) % 1) * .8), z * (.12 + R() * .26), 0, TAU); c.stroke(); } }
  } else if (cut) { inside(c, d, x0, Y, hw, z, T, path, R, small); if (d.form === 'solid' && !d.frost) rawPatch(c, d, x0, Y, hw, z, T, R); crust(c, d, x0, Y, hw, z, T, path, R); }
  else outside(c, d, x0, Y, hw, z, T, path, R);
  if (cut || flat) for (const P of d.pieces) { const n = Math.min(d.sheet ? 6 : P.shape === 'fish' ? 7 : 15, Math.ceil(P.n * (d.sheet ? 2 : P.shape === 'fish' ? 2.5 : 4)));
    for (let j = 0; j < n; j++) { const u = ((j + .5) / n * 2 - 1) * .86 + (R() - .5) * .1, tall = T(u) * z, y = Y + bow(d, u, cut) * z - (.2 + R() * .56) * tall; piece(c, P, j, x0 + u * hw * z, y, Math.min(tall * .36, z * (P.shape === 'fish' ? 1.15 : P.shape === 'drop' ? .6 : .74)), P.shape === 'bear' ? (R() - .5) * .9 : (R() - .5) * 1.1, z); } }
  if (d.frost) frost(c, cut ? { ...d, _open: 1 } : d, x0, Y, hw, z, T, path, R);
  c.restore(); ink(c, z, path); if (cut && !flat) layer(c, d, x0, Y, hw, z, T, two ? two[0] : undefined); if (flat) shine(c, z, x0 - hw * z * .8, Y - T(0) * z * .72 + bow(d, .7, cut) * z, hw * z * .28);
  if (cut && !flat && (!bare || d.part === 1)) { const col = pop(d.inside); for (let i = 0; i < 7; i++) { const x = x0 + (R() * 1.7 - .85) * hw * z, y = Y + (.5 + R() * .8) * z; c.fillStyle = css(R() < .4 ? pop(d.top) : col); c.beginPath(); c.ellipse(x, y, z * (.12 + R() * .2), z * (.1 + R() * .12), R(), 0, TAU); c.fill(); ink(c, z, null, .35); } } // crumbs
}
/* Where a knife goes in. v is how far back on the top the cut is (0 is the front edge). Returns the line of the cut across
 * the top, and the piece in front of it, which hides the blade and then falls away. */
function slab(d, X, Y, z, v) {
  const line = new Path2D, front = new Path2D;
  if (d.sheet) { const hw = Math.min(5.1, 2.35 * d.spread), y = Y + .2 * z; line.moveTo(X - hw * z, y - .3 * z); line.lineTo(X + hw * z, y - .3 * z); front.ellipse(X, y - .3 * z, hw * z, (hw * TILT + .2) * z, 0, 0, Math.PI); return { line, front, top: y - VZ * edge(d, 0, false) * z, hw }; }
  const k = d.stack ? pile(d).k * tall0(d, false) * z : 0, wide = 10.3 * z + Math.abs(k); X += k / 2;
  let top = Y; for (let i = 0; i <= 40; i++) { const u = i / 20 - 1, x = X + k / 2 + u * 9.6 * z * (d.round ? side(v) : 1 - .075 * v), y = Y - (VZ * edge(d, u, false, v) + (d.round ? RB : DEEP) * v) * z; top = Math.min(top, y); if (i) { line.lineTo(x, y); front.lineTo(x, y); } else { line.moveTo(x, y); front.moveTo(X - wide, y); front.lineTo(x, y); } if (i === 40) front.lineTo(X + wide, y); }
  const low = Y + (d.round ? RB + .9 : .7) * z; front.lineTo(X + wide, low); front.lineTo(X - wide, low); front.closePath(); return { line, front, top, hw: 9.6 };
}
// a pile of something dry
function heap(c, d, X, Y, z) {
  const R = rng(d.seed + 4), H = 5.2 * Math.min(1.5, d.h), p = new Path2D, top = pop(d.top), N = 30, y = u => Y - z * (H * Math.pow(Math.max(0, 1 - u * u), 1.5) * (1 + .05 * Math.sin(u * 11 + 1))) - 1.1 * z * Math.sqrt(1 - u * u);
  for (let i = 0; i <= N; i++) { const u = 2 * i / N - 1; i ? p.lineTo(X + u * 9.8 * z, y(u)) : p.moveTo(X - 9.8 * z, Y); } p.ellipse(X, Y, 9.8 * z, 2 * z, 0, 0, Math.PI); p.closePath(); backing(c, z, [p], .4);
  const g = c.createRadialGradient(X - 3 * z, Y - H * z, 0, X, Y - 1 * z, 10 * z); g.addColorStop(0, css(pale(top, .75))); g.addColorStop(.5, css(top)); g.addColorStop(1, css(dark(top, .2))); c.fillStyle = g; c.fill(p); c.save(); c.clip(p);
  for (let i = 0; i < 300; i++) { const u = R() * 1.9 - .95, a = y(u), k = R(); c.fillStyle = R() < .5 ? css(dark(top, .32), .35) : 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(X + u * 9.8 * z, a + k * (Y + 2 * z - a), z * (.05 + R() * .1), 0, TAU); c.fill(); }
  c.strokeStyle = css(dark(top, .3), .45); c.lineWidth = z * .2; c.lineCap = 'round'; for (const [a, b] of [[1, -.6], [3.6, -.32], [-3.4, -.2], [5.6, -.05]]) { c.beginPath(); c.moveTo(X + a * z, Y + b * H * z); c.quadraticCurveTo(X + (a + .8) * z, Y + (b + .16) * H * z, X + (a + 2.4) * z, Y + (b + .26) * H * z); c.stroke(); }
  if (d.frost) stars(c, z, 9, d.frost, () => [X + (R() * 12 - 6) * z, Y - R() * H * .5 * z], R);
  c.restore(); ink(c, z, p); for (let i = 0; i < 12; i++) { c.fillStyle = css(top); c.beginPath(); c.arc(X + (R() < .5 ? -1 : 1) * (9.6 + R() * 1.6) * z, Y + (R() * 1.5) * z, z * (.1 + R() * .14), 0, TAU); c.fill(); }
}
// butter, clumped out of the cream, in the buttermilk that ran off
function butter(c, d, X, Y, z) {
  const top = pop(d.top), pud = new Path2D, B = [[-3.9, -2.7, 3.5, 2.5], [3.7, -2.8, 3.8, 2.6], [-.2, -4.9, 3.9, 2.7], [-5.6, -.9, 2.7, 1.8], [.2, -1.1, 4.1, 2.3], [5.5, -.8, 2.8, 1.8]].map(([x, y, a, b], i) => { const p = new Path2D, n = 9; for (let j = 0; j <= n; j++) { const q = k => { const t = k / n * TAU, r = 1 + .09 * Math.sin((k % n) * 2.6 + i); return [X + (x + Math.cos(t) * a * r) * z, Y + (y + Math.sin(t) * b * r) * z]; }, m = q(j), w = q(j + 1), e = [(m[0] + w[0]) / 2, (m[1] + w[1]) / 2]; j ? p.quadraticCurveTo(...m, ...e) : p.moveTo(...e); } p.closePath(); return [p, x, y, a, b]; });
  pud.ellipse(X, Y + .1 * z, 10.4 * z, 2.1 * z, 0, 0, TAU); backing(c, z, [pud, ...B.map(b => b[0])], .4); c.fillStyle = '#fffdf6'; c.fill(pud); ink(c, z, pud, .7);
  for (const [p, x, y, a, b] of B) { const g = c.createRadialGradient(X + (x - a * .3) * z, Y + (y - b * .5) * z, 0, X + x * z, Y + y * z, a * z * 1.1); g.addColorStop(0, css(pale(top, .72))); g.addColorStop(.5, css(top)); g.addColorStop(1, css(mix(top, [226, 150, 30], .5))); c.fillStyle = g; c.fill(p); ink(c, z, p); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineCap = 'round'; c.lineWidth = z * .32; c.beginPath(); c.ellipse(X + x * z, Y + y * z, a * z * .66, b * z * .6, 0, 3.7, 4.5); c.stroke(); c.strokeStyle = css(mix(top, [200, 120, 20], .5), .6); c.lineWidth = z * .2; c.beginPath(); c.ellipse(X + x * z, Y + y * z, a * z * .55, b * z * .5, 0, .5, 1.5); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.95)'; for (const [x, y] of [[-7.6, .5], [7.8, .4], [2.6, 1.3], [-2.8, 1.4]]) { c.beginPath(); c.ellipse(X + x * z, Y + y * z, .5 * z, .25 * z, 0, 0, TAU); c.fill(); ink(c, z, null, .4); }
}
function swirl(c, d, X, Y, z) {
  const top = pop(d.top), low = mix(top, [196, 172, 236], .42), ring = (x, y, a, b, k) => { const p = new Path2D; p.moveTo(X + (x - a) * z, Y - y * z); p.bezierCurveTo(X + (x - a - .5) * z, Y - (y - b) * z, X + (x - a * .5) * z, Y - (y - b * 1.25) * z, X + x * z, Y - (y - b * 1.2) * z); p.bezierCurveTo(X + (x + a * .6) * z, Y - (y - b * 1.1) * z, X + (x + a + .6) * z, Y - (y - b * .6) * z, X + (x + a) * z, Y - (y + .5) * z); p.bezierCurveTo(X + (x + a * .8) * z, Y - (y + b * 1.2) * z, X + (x - a * .8) * z, Y - (y + b) * z, X + (x - a) * z, Y - y * z); p.closePath(); return p; };
  const L = [ring(0, 1.2, 8.6, 1.9), ring(.3, 3.4, 6.7, 1.75), ring(-.1, 5.4, 4.8, 1.55)], tip = new Path2D; tip.moveTo(X - 3 * z, Y - 6.6 * z); tip.bezierCurveTo(X - 2.4 * z, Y - 8.4 * z, X - .2 * z, Y - 8.2 * z, X + .9 * z, Y - 10.8 * z); tip.bezierCurveTo(X + 1.9 * z, Y - 10 * z, X + 1.3 * z, Y - 8.8 * z, X + 2.9 * z, Y - 6.9 * z); tip.quadraticCurveTo(X, Y - 5 * z, X - 3 * z, Y - 6.6 * z); tip.closePath(); backing(c, z, [...L, tip], .4);
  [...L, tip].forEach((p, i) => { const y = Y - [1.2, 3.4, 5.4, 7.8][i] * z, g = c.createLinearGradient(X - 6 * z, y - 2 * z, X + 4 * z, y + 2.4 * z); g.addColorStop(0, css(pale(top, .7))); g.addColorStop(.5, css(top)); g.addColorStop(1, css(low)); c.fillStyle = g; c.fill(p); c.save(); c.clip(p); c.strokeStyle = css(mix(top, [178, 150, 226], .5), .4); c.lineCap = 'round'; c.lineWidth = z * .24; const w = [8.6, 6.7, 4.8, 2.4][i]; for (let j = -2; j < 4; j++) { const x = X + j * w * .32 * z; c.beginPath(); c.moveTo(x - .7 * z, y + 2.2 * z); c.quadraticCurveTo(x + .2 * z, y + .6 * z, x + 1.4 * z, y - 1.2 * z); c.stroke(); } c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = z * .4; c.beginPath(); c.ellipse(X, y, w * .84 * z, 1.05 * z, 0, 3.5, 4.3); c.stroke(); c.restore(); ink(c, z, p); });
  if (d.pieces.length) { let k = 0; for (const P of d.pieces) for (let j = 0; j < Math.min(5, P.n * 2); j++, k++) piece(c, P, j, X + [-5.4, 4.8, -2.6, 2.8, 0, -6.6, 6.4][k % 7] * z, Y - [1.2, 1.4, 3.5, 3.2, .6, .3, .4][k % 7] * z, z * (P.shape === 'fish' ? 1.1 : .66), j - 1, z); }
  if (d.frost) { const R = rng(9); stars(c, z, 9, d.frost, () => [X + (R() * 2 - 1) * 6 * z, Y - R() * 4 * z], R); }
}

// ---- things food sits on
function panPath(d, X, Y, z) { // the front of a glass pan, or a cookie sheet seen from above
  const p = new Path2D; if (d.sheet) { p.moveTo(X - 14.6 * z, Y - 8.6 * z); p.lineTo(X + 14.6 * z, Y - 8.6 * z); p.quadraticCurveTo(X + 15.4 * z, Y - 8.6 * z, X + 15.6 * z, Y - 7.8 * z); p.lineTo(X + 17 * z, Y + 1.8 * z); p.quadraticCurveTo(X + 17 * z, Y + 3 * z, X + 15.8 * z, Y + 3 * z); p.lineTo(X - 15.8 * z, Y + 3 * z); p.quadraticCurveTo(X - 17 * z, Y + 3 * z, X - 17 * z, Y + 1.8 * z); p.lineTo(X - 15.6 * z, Y - 7.8 * z); p.quadraticCurveTo(X - 15.4 * z, Y - 8.6 * z, X - 14.6 * z, Y - 8.6 * z); }
  else if (d.round) { p.ellipse(X, Y - PAN * z, 11.2 * z, 3.1 * z, 0, Math.PI, 0, true); p.lineTo(X + 10.5 * z, Y); p.ellipse(X, Y + .1 * z, 10.5 * z, 3.1 * z, 0, 0, Math.PI); }
  else { p.moveTo(X - 11.2 * z, Y - PAN * z); p.lineTo(X - 10.5 * z, Y); p.quadraticCurveTo(X - 10.4 * z, Y + .9 * z, X - 9.5 * z, Y + .9 * z); p.lineTo(X + 9.5 * z, Y + .9 * z); p.quadraticCurveTo(X + 10.4 * z, Y + .9 * z, X + 10.5 * z, Y); p.lineTo(X + 11.2 * z, Y - PAN * z); }
  p.closePath(); return p;
}
// the open top of the pan: k moves the loop in, so two of them make a rim with some thickness
function panMouth(X, Y, z, k = 0, O) { if (O) { const e = new Path2D; e.ellipse(X, Y - (PAN + k * .1) * z, (11.2 - k * .75) * z, (3.1 - k * .45) * z, 0, 0, TAU); return e; } const p = new Path2D, f = Y - (PAN + k * .4) * z, b = Y - (PAN + 3.5 - k * .4) * z, a = 11.2 - k * .75, e = 10.35 - k * .7; p.moveTo(X - a * z, f); p.lineTo(X - (e + .1) * z, b + .5 * z); p.quadraticCurveTo(X - e * z, b, X - (e - .7) * z, b); p.lineTo(X + (e - .7) * z, b); p.quadraticCurveTo(X + e * z, b, X + (e + .1) * z, b + .5 * z); p.lineTo(X + a * z, f); p.closePath(); return p; }
function rim(c, X, Y, z, O) { const a = panMouth(X, Y, z, 0, O), b = panMouth(X, Y, z, 1, O), ring = new Path2D; ring.addPath(a); ring.addPath(b); c.fillStyle = 'rgba(236,250,255,.95)'; c.fill(ring, 'evenodd'); ink(c, z, a); ink(c, z, b, .55); }
function panBack(c, d, X, Y, z) {
  const p = panPath(d, X, Y, z), fill = (q, ...a) => { const g = c.createLinearGradient(0, Y - 11 * z, 0, Y + 3 * z); a.forEach((k, i) => g.addColorStop(i / (a.length - 1), k)); c.fillStyle = g; c.fill(q); };
  if (d.sheet) { backing(c, z, [p], .6); fill(p, '#efeaff', '#c3b6e6'); ink(c, z, p); const q = new Path2D; q.moveTo(X - 14.2 * z, Y - 7.6 * z); q.lineTo(X + 14.2 * z, Y - 7.6 * z); q.lineTo(X + 15.6 * z, Y + 1.7 * z); q.lineTo(X - 15.6 * z, Y + 1.7 * z); q.closePath(); c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = '#a99ad2'; c.lineWidth = z * .7; c.stroke(q); fill(q, '#9d8dc9', '#c9bdeb'); c.save(); c.clip(q); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = z * .3; for (const x of [-9, -5, 6]) { c.beginPath(); c.moveTo(X + (x + 2) * z, Y - 7.4 * z); c.lineTo(X + x * z, Y + 1.6 * z); c.stroke(); } c.restore(); return; }
  const O = d.round, m = panMouth(X, Y, z, 0, O), hold = [-1, 1].map(s => { const h = new Path2D; h.roundRect(X + s * (O ? 12.1 : 11.6) * z - 1.9 * z, Y - (PAN + (O ? .8 : 2.5)) * z, 3.8 * z, 1.7 * z, .85 * z); return h; }); backing(c, z, [p, m, ...hold], .6);
  for (const h of hold) { const g = c.createLinearGradient(0, Y - (PAN + 2.5) * z, 0, Y - (PAN + .8) * z); g.addColorStop(0, '#f4fcff'); g.addColorStop(1, '#a9d8ec'); c.fillStyle = g; c.fill(h); ink(c, z, h); }
  // the inside of an open glass box: back wall, side walls and floor
  fill(m, '#e4f6fd', '#d3eefa'); fill(p, '#dff4fc', '#c9eaf7');
  if (O) { const b = new Path2D; b.ellipse(X, Y + .1 * z, 10 * z, 2.8 * z, 0, 0, TAU); c.fillStyle = 'rgba(150,205,230,.4)'; c.fill(b); c.strokeStyle = 'rgba(74,120,160,.45)'; c.lineWidth = z * .15; c.stroke(b); rim(c, X, Y, z, O); return; } const line = (...a) => { c.beginPath(); a.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](X + x * z, Y + y * z)); }, wall = new Path2D; wall.moveTo(X - 9.6 * z, Y - (PAN + 3) * z); wall.lineTo(X + 9.6 * z, Y - (PAN + 3) * z); wall.lineTo(X + 9.1 * z, Y - 2.5 * z); wall.lineTo(X - 9.1 * z, Y - 2.5 * z); wall.closePath(); c.fillStyle = 'rgba(150,205,230,.4)'; c.fill(wall);
  c.strokeStyle = 'rgba(74,120,160,.45)'; c.lineWidth = z * .15; c.lineJoin = 'round'; line([-9.6, -PAN - 3], [-9.1, -2.5], [9.1, -2.5], [9.6, -PAN - 3]); c.stroke(); line([-9.1, -2.5], [-10.3, .5]); c.stroke(); line([9.1, -2.5], [10.3, .5]); c.stroke(); rim(c, X, Y, z);
}
function pan(c, d, X, Y, z) {
  const p = panPath(d, X, Y, z); c.lineCap = 'round'; if (d.sheet) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = z * .32; c.beginPath(); c.moveTo(X - 14.6 * z, Y + 2.35 * z); c.lineTo(X - 5 * z, Y + 2.35 * z); c.moveTo(X - 4 * z, Y + 2.35 * z); c.lineTo(X - 3 * z, Y + 2.35 * z); c.stroke(); return; }
  c.fillStyle = 'rgba(200,236,250,.14)'; c.fill(p); ink(c, z, p);
  // the front of the rim goes over the food. The back and sides stay behind it (panBack drew them)
  c.save(); c.beginPath(); c.rect(X - 11.5 * z, Y - (PAN + (d.round ? 0 : .55)) * z, 23 * z, PAN * z); c.clip(); rim(c, X, Y, z, d.round); c.restore();
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = z * .42; c.beginPath(); c.moveTo(X - 10 * z, Y - 4.2 * z); c.lineTo(X - 9.7 * z, Y - 1.9 * z); c.moveTo(X - 9.6 * z, Y - 1 * z); c.lineTo(X - 9.56 * z, Y - .7 * z); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = z * .9; c.beginPath(); c.moveTo(X + 8.6 * z, Y - 4 * z); c.lineTo(X + 7.8 * z, Y - .6 * z); c.stroke();
  if (d.over > .02) { // boiled over: it comes across the rim and runs down the outside of the glass
    const q = d.over, col = pop(d.top), y0 = Y - (PAN + 2) * z, edgeY = Y - (PAN - .2) * z, crest = u => Y - Math.max(PAN + .5, VZ * edge(d, u, false)) * z, D = [[-9.6, 1.5, .75], [-6.6, 1.1, .4], [-2.6, 1.6, 1], [1.8, 1.1, .55], [6, 1.4, .85], [9.4, 1.3, .5]], drip = new Path2D, line = new Path2D; let was = X - 11.3 * z; D.forEach(([x, , k], i) => { if (k > .7 && q > .7) { const f = new Path2D; f.ellipse(X + x * z, Y + 1 * z, 2.6 * q * z, .8 * q * z, 0, 0, TAU); c.fillStyle = css(col); c.fill(f); ink(c, z, f, .8); } });
    for (let i = 0; i <= 30; i++) { const u = 1 - i / 15, y = crest(u); i ? drip.lineTo(X + u * 10.9 * z, y) : drip.moveTo(X + 10.9 * z, y); } line.moveTo(X - 10.9 * z, crest(-1)); for (const t of [drip, line]) t.quadraticCurveTo(X - 11.6 * z, edgeY - .4 * z, X - 11.3 * z, edgeY); D.forEach(([x, w, k]) => { const L = X + (x - w * .75) * z, r = X + (x + w * .75) * z, b = Math.min(Y + .8 * z, edgeY + (.6 + 8 * k * q) * z); for (const t of [drip, line]) { t.quadraticCurveTo((was + L) / 2, edgeY - .5 * z, L, edgeY + .35 * z); t.lineTo(L, b - w * .7 * z); t.quadraticCurveTo(L, b, X + x * z, b); t.quadraticCurveTo(r, b, r, b - w * .7 * z); t.lineTo(r, edgeY + .35 * z); } was = r; }); for (const t of [drip, line]) { t.lineTo(X + 11.3 * z, edgeY); t.quadraticCurveTo(X + 11.6 * z, edgeY - .4 * z, X + 10.9 * z, crest(1)); } drip.closePath(); for (let i = 0; i <= 30; i++) { const u = 1 - i / 15; line.lineTo(X + u * 10.9 * z, crest(u)); } const g = c.createLinearGradient(0, y0, 0, Y); g.addColorStop(0, css(pale(col, .3))); g.addColorStop(1, css(dark(col, .08))); c.fillStyle = g; c.fill(drip); ink(c, z, line, .8); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = z * .3; for (const [x, , k] of D) if (k > .5) { c.beginPath(); c.moveTo(X + (x - .4) * z, edgeY + .8 * z); c.lineTo(X + (x - .4) * z, edgeY + (.9 + 4 * k * q) * z); c.stroke(); } }
}
// a face for plates and machines. mood: happy, sad, dizzy or wow
function face(c, x, y, s, mood) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 5;
  for (const k of [-1, 1]) {
    c.fillStyle = 'rgba(255,110,150,.55)'; c.beginPath(); c.ellipse(k * 78, 20, 17, 10, 0, 0, TAU); c.fill();
    if (mood === 'dizzy') { c.lineWidth = 4.5; c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * .42; c.lineTo(k * 46 + Math.cos(a) * a, Math.sin(a) * a); } c.stroke(); c.lineWidth = 5; }
    else { const b = mood === 'happy' ? 0 : 3; c.fillStyle = INK; c.beginPath(); c.ellipse(k * 46, 0, 12 + b, 16 + b, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(k * 46 - 3, -6, 5.5 + b * .8, 0, TAU); c.arc(k * 46 + 4, 6, 3, 0, TAU); c.fill(); }
  }
  c.beginPath(); if (mood === 'happy') { c.arc(0, 8, 16, .1, 3.04); c.closePath(); c.fillStyle = '#c2325f'; c.fill(); } else if (mood === 'wow') { c.ellipse(0, 22, 9, 12, 0, 0, TAU); c.fillStyle = '#c2325f'; c.fill(); } else if (mood === 'sad') c.arc(0, 34, 15, 3.5, 5.92); else for (let i = 0; i < 9; i++) c.lineTo((i - 4) * 8, 26 + (i % 2 ? 6 : -4)); c.stroke();
  if (mood === 'sad') { c.fillStyle = '#7cc8ff'; c.beginPath(); c.moveTo(66, 14); c.quadraticCurveTo(82, 44, 66, 46); c.quadraticCurveTo(50, 44, 66, 14); c.fill(); }
  c.restore();
}
function plate(c, X, Y, z, mood) { // Y is where the front of the food stands
  const cy = Y - .1 * z, a = 13.4 * z, b = 5 * z, el = (y, k) => { const p = new Path2D; p.ellipse(X, y, a * k, b * k, 0, 0, TAU); return p; }, rim = el(cy, 1), low = el(cy + .75 * z, .985), foot = el(cy + 1.7 * z, .6), grad = (p, y0, y1, ...k) => { const g = c.createLinearGradient(X - a * .5, y0, X + a * .5, y1); k.forEach((q, i) => g.addColorStop(i / (k.length - 1), q)); c.fillStyle = g; c.fill(p); };
  backing(c, z, [foot, low, rim]); grad(foot, cy, cy + 4 * z, '#5aa9c9', '#3f86a8'); ink(c, z, foot); grad(low, cy, cy + 5 * z, '#74c6e0', '#4f9fc0'); ink(c, z, low); grad(rim, cy - b, cy + b, '#e6fbff', '#b9ecf9', '#86d3ea'); ink(c, z, rim);
  c.strokeStyle = '#fff'; c.lineWidth = z * .34; c.stroke(el(cy, .94)); c.strokeStyle = '#ff8fbd'; c.lineWidth = z * .26; c.setLineDash([z * 1.1, z * .8]); c.lineCap = 'round'; c.stroke(el(cy, .87)); c.setLineDash([]); grad(el(cy + .05 * z, .76), cy - b, cy + b, '#9fdcee', '#d9f6fd', '#f4fdff'); c.strokeStyle = 'rgba(74,143,176,.45)'; c.lineWidth = z * .16; c.stroke(el(cy + .05 * z, .76));
  c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = z * .4; c.beginPath(); c.ellipse(X, cy, a * .91, b * .9, 0, 2.55, 2.85); c.stroke(); c.beginPath(); c.ellipse(X, cy, a * .91, b * .9, 0, 2.92, 2.96); c.stroke();
  if (mood) face(c, X, cy + 3 * z, z * .026, mood);
}
function smoke(c, X, Y, z, t, n) { // sticker puffs: three round lumps with one outline around them, drifting up
  c.save(); for (let i = 0; i < n; i++) {
    const p = (t * .22 + i / n) % 1, r = z * (.55 + p * 1.15), x = X + Math.sin(i * 3 + p * 4) * z * 3.4 + (i - n / 2) * z * 1.7, y = Y - p * z * 9, P = new Path2D;
    for (const [u, v, k] of [[-.8, .15, .75], [.1, -.35, 1], [.95, .2, .7]]) { P.moveTo(x + u * r + r * k, y + v * r); P.arc(x + u * r, y + v * r, r * k, 0, TAU); }
    c.globalAlpha = Math.min(1, p * 8, (1 - p) * 2.2); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, z * .5); c.stroke(P); c.fillStyle = '#b9acd0'; c.fill(P); c.fillStyle = '#d8cfe8'; c.beginPath(); c.arc(x - r * .25, y - r * .6, r * .42, 0, TAU); c.fill();
  } c.restore(); }
const tall0 = (d, cut) => FORMS[d.form] ? FORMS[d.form].tall(d, cut) : isGoo(d) ? 8.6 : d.form === 'swirl' ? 11 : d.form === 'butter' ? 7.6 : d.form === 'powder' ? 5.2 * Math.min(1.5, d.h) + 1 : (d.sheet ? cut ? 6 : 7.5 : d.round ? RB + (d.form === 'solid' ? RISE : 0) : DEEP) + VZ * Math.max(...[0, .3, .6].map(u => edge(d, u, d.form === 'pool')), edge(d, .3, d.form === 'pool', .9));
root.DRAW = { ring, coated, RISE, RB, INK, PIECE, FORMS, fish: PIECE.fish, food, slab, pan, panBack, plate, face, smoke, backing, ink, shine, css, pop, pale, dark, rng, isGoo, tall: (d, cut) => tall0(d, cut) + (!d.deco ? 0 : d.deco.t.some(t => t.shape === 'candle') ? 4.4 : .9), high, front, reach, leanOf: d => d.stack ? pile(d).k : 0, dress, piece, SIX, BIG };
})(typeof window !== 'undefined' ? window : globalThis);
