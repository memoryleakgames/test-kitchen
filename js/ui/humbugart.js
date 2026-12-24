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
  sock: () => { // a striped stocking, dripping
    const s = 'M36 8H78V62Q80 70 94 78Q112 88 106 102Q100 113 82 110L48 100Q32 94 34 74z', drop = (x, y) => p(`M${x} ${y}q6 9 0 12q-6-3 0-12z`, '#9fd8f7', 'stroke-width="2.4"');
    return [p(s, '#e2434f') + p('M30 4H84V26H30z', '#ffffff'), clip(p(s, '#000'), p('M30 4H112V116H30z', H('#ff7a78', '#e2434f', '#a8232c'), n) + [36, 56, 76].map(y => p(`M28 ${y}L84 ${y - 4}V${y + 6}L28 ${y + 10}z`, '#5fbf62', n)).join('') + p('M84 74Q114 84 110 114H84Q80 92 84 74z', '#fff4e4', n) + p('M30 78Q46 78 52 104L28 100z', '#fff4e4', n)) + p(s, 'none', W2) + p('M30 4H84V26H30z', G('#ffffff', '#d9e6f5'), W2) + dots(18, 6, 34, 8, 46, 15, 2, '#b9cbe0', .8) + q('M88 92l10 -3l3 9l-10 3z', '#ffd45a', 1.8) + l('M86 94l3 2M91 88l1 4M100 90l-2 2M103 97l-3 0M93 103l0 -3', INK, 1.4) + hi('M43 32V66', 4.5), drop(26, 92) + drop(18, 74) + drop(56, 106) + stink(100, 62)];
  },
  snow: () => { // a tidy heap in a cone cup, and it is not lemon
    const m = 'M14 62Q10 44 28 38Q34 16 58 20Q84 10 90 36Q110 42 104 62z';
    return [p('M20 62H98L82 112H36z', H('#ffffff', '#dfeefb', '#a8c6e4')) + p(m, '#ffe95a'), p('M26 74L93 74L89 88L30 88z', '#6fb5ee', n) + p('M20 62H98L82 112H36z', 'none', W2) + p(m, R(.4, .15, '#fffde0', '#fff07a', '#eec91e'), W2) + dots(30, 7, 24, 28, 72, 30, 2, '#ffffff', .95) + dots(12, 4, 24, 36, 70, 24, 1.8, '#c99f10', .6) + hi('M26 52Q28 44 36 41', 5) + hi('M36 92L40 106', 3.5), l('M104 24q0 -9 7 -9t7 7q0 5 -7 8v5', INK, 7) + l('M104 24q0 -9 7 -9t7 7q0 5 -7 8v5', '#ffffff', 3) + e(111, 44, 3.4, 3.4, '#fff', W2)];
  },
  tinsel: () => { // a tangled heap of silver strips with one old bulb in it
    const h = 'M8 108Q2 82 22 74Q20 50 44 50Q56 30 76 46Q100 46 100 72Q118 84 112 108Q60 118 8 108z', z = [];
    for (let i = 0; i < 22; i++) { const x = 16 + (i * 37) % 84, y = 60 + (i * 23) % 42; z.push(`M${x} ${y}q${8 - i % 5 * 4} -12 ${14 - i % 3 * 9} -4t${10 - i % 4 * 6} 10`); }
    return [p(h, '#cdd8ea'), p(h, R(.4, .2, '#ffffff', '#c6d3e8', '#8496b8'), W2) + clip(p(h, '#000'), l(z.join(''), '#5f7196', 3.2) + l(z.join(''), '#ffffff', 1.6)) + hi('M28 78Q30 62 44 58', 4), p('M66 62Q78 54 88 66Q94 80 82 86Q68 88 63 77Q61 68 66 62z', R(.35, .3, '#ffb3a8', '#e2434f', '#981c2a'), W3) + p('M63 60l6 -6l7 5l-6 6z', '#ffd45a', W2) + hi('M71 69Q74 65 79 66', 3)];
  }
});
window.ART.doors.humbug = () => [p('M24 40H96V92Q96 108 80 108H40Q24 108 24 92z', H('#c9f29a', '#7fc24a', '#4a8a28')) + p('M18 26H102V44H18z', H('#ffffff', '#e2434f', '#a8232c')), p('M24 40H96V92Q96 108 80 108H40Q24 108 24 92z', 'none', W2) + p('M18 26H102V44H18z', H('#ff8a90', '#e2434f', '#a8232c'), W3) + l('M38 56l12 6M82 56l-12 6', INK, 5) + e(46, 70, 6, 7, INK) + e(74, 70, 6, 7, INK) + ln('M44 94q16 -13 32 0', 5) + hi('M32 52V86', 4), p('M60 28Q40 8 30 16Q26 26 60 28Q94 26 90 16Q80 8 60 28z', G('#ffe08a', '#f0a51e'), W3)];
})();
