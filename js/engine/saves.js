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
      return s.do === "mix" && (s.speed === "slow" || s.speed === "fast") && (s.until ? !!STAGES[s.until] : s.ticks > 0 && s.ticks <= 4000);
    });
    var deco = p.deco && TK.safeDeco(p.deco), out = { steps: steps, o: { pan: p.o.pan === "sheet" ? "sheet" : "cake", heat: TK.heat(p.o.heat) ? p.o.heat : "medium", min: TK.times.indexOf(p.o.min) >= 0 ? p.o.min : 30 } };
    if (deco && deco.s.length + deco.t.length) out.deco = deco;
    return out;
  };
})(typeof window !== "undefined" ? window : globalThis);
