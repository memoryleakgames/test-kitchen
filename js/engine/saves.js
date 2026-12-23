/* Keeping food. A kept dish stores the steps, the rules version, and the finished result. Reopening it shows the stored
 * result, so better science later never changes a cake someone already made. Only the steps are cooked again, and only
 * when the player asks to make it again.
 */
(function (root) {
  var TK = root.TK;
  TK.keep = function (plan, judged, look) {
    return { rules: TK.RULES_VERSION, plan: JSON.parse(JSON.stringify(plan)), page: judged.page, name: judged.name, score: judged.score, faults: judged.faults.map(function (f) { return f.id; }), look: look };
  };
  // drops steps this version doesn't know, so an old or hand-edited save can't crash the kitchen
  TK.safePlan = function (p) {
    if (!p || !Array.isArray(p.steps) || !p.o) return null;
    var STAGES = TK.STAGES, steps = p.steps.filter(function (s) {
      if (!s) return false;
      if (s.do === "add") return Object.prototype.hasOwnProperty.call(TK.foods, s.what) && s.n > 0 && s.n <= 8;
      if (s.do === "rest") return s.min > 0 && s.min <= 4320;
      if (s.do === "toast") return s.min > 0 && s.min <= 60;
      if (s.do === "line") return true;
      return s.do === "mix" && ["slow", "fast", "crush", "mash"].indexOf(s.speed) >= 0 && (s.until ? !!STAGES[s.until] : s.ticks > 0 && s.ticks <= 4000);
    });
    var deco = p.deco && TK.safeDeco(p.deco), heat = TK.heat(p.o.heat) ? p.o.heat : "medium", pans = TK.pansFor(heat), times = TK.timesFor(heat);
    var out = { steps: steps, o: { pan: pans.indexOf(p.o.pan) >= 0 ? p.o.pan : pans[0], heat: heat, min: times.indexOf(p.o.min) >= 0 ? p.o.min : times[times.length >> 1] } };
    if (p.o.wrap > 0 && p.o.wrap <= 8) out.o.wrap = Math.round(p.o.wrap);
    if (TK.decked(deco)) out.deco = deco;
    return out;
  };
})(typeof window !== "undefined" ? window : globalThis);
