/* Stacking: what happens when the same cake is piled up with something in between.
 * A plan may carry deco.l, the layers added on top of the first, in order: { i: filling id, c: icing id, t: minutes cooled }
 * and deco.flat: 1 when the round tops were trimmed off first.
 *
 * Three things can go wrong, and all three are about weight:
 *   a filling that is soft gets squeezed out, and if the cake was warm it also lets the layer above slide
 *   (so every filling can make a straight cake: cool it, then trim the tops)
 *   a round top is a wobbly floor for whatever stands on it
 *   a soft, underbaked layer gives way under the ones above it
 * Fillings are cooked by the same rules as everything else: see TK.coatOn in deco.js. The list is in content/stack.js.
 */
(function (root) {
  var TK = root.TK, cl = TK.cl, MOST = 2; // how many can go on top of the first
  TK.mostLayers = MOST + 1;
  // only a slab can be stacked: something baked through, that isn't on a cookie sheet and didn't climb out of its pan
  TK.stacks = function (look) { return !!look && look.form === "solid" && !look.sheet && !look.volcano && !(look.raw > 0.6 && !look.frost); };
  // how round the top is, as a share of the height: 0 is flat, and a sunken middle counts too
  function dome(look) { var rise = Math.max(0, look.h * (look.lift - 1)) * 0.75, dip = look.fall * look.h * look.lift * 0.62; return Math.abs(rise - dip) / Math.max(1, look.h * look.lift); }

  /* What the drawing and the tasters need, or null when it is one plain layer (n is 1 when it was only trimmed).
   * gaps: each filling from the bottom up, with soft (0 stiff to 1 runny) and out (how much was squeezed out)
   * lean: how far it tips, sideways per unit of height. squash: how much each layer was pressed, from the bottom up */
  TK.stackOf = function (plan, look) {
    var L = plan.deco && plan.deco.l || []; if (!L.length && !(plan.deco && plan.deco.flat) || !TK.stacks(look)) return null;
    var n = L.length + 1, flat = plan.deco.flat ? 1 : 0, slide = 0, warm = 0, bump = flat ? 0 : dome(look), squash = [], i;
    var gaps = L.map(function (q, k) {
      var F = TK.fillings[q.i], h = TK.coatOn(plan, q.i, q.t), above = n - 1 - k, soft = cl(F.runny + F.melts * h.melt);
      warm = Math.max(warm, F.melts * h.melt); slide += (soft * soft - F.runny * F.runny) * above; // only heat tips a stack: a filling that is runny by nature squeezes out, but stands
      return { i: q.i, shape: F.shape || "", color: F.icing ? TK.icings[q.c].color : F.color, bit: F.bit || null, soft: soft, out: cl(soft * (0.55 + 0.3 * above)) };
    });
    for (i = 0; i < n; i++) squash.push(cl((n - 1 - i) * (0.04 + 0.3 * cl(look.raw * 2))));
    var lean = Math.min(0.2, 0.07 * slide + 0.24 * bump * (n - 1));
    return { n: n, flat: flat, gaps: gaps, squash: squash, bump: bump, warm: warm, lean: lean < 0.012 ? 0 : lean * (look.seed % 2 ? 1 : -1) };
  };
})(typeof window !== "undefined" ? window : globalThis);
