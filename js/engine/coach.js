/* The coach remakes your food with one thing changed, to find out what really mattered.
 * A "plan" is { steps: [add and mix steps], o: { pan, heat, min } }. A heat is any { id, name, tool, heat } in TK.heats.
 */
(function (root) {
  var TK = root.TK;
  TK.heats = []; // filled from the tools that have settings, see TK.collectHeats
  TK.times = [0, 5, 10, 15, 20, 30, 45, 60, 90];
  // a tool may have its own times and its own pans. The oven and the freezer use these
  TK.toolOf = function (heat) { return TK.tools[TK.heat(heat).tool]; };
  TK.timesFor = function (heat) { return TK.toolOf(heat).times || TK.times; };
  TK.pansFor = function (heat) { return TK.toolOf(heat).pans || ["cake", "sheet"]; };
  TK.collectHeats = function () {
    TK.heats = [];
    for (var id in TK.tools) (TK.tools[id].heats || []).forEach(function (h) { TK.heats.push({ id: h[0], name: h[1], heat: h[2], tool: id }); });
  };
  TK.heat = function (id) { return TK.heats.filter(function (h) { return h.id === id; })[0]; };
  TK.finish = function (o) { // from the bowl to the plate
    var h = TK.heat(o.heat), rest = TK.tools[h.tool].rest;
    var last = o.wrap ? [{ do: "wrap", n: o.wrap }] : []; // folded into warm tortillas, once it is cooked
    if (o.min && TK.tools[h.tool].flips && TK.pans[o.pan].flips) return [{ do: "pan", pan: o.pan }, { do: "cook", tool: h.tool, heat: h.heat, min: o.min / 2 }, { do: "flip" }, { do: "cook", tool: h.tool, heat: h.heat, min: o.min / 2 }, { do: "cook", tool: "counter", min: rest }].concat(last);
    return [{ do: "pan", pan: o.pan }].concat(o.min ? [{ do: "cook", tool: h.tool, heat: h.heat, min: o.min }].concat(rest === 0 ? [] : [{ do: "cook", tool: "counter", min: rest || 10 }]) : [], last);
  };
  TK.make = function (plan, onTick) { var s = new TK.Session(); plan.steps.concat(TK.finish(plan.o)).forEach(function (st) { s.run(st, onTick); }); return s; };
  TK.totals = function (steps) { var r = {}; steps.forEach(function (s) { if (s.do === "add") r[s.what] = (r[s.what] || 0) + (s.n || 1); }); return r; };
  function score(plan) { return TK.judge(TK.make(plan)); }

  // ---- changing a plan
  function change(steps, what, n) { // n scoops more or fewer, in the place it was first added
    var out = steps.map(function (s) { return Object.assign({}, s); }), i, at = -1;
    if (n > 0) {
      for (i = 0; i < out.length; i++) if (out[i].do === "add" && out[i].what === what) { out[i].n = (out[i].n || 1) + n; return out; }
      for (i = 0; i < out.length; i++) if (out[i].do === "add") at = i; // with the last things added, before the last mixing
      out.splice(at + 1, 0, { do: "add", what: what, n: n }); return out;
    }
    for (i = out.length - 1; i >= 0 && n < 0; i--) if (out[i].do === "add" && out[i].what === what) { var t = Math.min(out[i].n || 1, -n); out[i].n = (out[i].n || 1) - t; n += t; }
    return out.filter(function (s) { return s.do !== "add" || s.n > 0; });
  }
  TK.change = change;
  // the same ingredients, mixed the way a good cook would
  TK.wellMixed = function (steps) {
    var r = TK.totals(steps), m = TK.measure(r), k, first = {}, then = {}, out = [];
    function add(o) { for (var q in o) out.push({ do: "add", what: q, n: o[q] }); }
    if (!m.g) return [];
    if (m.creamy > 0.5) { add(r); out.push({ do: "mix", speed: "fast", until: "c2" }); return out; }
    if (r.white && (r.white * 33) / m.g > 0.15) {
      for (k in r) (k === "white" || k === "sugar" || k === "brown" || k === "lemon" || k === "salt" || k === "vanilla" ? first : then)[k] = r[k];
      add(first); out.push({ do: "mix", speed: "fast", until: "f2" });
      if (Object.keys(then).length) { add(then); out.push({ do: "mix", speed: "slow", until: "m3" }); }
      return out;
    }
    add(r); out.push({ do: "mix", speed: "slow", until: m.bread ? "g2" : "m3" });
    return out;
  };
  TK.odds = function (r) { return Object.keys(r).filter(function (k) { return TK.foods[k].odd; }).sort(function (a, b) { return TK.foods[b].odd - TK.foods[a].odd; }); }; // strangest first
  TK.oddest = function (r) { return TK.odds(r)[0]; };

  // every single thing you could have done differently. keep: ingredients that have to stay in.
  // Only foods marked fix are worth adding, which keeps this quick however long the list gets.
  function edits(plan, keep, all) {
    var K = [].concat(keep || []), out = [], r = TK.totals(plan.steps), k, times = TK.timesFor(plan.o.heat), pans = TK.pansFor(plan.o.heat), i = times.indexOf(plan.o.min), h = TK.heat(plan.o.heat);
    function o(x) { return Object.assign({}, plan.o, x); }
    function push(kind, steps, oo, info) { out.push(Object.assign({ kind: kind, plan: { steps: steps, o: oo } }, info)); }
    if (i > 0) push("time", plan.steps, o({ min: times[i - 1] }), { dir: -1 });
    if (i < times.length - 1) push("time", plan.steps, o({ min: times[i + 1] }), { dir: 1 });
    if (plan.o.min) TK.heats.forEach(function (q) { if (q.id !== h.id && q.tool === h.tool) push("heat", plan.steps, o({ heat: q.id }), { dir: q.heat > h.heat ? 1 : -1 }); });
    (pans.length > 2 ? pans : [plan.o.pan === "sheet" ? "cake" : "sheet"]).forEach(function (q) { if (q !== plan.o.pan && q !== "loaf" && pans.indexOf(q) >= 0) push("pan", plan.steps, o({ pan: q }), {}); });
    for (k in r) if (r[k] > (K.indexOf(k) >= 0 ? 1 : 0)) push("less", change(plan.steps, k, -1), plan.o, { what: k, n: 1 });
    for (k in r) { var most = r[k] - (K.indexOf(k) >= 0 ? 1 : 0); if (most > 1) push("less", change(plan.steps, k, -most), plan.o, { what: k, n: most, all: most === r[k] }); if (r[k] > 3) push("less", change(plan.steps, k, -(r[k] >> 1)), plan.o, { what: k, n: r[k] >> 1 }); } // one instruction, so one change
    for (k in TK.foods) if (TK.foods[k].fix && (r[k] || 0) < 8 && (all || !r[k] || r[k] < 8)) push("more", change(plan.steps, k, 1), plan.o, { what: k, n: 1 });
    return out;
  }

  // taking out an ordinary ingredient altogether is a different recipe, so it has to help a lot more to count
  function worth(e) { return e.gain * (e.kind === "less" && e.all && !TK.foods[e.what].odd ? 0.5 : 1); }

  /* What mattered most, proven by remaking it. Returns the changes that helped, best first:
   * [{ kind: "mixing"|"time"|"heat"|"pan"|"less"|"more", what, n, dir, gain, score, plan }] */
  TK.why = function (plan) {
    var was = score(plan), list = edits(plan, null, false), mixed = TK.wellMixed(plan.steps);
    list.push({ kind: "mixing", plan: { steps: mixed, o: plan.o } });
    list.forEach(function (e) { var j = score(e.plan); e.score = j.score; e.gain = j.score - was.score; e.name = j.name; e.fixed = was.faults.filter(function (f) { return !j.faults.some(function (g) { return g.id === f.id && g.cost > f.cost * 0.6; }); }).map(function (f) { return f.id; }); });
    return list.filter(function (e) { return e.gain >= 4; }).sort(function (a, b) { return worth(b) - worth(a) || (a.kind === "mixing" ? -1 : b.kind === "mixing" ? 1 : 0); });
  };

  // when the title is about heat, the fix starts with heat, time or the pan, so nobody hears two different stories
  var HEATY = ["fakeout", "raw", "gooey", "burnt", "charcoal", "dry", "burntsugar", "crust", "pale"], HEATS = ["time", "heat", "pan"];

  /* The smallest change that makes it edible, keeping the two strangest ingredients if it can, and always the strangest. Works in slices: call next() until done.
   * var job = TK.rescue(plan); while (!job.next(10)) {}  job.best -> { plan, score, steps, ok, keep } */
  TK.rescue = function (plan, opt) {
    opt = opt || {};
    var whole = plan, food = plan.steps.filter(function (s) { return s.do !== "add" || !TK.foods[s.what].taste.gross; }); // joke food comes out first. Nothing with it in can be saved
    if (food.length < plan.steps.length && food.some(function (s) { return s.do === "add"; })) plan = { steps: food, o: plan.o };
    var OK = opt.ok || 65, width = opt.width || 8, depth = opt.depth || 9, keep = TK.odds(TK.totals(plan.steps)).slice(0, 2), seen = {}, base = 0, tried = 0;
    function look(p, steps, kind) { var j = score(p); tried++; var t = 0; j.faults.forEach(function (f, i) { t += f.cost * (i ? 0.75 : 1); }); return { plan: p, score: j.score, rank: 100 - t, // rank carries on below zero, so one hopeless dish can still beat another
       name: j.name, page: j.page, steps: steps, kind: kind }; }
    var start = look(whole, 0), best = start, beam, todo = [], next = [], level = 0, job;
    var fixed = { steps: TK.wellMixed(plan.steps), o: plan.o }; // first, the free fix: mix it properly
    if (start.score < OK) begin();
    function begin() { var f = look(fixed, 1); base = f.rank; seen = {}; seen[key(plan)] = seen[key(whole)] = 1; level = 0; if (f.score > best.score) best = f; beam = [f]; expand();
      // a cooler oven needs more time, so those two are also tried together
      if (HEATY.indexOf(start.page) >= 0 && plan.o.min) TK.heats.forEach(function (h) { if (h.tool === TK.heat(plan.o.heat).tool) TK.timesFor(plan.o.heat).forEach(function (m) { var q = { steps: plan.steps, o: Object.assign({}, plan.o, { heat: h.id, min: m }) }, id = key(q); if (m && !seen[id]) { seen[id] = 1; todo.push([q, 1, "heat"]); } }); }); }
    function key(p) { var r = TK.totals(p.steps); return Object.keys(r).sort().map(function (k) { return k + r[k]; }).join() + p.o.pan + p.o.heat + p.o.min; }
    function expand() {
      level++; todo = []; next = [];
      beam.forEach(function (b) { edits(b.plan, keep, true).forEach(function (e) { var id = key(e.plan); if (!seen[id]) { seen[id] = 1; todo.push([e.plan, b.steps + 1, e.kind]); } }); });
    }
    job = { best: best, done: best.score >= OK, tried: function () { return tried; }, next: function (ms) {
      var t = Date.now();
      while (!job.done && (ms === undefined || Date.now() - t < ms)) {
        if (todo.length) { var q = todo.pop(); next.push(look({ steps: TK.wellMixed(q[0].steps), o: q[0].o }, q[1], q[2])); continue; }
        if (level === 1 && HEATY.indexOf(start.page) >= 0) { var hot = next.filter(function (e) { return HEATS.indexOf(e.kind) >= 0 && e.rank > base && e.page !== start.page; }); if (hot.length) next = hot; }
        next.sort(function (a, b) { return b.rank - a.rank; });
        if (next.length && next[0].score > best.score) best = next[0];
        if (best.score >= OK || !next.length || level >= depth) { if (best.score < OK && keep.length > 1) { keep = keep.slice(0, 1); begin(); } else job.done = true; } else { beam = next.slice(0, width); expand(); }
      }
      job.best = Object.assign({ ok: best.score >= OK, keep: keep[0], keeps: keep, already: start.score >= OK }, best);
      return job.done;
    } };
    if (job.done) job.next();
    return job;
  };
})(typeof window !== "undefined" ? window : globalThis);
