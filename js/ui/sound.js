/* Every sound is made in code, so there are no files to load. SND.name() plays one. The shared Settings (sound on or off,
 * and volume) decide how loud. Browsers only allow sound after a tap or a key, so wake() listens for the first one.
 * Two sounds keep going until they are told to stop: motor(speed, thick) and sizzle(how much, frozen).
 */
(function () {
"use strict";
let ac, out, master, motorN, sizzleN, noise;
const set = ML.input.settings, level = () => { if (master) { const s = set.get(); master.gain.setTargetAtTime(s.sound ? s.volume : 0, ac.currentTime, .02); } };
const live = () => ac && ac.state === 'running' && set.get().sound;
function wake() {
  if (!ac) try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); master = ac.createGain(); master.gain.value = 0; out.connect(master).connect(ac.destination); level();
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { ac = null; }
  if (ac && ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});
}
for (const e of ['pointerdown', 'pointerup', 'keydown', 'click']) addEventListener(e, wake, true);
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume().catch(() => {}); });
set.onChange(level);
// a tone that slides through the pitches in f. A second pair of formant filters gives it a vowel, for voices
function tone(f, dur, vol, { type = 'sine', at = 0, cut = 4000, vowel, wob = 0, soft = .015 } = {}) {
  if (!live()) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f[0], t);
  f.slice(1).forEach((v, i) => o.frequency.linearRampToValueAtTime(v, t + dur * (i + 1) / (f.length - 1)));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + soft); g.gain.setValueAtTime(vol, t + dur * .6); g.gain.linearRampToValueAtTime(0, t + dur);
  if (wob) { const l = ac.createOscillator(), a = ac.createGain(); l.frequency.value = wob; a.gain.value = f[0] * .03; l.connect(a).connect(o.frequency); l.start(t); l.stop(t + dur); }
  if (vowel) vowel.forEach((q, i) => { const b = ac.createBiquadFilter(), k = ac.createGain(); b.type = 'bandpass'; b.frequency.value = q; b.Q.value = 6; k.gain.value = i ? 1.2 : 2.4; o.connect(b).connect(k).connect(g); });
  else { const b = ac.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = cut; o.connect(b).connect(g); }
  g.connect(out); o.start(t); o.stop(t + dur + .03);
}
function hiss(dur, vol, cut, { type = 'bandpass', at = 0, q = .8, to, rise = .01 } = {}) {
  if (!live()) return; const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(cut, t); if (to) b.frequency.linearRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + dur + .02);
}
const bell = (f, at = 0, vol = .2, dur = .5) => { tone([f, f], dur, vol, { at }); tone([f * 2.76, f * 2.76], dur * .5, vol * .3, { at }); };
const VOICE = { s: [[520, 1900], 235, 'triangle'], c: [[640, 1150], 128, 'sawtooth'], g: [[430, 1500], 205, 'triangle'] };
const SND = {
  tap() { tone([620, 760], .06, .09); },
  back() { tone([520, 400], .08, .08); },
  // pouring: a plop for pieces, a gurgle for liquid, a soft rush for powder, a crack for eggs
  pour(kind, at = 0) {
    if (kind === 'egg') { hiss(.04, .5, 2600, { at }); hiss(.05, .3, 1500, { at: at + .06 }); tone([330, 130], .16, .3, { at: at + .2 }); }
    else if (kind === 'wet') for (let i = 0; i < 6; i++) { const f = 260 + Math.random() * 300; tone([f, f * 1.7], .08, .13, { at: at + i * .085 }); }
    else if (kind === 'dry') { hiss(.5, .22, 2400, { at, to: 1300, rise: .12 }); hiss(.12, .2, 500, { at: at + .45, type: 'lowpass' }); }
    else { tone([420, 120], .14, .36, { at }); hiss(.07, .3, 700, { at, type: 'lowpass' }); }
  },
  motor(speed, thick = 0) { // 0 stops it. A thick dough makes it work harder, so it sounds lower
    if (!speed || !live()) { if (motorN) { const m = motorN, t = ac.currentTime; motorN = null; m.o.frequency.setTargetAtTime(40, t, .12); m.g.gain.setTargetAtTime(0, t, .08); m.all.forEach(n => n.stop(t + .7)); } return; }
    const t = ac.currentTime, f = (speed === 2 ? 150 : 88) * (1 - .25 * thick);
    if (!motorN) { const o = ac.createOscillator(), o2 = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain(), n = ac.createBufferSource(), nb = ac.createBiquadFilter(), ng = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
      o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.value = 45; o2.frequency.value = 90; b.type = 'lowpass'; b.frequency.value = 700; g.gain.value = 0; n.buffer = noise; n.loop = true; nb.type = 'bandpass'; nb.frequency.value = 900; ng.gain.value = .35; l.frequency.value = 5; lg.gain.value = .25;
      o.connect(b); o2.connect(b); b.connect(g); n.connect(nb).connect(ng).connect(g); l.connect(lg).connect(ng.gain); g.connect(out); [o, o2, n, l].forEach(q => q.start()); motorN = { o, o2, g, l, ng, all: [o, o2, n, l] }; }
    motorN.o.frequency.setTargetAtTime(f, t, .1); motorN.o2.frequency.setTargetAtTime(f * 2.01, t, .1); motorN.g.gain.setTargetAtTime(speed === 2 ? .15 : .11, t, .06); motorN.l.frequency.setTargetAtTime(speed === 2 ? 11 : 5, t, .1);
  },
  sizzle(v, ice) { // the oven bubbling, or the freezer humming
    if (!v || !live()) { if (sizzleN) { const m = sizzleN; sizzleN = null; m.g.gain.setTargetAtTime(0, ac.currentTime, .1); m.n.stop(ac.currentTime + .6); } return; }
    if (!sizzleN) { const n = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = noise; n.loop = true; b.type = ice ? 'lowpass' : 'highpass'; b.frequency.value = ice ? 160 : 3800; g.gain.value = 0; n.connect(b).connect(g).connect(out); n.start(); sizzleN = { n, g }; }
    sizzleN.g.gain.setTargetAtTime(ice ? .5 : .13 * v * (.55 + Math.random() * .9), ac.currentTime, .03);
  },
  door() { tone([150, 90], .14, .4, { cut: 500 }); hiss(.08, .3, 900); },
  ding() { bell(1568, 0, .24, .9); },
  alarm() { for (let i = 0; i < 3; i++) tone([2100, 2100], .11, .06, { type: 'square', at: i * .2, cut: 3500 }); },
  // one stroke of the knife. back: the return stroke, a little higher and softer
  saw(kind, back) { const hard = kind === 'hard'; hiss(.4, (hard ? .34 : .2) * (back ? .75 : 1), hard ? 3000 : kind === 'crisp' ? 2200 : 1300, { to: back ? 1900 : 900, rise: .14, q: 1.4 }); },
  // the end of the cut, by what is being cut
  chop(kind) {
    if (kind === 'hard') { bell(2300, 0, .22, .25); hiss(.05, .5, 3500); bell(1900, .16, .16, .2); }
    else if (kind === 'wet') { tone([240, 520, 180], .4, .3); hiss(.35, .22, 900, { to: 400 }); }
    else { hiss(.12, .35, kind === 'crisp' ? 2800 : 1200, { to: 600 }); tone([170, 90], .12, .4, { at: .06, cut: 500 }); hiss(.3, .16, 700, { at: .45 }); tone([120, 70], .16, .3, { at: .7, cut: 400 }); }
  },
  chew(kind) { for (let i = 0; i < 3; i++) kind === 'wet' ? tone([300, 520], .1, .16, { at: i * .16 }) : hiss(.08, kind === 'hard' ? .6 : .34, kind === 'hard' ? 2600 : 1100, { at: i * .16 }); },
  // a wordless opinion. k: which taster. m: 0 appalled, 1 unsure, 2 delighted
  taster(k, m) {
    const [vowel, f, type] = VOICE[k], o = { type, vowel, wob: 5.5, soft: .04 };
    if (k === 'g') return tone([f, f * 1.25, f * 1.1, f * 1.35], .8, .3, { ...o, vowel: [300, 900] }); // mmm!
    if (m === 2) tone([f, f * 1.5, f * 1.7], .5, .3, o); else if (m === 1) tone([f, f * .92, f * 1.08], .55, .28, o); else { tone([f * 1.6, f * 1.1, f * .62], .7, .32, o); }
  },
  dizzy(k) { const f = VOICE[k][1]; tone([f * 1.5, f * .8, f * 1.4, f * .75, f * 1.2, f * .6], 1.1, .3, { type: VOICE[k][0] === undefined ? 'sine' : VOICE[k][2], vowel: VOICE[k][0], wob: 9, soft: .05 }); },
  steam() { hiss(.8, .3, 5200, { type: 'highpass', rise: .1 }); tone([900, 1500], .7, .05); },
  sticker() { hiss(.05, .4, 1800); tone([500, 900], .1, .16, { at: .04 }); [784, 1047, 1319].forEach((f, i) => bell(f, .16 + i * .09, .13, .4)); },
  cheer() { [523, 659, 784, 1047].forEach((f, i) => bell(f, i * .11, .16, i === 3 ? .8 : .35)); },
  wash() { hiss(.55, .3, 1500, { to: 3200, rise: .2 }); tone([700, 300], .2, .1, { at: .4 }); }
};
window.SND = SND;
})();
