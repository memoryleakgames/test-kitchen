/* Sticker pictures for the ingredients, as SVG text. Each one is a function that returns [silhouette, details, front].
 * Details can never cover an outline: they are masked out wherever a silhouette outline shows. Anything that really is
 * in front, such as a wrapper over the butter, goes in the optional third string, or in the silhouette.
 * The silhouette is drawn twice: fat and white for the die-cut edge, then with the thick plum outline.
 * Boxes are 120 wide, with the ground at y = 112. An ingredient with no picture here gets a jar in its own color.
 */
(function () {
"use strict";
const F = window.TK.foods, INK = '#4a2358';
let defs, uid = 0;
// gradients: G([color, color...]) runs top to bottom, H left to right, R from a bright spot at x, y
const stops = a => a.map((c, i) => { const [k, o] = Array.isArray(c) ? c : [c, i / (a.length - 1)]; return `<stop offset="${o}" stop-color="${k}"/>`; }).join('');
const G = (...a) => { const i = 'g' + uid++; defs.push(`<linearGradient id="${i}" x2="0" y2="1">${stops(a)}</linearGradient>`); return `url(#${i})`; };
const H = (...a) => { const i = 'g' + uid++; defs.push(`<linearGradient id="${i}">${stops(a)}</linearGradient>`); return `url(#${i})`; };
const R = (x, y, ...a) => { const i = 'g' + uid++; defs.push(`<radialGradient id="${i}" cx="${x}" cy="${y}" r=".85">${stops(a)}</radialGradient>`); return `url(#${i})`; };
const clip = (d, s) => { const i = 'c' + uid++; defs.push(`<clipPath id="${i}">${d}</clipPath>`); return `<g clip-path="url(#${i})">${s}</g>`; };
// marks: p filled shape, l line, hi white shine, sh soft shade, ln thin plum line inside the outline
const p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, l = (d, c, w = 2, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${x}/>`, n = 'stroke="none"';
const hi = (d, w = 3.5, o = .85) => l(d, '#fff', w, `opacity="${o}"`), sh = (d, o = .16) => p(d, INK, `${n} opacity="${o}"`), ln = (d, w = 1.8) => l(d, INK, w), q = (d, f, w = 2) => p(d, f, `stroke-width="${w}"`), e = (x, y, a, b, f, k = n) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${k}/>`;
const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const dots = (k, s, x, y, w, h, r, c, o = 1) => { const z = seeded(s); let t = ''; for (let i = 0; i < k; i++) t += e((x + z() * w).toFixed(1), (y + z() * h).toFixed(1), (r * (.5 + z())).toFixed(1), (r * (.4 + z() * .8)).toFixed(1), c, `${n} opacity="${o}"`); return t; };
const sparkle = (x, y, s, c = '#fff') => p(`M${x} ${y - s}q${s * .15} ${s * .85} ${s} ${s}q${-s * .85} ${s * .15} ${-s} ${s}q${-s * .15} ${-s * .85} ${-s} ${-s}q${s * .85} ${-s * .15} ${s} ${-s}z`, c, n);

// a round tin seen a little from above
// a sugar cube, corner on: x, y is the middle of its top face
const cube = (x, y, s) => { const a = s * .5, k = s * .95; return q(`M${x - s} ${y}L${x} ${y - a}L${x + s} ${y}V${y + k}L${x} ${y + a + k}L${x - s} ${y + k}z`, '#fff', 1.8) + p(`M${x - s} ${y}L${x} ${y + a}V${y + a + k}L${x - s} ${y + k}z`, '#e9e4fa', n) + p(`M${x + s} ${y}L${x} ${y + a}V${y + a + k}L${x + s} ${y + k}z`, '#c9c0ea', n) + l(`M${x - s} ${y}L${x} ${y + a}L${x + s} ${y}M${x} ${y + a}V${y + a + k}`, INK, 1.3) + l(`M${x - s} ${y}L${x} ${y - a}L${x + s} ${y}V${y + k}L${x} ${y + a + k}L${x - s} ${y + k}z`, INK, 1.8); };
function tin(x, w, y0, y1, a, label, body) {
  const r = w / 2, k = r * .26, c = x + r, side = `M${x} ${y0}V${y1}A${r} ${k} 0 0 0 ${x + w} ${y1}V${y0}A${r} ${k} 0 0 1 ${x} ${y0}z`, b0 = y0 + (y1 - y0) * .24, b1 = y1 - (y1 - y0) * .12;
  return [p(side, H(...a)) + e(c, y0, r, k, G('#ffffff', '#cfd3e6'), ''), p(`M${x} ${b0}A${r} ${k} 0 0 0 ${x + w} ${b0}V${b1}A${r} ${k} 0 0 1 ${x} ${b1}z`, H(...label), 'stroke-width="1.8"') + body + clip(p(side, '#000'), sh(`M${x + w * .8} ${y0}h${w * .2}v${y1}h${-w * .2}z`, .14) + hi(`M${x + w * .13} ${y0 + k * 1.6}V${y1 - 1}`, w * .07, .6)) + e(c, y0, r * .78, k * .7, H('#aeb4d0', '#f4f6ff', '#b9bfd8'), `stroke="${INK}" stroke-width="1.6"`) + l(`M${x + 4} ${y1 - 1}A${r - 3} ${k} 0 0 0 ${x + w - 4} ${y1 - 1}`, '#fff', 1.6, 'opacity=".6"')];
}
// food coloring: a dropper bottle, mid drip. Light, middle and dark shade of the color
function dropper(a, b, c) {
  return [p('M34 50H74Q84 58 84 68V102Q84 112 74 112H34Q24 112 24 102V68Q24 58 34 50z', H(a, b, c)) + p('M36 34H72V50H36z', H('#ffffff', '#dfe6f8', '#a9b6d6')) + p('M46 34L50 10H58L62 34z', H('#ffffff', '#dfe6f8', '#a9b6d6')),
    l('M42 37V48M50 37V48M58 37V48M66 37V48', '#8f97b5', 1.6) + q('M24 70Q54 65 84 70V96Q54 101 24 96z', G('#ffffff', '#eef3ff')) + p('M54 72q12 13 0 20q-12-7 0-20z', G(a, b), 'stroke-width="1.7"') + hi('M49 84q0 3 3 5', 2) + hi('M30 62Q32 57 38 55M30 100V104', 3.6) + hi('M52 14L50 30', 2.4), p('M100 62q12 16 0 23q-12-7 0-23z', G(a, b), 'stroke-width="2.8"') + p('M84 106Q86 98 100 98T116 106Q114 113 100 113T84 106z', G(a, c), 'stroke-width="2.8"') + hi('M92 103q4-2 8-2', 2.4) + hi('M95 76q0 3 3 4', 2)];
}
const ART = {
  flour() {
    const s = 'M24 40Q60 30 96 40Q104 76 98 108Q60 117 22 108Q16 76 24 40z', t = 'M26 41Q22 26 30 14Q60 22 90 14Q98 26 94 41Q60 31 26 41z';
    return [p(s, H('#fffaf0', '#fbeccb', '#e8cf9e')) + p(t, G('#fff4da', '#e6c88f')) + p('M4 112q2-9 11-8q5-8 14-3q9-3 12 5q6 1 6 6z', '#fffdf6', 'stroke-width="3"'), sh('M84 40Q104 76 98 108Q84 112 76 113Q94 76 84 40z', .1) + ln('M30 18Q46 27 44 36M90 18Q74 27 77 36', 1.6) + l('M28 50q8 6 5 20M92 50q-7 8-4 22M27 96q9-2 11-9M93 96q-9-2-11-9', '#c9a566', 1.8)
      + q('M34 56Q60 50 86 56V92Q60 98 34 92z', G('#6fb7ee', '#3f86cf')) + l('M38 60Q60 55 82 60V88Q60 93 38 88z', '#fff', 1.5, 'opacity=".7"')
      + l('M60 90V64', '#ffe08a', 2.6) + [[66, 0], [73, 1], [80, 2]].map(([y]) => p(`M60 ${y}q-10 0-12-9q11-1 12 9q1-10 12-9q-2 9-12 9z`, '#ffd257', 'stroke="#a3661a" stroke-width="1.3"')).join('') + p('M60 63q-5-5 0-11q5 6 0 11z', '#ffd257', 'stroke="#a3661a" stroke-width="1.3"') + hi('M27 58Q24 78 27 98', 3.5, .9)
     
      + l('M14 108q3-3 7-1M27 107q4-3 8 0', '#e0c795', 1.6) + dots(9, 5, 40, 104, 40, 8, 1.2, '#fff')];
  },
  sugar() { // a glass jar of loose sugar with a scoop
    const jar = 'M22 44Q18 48 18 56V98Q18 112 32 112H80Q94 112 94 98V56Q94 48 90 44z', f = 'M22 62Q38 52 56 60T90 58V97Q90 108 79 108H33Q22 108 22 97z';
    return [p(jar, H('#f3fbff', '#dceffb', '#c3dff2')) + p('M20 24H92V42Q56 49 20 42z', H('#e9b878', '#d79a56', '#b87838')) + e(56, 24, 36, 8, '#f0c68c', '') + p('M84 100Q90 82 104 80L116 62Q120 58 119 66L110 86Q112 104 100 111Q88 114 84 100z', H('#eef2ff', '#b9c3e2')),
      e(56, 24, 27, 5, '#dda765') + l('M26 31v9M40 34v9M56 35v9M72 34v9M86 31v9', '#a4682d', 1.6, 'opacity=".6"') + p(f, G('#ffffff', '#f1ecfb', '#d8cfee'), 'stroke="#b7a9d8" stroke-width="1.6"') + dots(46, 3, 25, 64, 62, 40, 1, '#b9aedb', .8) + dots(22, 9, 25, 64, 62, 40, 1.3, '#fff')
      + sparkle(40, 74, 5) + sparkle(72, 84, 6) + sparkle(54, 97, 4) + q('M27 64Q56 58 85 64V101Q56 107 27 101z', G('#7fd3f0', '#3fa3d8')) + l('M31 67.500Q56 62 81 67.500V98Q56 103 31 98z', '#fff', 1.5, 'opacity=".8"') + cube(45, 83, 9.500) + cube(67, 83, 9.500) + cube(56, 70.500, 9.500) + hi('M25 58V98', 4) + hi('M85 58V88', 2, .6)
      + p('M86 99Q92 85 104 84Q111 94 101 107Q90 111 86 99z', G('#fff', '#ddd5f1'), 'stroke="#8f82b8" stroke-width="1.6"') + dots(14, 4, 89, 89, 14, 15, .9, '#a99bd0') + hi('M112 72l4-6', 2)];
  },
  butter() { // half unwrapped, with a pat already cut
    return [p('M4 96Q60 118 116 96L108 108Q60 122 12 108z', H('#ffffff', '#cfe6f7')) + e(60, 96, 56, 13, G('#ffffff', '#dceefa'), '') + p('M34 58L88 50L108 64V92L52 102L34 86z', '#ffd84f') + p('M14 78L30 74L40 84V99L24 103L14 95z', '#ffe27a'),
      p('M34 58L88 50L108 64L52 74z', G('#fff6b8', '#ffe67d'), 'stroke-width="1.8"') + p('M52 74L108 64V92L52 102z', G('#ffdf5e', '#f7bd35'), 'stroke-width="1.8"') + p('M34 58L52 74V102L34 86z', '#ffcf45', 'stroke-width="1.8"')
      + '', p('M74 48L92 46L112 61L112 96L82 101L80 88L86 82L79 74L84 68L70 58z', H('#f4f7ff', '#d3dcf2'), 'stroke-width="2"') + p('M74 53L90 50L108 63L84 68z', '#fff', n) + l('M88 74V96M97 72V95M105 70V92', '#7fa6e8', 2) + l('M80 88l6-6l-7-8l5-6l-14-10', '#8fa3cf', 1.4) + hi('M58 80V96', 3) + l('M62 78v4M69 77v4M76 76v4', '#c98a1a', 1.6)
      + p('M14 78L30 74L40 84L24 89z', '#fff3ae', 'stroke-width="1.6"') + p('M24 89L40 84V99L24 103z', '#ffd24a', 'stroke-width="1.6"') + hi('M20 79l8-2', 2) + sh('M44 103Q80 101 104 95Q80 108 44 106z', .18)];
  },
  egg() { // in a torn piece of carton
    return [p('M60 12C80 12 95 46 95 70C95 94 80 104 60 104S25 94 25 70C25 46 40 12 60 12z', R(.36, .28, '#fffaf4', '#ffe0c4', '#f0b98d')) + p('M12 78L24 70L36 80L48 70L60 80L72 70L84 80L96 70L108 78L98 108Q60 118 22 108z', G('#b9c6d8', '#8b9ab4')),
      dots(16, 8, 38, 30, 46, 44, 1.3, '#cf9367', .75) + hi('M41 50Q45 33 54 25', 6, .9) + hi('M39 60l-.5 4', 5, .9) + l('M86 54Q88 64 86 72', '#fff', 3, 'opacity=".45"')
      + p('M12 78L24 70L36 80L48 70L60 80L72 70L84 80L96 70L108 78L104 90Q60 100 16 90z', '#cfd9e8', 'stroke-width="1.8"') + dots(26, 6, 24, 84, 72, 26, 1, '#6d7b96', .6) + l('M36 96l4 14M60 98v15M84 96l-4 14', '#77869f', 2) + hi('M20 80l5-4M45 78l4-3M69 78l4-3', 2.4, .9)];
  },
  white() { // a cracked shell pouring into a dish
    return [p('M14 84Q60 72 106 84Q104 112 78 114H42Q16 112 14 84z', H('#e6f6ff', '#bfe0f5')) + e(60, 84, 46, 10, '#f6fcff', '') + p('M26 50Q18 22 48 10Q82 4 92 30L82 40L74 32L66 44L56 36L48 48L38 42z', R(.4, .25, '#fffaf4', '#ffdfc2', '#eeb487')) + p('M48 48L56 36L66 44L74 32L82 40Q80 54 72 58Q74 72 68 84H56Q58 70 52 62Q46 58 48 48z', '#f4fbff'),
      e(60, 85, 39, 7, '#fbfdf0') + l('M24 86Q60 98 96 86', '#c4dcea', 1.8) + p('M46 85q14-7 30 0q-14 7-30 0z', '#fff', n) + p('M52 52L57 42L66 50L74 39L78 43Q76 52 69 56Q71 70 65 83H60Q62 68 56 60Q50 58 52 52z', G('#ffffff', '#e3f0e6'), n) + hi('M62 60Q66 70 64 80', 2.4) + dots(10, 12, 42, 14, 38, 16, 1.2, '#cf9367', .7) + hi('M34 36Q34 24 46 18', 5) + hi('M22 92Q26 104 36 108', 4) + e(86, 98, 3, 3, '#fff') + e(79, 104, 1.8, 1.8, '#fff')];
  },
  cream() {
    return [p('M30 44L44 18H86L98 44V106L88 113H30z', '#fff3da') + p('M42 8H86V19H42z', '#ff86b6'),
      p('M30 44H84V113H30z', G('#fffaf0', '#fde9c6'), 'stroke-width="1.8"') + p('M84 44L98 44V106L84 113z', '#efcf9b', 'stroke-width="1.8"') + p('M30 44L44 18H86L84 44z', G('#ffc3da', '#ff8fbd'), 'stroke-width="1.8"') + p('M86 18L98 44H84z', '#e2628f', 'stroke-width="1.8"') + ln('M42 14H86', 1.5) + hi('M46 11H66', 2.4)
      + p('M30 60H84V98H30z', G('#ff9cc6', '#f2639b'), 'stroke-width="1.6"') + p('M84 60L98 58V93L84 98z', '#c9447a', 'stroke-width="1.6"')
      + p('M38 92Q34 84 43 82Q40 75 49 74Q49 68 58 63Q58 69 66 73Q74 75 71 82Q80 84 76 92Q57 97 38 92z', G('#ffffff', '#ffe6f0'), 'stroke-width="1.7"') + l('M46 84Q57 89 68 82M52 76Q58 79 63 74', '#e5a5c2', 2) + hi('M35 50V108', 3.5) + l('M38 105H76', '#e0b877', 2) + l('M38 53H64', '#e0b877', 2)];
  },
  milk() {
    const b = 'M46 26H74V38Q92 48 92 64V100Q92 113 79 113H41Q28 113 28 100V64Q28 48 46 38z';
    return [p(b, H('#f2fbff', '#e2f2fc', '#bcdcf0')) + p('M42 10H78L80 27H40z', H('#8fd0ff', '#4b9fe6', '#2f78c0')),
      p('M33 62Q33 54 44 48H76Q87 54 87 62V99Q87 108 78 108H42Q33 108 33 99z', H('#ffffff', '#ffffff', '#dfe8f6'), n) + l('M42 48Q60 54 78 48', '#c7d6e8', 2) + l('M45 13V25M52 13V26M60 13V26M68 13V26M75 13V25', '#235f9f', 1.6, 'opacity=".6"') + hi('M48 14V22', 3)
      + p('M43 68c7-2 11 5 10 10c-1 6-9 8-12 3c-3-5-4-11 2-13zM70 64c7-2 12 3 11 8c-1 6-8 6-12 3c-4-4-5-9 1-11zM60 90c5-3 12 0 12 5c-1 6-9 7-13 3c-3-3-2-6 1-8z', '#5f86b8', n) + hi('M36 58V98', 4) + [[82, 78, 2.6], [84, 90, 2], [78, 58, 1.8], [82, 101, 2.2]].map(a => e(a[0], a[1], a[2], a[2] * 1.3, '#fff', 'stroke="#9cc4e2" stroke-width="1"')).join('')];
  },
  powder() {
    const t = tin(26, 64, 28, 104, ['#ff9a9a', '#e8404f', '#a81f3a'], ['#fff8ea', '#ffeec9', '#e0c18b'], q('M58 53l5 7l8-3l0 9l8 3l-6 6l5 7l-9 1l-1 9l-8-4l-7 6l-4-8l-9 1l2-9l-8-4l7-5l-3-8l9 0l2-9z', '#ffd04a', 1.6) + e(60, 74, 9, 9, '#fff', 'stroke-width="1.6"') + e(57, 76, 2.6, 2.6, '#8fd0ff', 'stroke-width="1"') + e(63, 72, 3.2, 3.2, '#8fd0ff', 'stroke-width="1"') + e(62, 79, 1.7, 1.7, '#8fd0ff', 'stroke-width=".8"'));
    return [t[0] + p('M84 104Q80 96 90 94L112 78Q119 75 116 82L103 102Q101 112 92 111Q86 110 84 104z', H('#eef2ff', '#aab4d6')), t[1] + p('M85 101Q92 90 104 98Q102 108 93 108Q87 107 85 101z', G('#fff', '#e4e8f4'), 'stroke="#8f82b8" stroke-width="1.4"') + hi('M107 86l6-5', 2)];
  },
  soda() {
    return [p('M20 26L78 26V112H20z', '#ffb13d') + p('M78 26L100 16V100L78 112z', '#d9771a') + p('M20 26L42 16H100L78 26z', '#ffd79a') + p('M20 26L42 16L50 6L30 14z', '#ffe7bf', 'stroke-width="2.6"') + p('M80 112q3-8 12-7q9-5 16 2q6 0 6 5z', '#fff', 'stroke-width="2.6"'),
      p('M20 26H78V112H20z', G('#ffc65c', '#ff9a2b'), 'stroke-width="1.8"') + sh('M78 26L100 16V100L78 112z', .1) + p('M20 26L42 16L50 6L30 14z', '#ffe7bf', 'stroke-width="2.6"') + p('M25 40H73V84Q49 96 25 84z', G('#ffffff', '#fff1d6'), 'stroke-width="1.8"')
      + e(49, 62, 15, 15, R(.35, .3, '#d6f3ff', '#6fc1f2', '#3d8fd6'), 'stroke-width="1.8"') + e(63, 49, 5.5, 5.5, '#a7defa', 'stroke-width="1.4"') + e(34, 78, 4, 4, '#a7defa', 'stroke-width="1.3"') + e(66, 75, 3, 3, '#a7defa', 'stroke-width="1.2"') + hi('M41 60Q42 54 47 52', 3.5) + l('M30 100H68M36 106H62', '#b85c08', 2.4) + l('M84 40L94 35M84 50L94 45M84 60L94 55', '#ffcf87', 2) + hi('M24 31V106', 3, .7)
      + p('M80 112q3-8 12-7q9-5 16 2q6 0 6 5z', '#fff', 'stroke-width="2.6"') + l('M90 109q4-2 7 0', '#c9cfe4', 1.5)];
  },
  chips() {
    const chip = (x, y, s, f = 0) => [p(`M${x - 15 * s} ${y}Q${x - 14 * s} ${y - 12 * s} ${x - 4 * s} ${y - 17 * s}Q${x} ${y - 20 * s} ${x + 1 * s} ${y - 28 * s}Q${x + 7 * s} ${y - 20 * s} ${x + 8 * s} ${y - 15 * s}Q${x + 15 * s} ${y - 10 * s} ${x + 15 * s} ${y}Q${x} ${y + 8 * s} ${x - 15 * s} ${y}z`, R(.35, .35, '#a5663e', '#6d3a1f', '#3f1d10')), l(`M${x - 9 * s} ${y - 5 * s}Q${x - 7 * s} ${y - 11 * s} ${x - 2 * s} ${y - 14 * s}`, '#e0ab85', 2.6 * s) + l(`M${x - 12 * s} ${y + 1 * s}Q${x} ${y + 5 * s} ${x + 12 * s} ${y + 1 * s}`, '#2b120a', 1.4, 'opacity=".5"') + l(`M${x + 4 * s} ${y - 19 * s}Q${x + 5 * s} ${y - 13 * s} ${x + 10 * s} ${y - 9 * s}`, '#8a5230', 1.8)];
    const L = [[60, 48, 1], [40, 74, 1.12], [80, 73, 1.12], [22, 103, 1.15], [60, 104, 1.25], [98, 103, 1.15]].map(a => chip(...a)); return [L.map(a => a[0]).join(''), L.map(a => a[0] + a[1]).join('')];
  },
  cocoa() {
    const t = tin(18, 62, 26, 102, ['#b87a52', '#7a4327', '#48210f'], ['#fff0da', '#ffe0b6', '#d9ae78'], q('M34 62H62V72Q62 84 48 84T34 72z', '#e2574c', 1.7) + l('M62 65q9 0 7 7q-2 5-8 5', INK, 2.2) + e(48, 62, 14, 4, '#5a2f1a', 'stroke-width="1.6"') + l('M42 55q-4-4 0-8M50 55q-4-4 0-8', '#a07050', 2) + e(45, 61, 4, 1.6, '#fff'));
    return [t[0] + p('M54 112Q58 96 72 94Q84 82 96 94Q112 96 116 112z', R(.4, .2, '#a86a45', '#7a4327', '#512713')), t[1] + p('M54 112Q58 96 72 94Q84 82 96 94Q112 96 116 112z', R(.4, .2, '#b47550', '#7a4327', '#512713')) + dots(24, 7, 64, 98, 44, 12, 1.2, '#c99470', .8) + dots(8, 3, 62, 92, 50, 5, 1, '#5a2f1a') + l('M74 99Q84 90 94 98', '#cf9b78', 2, 'opacity=".8"')];
  },
  lemon() {
    let seg = ''; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2, b = a + .62, r = 20, x = 82, y = 80; seg += p(`M${x + Math.cos((a + b) / 2) * 4} ${y + Math.sin((a + b) / 2) * 4}L${x + Math.cos(a) * r} ${y + Math.sin(a) * r}Q${x + Math.cos((a + b) / 2) * (r + 4)} ${y + Math.sin((a + b) / 2) * (r + 4)} ${x + Math.cos(b) * r} ${y + Math.sin(b) * r}z`, '#ffe96b', 'stroke="#f0bd1c" stroke-width="1.2"'); }
    return [p('M8 58Q6 48 16 46Q30 20 58 22Q88 24 90 46Q91 56 88 64Q78 90 48 88Q22 86 15 66Q9 64 8 58z', R(.35, .25, '#fffbc0', '#ffe234', '#f0ac12')) + p('M54 24Q60 4 88 6Q84 26 60 26z', H('#8fdc6a', '#3f9a45')) + e(82, 80, 31, 31, '#ffd92e', '') + p('M112 100q8 9 1 14q-9-3-1-14z', '#ffe84d', 'stroke-width="2.4"'),
      dots(26, 11, 24, 32, 54, 44, 1.1, '#d99a0a', .5) + hi('M24 50Q32 34 48 31', 6) + hi('M20 60l1 3', 5) + ln('M60 24Q72 18 84 9', 1.6) + l('M68 20l2-7M75 16l3-6M70 21l8 1', '#2f7a38', 1.4) + e(82, 80, 26, 26, '#fffbe2') + seg + e(82, 80, 3, 3, '#fffbe2') + p('M74 72q3-4 5 0q-1 4-5 0zM90 88q4-2 4 2q-3 3-4-2z', '#fff6c9', 'stroke="#d9a114" stroke-width="1"') + hi('M58 70Q62 58 72 54', 3)];
  },
  pickle() {
    const j = 'M22 32H98Q102 40 100 52V98Q100 113 86 113H34Q20 113 20 98V52Q18 40 22 32z', pk = (x, y, r, h, k) => `<g transform="translate(${x} ${y}) rotate(${r})">` + p(`M-10 ${-h}Q0 ${-h - 11} 10 ${-h}Q13 0 9 ${h}Q0 ${h + 10} -9 ${h}Q-13 0 -10 ${-h}z`, H('#a9d154', '#6fa032', '#3f6b1d'), 'stroke-width="1.8"') + dots(9, k, -7, -h, 14, h * 2, 1.7, '#d3ec8a', .9) + hi(`M-5 ${-h * .7}V${h * .3}`, 2.4, .7) + '</g>';
    return [p(j, H('#f0fbcf', '#dcf0a4', '#b5d468')) + p('M18 12H102V31Q60 38 18 31z', H('#ff8f8f', '#e2434f', '#a62440')),
      clip(p(j, '#000'), p('M20 46H102V113H20z', G('#d5ea8a', '#a7c94a'), n) + pk(38, 78, -6, 24, 3) + pk(82, 80, 7, 23, 5) + pk(60, 76, 2, 27, 9) + l('M50 112q-4-16 4-26M54 96l-7-4M53 102l-8 0M74 110q3-14-2-22M73 98l7-5M74 104l8-1', '#3f7a30', 2)) + e(60, 46, 40, 4, '#eef8c2', 'stroke="#8fae3a" stroke-width="1.4"')
      + clip(p('M18 12H102V31Q60 38 18 31z', '#000'), [0, 1, 2, 3, 4, 5].map(i => p(`M${18 + i * 16} 10h8v26h-8z`, '#fff', `${n} opacity=".55"`)).join('') + p('M18 18H102v7H18z', '#fff', `${n} opacity=".45"`)) + hi('M26 42V100', 5) + hi('M93 44V84', 2.5, .6)];
  },
  hot() {
    return [p('M48 34H72V46Q88 54 88 70V102Q88 113 77 113H43Q32 113 32 102V70Q32 54 48 46z', H('#ff8a6a', '#e8331f', '#9e1520')) + p('M46 20H74V36H46z', H('#7fdc8a', '#35a04c', '#1f6e35')) + p('M53 5H67L70 20H50z', H('#7fdc8a', '#35a04c', '#1f6e35')),
      p('M32 66H88V102H32z', H('#fffaf0', '#ffefcf', '#e2c08c'), 'stroke-width="1.8"') + p('M60 100Q42 97 45 83Q48 76 52 78Q51 70 60 66Q59 74 66 76Q69 74 68 71Q78 80 75 90Q72 99 60 100z', G('#ffcf3f', '#ff6a1f', '#e02f1f'), 'stroke-width="1.7"') + p('M60 98Q52 95 55 88Q58 87 58 83Q66 87 66 93Q65 97 60 98z', '#ffe77a', n) + l('M50 23V33M56 23V34M64 23V34M70 23V33', '#17562a', 1.6, 'opacity=".6"') + hi('M57 8L56 17', 2.6) + hi('M37 62Q39 54 47 51', 4) + hi('M37 72V98', 3, .8) + l('M40 107H80', '#ff9d80', 2.4, 'opacity=".8"')];
  },
  cola() {
    const s = 'M34 18H86L94 30V98L86 111Q60 118 34 111L26 98V30z';
    return [p(s, H('#ff8a96', '#d32c48', '#7d1230')) + e(60, 18, 26, 7, G('#ffffff', '#bcc3da'), '') + e(101, 15, 4.500, 4.500, '#ffe3ea', 'stroke-width="2.2"') + e(110, 25, 3.2, 3.2, '#ffe3ea', 'stroke-width="2"') + e(108, 6, 2.6, 2.6, '#ffe3ea', 'stroke-width="2"'),
      clip(p(s, '#000'), p('M20 62Q44 38 66 56T104 46V74Q84 88 62 76T20 88z', '#fff', n) + p('M20 72Q44 50 66 66T104 58V63Q84 76 62 70T20 80z', '#ffd04a', n) + sh('M84 18H100V112H84z', .16) + hi('M36 30V104', 5, .65)) + l('M30 33Q60 42 90 33M30 97Q60 106 90 97', '#e8ecf8', 2.6) + e(60, 18, 19, 4.4, '#d6dbec', 'stroke-width="1.4"') + p('M54 17q6-5 13 0q-6 4-13 0z', '#8f97b5', 'stroke-width="1.3"')
      + [[44, 48, 3], [78, 96, 3.4], [48, 100, 2.4], [84, 40, 2.2], [36, 92, 2]].map(a => e(a[0], a[1], a[2], a[2] * 1.35, '#fff', `stroke="#a3304a" stroke-width="1" opacity=".85"`)).join('')];
  },
  gummy() {
    const bear = (x, y, s, a, b, c) => { const t = `transform="translate(${x} ${y}) scale(${s})"`, body = 'M0 -40Q9 -40 14 -34Q21 -41 25 -33Q27 -27 20 -24Q22 -14 15 -8Q30 -8 27 3Q22 8 15 4Q19 14 16 20Q26 20 25 30Q20 38 8 33Q4 29 0 29Q-4 29 -8 33Q-20 38 -25 30Q-26 20 -16 20Q-19 14 -15 4Q-22 8 -27 3Q-30 -8 -15 -8Q-22 -14 -20 -24Q-27 -27 -25 -33Q-21 -41 -14 -34Q-9 -40 0 -40z';
      return [`<g ${t}>${p(body, R(.35, .3, a, b, c))}</g>`, `<g ${t}>${p(body, R(.35, .3, a, b, c))}${l('M-11 -10Q0 -4 11 -10M-13 6Q-8 12 -11 20M13 6Q8 12 11 20', c, 2.4)}${e(0, 10, 9, 10, a, `${n} opacity=".55"`)}${e(-7, -23, 2.2, 2.8, INK)}${e(7, -23, 2.2, 2.8, INK)}${e(0, -17, 3.2, 2.2, INK)}${l('M-4 -13Q0 -10 4 -13', INK, 1.8)}${hi('M-13 -28Q-9 -35 -2 -35', 3.6)}${hi('M-21 -3l4 0M-20 28l4 1M20 28l3 0', 3)}${hi('M-6 4l0 8', 3, .7)}</g>`]; };
    const L = [bear(34, 48, .86, '#ffe58a', '#ffb81f', '#d97a06'), bear(88, 46, .86, '#b7f0a0', '#4dbb55', '#23803c'), bear(60, 74, 1.06, '#ffc0dc', '#ff4f93', '#c41e62')]; return [L.map(a => a[0]).join(''), L.map(a => a[0] + a[1]).join('')];
  },
  mallow() {
    const m = (x, y, w, h, a, b) => [p(`M${x} ${y + 8}Q${x} ${y} ${x + w / 2} ${y}T${x + w} ${y + 8}L${x + w + 1} ${y + h - 8}Q${x + w} ${y + h + 1} ${x + w / 2} ${y + h + 1}T${x - 1} ${y + h - 8}z`, G('#ffffff', a, b)), e(x + w / 2, y + 8.5, w / 2 - 2, 6.5, '#fff', `stroke="${b}" stroke-width="1.6"`) + hi(`M${x + 6} ${y + 19}V${y + h - 11}`, 4) + sh(`M${x + w * .78} ${y + 15}Q${x + w + 2} ${y + 12} ${x + w + 1} ${y + h - 8}Q${x + w} ${y + h} ${x + w * .6} ${y + h + 1}Q${x + w * .85} ${y + h * .8} ${x + w * .78} ${y + 15}z`, .1) + dots(7, x + 3, x + 4, y + 14, w - 9, h - 20, 1.1, b, .8)];
    const L = [m(12, 66, 44, 45, '#fff7fb', '#e6d5ee'), m(64, 66, 44, 45, '#ffd9ea', '#f2a3c6'), m(37, 22, 46, 45, '#fff7fb', '#e6d5ee')]; return [L.map(a => a[0]).join(''), L.map(a => a[0] + a[1]).join('') + e(60, 30.500, 14, 3.4, '#e9b377', `${n} opacity=".7"`)];
  },
  sardine() {
    const f = (y, k) => `<g transform="translate(57 ${y}) scale(${k * .9} .94)">` + p('M-42 0Q-26 -13 8 -9Q26 -7 36 -2L48 -9Q45 0 48 9L36 2Q26 8 8 10Q-26 13 -42 0z', G('#5f7f9d', '#b9cedd', '#f3f9fc'), 'stroke-width="1.9"') + l('M-14 -7Q-9 0 -14 7M-4 -6Q0 0 -4 6M6 -6Q10 0 6 6M16 -4Q19 0 16 4', '#5f7f9d', 1.5) + l('M-24 -8Q-19 0 -24 8', INK, 1.5) + e(-31, -2, 3.4, 3.4, '#fff', 'stroke-width="1.2"') + e(-31, -2, 1.5, 1.5, INK) + hi('M-20 -5Q0 -9 22 -4', 1.8, .8) + '</g>';
    return [p('M6 60Q6 42 24 42H96Q114 42 114 60V92Q114 111 96 111H24Q6 111 6 92z', G('#ffe08a', '#e0a02c')) + p('M22 40Q18 18 34 12Q66 4 92 14Q104 22 98 40Q60 32 22 40z', H('#ffd36b', '#fff2bf', '#d9982a')),
      p('M13 62Q13 49 26 49H94Q107 49 107 62V88Q107 102 94 102H26Q13 102 13 88z', G('#c98a1e', '#f3c659'), 'stroke-width="1.8"') + f(62, .95) + f(77, 1) + f(92, .95) + l('M24 34Q60 24 97 34M27 27Q60 17 97 27M34 19Q62 11 92 20', '#b87a14', 1.8) + hi('M10 60V90', 3) + e(30, 98, 4, 1.8, '#ffe9a8') + e(86, 55, 5, 1.8, '#ffe9a8'), p('M54 6Q60 -2 68 5Q70 12 61 12T54 6z', '#f1f4ff', 'stroke-width="1.8"') + e(61, 6, 3, 2.4, '#ffd36b', 'stroke-width="1.2"')];
  },
  puffs() {
    const u = (x, y, r, s) => { const d = 'M-34 8Q-40 -10 -24 -16Q-18 -28 -4 -21Q8 -30 18 -20Q34 -20 33 -4Q38 10 24 14Q12 18 8 8Q-2 2 -10 10Q-12 22 -24 19Q-33 18 -34 8z', g = `transform="translate(${x} ${y}) rotate(${r}) scale(${s})"`, b = p(d, R(.4, .25, '#ffd27a', '#ff9a24', '#d65f08')); return [`<g ${g}>${b}</g>`, `<g ${g}>${b}${l('M-24 -14Q-18 -8 -20 0M-4 -20Q-1 -12 -4 -6M17 -19Q17 -11 12 -6M33 -4Q25 -4 20 1', '#c9590a', 1.8)}${dots(22, x + 5, -28, -16, 56, 24, 1.3, '#ffe3a3')}${dots(10, x + 9, -28, -14, 54, 24, 1.1, '#c9590a', .6)}${hi('M-28 -4Q-28 -11 -21 -12M-10 -17Q-6 -20 -1 -18', 3, .8)}</g>`]; };
    const L = [u(60, 36, -8, .95), u(38, 66, 14, 1), u(84, 68, -16, 1), u(60, 94, 4, 1.12)]; return [L.map(a => a[0]).join(''), L.map(a => a[0] + a[1]).join('') + dots(12, 6, 8, 104, 104, 8, 1.6, '#ff9a24')];
  },
  mustard() {
    return [p('M60 5q-7-5 0-11q8 6 0 11z', '#ffd21f', 'stroke-width="2.6"') + p('M54 4H66L72 28H48z', H('#fff0a0', '#ffce1f', '#d99a06')) + p('M40 27H80V40H40z', H('#fff0a0', '#ffce1f', '#d99a06')) + p('M40 40H80Q92 50 92 64V100Q92 113 80 113H40Q28 113 28 100V64Q28 50 40 40z', H('#fff0a0', '#ffce1f', '#d99a06')),
      l('M44 30V38M51 30V39M60 30V39M69 30V39M76 30V38', '#b57a02', 1.7) + p('M33 62Q60 54 87 62V94Q60 102 33 94z', G('#ffffff', '#fff3cf'), 'stroke-width="1.8"') + p('M42 84Q38 74 48 73Q50 65 60 67Q70 63 74 72Q83 75 77 84Q60 90 42 84z', G('#ffe15a', '#f2b30c'), 'stroke-width="1.6"') + l('M47 79q6-6 11 0t11-1q3-2 5 0', '#b57a02', 2) + hi('M33 56Q35 50 42 46', 4) + hi('M34 100V104', 4, .8) + hi('M57 9L54 24', 2.6) + l('M40 106H80', '#fff', 2, 'opacity=".6"') + sh('M80 42Q92 50 92 64V100Q92 113 80 113Q88 80 80 42z', .1)];
  },
  // ---- the second twenty
  brown() { // a bowl heaped with crumbly brown sugar
    const heap = 'M16 64Q22 40 40 36Q50 20 66 26Q84 26 90 42Q104 48 106 64Q60 82 16 64z';
    return [p(heap, R(.4, .2, '#e0a868', '#b9783a', '#86501f')) + p('M8 62Q60 84 112 62Q112 98 84 110H36Q8 98 8 62z', H('#8fe0d8', '#4bb8b4', '#2b8488')),
      dots(60, 5, 22, 32, 78, 34, 1.7, '#f0c48a', .8) + dots(40, 8, 24, 36, 74, 30, 1.6, '#7a4519', .6) + p('M44 40l7-5l7 5l-3 7h-8zM72 48l6-4l6 4l-2 6h-7zM32 56l5-4l6 4l-3 5h-5z', '#cf9049', 'stroke="#7a4519" stroke-width="1.4"') + hi('M46 33Q54 27 62 29', 3, .6)
      + l('M12 74Q60 94 108 74M16 86Q60 104 104 86', '#fff', 3, 'opacity=".75"') + hi('M17 78Q22 94 32 102', 4)];
  },
  honey() { // a pot with a dipper
    const j = 'M24 46Q12 60 14 80Q16 104 34 112H78Q96 104 98 80Q100 60 88 46z', rings = [0, 1, 2, 3].map(i => e(0, i * 7, 11 - Math.abs(i - 1.5) * 2, 4.2, H('#f2c98a', '#c98a45'), 'stroke-width="1.8"')).join('');
    return [p('M92 6L98 9L78 44L71 41z', '#e9b878') + p(j, H('#ffd36b', '#ffb52e', '#d9820f')) + p('M22 30H90V46H22z', H('#fff', '#ffeec9', '#e6c894')),
      `<g transform="translate(74 36) rotate(28)">${p('M-3 -30H3V0H-3z', '#e9b878', n)}</g>` + p('M22 40H90V46H22z', '#d9a24a', `${n} opacity=".5"`) + hi('M27 34H60', 3) + p('M30 44Q34 58 40 46Q46 66 54 46Q58 56 64 46Q72 74 80 46V42H30z', '#ffc23e', 'stroke="#b8700a" stroke-width="1.6"')
      + q('M32 68Q56 62 80 68V98Q56 104 32 98z', G('#ffffff', '#fff1cf')) + [[56, 80], [45, 74], [67, 74], [45, 87], [67, 87]].map(([x, y]) => p(`M${x} ${y - 6.500}l6 3.300v6.400l-6 3.300l-6-3.300v-6.400z`, '#ffc23e', 'stroke="#b8700a" stroke-width="1.4"')).join('') + hi('M20 66Q18 84 27 98', 4.5) + hi('M91 62Q95 78 90 90', 2.5, .6),
      `<g transform="translate(98 92) rotate(24)">${rings}</g>` + p('M88 108q10-4 20 1q4 5-8 5t-12-6z', '#ffb52e', 'stroke-width="2.4"')];
  },
  oil() {
    const b = 'M48 24H70V38Q86 50 86 68V102Q86 113 75 113H43Q32 113 32 102V68Q32 50 48 38z';
    return [p(b, H('#fff6a8', '#ffdc48', '#dfa312')) + p('M46 6H72V25H46z', H('#8fdc8a', '#3faa54', '#27743a')), l('M52 10V22M59 10V22M66 10V22', '#1f5f30', 1.6, 'opacity=".6"') + p('M38 52Q40 46 48 42H70Q78 46 80 52z', '#fffbd8', `${n} opacity=".8"`)
      + q('M32 64Q59 58 86 64V98Q59 104 32 98z', G('#ffffff', '#fff6d8')) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<g transform="translate(59 81) rotate(${i * 45})">${p('M0 -7Q-5 -13 0 -18Q5 -13 0 -7z', '#ffb52e', 'stroke="#a8620a" stroke-width="1.3"')}</g>`).join('') + e(59, 81, 7, 7, R(.4, .3, '#a8693a', '#6b3a1e'), 'stroke-width="1.6"') + dots(8, 4, 54, 76, 10, 10, .9, '#ffd98a') + hi('M38 58V104', 4) + hi('M52 28V37', 3), p('M100 92q12 15 0 21q-12-6 0-21z', G('#fff6a8', '#f3bd22'), 'stroke-width="2.8"') + hi('M95.500 105q0 3 2.500 4.500', 2)];
  },
  peanut() {
    const j = 'M18 42H88Q94 50 92 60V100Q92 112 80 112H26Q14 112 14 100V60Q12 50 18 42z', nut = (x, y, a, s) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">` + p('M-17 0Q-18 -10 -8 -10Q0 -10 0 -6Q2 -11 10 -10Q19 -8 18 1Q17 10 8 10Q1 10 0 6Q-2 10 -9 10Q-17 9 -17 0z', R(.35, .3, '#ffe3ae', '#e0a558', '#b47630'), 'stroke-width="2"') + l('M-12 -5q3 5 0 10M-6 -7q2 7 0 14M6 -7q3 7 0 14M12 -6q2 6 0 11', '#a5692a', 1.3) + '</g>';
    return [p(j, H('#f0bd7e', '#c98642', '#96591f')) + e(53, 40, 37, 9, '#d99a52', ''), e(53, 40, 31, 6.500, R(.4, .3, '#ffdca4', '#d9954c')) + l('M30 41q12-6 22 0t22-1M42 38q8-4 16 0', '#a5692a', 2) + q('M14 62Q53 70 92 62V94Q53 102 14 94z', G('#ff7a6b', '#d93b3f')) + p('M20 68Q53 75 86 68V72Q53 79 20 72zM20 90Q53 97 86 90V87Q53 94 20 87z', '#fff', `${n} opacity=".85"`) + nut(53, 82, -10, .85) + hi('M20 50V58M20 98V104', 4) + sh('M80 44Q96 50 92 62V100Q92 112 80 112z', .12), nut(98, 102, -28, .98) + p('M66 36L104 4Q112 2 112 9L74 42z', H('#f4f7ff', '#b9c3e2'), 'stroke-width="2.6"') + p('M60 42Q64 30 76 30L80 36Q74 46 60 42z', '#e8ad66', 'stroke-width="2"')];
  },
  oats() {
    const t = tin(14, 62, 22, 104, ['#8fc6f5', '#3f86cf', '#285f9c'], ['#fff8ea', '#ffeec9', '#e0c18b'], l('M45 92Q45 72 45 50', '#b07a2a', 2.6) + [[54, 0], [62, 0], [70, 0], [78, 0]].map(([y]) => p(`M45 ${y + 6}q-13 0-13-9q11 0 13 9zM45 ${y + 6}q13 0 13-9q-11 0-13 9z`, '#e9c06a', 'stroke="#8a5a14" stroke-width="1.4"')).join('') + p('M45 52q-5-5 0-10q5 5 0 10z', '#e9c06a', 'stroke="#8a5a14" stroke-width="1.4"')), z = seeded(7);
    let f = ''; for (let i = 0; i < 26; i++) { const u = z(), x = 58 + u * 52, y = 111 - z() * 22 * (1 - Math.pow(Math.abs(u - .5) * 2, 2)); f += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(z() * 90 - 45) | 0})">${e(0, 0, 5.4, 3.6, i % 3 ? '#f6e2b8' : '#e3c284', 'stroke="#9c7434" stroke-width="1.2"')}${l('M-3 0H3', '#b98d48', 1)}</g>`; }
    return [t[0] + p('M50 112Q54 94 70 90Q86 78 98 90Q114 96 116 112z', '#ecd3a0'), t[1] + p('M50 112Q54 94 70 90Q86 78 98 90Q114 96 116 112z', R(.4, .2, '#fbeccb', '#e3c284'), n) + f];
  },
  cornstarch() { // a box, with a cob of corn on it
    let k = ''; for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) k += e(43 + c * 6 + (r % 2 ? 0 : .8), 50 + r * 5.6, 3, 2.7, '#ffd84a', 'stroke="#b57a02" stroke-width=".9"');
    return [p('M14 26H78V112H14z', '#3aa7a0') + p('M78 26L96 16V102L78 112z', '#227672') + p('M14 26L34 16H96L78 26z', '#8fdcd4') + p('M78 112Q86 98 98 100Q114 100 116 112z', '#fff'),
      p('M14 26H78V112H14z', G('#62c9c0', '#2b938f'), 'stroke-width="1.8"') + p('M19 38H73V94Q46 104 19 94z', G('#ffffff', '#f1fbe8'), 'stroke-width="1.8"') + p('M49 44Q60 46 60 66T49 88Q39 84 39 66T49 44z', '#ffc93a', 'stroke-width="1.6"') + k + p('M49 92Q28 84 32 60Q44 68 49 92zM49 92Q70 84 66 60Q54 68 49 92z', G('#a5dc6a', '#4a9a3a'), 'stroke-width="1.7"') + l('M36 68Q42 78 47 88M62 68Q56 78 51 88', '#2f7a2a', 1.4) + hi('M18 31H60', 2.6) + l('M83 40L92 35M83 50L92 45M83 60L92 55', '#5fc2ba', 2), p('M76 112Q84 98 98 100Q114 100 116 112z', G('#fff', '#e4e8f4'), 'stroke-width="2.8"') + dots(9, 3, 86, 103, 24, 8, 1.1, '#b9c0d8')];
  },
  banana() {
    const a = 'M84 14Q92 12 94 18Q104 58 76 88Q52 110 16 104Q8 102 10 95Q46 88 62 66Q78 44 84 14z', b = 'M88 16Q96 14 97 20Q116 52 104 84Q92 110 58 114Q50 113 52 107Q76 94 84 70Q90 46 88 16z';
    return [p(b, H('#ffe262', '#f6bf26')) + p(a, H('#fff08a', '#ffd63a', '#f0b41e')) + p('M80 8H98L98 24Q90 28 82 24z', G('#a9813a', '#7a5a1e')),
      p(b, H('#ffe262', '#f6bf26')) + l('M94 30Q104 62 92 84Q82 100 64 108', '#c98a12', 2) + p(a, H('#fff08a', '#ffd63a', '#f0b41e')) + l('M86 26Q86 58 68 78Q50 96 22 98', '#c98a12', 2) + hi('M80 40Q74 62 56 76', 4, .8) + p('M16 104Q8 102 10 95L18 95L20 104zM58 114Q50 113 52 107L60 105L64 112z', '#6b4a22', 'stroke-width="1.4"') + dots(9, 6, 48, 70, 26, 14, 1.4, '#a8701a', .7) + p('M80 8H98L98 24Q90 28 82 24z', G('#b98f45', '#7a5a1e'), 'stroke-width="1.8"') + l('M86 10V22M92 10V22', '#5a3f12', 1.4)];
  },
  pumpkin() {
    const t = tin(12, 58, 24, 100, ['#ffc58a', '#f08a2e', '#b8591a'], ['#fff8ea', '#ffeec9', '#e0c18b'], e(33, 68, 8, 13, '#ff9a3a', 'stroke-width="1.4"') + e(49, 68, 8, 13, '#ff9a3a', 'stroke-width="1.4"') + e(41, 68, 8, 14, '#ffb055', 'stroke-width="1.4"') + p('M39 55q0-6 5-7l2 3q-3 1-3 5z', '#4a9a3a', 'stroke-width="1.2"')), P = [[72, 90, 13, 19], [104, 90, 12, 19], [80, 91, 12, 21], [97, 91, 12, 21], [88, 92, 12, 21]];
    return [t[0] + P.map(a => e(...a, R(.4, .25, '#ffc56a', '#ff9428', '#d9640f'), '')).join('') + p('M84 72Q82 60 92 56L97 61Q91 64 93 73z', H('#8fcc5a', '#4a8a2a')), t[1] + P.map(a => e(...a, R(.4, .25, '#ffc56a', '#ff9428', '#d9640f'), 'stroke="#a8480a" stroke-width="1.8"')).join('') + p('M84 72Q82 60 92 56L97 61Q91 64 93 73z', H('#8fcc5a', '#4a8a2a'), 'stroke-width="2.2"') + hi('M69 82Q66 90 69 98', 3.4) + hi('M84 80Q81 88 83 96', 3, .7)];
  },
  water() { // a pitcher with ice in it
    const g = 'M24 30Q56 38 88 30L82 102Q80 112 70 112H42Q32 112 30 102z', ice = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${p('M-9 -8Q0 -11 9 -8Q11 0 9 8Q0 11 -9 8Q-11 0 -9 -8z', '#f4fcff', 'stroke="#7fbfe2" stroke-width="1.6"')}${hi('M-5 -4h5', 2)}</g>`;
    return [p('M84 42H98Q112 44 110 60L106 82Q103 92 92 92H82L83 81H90Q95 80 96 76L99 60Q99 54 94 54H83z', H('#e9f8ff', '#a9d8f0')) + p(g, H('#f6fdff', '#dff3fd', '#b5def4')) + p('M24 30L12 20Q56 12 88 22V30Q56 40 24 30z', '#e6f6ff'),
      clip(p(g, '#000'), p('M20 50H92V114H20z', G('#a9e2fb', '#5cb8ec', '#3a98d8'), n) + e(56, 50, 32, 5, '#d9f4ff', 'stroke="#5aa8d8" stroke-width="1.4"') + ice(46, 58, -12) + ice(66, 61, 16) + ice(54, 74, 6) + [[40, 92, 3], [70, 84, 2.4], [62, 100, 3], [48, 104, 2]].map(a => e(a[0], a[1], a[2], a[2], '#fff', 'opacity=".8" stroke="none"')).join('')) + hi('M33 42L39 100', 5) + hi('M78 44L75 80', 2.4, .6)];
  },
  juice() {
    const b = 'M36 22H64V34Q80 44 80 60V102Q80 113 70 113H30Q20 113 20 102V60Q20 44 36 34z'; let seg = ''; for (let i = 0; i < 8; i++) seg += `<g transform="translate(90 86) rotate(${i * 45})">${p('M0 -3L-6 -15Q0 -20 6 -15z', '#ffc04a', 'stroke="#f08a12" stroke-width="1.2"')}</g>`;
    return [p(b, H('#ffd07a', '#ff9f1f', '#d9700a')) + p('M34 6H66V23H34z', H('#ffffff', '#e6ebfa', '#b9c3e2')) + e(90, 86, 26, 26, '#ff9a1f', ''),
      l('M40 10V20M47 10V20M54 10V20M60 10V20', '#8f97b5', 1.5) + p('M26 48Q30 42 40 38H60Q70 42 74 48z', '#fff3da', `${n} opacity=".75"`) + q('M20 60Q50 55 80 60V88Q50 93 20 88z', G('#ffffff', '#fff3da')) + e(48, 75, 10, 10, R(.35, .3, '#ffd38a', '#ff9a1f', '#e0700a'), 'stroke-width="1.6"') + p('M50 65Q56 56 66 60Q60 68 50 65z', '#5fb84a', 'stroke-width="1.5"') + hi('M26 52V104', 4.5) + e(90, 86, 26, 26, '#ff9a1f', '') + e(90, 86, 21, 21, '#fff6e0') + seg + e(90, 86, 3, 3, '#fff6e0') + hi('M71 76Q74 70 79 67', 2.6)];
  },
  yogurt() { // a tub with its lid peeled back
    const cup = 'M16 44H96L88 104Q87 112 78 112H34Q25 112 24 104z';
    return [p('M20 42Q22 18 48 10Q84 2 104 20Q96 34 92 44z', H('#eef2ff', '#ccd5ee')) + p(cup, H('#ffffff', '#f6f0ff', '#d8cbee')) + e(56, 44, 42, 10, '#fff', ''),
      l('M34 30Q50 18 74 18M42 36Q60 26 86 26', '#a9b4d6', 1.8) + e(56, 45, 35, 7, G('#fffdf6', '#efe6d8'), 'stroke="#c9b8dd" stroke-width="1.6"') + p('M40 45Q46 36 56 41Q62 33 70 42Q76 46 66 48Q50 51 40 45z', '#fff', 'stroke="#d3c4e4" stroke-width="1.5"')
      + q('M20 62Q56 70 92 62L88 94Q56 101 24 94z', G('#a9dcf8', '#5aa9e2')) + p('M42 82Q40 72 50 73Q54 66 62 72Q72 71 70 81Q64 89 56 88Q46 89 42 82z', '#fff', 'stroke-width="1.6"') + hi('M50 78q4-3 8-1', 2, 0) + l('M49 80q6 5 14 0', '#b6a6d6', 2) + hi('M24 60L28 100', 4), p('M96 26Q104 18 110 24L88 60Q82 68 76 62Q74 56 80 50z', H('#f4f7ff', '#aab4d6'), 'stroke-width="2.6"') + hi('M100 28L88 48', 2.4)];
  },
  blue() { // a little box of berries
    const b = (x, y, r) => e(x, y, r, r, R(.35, .28, '#a9b4f5', '#5a63c4', '#2f3583'), 'stroke-width="2"') + p(`M${x - 4.500} ${y - 3}l3 1.500l1.500-3l1.500 3l3-1.500l-1.500 3.500l1.500 2.500h-9l1.500-2.500z`, '#2a2f73', n) + hi(`M${x - r * .6} ${y - r * .1}q1-${r * .4} ${r * .35}-${r * .5}`, 2.2, .7), L = [[34, 34, 13], [86, 36, 13], [60, 28, 14], [22, 50, 12], [48, 48, 14], [74, 50, 14], [99, 51, 12]];
    return [L.map(a => e(a[0], a[1], a[2], a[2], '#5a63c4', '')).join('') + p('M10 54Q60 64 110 54L102 106Q60 116 18 106z', H('#c5f0b0', '#86cf7a', '#4f9e58')), L.map(a => b(...a)).join('') + p('M10 54Q60 64 110 54L102 106Q60 116 18 106z', G('#b6e8a0', '#6fc070'), 'stroke-width="2"') + [[30, 68], [50, 71], [70, 71], [90, 68], [32, 86], [51, 89], [69, 89], [88, 86]].map(([x, y]) => p(`M${x - 6} ${y}q6-3 12 0v11q-6 3-12 0z`, '#4a52ad', 'stroke-width="1.6"')).join('') + hi('M16 62L22 100', 3.5), e(108, 104, 10, 10, R(.35, .28, '#a9b4f5', '#5a63c4', '#2f3583'), 'stroke-width="2.6"') + hi('M102 101q1-3 4-4', 2.2, .8)];
  },
  broccoli() {
    const L = [[34, 44, 18], [60, 26, 19], [88, 42, 18], [22, 60, 13], [100, 59, 12], [48, 56, 17], [74, 56, 17]];
    return [p('M22 60Q32 84 50 84H72Q90 82 100 60z', '#8fbf50') + p('M46 60Q50 86 40 106Q60 118 82 106Q70 86 76 60z', H('#d9f0a0', '#a9d46a', '#74a83c')) + L.map(a => e(...a.slice(0, 2), a[2], a[2] * .92, '#4aa84e', '')).join(''),
      p('M46 60Q50 86 40 106Q60 118 82 106Q70 86 76 60z', H('#e3f6b0', '#b5dc78', '#7fb044'), 'stroke-width="2"') + l('M52 80Q53 94 50 106M66 78Q67 92 70 104', '#7aa83e', 2) + L.map((a, i) => e(a[0], a[1], a[2] * .98, a[2] * .9, R(.4, .25, '#9be08a', '#4aa84e', '#257038'), 'stroke="#1f5f30" stroke-width="1.6"') + dots(20, i * 3 + 4, a[0] - a[2] * .72, a[1] - a[2] * .66, a[2] * 1.44, a[2] * 1.2, 1.9, '#b9efa4', .85) + dots(12, i + 9, a[0] - a[2] * .7, a[1] - a[2] * .4, a[2] * 1.4, a[2], 1.6, '#1f6a34', .6)).join('') + hi('M50 18Q56 12 64 13', 3, .7)];
  },
  ketchup() { // stands on its cap, like the ones in the fridge door
    const b = 'M34 8H86Q94 8 94 18Q96 54 80 88H40Q24 54 26 18Q26 8 34 8z';
    return [p(b, H('#ff8a78', '#e0301f', '#96141a')) + p('M36 88H84V104Q84 112 74 112H46Q36 112 36 104z', H('#ffffff', '#eef2ff', '#bcc6e2')),
      l('M44 92V108M52 92V109M60 92V109M68 92V109M76 92V108', '#9aa5c8', 1.6) + p('M28 26Q60 18 92 26Q93 46 86 66Q60 74 34 66Q27 46 28 26z', G('#fffdf4', '#ffeccc'), 'stroke-width="1.8"') + e(60, 48, 16, 14, R(.35, .28, '#ff9c84', '#ee3f2c', '#b81d1d'), 'stroke-width="1.8"') + p('M60 36l-9 1l5 4l-3 5l7-4l7 4l-3-5l5-4z', '#4fae4a', 'stroke-width="1.5"') + hi('M50 47q1-4 4-6', 2.6) + hi('M33 14H52', 4) + hi('M36 72L42 84', 4) + sh('M84 8H94Q98 54 80 88H70Q88 54 84 8z', .12)];
  },
  salt() {
    return [p('M34 40H80L88 102Q88 112 78 112H36Q26 112 26 102z', H('#f6fdff', '#dff0fa', '#b9d6ea')) + p('M32 40Q32 14 57 14T82 40z', H('#ffffff', '#cfd8ee', '#97a5c9')) + p('M82 112Q88 100 98 102Q110 102 114 112z', '#fff'),
      p('M31 66Q45 60 57 66T83 65L86 101Q86 108 78 108H36Q28 108 28 101z', G('#ffffff', '#e6ebf8'), 'stroke="#aab8d8" stroke-width="1.5"') + dots(40, 4, 32, 70, 50, 34, 1, '#a9b6d6', .9) + [[46, 30], [57, 25], [68, 30], [51, 35], [63, 35]].map(a => e(a[0], a[1], 2.6, 2.1, INK)).join('') + l('M33 36H81', '#7f8db5', 2) + hi('M38 32Q40 22 50 19', 3.4) + hi('M35 50L32 98', 4) + p('M50 76h14v-0M50 76', 'none', n) + q('M44 74Q57 70 70 74V92Q57 96 44 92z', G('#8fc6f5', '#3f86cf')) + l('M62 78q-8-4-10 1q0 3 5 4t5 4q-2 5-10 1', '#fff', 2.8), p('M82 112Q88 100 98 102Q110 102 114 112z', G('#fff', '#e4e8f4'), 'stroke-width="2.8"') + dots(8, 6, 90, 104, 18, 7, 1, '#aab4d6')];
  },
  vanilla() {
    const f = [0, 1, 2, 3, 4].map(i => `<g transform="translate(96 72) rotate(${i * 72})">${p('M0 -2Q-9 -11 0 -21Q9 -11 0 -2z', G('#fff', '#fff0c2'), 'stroke-width="2.2"')}</g>`).join('') + e(96, 72, 5, 5, '#ffc93a', 'stroke-width="1.8"');
    return [p('M34 40H70Q80 48 80 58V104Q80 112 72 112H32Q24 112 24 104V58Q24 48 34 40z', H('#a8693a', '#6b3a1e', '#3f1d10')) + p('M36 12H68V40H36z', H('#fff0c8', '#f0cf86', '#c99a45')) + p('M96 82Q90 100 98 112L104 111Q98 98 102 82z', '#5a3417'),
      l('M42 16V36M49 16V36M56 16V36M62 16V36', '#a87a2a', 1.6) + q('M24 62Q52 57 80 62V96Q52 101 24 96z', G('#fffaf0', '#ffe6bd')) + [0, 1, 2, 3, 4].map(i => `<g transform="translate(52 77) rotate(${i * 72})">${p('M0 -1Q-5 -7 0 -12Q5 -7 0 -1z', '#fff', 'stroke-width="1.3"')}</g>`).join('') + e(52, 77, 3, 3, '#ffc93a', 'stroke-width="1.2"') + l('M38 91H66', '#c99a45', 2) + hi('M30 52Q32 47 37 45M30 100V105', 3.6), f];
  },
  cinnamon() { // sticks tied with string, and a little of the ground kind
    const s = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">` + p('M-9 -40H9V36H-9z', H('#d9935a', '#a4572a', '#6f3414'), 'stroke-width="2"') + e(0, -40, 9, 5, '#8a4a22', 'stroke-width="2"') + l('M-5 -40q5 5 9 0q-4-4-6-1', '#e0a06a', 1.8) + l('M-4 -32V32M4 -30V30', '#7a3b18', 1.4, 'opacity=".7"') + '</g>', L = [[34, 58, -14], [58, 52, 2], [82, 58, 15]];
    return [L.map(a => `<g transform="translate(${a[0]} ${a[1]}) rotate(${a[2]})">${p('M-9 -40Q0 -47 9 -40V36H-9z', '#a4572a')}</g>`).join('') + p('M22 60Q58 72 96 58L97 70Q58 84 23 72z', '#f3dcae') + p('M56 112Q62 96 78 96Q92 88 100 98Q114 100 116 112z', '#a4572a'),
      L.map(a => s(...a)).join('') + p('M22 60Q58 72 96 58L97 70Q58 84 23 72z', G('#fff0cf', '#e0bd80'), 'stroke-width="2"') + l('M24 66Q58 78 96 64', '#b98d48', 1.6) + p('M54 66q-14-14-18-2t18 2q14-14 20-3t-20 3z', '#f3dcae', 'stroke-width="1.9"') + p('M56 112Q62 96 78 96Q92 88 100 98Q114 100 116 112z', R(.4, .2, '#d08a52', '#a4572a', '#7a3b18'), 'stroke-width="2.4"') + dots(26, 5, 64, 99, 44, 12, 1.2, '#e8b484', .8)];
  },
  dyered: () => dropper('#ff8a90', '#dc2438', '#98101f'),
  dyeorange: () => dropper('#ffc480', '#ff8014', '#c25400'),
  dyeyellow: () => dropper('#fff09a', '#ffd21c', '#d69a00'),
  dyegreen: () => dropper('#98e29a', '#2fae48', '#1a7430'),
  dye: () => dropper('#8fc0ff', '#2f74e6', '#1a46a8'),
  dyepurple: () => dropper('#cfa0f4', '#8a3ccc', '#5a2090'),
  dyepink: () => dropper('#ffbcdc', '#ff5fa8', '#c92f78'),
  dyeblack: () => dropper('#7d778c', '#34303e', '#15121b'),
  sprinkles() {
    const z = seeded(21), C = ['#ff5fa2', '#ffd23f', '#4fc3f7', '#6fd36a', '#ff8a3a', '#a57cf0', '#ffffff'], bit = (x, y, w = 1.2) => { const a = z() * 180 | 0; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a})">${p('M-4.500 -1.900H4.500Q6.400 0 4.500 1.900H-4.500Q-6.400 0 -4.500 -1.900z', C[z() * 7 | 0], `stroke-width="${w}"`)}</g>`; }; let s = '', o = '';
    for (let i = 0; i < 58; i++) s += bit(32 + z() * 44, 46 + z() * 62); [[91, 108], [103, 109], [97, 99], [110, 101]].forEach(([x, y]) => { o += bit(x, y, 2); });
    const j = 'M28 36H80V102Q80 112 70 112H38Q28 112 28 102z';
    return [p(j, H('#ffffff', '#eef6ff', '#cfe0f2')) + p('M24 18Q54 8 84 18V36H24z', H('#ffb3d6', '#ff6fae', '#c83c7e')), clip(p(j, '#000'), p('M28 42H80V112H28z', '#ffe9f3', n) + s) + [[42, 21], [54, 19], [66, 21], [48, 26], [60, 26]].map(a => e(a[0], a[1], 2.4, 1.8, INK)).join('') + hi('M30 24V32', 3) + hi('M34 44V100', 4.5) + hi('M74 44V80', 2, .7), o];
  },
  crisps() { // an open bag
    const chip = (x, y, a, s) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">` + p('M-19 -2Q-14 -15 2 -13Q19 -12 19 1Q16 14 0 13Q-17 12 -19 -2z', R(.4, .3, '#fff0ac', '#ffd45a', '#e0a02a'), 'stroke-width="2.2"') + l('M-12 0Q0 -9 13 -2M-9 6Q1 1 11 5', '#d9982a', 1.7) + dots(5, x | 0 || 1, -11, -8, 22, 15, 1.1, '#b87414', .8) + '</g>', bag = 'M18 34L26 40L34 34L42 40L50 34L58 40L66 34L74 40L82 34L86 62Q80 84 88 106Q52 116 14 106Q22 84 16 62z';
    return [[[34, 26, -16, 1], [66, 24, 14, 1], [50, 18, 4, .9]].map(a => chip(...a)).join('') + p(bag, H('#ff9a86', '#e8433a', '#a8232c')), p(bag, H('#ff9a86', '#e8433a', '#a8232c'), 'stroke-width="2"') + p('M18 48Q52 56 84 48L86 62Q83 72 83 80Q52 88 20 80Q20 70 16 62z', '#ffd84a', 'stroke-width="1.8"') + chip(51, 67, -8, .82) + l('M16 100Q52 110 86 100', '#ffc2b4', 2) + hi('M23 46Q20 62 24 78Q20 92 21 100', 3.6, .7) + sh('M80 36L86 62Q80 84 88 106L76 109Q70 80 76 40z', .14), chip(98, 100, 12, .92)];
  }
};
const jar = k => () => [p('M20 40H100V96Q100 112 84 112H36Q20 112 20 96z', H('#f6fcff', '#dcebf7')) + p('M22 16H98V38H22z', H('#d6cdf2', '#a596d6')), p('M26 58H94V95Q94 106 83 106H37Q26 106 26 95z', F[k].color, n) + hi('M28 48V96', 5)];
function wrap(make, box, extra = '', w = 4.2) {
  defs = []; const [body, more, front = ''] = make(), id = 'm' + uid++, plain = body.replace(/ (fill|stroke|stroke-width|opacity)="[^"]*"/g, ''), lines = body.replace(/ (fill|opacity)="[^"]*"/g, '').replace(/ stroke="(?!none)[^"]*"/g, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" ${extra}><defs>${defs.join('')}</defs><g fill="#fff" stroke="#fff" stroke-width="${w * 3.3}" stroke-linejoin="round" stroke-linecap="round">${plain}</g><mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="260" height="200"><g fill="#fff" stroke="#000" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${lines}</g></mask><g stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${body}<g mask="url(#${id})">${more}</g>${front}</g></svg>`;
}
// ---- measuring tools. What a scoop is measured with: a dry cup, a liquid jug, a teaspoon or a tablespoon. Eggs, butter and
// tins come in their own size, so they have none.
const toolOf = k => { const s = F[k].scoop; return /tsp/.test(s) ? 'tsp' : /tbsp/.test(s) ? 'tbsp' : /cup/.test(s) ? (F[k].wet ? 'jug' : 'cup') : ''; };
const shade = (h, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.substr(i, 2), 16) * (1 - t)).toString(16).padStart(2, '0')).join('');
const SIZE = { '1': ['#ff9cc6', '#e2628f'], '½': ['#ffd96a', '#eaa62c'], '¼': ['#8fdcc0', '#45ab88'] };
// a heap of oats, broccoli or chips, so the cup shows the real thing
const heap = (k, x, y, w) => { const s = F[k].shape, c = F[k].chunk, z = seeded(5); let o = p(`M${x - w * .9} ${y}Q${x} ${y - w * 1.1} ${x + w * .9} ${y}Q${x} ${y + w * .5} ${x - w * .9} ${y}z`, shade(c, .12), 'stroke-width="3"');
  if (s === 'tree') return o + [[-.5, 0, .4], [.5, 0, .4], [0, -.42, .46], [0, .1, .4]].map(([u, v, a]) => e(x + u * w, y + v * w, w * a, w * a * .85, R(.4, .25, '#9be08a', c, shade(c, .3)), 'stroke-width="2.2"') + dots(9, 3, x + u * w - w * .22, y + v * w - w * .24, w * .44, w * .36, 1.3, '#b9efa4', .9)).join('');
  if (s === 'crisp') return o + [[-.45, 0, -20], [.45, -.02, 24], [0, -.4, 4], [.02, .08, -6]].map(([u, v, a]) => `<g transform="translate(${x + u * w} ${y + v * w}) rotate(${a})">${p('M-16 0Q-12 -11 2 -10Q17 -8 16 2Q12 11 0 10T-16 0z', R(.4, .3, '#fff0ac', c, shade(c, .16)), 'stroke-width="2.2"')}${l('M-9 0Q0 -6 10 -1', '#d9982a', 1.5)}</g>`).join('');
  for (let i = 0; i < 20; i++) { const u = z() * 1.5 - .75; o += `<g transform="translate(${(x + u * w).toFixed(1)} ${(y - z() * w * .5 * (1 - u * u) + 2).toFixed(1)}) rotate(${z() * 90 - 45 | 0})">${e(0, 0, 5, 3.3, i % 3 ? '#f6e2b8' : '#e3c284', 'stroke="#9c7434" stroke-width="1.2"')}</g>`; } return o; };
const HEAPS = {}; // shape: how one piece looks in a measuring cup. More are added in moreart.js
const TOOLS = {
  cup(k) { // level on top, or heaped with pieces
    const f = F[k], a = f.scoop[0], [c1, c2] = SIZE[a] || SIZE['1'], w = a === '1' ? 34 : a === '½' ? 29 : 25, x = 46, y0 = a === '¼' ? 68 : 112 - w * 1.45, k2 = w * .27, side = `M${x - w} ${y0}L${x - w * .8} 106Q${x} 118 ${x + w * .8} 106L${x + w} ${y0}z`, c = f.chunk || f.color;
    const OWN = { flake: 1, tree: 1, crisp: 1 }, bits = HEAPS[f.shape] ? [[0, -.05, 0], [-.52, -.08, -25], [.52, -.08, 20], [-.27, -.42, 10], [.3, -.42, -18], [0, -.78, 5]].map(([u, v, r]) => HEAPS[f.shape](x + u * w, y0 + v * w * .62, w / 58, r, k)).join('') : OWN[f.shape] ? heap(k, x, y0, w) : f.chunk ? [[-.55, .1], [0, .25], [.55, .1], [-.3, -.35], [.3, -.35], [0, -.8]].map(([u, v]) => e(x + u * w, y0 + v * w * .5, w * .3, w * .25, R(.35, .3, '#fff', c, shade(c, .2)), 'stroke-width="2.4"')).join('') : p(`M${x - w * .86} ${y0}Q${x - w * .4} ${y0 - w * .42} ${x} ${y0 - w * .4}T${x + w * .86} ${y0}Q${x} ${y0 + k2 * 2.4} ${x - w * .86} ${y0}z`, G('#fff', c, shade(c, .12)), 'stroke-width="3"');
    return [p(`M${x + w * .8} ${y0 + 1}H112Q120 ${y0 + 1} 120 ${y0 + 8}T112 ${y0 + 15}H${x + w * .7}z`, G(c1, c2)) + e(x, y0, w, k2, shade(c, .1), '') + bits + p(side.replace(`L${x + w} ${y0}z`, `L${x + w} ${y0}Q${x} ${y0 + k2 * 2} ${x - w} ${y0}z`), H(c1, c1, c2)), hi(`M${x - w * .72} ${y0 + 13}L${x - w * .6} 100`, 4, .7) + e(112, y0 + 8, 2.6, 2.6, INK) + (a === '1' ? l(`M${x - 4} ${y0 + 26}l6-5v21`, INK, 4.4) : l(`M${x - 9} ${y0 + 33}L${x + 9} ${y0 + 15}`, INK, 2.6) + l(`M${x - 10} ${y0 + 15}l4-3v13`, INK, 2.8) + (a === '½' ? l(`M${x + 3} ${y0 + 27}q4-5 7 0q0 4-7 9h8`, INK, 2.6) : l(`M${x + 9} ${y0 + 36}V${y0 + 25}l-7 7h9`, INK, 2.6)))];
  },
  jug(k) { // clear, with a spout, red marks and the drink up to its line
    const c = F[k].color, g = 'M20 44L28 104Q30 112 40 112H74Q84 112 86 104L92 44z', y = 78;
    return [p('M88 54H104Q114 54 113 64L110 86Q108 96 98 96H86V87H95Q101 87 102 82L104 68Q104 63 99 63H87z', H('#e9f8ff', '#b8dcf0')) + p(g, H('#f6fdff', '#e2f3fc', '#c4e2f3')) + p('M20 44L10 36Q50 28 92 36V44Q56 54 20 44z', '#dff2fb'),
      clip(p(g, '#000'), p(`M10 ${y}H100V116H10z`, H(c, c, shade(c, .14)), n) + e(57, y, 33, 5, G('#fff', c), `stroke="${shade(c, .3)}" stroke-width="1.4"`)) + l('M66 60H82M71 69H82M66 78H82M71 87H82M66 96H80', '#e2434f', 2.6) + hi('M31 58L36 100', 4.500) + (F[k].has.gas ? e(48, 90, 3, 3, '#fff') + e(58, 98, 2, 2, '#fff') + e(54, 84, 2, 2, '#fff') : '')];
  },
  spoon(k, big) { // seen from the side, heaped
    const f = F[k], c = f.color, w = big ? 30 : 20, x = big ? 38 : 34, y = big ? 84 : 88, m = big ? ['#c9a2f0', '#8a5cc4'] : ['#9cc8ff', '#4f8fdc'];
    return [(f.wet ? e(x, y, w * .96, w * .36, G('#fff', c, c), '') : p(`M${x - w * .84} ${y}Q${x - w * .4} ${y - w * .72} ${x} ${y - w * .66}T${x + w * .84} ${y}z`, G('#fff', c, shade(c, .1)), 'stroke-width="3"')) + p(`M${x + w - 4} ${y - 2}L112 ${y - 26}Q121 ${y - 26} 119 ${y - 17}L${x + w - 3} ${y + 9}z`, G(...m)) + p(`M${x - w} ${y}H${x + w}Q${x + w} ${y + w * .86} ${x} ${y + w * .86}T${x - w} ${y}z`, H(m[0], m[0], m[1])), hi(`M${x - w * .7} ${y + 6}Q${x - w * .6} ${y + w * .5} ${x - w * .3} ${y + w * .64}`, 3.4) + e(112, y - 21, 2.4, 2.4, INK) + (f.wet ? '' : f.shape === 'bits' ? ['#ffd23f', '#4fc3f7', '#6fd36a', '#fff', '#a57cf0', '#ff8a3a', '#ffd23f', '#4fc3f7'].map((d, i) => `<g transform="translate(${x - 17 + (i * 11) % 36} ${y - 6 - (i % 3) * 4}) rotate(${i * 50})">${p('M-4 -1.600H4V1.600H-4z', d, 'stroke-width="1.1"')}</g>`).join('') : dots(9, 3, x - w * .5, y - w * .42, w, w * .3, 1.2, shade(c, .14)))];
  }
};
const drawTool = k => { const t = toolOf(k); return t === 'cup' ? TOOLS.cup(k) : t === 'jug' ? TOOLS.jug(k) : TOOLS.spoon(k, t === 'tbsp'); };
// the ingredient's package with its measure in front. Eggs, butter and tins are just themselves
const tool = (k, extra) => toolOf(k) ? wrap(() => drawTool(k), '-6 -10 132 132', extra) : icon(k, extra);
const icon = (k, extra) => wrap(ART[k] || jar(k), '-6 -10 132 132', extra), pics = {};
function image(k) { if (!pics[k]) { pics[k] = new Image; pics[k].src = 'data:image/svg+xml,' + encodeURIComponent(tool(k, 'width="264" height="264"')); } return pics[k]; }
// ---- tasters. k: s scientist, c critic, g grandma. m: 0 appalled, 1 unsure, 2 delighted, 3 chewing
// x: what the food did to them. hot: steam from the ears, tail: a fish tail in the mouth, cold: blue and shivering,
// dizzy: eyes that swirl round and a tongue hanging out. shy: Grandma still smiles, but looks away and reaches for her napkin
const W22 = 'stroke-width="2.2"', SWIRL = (() => { let d = 'M0 0'; for (let i = 1; i <= 26; i++) { const t = i * .5, r = i * .31; d += `L${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`; } return d; })();
function taster(k, m, x = {}) {
  return wrap(() => {
    const S = { s: ['#e3ab7c', '#c98a5b', '#a86a42'], c: ['#ffe9d6', '#ffd2b4', '#eeb08e'], g: ['#ffe0c6', '#f3c4a0', '#d99f79'] }[k], skin = R(.4, .3, ...S), hair = { s: H('#a5552c', '#7a3b1d', '#5a2812'), c: H('#6fc4ff', '#2f8fe0', '#1c5fb0'), g: R(.4, .25, '#ffffff', '#ece7fa', '#c9c0e4') }[k];
    const torso = 'M10 140Q8 104 40 98L60 94L80 98Q112 104 110 140z', neck = p('M50 80H70V100Q60 108 50 100z', S[1]) + p('M51.500 90H68.500V97Q60 101 51.500 97z', S[2], `${n} opacity=".6"`), curls = [[25, 62, 13], [22, 42, 14], [34, 24, 14], [54, 15, 14], [74, 19, 14], [92, 34, 14], [97, 54, 13], [92, 70, 10], [29, 76, 10]];
    const back = { s: p('M24 66Q18 14 60 14T96 66Q92 82 84 84H36Q28 82 24 66z', hair) + e(60, 6, 15, 13, hair, ''), c: p('M27 60Q24 28 60 26T93 60z', hair), g: curls.map(q => e(q[0], q[1], q[2], q[2], hair, '')).join('') + curls.slice(0, 7).map(q => l(`M${q[0] - 6} ${q[1]}q1-7 7-7`, '#fff', 2.6) + l(`M${q[0] + 4} ${q[1] + 7}q5-3 4-8`, '#b3a7d6', 1.8)).join('') }[k];
    const face = e(28, 60, 6, 8, S[1], '') + e(92, 60, 6, 8, S[1], '') + p('M28 52Q28 26 60 26T92 52Q93 90 60 93Q27 90 28 52z', skin);
    const front = { s: p('M27 52Q24 24 60 22T93 52Q86 40 70 36Q48 50 27 52z', hair), c: p('M25 54Q14 26 34 18Q40 -2 66 4Q96 0 95 26Q100 40 95 54Q90 42 82 36Q62 44 44 34Q30 40 25 54z', hair), g: p('M30 46Q36 24 60 26T90 46Q82 36 72 40Q66 30 56 38Q46 32 42 42Q34 38 30 46z', hair) }[k];
    const coat = { s: H('#ffffff', '#f3f6ff', '#d3dbf0'), c: H('#7a68d8', '#5a4bb0', '#3b2f86'), g: H('#ddbdfa', '#c39aee', '#9a6fce') }[k];
    // what they wear
    const wear = { s: p('M48 97L60 118L72 97L66 94H54z', '#7fe0c0', 'stroke-width="2"') + p('M60 118L48 97L38 100L46 122zM60 118L72 97L82 100L74 122z', '#fff', 'stroke-width="2"') + ln('M60 118V140') + q('M80 116H98V132H80z', '#eef2ff', 1.8) + l('M85 118V108', '#e2434f', 3.4) + l('M91 118V110', '#3f86cf', 3.4) + p('M24 108H34V130Q29 137 24 130z', '#e6fbff', 'stroke-width="1.8"') + p('M24 120H34V130Q29 137 24 130z', '#59d487', n) + hi('M27 112V126', 1.6),
      c: p('M46 96L60 110L74 96L68 140H52z', '#fff', 'stroke-width="2"') + p('M46 96L38 100L52 140H60zM74 96L82 100L68 140H60z', G('#6c5bc8', '#40348f'), 'stroke-width="2"') + p('M60 106L45 98V115zM60 106L75 98V115z', G('#ff8aa2', '#e23a62'), 'stroke-width="2"') + e(60, 106, 4, 5, '#ff6f8d', 'stroke-width="1.8"') + p('M86 116l5-6l5 6l-1 6h-8z', '#ffd04a', 'stroke-width="1.6"') + l('M50 101l3 2M70 101l-3 2', '#fff', 1.6),
      g: p('M36 99Q60 118 84 99L88 112Q60 132 32 112z', G('#fff', '#f0e6ff'), 'stroke-width="2"') + [40, 50, 60, 70, 80].map((x, i) => e(x, [113, 118, 120, 118, 113][i], 3, 3, '#ff9cc6', 'stroke-width="1.2"')).join('') + dots(30, 77, 18, 118, 86, 21, 1.6, '#fff', .7) + [44, 52, 60, 68, 76].map((x, i) => e(x, [99, 103, 105, 103, 99][i], 3.2, 3.2, R(.35, .3, '#fff', '#e8dff5'), 'stroke-width="1.2"')).join('') }[k];
    // the face
    const shut = m === 0 && k === 'c', eyes = x.dizzy ? [43, 77].map((q, i) => `<g transform="translate(${q} 61)">${e(0, 0, 11, 11, '#fff', W22)}<g class="whirl${i ? ' back' : ''}">${e(0, 0, 9, 9, '#fff', n)}${l(SWIRL, INK, 2.7, 'stroke-linecap="round"')}</g></g>`).join('') : m === 3 ? ln('M36 62q7-7 14 0M70 62q7-7 14 0', 3) : x.shy ? [43, 77].map(q => e(q, 61, 7, 8, '#fff', 'stroke-width="1.8"') + e(q + 4, 61, 3.4, 4.6, INK)).join('') : shut ? ln('M37 55l11 6l-11 6M83 55l-11 6l11 6', 3.4) : [43, 77].map(x => (m === 0 ? e(x, 61, 8, 9, '#fff', 'stroke-width="1.8"') + e(x, 62, 3.6, 4.4, INK) : e(x, 61, 5.6, 7.4, INK) + e(x - 1.8, 58, 2.4, 2.6, '#fff') + e(x + 2, 64.500, 1.3, 1.4, '#fff'))).join('');
    const brow = { s: '#5a2812', c: '#1c5fb0', g: '#a99fcb' }[k], brows = l([`M35 47q8-1 14 5M85 47q-8-1-14 5`, 'M35 48q7-5 14-3M85 44q-7-6-14-1', 'M35 48q7-6 14-2M85 48q-7-6-14-2', 'M35 47q7-4 14-1M85 47q-7-4-14-1'][m], brow, 3.4), lash = k === 'c' || x.dizzy ? '' : ln('M36 56l-4-2M84 56l4-2', 2);
    const mouth = x.dizzy ? p('M44 77q16 6 32 0q-2 12-16 12T44 77z', '#8f1f42', 'stroke-width="2.4"') + p('M53 82Q62 79 71 82V100Q71 111 62 111T53 100z', G('#ff9ab0', '#f0577e'), 'stroke-width="2.4"') + l('M62 85V101', '#c93a62', 2) + hi('M57 88V97', 2) : [p('M50 82q10-11 20 0q-10-3-20 0z', '#c2325f', 'stroke-width="2.4"'), ln('M52 80q6-3 9 0t8-1', 2.8), p('M46 74q14 5 28 0q-2 14-14 14T46 74z', '#b3264f', 'stroke-width="2.4"') + p('M49 75.500q11 3.500 22 0l-1 4q-10 3-20 0z', '#fff', n) + e(60, 85, 6, 2.6, '#ff8aa2'), e(78, 78, 9, 8, S[1], 'stroke-width="1.6"') + ln('M50 80q5 4 9 0t9 1', 3)][m];
    const nose = l('M58 66q-3 6 3 6', S[2], 2.6) + e(36, 73, 7, 4.500, '#ff7f9f', `${n} opacity=".5"`) + e(84, 73, 7, 4.500, '#ff7f9f', `${n} opacity=".5"`) + hi('M38 38Q44 32 52 31', 3, k === 's' ? .5 : .0);
    const lens = (x, c) => e(x, 61, 13, 12, 'rgba(255,255,255,.22)', `stroke="${c}" stroke-width="3.4"`) + hi(`M${x - 7} 56l4-3`, 2.2), specs = { s: lens(43, '#12a77a') + lens(77, '#12a77a') + l('M56 60q4-3 8 0M30 58l-4-2M90 58l4-2', '#12a77a', 3.2), g: p('M29 53L56 53Q57 72 43 73T29 53zM64 53L91 53Q91 72 77 73T64 53z', 'rgba(255,255,255,.22)', 'stroke="#d6327a" stroke-width="3.4"') + l('M56 56h8M29 53l-5-4M91 53l5-4', '#d6327a', 3.2) + hi('M35 59l4-3M70 59l4-3', 2.2), c: l('M52 77q-8 1-11-4M68 77q8 1 11-4', '#1c5fb0', 3.6) }[k];
    const locks = { s: l('M40 24Q50 18 66 20M52 1Q58 -3 66 0', '#c9784c', 3) + p('M46 12h28v5H46z', '#7fe0c0', 'stroke-width="1.8"'), c: l('M36 24Q44 6 64 10M52 30Q74 34 88 20M88 32q3 6 3 12', '#bfe6ff', 3), g: '' }[k];
    const queasy = x.dizzy ? `<g opacity=".3">${e(60, 62, 31, 29, '#7fd13c')}</g>` : '';
    const extra = x.dizzy ? [[14, 8, 7], [106, 6, 8], [60, -8, 6]].map(([u, v, r]) => l(`M${u} ${v}m0 0q${r * .3} ${-r * .1} ${r * .3} ${r * .2}t${-r * .5} ${r * .3}t${-r * .5} ${-r * .5}t${r * .7} ${-r * .6}t${r * .8} ${r * .7}`, '#a06ad6', 2.6)).join('') : m === 0 && k === 's' ? p('M99 34q8 11 0 14q-8-3 0-14z', '#8fd4ff', 'stroke-width="2"') : m === 2 ? sparkle(113, 4, 8, '#ffd84a') + sparkle(5, 12, 6, '#ffd84a') : '';
    const puffs = x.hot ? [[13, -1], [107, 1]].map(([u, d]) => ln(`M${u} 60h${d * 5}`, 5) + [[d * 9, 0, 6], [d * 16, -5, 8], [d * 15, 6, 6]].map(([a, b, q]) => e(u + a, 60 + b, q, q, '#fff', 'stroke-width="4.4"')).join('') + [[d * 9, 0, 6], [d * 16, -5, 8], [d * 15, 6, 6]].map(([a, b, q]) => e(u + a, 60 + b, q, q, '#fff')).join('')).join('') : '', blush = x.hot ? `<g opacity=".28">${e(60, 62, 30, 28, '#ff3b2e')}</g>` : '';
    const tail = x.tail ? p('M62 80q12 2 16 9l12-3q-4 7-2 14q-8 0-13-7q-9 1-15-6z', G('#8fb0c6', '#55718c'), 'stroke-width="2.4"') + ln('M80 90l5-1M81 93l5 2', 1.4) : '';
    const ice = x.cold ? `<g opacity=".5">${e(60, 64, 31, 27, '#9adcff')}</g>` + [[44, 88], [72, 90], [58, 93]].map(([u, v]) => p(`M${u - 3} ${v}h6l-3 11z`, '#dff6ff', 'stroke-width="1.6"')).join('') : '';
    const napkin = x.shy ? p('M66 92Q84 84 96 92L100 112Q86 120 72 114z', G('#fff', '#ffd9ea'), 'stroke-width="2.4"') + l('M74 98q9-4 17 0M76 106q9-3 18 0', '#ff9cc6', 2) + e(84, 118, 9, 7, S[1], 'stroke-width="2.4"') : '';
    return [p(torso, coat) + neck + back + face, sh('M96 106Q110 112 110 140H94z', .12), wear + face + front + locks + nose + queasy + eyes + lash + brows + specs + ice + blush + mouth + tail + extra + napkin + puffs];
  }, '-2 -18 124 156', 'aria-hidden="true"', 4);
}
// ---- the things that open the finished dish
const PROPS = {
  // a chef's knife from the side: tip on the left, cutting edge along the bottom, handle on the right
  knife: () => [p('M133 7H190Q202 7 202 18Q202 30 190 29Q180 25 168 27Q152 31 142 28L133 27z', H('#8a5cc4', '#6b3a80', '#4a2358')) + p('M1 31Q30 9 72 7H128V40H52Q18 40 1 31z', G('#c3d2e6', '#f3f8ff', '#ffffff', '#cddaeb')) + p('M127 6H137V31Q137 42 127 40z', H('#ffe08a', '#e0a92c')),
    p('M4 32Q22 38.500 52 38.500H126V34.500H50Q24 34.500 9 29z', '#ffffff', n) + l('M9 29Q26 34.500 50 34.500H126', '#9db0ca', 1.3) + hi('M40 17Q56 11.500 76 11.500H104', 2.6, .95) + e(150, 17, 2.6, 2.6, '#ffe08a') + e(168, 17, 2.6, 2.6, '#ffe08a') + e(186, 17, 2.6, 2.6, '#ffe08a') + hi('M142 11H184', 2, .4)],
  scoop: () => [p('M55 74V-4Q55-9 60-9T66-4V74z', H('#ffd96a', '#eaa62c')) + p('M34 78H86Q86 116 60 118Q34 116 34 78z', H('#ffffff', '#d8e4f2', '#a9bcd6')) + e(60, 78, 26, 8, G('#8fa4c2', '#dfe9f6'), ''), hi('M42 90Q44 104 52 110', 3.4) + hi('M58.5 0V60', 2)]
};
const prop = k => { const i = new Image; i.src = 'data:image/svg+xml,' + encodeURIComponent(wrap(PROPS[k], ...(k === 'knife' ? ['-8 -4 218 56', 'width="872" height="224"', 3] : ['-6 -14 132 142', 'width="396" height="426"']))); return i; };
// the four doors, and a clock for "Used lately"
const DOOR = {
  pantry: () => [p('M20 12H100V108H20z', H('#d6f7e8', '#8fdcc0', '#57b594')), p('M27 20H57V100H27zM63 20H93V100H63z', H('#eafff6', '#a5e6cf'), 'stroke-width="3"') + e(52, 62, 3.4, 3.4, '#ffd23f', 'stroke-width="2"') + e(68, 62, 3.4, 3.4, '#ffd23f', 'stroke-width="2"') + hi('M33 27V56M69 27V56', 4)],
  fridge: () => [p('M28 8H92Q98 8 98 14V108H22V14Q22 8 28 8z', H('#ffffff', '#d5ecfb', '#9cc8e6')), l('M22 42H98', INK, 4) + p('M80 18H87V34H80zM80 50H87V78H80z', H('#fff', '#8fa6c4'), 'stroke-width="2.6"') + hi('M31 17V34M31 50V96', 4) + e(50, 62, 6, 6, '#ff5f6d', 'stroke-width="2"') + p('M42 74H62V88H42z', '#ffe27a', 'stroke-width="2"')],
  spice: () => { const j = (x, c) => p(`M${x} 40H${x + 22}V78H${x}z`, H('#fff', c, c)) + p(`M${x - 1} 27H${x + 23}V41H${x - 1}z`, H('#fff', '#c3cbe0')); return [p('M10 76H110V104H10z', G('#e0a05a', '#b06a2e')) + j(18, '#d9713a') + j(49, '#7fc25a') + j(80, '#ffc93a'), p('M10 76H110V92H10z', G('#eab473', '#c07a3a'), 'stroke-width="3"') + hi('M18 82H70', 3)]; },
  snack: () => [p('M12 34H108V104H12z', G('#ffc4e1', '#f58cbf', '#d85f9b')) + p('M22 36Q26 14 42 20Q52 6 64 18Q82 8 88 24Q98 24 98 36z', R(.4, .2, '#fff0ac', '#ffc84a', '#ea9a26')), p('M12 34H108V104H12z', G('#ffc4e1', '#f58cbf', '#d85f9b'), 'stroke-width="3"') + p('M44 60H76V72H44z', H('#fff', '#c3cbe0'), 'stroke-width="3"') + hi('M21 44H60', 4)],
  last: () => [e(60, 60, 48, 48, R(.35, .3, '#fff', '#fff0c8', '#ffd97a'), ''), l('M60 60V30M60 60L80 72', INK, 7) + e(60, 60, 5, 5, INK) + hi('M24 52Q28 32 44 24', 4)]
};
const door = (k, extra) => wrap(DOOR[k], '-6 -10 132 132', extra);
window.ART = { pictures: ART, heaps: HEAPS, doors: DOOR, icon, door, prop, tool, toolOf, image, taster, wrap, tools: { G, H, R, clip, p, l, n, hi, sh, ln, q, e, dots, sparkle, seeded, INK } };
})();
