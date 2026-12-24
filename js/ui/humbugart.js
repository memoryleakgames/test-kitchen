/* Sticker pictures for the Humbug shelf. Same rules as art.js: [silhouette, details, front], 120 wide, ground at y = 112. */
(function () {
"use strict";
const P = window.ART.pictures, { G, H, R, clip, p, l, n, hi, sh, ln, q, e, dots, INK } = window.ART.tools, W2 = 'stroke-width="2"', W3 = 'stroke-width="3"';
const fly = (x, y) => e(x - 4, y - 4, 4, 2.6, '#eaf6ff', 'stroke-width="1.4"') + e(x + 4, y - 4, 4, 2.6, '#eaf6ff', 'stroke-width="1.4"') + e(x, y, 3.6, 3, INK);
const stink = (x, y, c = '#7fae3a') => l(`M${x} ${y}q-7 -7 0 -14t0 -14`, INK, 6, 'stroke-linecap="round"') + l(`M${x} ${y}q-7 -7 0 -14t0 -14`, c, 3, 'stroke-linecap="round"');
Object.assign(P, {
  arsenic: () => { // a potion bottle with a queasy face on the label. The face is dizzy too
    const b = 'M44 34V46Q16 56 16 82Q16 112 46 112H74Q104 112 104 82Q104 56 76 46V34z';
    return [p(b, G('#d9ffb0', '#7fe03c', '#3a9a1e')) + p('M40 22H80V36H40z', H('#ffffff', '#e4f3dc', '#a9c79a')) + p('M46 6Q60 0 74 6L71 23H49z', H('#e9b981', '#c58a4c', '#8a5a2a')),
      clip(p(b, '#000'), p('M10 66Q35 58 60 66T110 66V116H10z', G('#8fef4a', '#3fae22'), n)) + e(60, 84, 27, 21, G('#fffdf0', '#f1ecd0'), W2) + [50, 70].map(x => l(`M${x} 80m0 0q3 -1 3 2t-5 3t-5 -5t7 -6t8 7`, INK, 1.9)).join('') + l('M49 94q5 -4 10 0t11 -1', INK, 2.2) + p('M60 94v6q0 4 4 4t4 -4v-7z', '#ff7fa0', 'stroke-width="1.8"') + hi('M25 80Q26 66 38 59', 5) + [[32, 104, 3], [92, 72, 3.6], [86, 62, 2.2]].map(a => e(a[0], a[1], a[2], a[2], '#dcffb8', 'stroke-width="1.2"')).join('')];
  },
  toejam: () => { // a jam jar with a toe on the label
    const j = 'M24 36H96Q102 42 100 54V98Q100 113 86 113H34Q20 113 20 98V54Q18 42 24 36z';
    return [p(j, G('#ffe9a0', '#d8b23e', '#9a7420')) + p('M18 34Q14 20 26 14Q60 4 94 14Q106 20 102 34Q92 42 84 34Q76 43 68 35Q60 43 52 35Q44 43 36 34Q28 42 18 34z', H('#bfe08a', '#7fae3a', '#527a1e')),
      l('M34 18l6 12M54 13l2 14M76 15l-4 13', '#eaffc4', 2, 'opacity=".8"') + q('M30 54Q60 48 90 54V96Q60 102 30 96z', G('#ffffff', '#fff3d4')) + p('M48 92Q46 68 52 62Q60 55 68 62Q74 68 72 92z', G('#ffe0c6', '#eeb08e'), W2) + p('M53 70Q53 62 60 62T67 70Q60 74 53 70z', '#fff', 'stroke-width="1.8"') + l('M53 82q7 3 14 0', '#b9765a', 1.8) + l('M55 59l-1 -5M60 57v-5M65 59l2 -5', INK, 1.6) + hi('M27 50V98', 4.5) + dots(9, 5, 26, 100, 68, 10, 1.8, '#7a5a14', .5)];
  },
  fruitcake: () => { // a slice with a fuzzy green top and a fly
    const s = 'M14 58Q60 40 106 58V98Q60 116 14 98z', f = 'M10 60Q12 44 24 48Q30 36 42 43Q52 32 62 41Q74 32 82 43Q96 38 98 49Q110 48 109 62Q102 72 94 64Q86 76 78 66Q66 78 58 67Q48 76 40 66Q30 76 24 66Q14 72 10 60z';
    return [p(s, G('#b98a50', '#7c5426', '#553512')) + p(f, '#8fc46a') + fly(102, 24), [[26, 84, '#e2434f'], [44, 92, '#4fae3c'], [64, 86, '#ffc93a'], [82, 94, '#e2434f'], [94, 80, '#4fae3c'], [54, 80, '#a65ad0'], [76, 80, '#ff8a3a']].map(a => q(`M${a[0] - 5} ${a[1] - 4}h9l2 7h-10z`, a[2], 1.6)).join('') + p(f, G('#d5f5b0', '#8fc46a', '#5a9440'), W2) + dots(34, 8, 18, 44, 84, 18, 1.9, '#3f7a2c', .75) + dots(16, 3, 20, 44, 80, 16, 1.7, '#ffffff', .9) + e(48, 56, 3, 3.6, INK) + e(70, 56, 3, 3.6, INK) + ln('M54 64q5 4 11 0', 2.2), l('M88 30q-10 -10 4 -14', INK, 1.6, 'stroke-dasharray="3 4"')];
  },
  nog: () => { // a punch cup with something looking out of it
    const c = 'M16 48H92Q92 104 72 110H36Q16 104 16 48z';
    return [p('M88 56Q116 52 112 74Q108 92 84 90L86 80Q100 80 101 72Q102 64 88 66z', H('#ffffff', '#cfdcf0')) + p(c, H('#fdffff', '#dcecfa', '#a9c4de')) + e(54, 48, 38, 10, '#93a94c'), clip(p(c, '#000'), p('M14 54H94V114H14z', G('#b9cc6a', '#7f963a', '#566a22'), n)) + e(54, 48, 38, 10, G('#c8d97a', '#8fa544'), W2) + e(74, 47, 10, 3.6, '#4f9a3a', 'stroke-width="1.6"') + [[30, 47, 3], [38, 51, 2]].map(a => e(a[0], a[1], a[2], a[2] * .8, '#e6f2b0', 'stroke-width="1.2"')).join('') + hi('M25 62Q27 88 38 100', 5) + l('M50 104q8 2 16 -2', '#3f5216', 2, 'opacity=".6"'),
      p('M36 46Q34 30 44 30Q50 30 51 36H57Q58 30 64 30Q74 30 72 46Q54 54 36 46z', G('#a6dc6a', '#5fa53a'), W3) + [44, 64].map(x => e(x, 37, 5.4, 5.8, '#fff', 'stroke-width="1.8"') + e(x + 1, 38, 2.2, 3, INK)).join('')];
  },
  coal: () => { // three lumps and a small, wrong gift tag
    const c = 'M8 104L14 78L34 66L56 78L60 106L36 112z', d = 'M56 108L58 80L78 68L102 78L112 104L88 112z', t = 'M32 72L36 44L58 30L84 40L88 68L64 82z', K = () => R(.35, .25, '#8d86a0', '#443e50', '#1c1922');
    return [p(c, '#3a3540') + p(d, '#3a3540') + p(t, '#3a3540'), p(c, K(), W2) + p(d, K(), W2) + p(t, K(), W2) + l('M34 66L38 88L60 106M38 88L8 104M78 68L82 90L112 104M82 90L56 108M58 30L62 54L88 68M62 54L32 72', '#b5aec8', 2, 'opacity=".6"') + hi('M42 48L56 38', 4) + hi('M20 80L30 73', 3) + hi('M66 82L76 75', 3), l('M80 42Q92 30 98 22', '#e2434f', 3.4) + p('M88 6L114 12L110 34L84 28z', G('#ffffff', '#ffe9c4'), W3) + l('M92 14L107 17.500M91 21L103 24', '#c0392f', 2.6)];
  },
  sock: () => { // two striped stockings that have not met a washing machine
    const s = 'M36 8H78V62Q80 70 94 78Q112 88 106 102Q100 113 82 110L48 100Q32 94 34 74z', b = 'M10 30H42V84Q40 104 24 110Q6 112 8 94z', mud = '#7a5a34';
    return [p(b, '#5fbf62') + p('M6 26H46V44H6z', '#ffffff') + p(s, '#e2434f') + p('M30 4H84V26H30z', '#ffffff'),
      p(b, H('#a5dc8e', '#5fa956', '#36702f'), W2) + e(20, 92, 9, 8, mud, 'opacity=".8" stroke="none"') + p('M6 26H46V44H6z', G('#f4ecd8', '#cdbd98'), W2) + clip(p(s, '#000'), p('M30 4H112V116H30z', H('#ff7a78', '#d8404a', '#98202a'), n) + [36, 56, 76].map(y => p(`M28 ${y}L84 ${y - 4}V${y + 6}L28 ${y + 10}z`, '#5fa956', n)).join('') + p('M84 74Q114 84 110 114H84Q80 92 84 74z', '#d9c9a4', n) + p('M30 78Q46 78 52 104L28 100z', '#d9c9a4', n) + e(64, 98, 15, 9, mud, 'opacity=".85" stroke="none"') + e(46, 60, 8, 10, mud, 'opacity=".6" stroke="none"') + e(98, 104, 13, 8, mud, 'opacity=".85" stroke="none"') + dots(14, 6, 42, 40, 50, 60, 1.8, '#4f3819', .7)) + p(s, 'none', W2) + p('M30 4H84V26H30z', G('#fbf5e6', '#d6c8a6'), W2) + dots(18, 6, 34, 8, 46, 15, 2, '#a89468', .8) + q('M86 90l11 -3l3 10l-11 3z', '#ffd45a', 1.8) + l('M84 92l3 2M89 86l1 4M99 88l-2 2M103 97l-3 0M91 102l0 -3', INK, 1.4) + hi('M43 32V52', 4.5),
      stink(98, 62) + stink(112, 70) + fly(106, 16)];
  },
  oldtomato: () => { // sunken, with a gray beard of mold
    const t = 'M60 36Q82 24 100 40Q114 60 104 88Q94 112 62 111Q28 113 16 90Q6 62 20 42Q38 26 60 36z', f = 'M30 78Q24 64 38 64Q44 54 56 62Q68 54 78 63Q92 62 90 76Q98 88 84 92Q80 106 66 100Q54 110 46 98Q28 98 30 78z';
    return [p(t, '#b8402e') + p('M56 32Q54 18 62 12L70 16Q65 24 66 34z', '#5a7a34') + fly(106, 16), p(t, R(.36, .25, '#f08a62', '#b8402e', '#6a2018'), W2) + p('M60 40Q44 28 28 38Q42 42 46 52Q54 44 60 42Q68 46 76 54Q78 42 92 40Q76 28 60 40z', G('#93a850', '#5f7a30'), W2) + p('M56 34Q54 18 62 12L70 16Q65 24 66 36z', G('#a3b45c', '#5a7a34'), W2) + l('M20 62q7 5 4 14M100 62q-6 6 -3 14', '#5e1a14', 2.2) + p(f, G('#f1f4ea', '#c2cdb8', '#8d9c86'), W2) + dots(26, 9, 36, 66, 48, 32, 1.8, '#6d7f66', .7) + e(50, 76, 3.2, 3.8, INK) + e(72, 76, 3.2, 3.8, INK) + ln('M55 88q6 -5 12 0', 2.2) + hi('M20 54Q22 46 30 44', 4.5), l('M102 22q-8 6 -5 12', INK, 1.6, 'stroke-dasharray="3 4"')];
  },
  kraut: () => { // a jar that has started to push its own lid off
    const j = 'M24 42H96Q102 48 100 60V98Q100 113 86 113H34Q20 113 20 98V60Q18 48 24 42z', z = [];
    for (let i = 0; i < 30; i++) { const x = 20 + (i * 31) % 74, y = 52 + (i * 19) % 56; z.push(`M${x} ${y}q${6 - i % 4 * 3} ${-7 + i % 3 * 5} ${15 - i % 5 * 2} ${i % 2 ? 5 : -3}`); }
    return [p(j, '#ece8b8') + p('M20 44Q16 32 30 34Q38 24 50 32Q64 24 74 32Q92 26 96 36Q106 40 98 46z', '#ece8b8') + `<g transform="rotate(-10 60 20)">${p('M22 12H98V28H22z', '#e2434f')}</g>`,
      p(j, G('#f8f6d2', '#dcd797', '#a9a25c'), W2) + clip(p(j, '#000'), l(z.join(''), '#8d8746', 4.6) + l(z.join(''), '#f7f4cf', 2.6)) + p(j, 'none', W2) + p('M20 44Q16 32 30 34Q38 24 50 32Q64 24 74 32Q92 26 96 36Q106 40 98 46z', G('#fbf9dc', '#d6d08c'), W2) + l('M28 40q8 -6 16 0M50 38q8 -6 16 1M72 39q8 -6 16 1', '#8d8746', 2) + `<g transform="rotate(-10 60 20)">${p('M22 12H98V28H22z', G('#ff8a90', '#e2434f', '#a8232c'), W2) + l('M32 15V26M44 15V26M56 15V26M68 15V26M80 15V26', '#8f1f28', 1.8)}</g>` + p('M34 64H86V96H34z', G('#ffffff', '#fff1cf'), W2) + p('M60 70Q78 70 77 82Q74 92 60 92Q46 92 43 82Q42 70 60 70z', R(.4, .3, '#e2f5b4', '#9ccc62'), 'stroke-width="1.8"') + l('M60 91Q58 80 60 72M60 86Q50 82 48 76M60 86Q70 82 72 76', '#5f9436', 1.8) + hi('M27 56V96', 4.5), stink(108, 40) + stink(10, 44)];
  },
  skunk: () => { // tail up, very proud
    const t = 'M84 84Q112 76 110 44Q108 10 78 8Q56 10 60 28Q76 28 78 46Q78 62 70 74z', b = 'M26 70Q40 58 66 64Q92 70 92 96L90 112H78L74 104H46L42 112H30L28 100Q18 92 26 70z', h = 'M8 74Q8 54 28 52Q48 52 50 72Q50 90 28 92Q8 90 8 74z';
    return [p(t, '#2f2938') + p(b, '#2f2938') + e(16, 56, 6, 7, '#2f2938') + e(40, 54, 6, 7, '#2f2938') + p(h, '#2f2938'),
      p(t, R(.4, .3, '#6b6180', '#2f2938', '#17131d'), W2) + p('M80 78Q100 66 98 44Q96 22 76 18Q92 32 90 50Q88 66 76 76z', G('#ffffff', '#dfe4f2'), 'stroke-width="1.8"') + p(b, G('#5f5572', '#2f2938', '#1c1823'), W2) + p('M44 62Q74 60 88 82Q70 74 46 74z', G('#ffffff', '#dfe4f2'), 'stroke-width="1.8"') + e(16, 56, 6, 7, '#4a4259', W2) + e(40, 54, 6, 7, '#4a4259', W2) + p(h, R(.4, .3, '#6b6180', '#2f2938', '#1c1823'), W2) + p('M24 52H33Q34 64 30 72H26Q23 62 24 52z', '#ffffff', 'stroke-width="1.6"') + [18, 39].map(x => e(x, 71, 4.8, 5.4, '#fff', 'stroke-width="1.6"') + e(x, 72, 2.2, 3, INK)).join('') + e(28, 79, 4, 3, '#ff8fb4', 'stroke-width="1.6"') + l('M20 84q8 6 16 0', '#ffffff', 2.2),
      stink(48, 40, '#c3cf3e') + stink(36, 32, '#c3cf3e')];
  },
  croc: () => { // a big grin and one tear
    const b = 'M4 104Q0 84 16 74Q24 56 42 58Q54 60 58 70L104 74Q116 78 114 88Q112 95 102 95L60 98Q58 112 40 112H12Q6 110 4 104z', c = R(.35, .2, '#c2ec8a', '#5da84a', '#2a6632');
    const teeth = [66, 76, 86, 96].map(x => p(`M${x} 85l4 8l4 -8z`, '#ffffff', 'stroke-width="1.6"')).join('');
    return [p(b, '#5da84a') + [14, 26].map((x, i) => p(`M${x - 8} ${80 - i * 13}l3 -14l11 6z`, '#3f8a3c')).join('') + e(42, 54, 12, 12, '#5da84a') + e(104, 74, 7, 5, '#5da84a'),
      p(b, c, W2) + p('M8 100Q24 88 44 100T58 104Q54 112 40 112H12Q6 110 8 100z', G('#f7f3c2', '#d9d08a'), n) + p(b, 'none', W2) + l('M50 88Q58 84 66 85H110', INK, 2.6) + teeth + e(42, 54, 12, 12, c, W2) + e(104, 73, 7, 5, c, W2) + e(105, 72, 2, 1.6, INK) + dots(10, 7, 14, 74, 24, 18, 2.2, '#2a6632', .5) + hi('M66 76L92 78', 3),
      e(43, 53, 7.5, 8, '#fff6b8', 'stroke-width="1.8"') + e(45, 53, 2.2, 5.6, INK) + p('M52 64q8 11 0 15q-8 -4 0 -15z', G('#e2f7ff', '#6fc3e8'), W2)];
  },
  spiders: () => { // three party spiders, one on a thread
    const one = (x, y, r, c, d) => { let g = ''; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = (-38 + i * 27) * Math.PI / 180, k = r * 1.5, m = r * 2; g += `M${x + s * r * .7} ${y + (i - 1.5) * r * .3}L${(x + s * Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k - r * .35).toFixed(1)}L${(x + s * Math.cos(a) * m).toFixed(1)} ${(y + Math.sin(a) * m + r * .25).toFixed(1)}`; }
      return l(g, INK, r * .24 + 1.6, 'stroke-linecap="round" stroke-linejoin="round"') + e(x, y, r, r * .92, R(.35, .28, d, c), W2) + [-1, 1].map(s => e(x + s * r * .36, y - r * .1, r * .3, r * .34, '#fff', 'stroke-width="1.6"') + e(x + s * r * .32, y - r * .02, r * .13, r * .17, INK)).join('') + ln(`M${x - r * .3} ${y + r * .46}q${r * .3} ${r * .26} ${r * .6} 0`, 1.8); };
    return ['', '', l('M78 2V26', INK, 2.2) + one(78, 38, 14, '#35566f', '#8fc0dc') + one(88, 90, 14, '#6f3259', '#dd92bf') + one(36, 82, 20, '#4a3a6c', '#a893d6')];
  },
  snow: () => { // a tidy heap in a cone cup, and it is not lemon
    const m = 'M14 62Q10 44 28 38Q34 16 58 20Q84 10 90 36Q110 42 104 62z';
    return [p('M20 62H98L82 112H36z', H('#ffffff', '#dfeefb', '#a8c6e4')) + p(m, '#ffe95a'), p('M26 74L93 74L89 88L30 88z', '#6fb5ee', n) + p('M20 62H98L82 112H36z', 'none', W2) + p(m, R(.4, .15, '#fffde0', '#fff07a', '#eec91e'), W2) + dots(30, 7, 24, 28, 72, 30, 2, '#ffffff', .95) + dots(12, 4, 24, 36, 70, 24, 1.8, '#c99f10', .6) + hi('M26 52Q28 44 36 41', 5) + hi('M36 92L40 106', 3.5), l('M104 24q0 -9 7 -9t7 7q0 5 -7 8v5', INK, 7) + l('M104 24q0 -9 7 -9t7 7q0 5 -7 8v5', '#ffffff', 3) + e(111, 44, 3.4, 3.4, '#fff', W2)];
  },
  cactus: () => { // three spiny pads with flowers
    const a = 'M58 112Q34 104 36 78Q38 54 60 54Q82 54 84 78Q86 104 62 112z', b = 'M44 62Q18 60 16 38Q18 16 36 18Q56 22 54 44Q54 58 44 62z', c = 'M74 62Q64 48 72 32Q82 16 98 24Q112 36 102 52Q92 66 74 62z', K = () => R(.35, .25, '#b9ea8e', '#5fb050', '#2a7038');
    const spine = (x, y) => l(`M${x} ${y}l-5 -5M${x} ${y}l0 -7M${x} ${y}l5 -5`, INK, 1.7, 'stroke-linecap="round"');
    return [p(a, '#5fb050') + p(b, '#5fb050') + p(c, '#5fb050') + [30, 90].map(x => e(x, x < 60 ? 15 : 20, 8, 7, '#ff6f9f')).join(''), p(b, K(), W2) + p(c, K(), W2) + p(a, K(), W2) + [[30, 36], [42, 46], [28, 52], [84, 38], [95, 46], [80, 54], [50, 74], [70, 74], [60, 90], [46, 94], [74, 94]].map(s => spine(...s)).join('') + [[30, 14], [90, 19]].map(([x, y]) => e(x - 5, y, 4.5, 6, '#ff8fb4', 'stroke-width="1.6"') + e(x + 5, y, 4.5, 6, '#ff8fb4', 'stroke-width="1.6"') + e(x, y - 2, 4.5, 6, '#ffc0d6', 'stroke-width="1.6"') + e(x, y + 3, 2.6, 2.6, '#ffd45a', 'stroke-width="1.2"')).join('') + hi('M42 84Q42 68 52 62', 4) + hi('M22 42Q21 30 28 25', 3)];
  },
  oldbanana: () => { // black, fuzzy, half out of its peel, with a fly
    const s = 'M24 16L36 12Q38 26 46 40Q62 66 100 70L110 78Q104 100 72 102Q36 100 22 62Q16 38 24 16z';
    return [p(s, '#7a5a34') + fly(94, 34), p(s, G('#d8b04a', '#8a6230', '#4a3220'), W2) + p('M24 16L36 12L37 21L25 24z', '#3a2a1c', 'stroke-width="1.8"') + p('M100 70L110 78L104 87L95 78z', '#2c2018', 'stroke-width="1.8"') + l('M31 26Q32 60 62 82T102 82', '#3a2618', 2, 'opacity=".7"') + [[34, 46, 6, 9], [58, 82, 11, 6], [80, 90, 8, 4]].map(a => e(a[0], a[1], a[2], a[3], '#2e2018', n)).join('') + e(44, 66, 11, 9, G('#cfeeb2', '#7fb45e'), 'stroke-width="1.8"') + e(74, 78, 8, 6, G('#d8f0ea', '#86bdb0'), 'stroke-width="1.8"') + dots(12, 5, 36, 60, 16, 12, 1.4, '#3f7a2c', .8) + e(52, 91, 2.6, 3, '#fff') + e(66, 94, 2.6, 3, '#fff') + l('M56 98q4 -3 8 1', '#fff', 2) + hi('M27 34Q27 50 32 60', 3.5, .7), l('M84 40q-10 8 -4 16', INK, 1.6, 'stroke-dasharray="3 4"')];
  },
  tinsel: () => { // a tangled heap of silver strips with one old bulb in it
    const h = 'M8 108Q2 82 22 74Q20 50 44 50Q56 30 76 46Q100 46 100 72Q118 84 112 108Q60 118 8 108z', z = [];
    for (let i = 0; i < 22; i++) { const x = 16 + (i * 37) % 84, y = 60 + (i * 23) % 42; z.push(`M${x} ${y}q${8 - i % 5 * 4} -12 ${14 - i % 3 * 9} -4t${10 - i % 4 * 6} 10`); }
    return [p(h, '#cdd8ea'), p(h, R(.4, .2, '#ffffff', '#c6d3e8', '#8496b8'), W2) + clip(p(h, '#000'), l(z.join(''), '#5f7196', 3.2) + l(z.join(''), '#ffffff', 1.6)) + hi('M28 78Q30 62 44 58', 4), p('M66 62Q78 54 88 66Q94 80 82 86Q68 88 63 77Q61 68 66 62z', R(.35, .3, '#ffb3a8', '#e2434f', '#981c2a'), W3) + p('M63 60l6 -6l7 5l-6 6z', '#ffd45a', W2) + hi('M71 69Q74 65 79 66', 3)];
  }
});
window.ART.doors.humbug = () => [p('M24 40H96V92Q96 108 80 108H40Q24 108 24 92z', H('#c9f29a', '#7fc24a', '#4a8a28')) + p('M18 26H102V44H18z', H('#ffffff', '#e2434f', '#a8232c')), p('M24 40H96V92Q96 108 80 108H40Q24 108 24 92z', 'none', W2) + p('M18 26H102V44H18z', H('#ff8a90', '#e2434f', '#a8232c'), W3) + l('M38 56l12 6M82 56l-12 6', INK, 5) + e(46, 70, 6, 7, INK) + e(74, 70, 6, 7, INK) + ln('M44 94q16 -13 32 0', 5) + hi('M32 52V86', 4), p('M60 28Q40 8 30 16Q26 26 60 28Q94 26 90 16Q80 8 60 28z', G('#ffe08a', '#f0a51e'), W3)];
})();
