/* The little pictures on the "What next?" cards, one for each station. Same outline and gloss as everything else. */
(function () {
"use strict";
const K = '#4a2358', S = `stroke="${K}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"`, p = (d, f = 'none', x = '') => `<path d="${d}" fill="${f}" ${S} ${x}/>`, shine = d => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/>`, steam = x => `<path d="M${x} 22q-5-5 0-9t0-9" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M${x} 22q-5-5 0-9t0-9" fill="none" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/>`;
const ART = {
  toast: steam(26) + steam(42) + p('M58 41h16q4 0 4 4t-4 4H58z', '#4b465f') + p('M6 38h56q0 20-14 20H20Q6 58 6 38z', '#6d6788') + p('M12 38q4-9 11-6 5-8 12-1 8-5 11 1 7-2 9 6z', '#f0a63c') + shine('M13 45q2 6 7 8'),
  mix: p('M46 34L62 6q5-4 7 1L53 38z', '#d9955a') + p('M8 34h62q0 26-20 28H28Q8 60 8 34z', '#8fdccf') + p('M8 34q31-12 62 0-31 10-62 0z', '#fff3d6') + shine('M16 43q2 8 9 12') + '<path d="M11 45q28 9 56 0" fill="none" stroke="#fffdf4" stroke-width="4"/>',
  crush: p('M42 34L56 5q8-4 11 3L53 40z', '#c3c6d4') + p('M8 34h62q0 20-15 23l3 7h-8l-3-6H31l-3 6h-8l3-7Q8 54 8 34z', '#8f93a8') + p('M8 34q31-11 62 0-31 10-62 0z', '#d8402f') + '<circle cx="22" cy="46" r="2" fill="#585c76"/><circle cx="52" cy="48" r="2" fill="#585c76"/><circle cx="36" cy="51" r="2" fill="#585c76"/>',
  rest: p('M10 38h58q0 22-19 24H29Q10 60 10 38z', '#8fdccf') + p('M5 38Q14 14 39 14t34 24q-4 10-10 2-5 12-12 2-6 12-12 1-6 11-12-1-6 10-12-2-6 8-10-2z', '#fffdf6') + '<path d="M22 21l-5 20M34 16l-2 26M46 16l3 26M58 21l6 19" stroke="#e5487f" stroke-opacity=".6" stroke-width="4"/>' + p('M5 38Q14 14 39 14t34 24') + `<circle cx="62" cy="16" r="12" fill="#ffd84a" ${S}/>` + p('M62 9v7l5 3'),
  cook: p('M8 12q0-5 5-5h52q5 0 5 5v44q0 5-5 5H13q-5 0-5-5z', '#ff9cc4') + p('M16 26h46v26H16z', '#6b3a80') + p('M22 46q4-11 17-11t17 11z', '#ffc65c') + `<circle cx="20" cy="16" r="3.4" fill="#fff" ${S}/><circle cx="33" cy="16" r="3.4" fill="#fff" ${S}/>` + p('M46 16h14'),
  serve: p('M4 52q35 15 70 0-3 11-20 11H24Q7 63 4 52z', '#dff3ff') + p('M10 50Q12 20 39 20t29 30q-29 9-58 0z', '#ffe08a') + `<circle cx="39" cy="14" r="5" fill="#e5383b" ${S}/>` + shine('M18 42q3-13 14-16')
};
window.ART.step = k => `<svg viewBox="0 0 80 68" aria-hidden="true"><g stroke="#fff" stroke-width="11" stroke-linejoin="round">${ART[k].replace(/stroke="[^"]*" stroke-width="[^"]*"/g, '').replace(/stroke-opacity="[^"]*"/g, '')}</g>${ART[k]}</svg>`;
})();
