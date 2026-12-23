/* Recipes to follow. a: add these. m: mix until this stage, at a suggested speed. makes: the name it must earn (checked). */
(function (root) {
  var TK = root.TK;
  TK.recipes = [
    { id: "cake", name: "Plain Old Cake", makes: "cake", s: [{ a: { butter: 2, sugar: 2 } }, { m: "m3", v: "fast" }, { a: { egg: 2 } }, { m: "m3", v: "fast" }, { a: { flour: 2, powder: 2, milk: 2 } }, { m: "m3", v: "slow" }], o: { pan: "cake", heat: "medium", min: 30 } },
    { id: "cookies", name: "Chocolate Chip Cookies", makes: "cookie", s: [{ a: { butter: 3, sugar: 3 } }, { m: "m3", v: "fast" }, { a: { egg: 2 } }, { m: "m3", v: "fast" }, { a: { flour: 2, soda: 1, chips: 3 } }, { m: "m3", v: "slow" }], o: { pan: "sheet", heat: "medium", min: 10 } },
    { id: "cream", name: "Whipped Cream", makes: "whipped", s: [{ a: { cream: 2, sugar: 1 } }, { m: "c2", v: "fast" }], o: { pan: "cake", heat: "medium", min: 0 }, n: { mix: "Whip" } },
    { id: "cloud", name: "Cloud Cookies", makes: "meringue", s: [{ a: { white: 3 } }, { m: "f2", v: "fast" }, { a: { sugar: 2 } }, { m: "f2", v: "fast" }], o: { pan: "sheet", heat: "low", min: 90 } },
    { id: "pancake", name: "The Big Pancake", makes: "pancake", s: [{ a: { flour: 2, powder: 2, sugar: 1 } }, { a: { egg: 1, milk: 3 } }, { m: "m3", v: "slow" }], o: { pan: "batter", heat: "g-med", min: 8 } },
    { id: "choc", name: "Chocolate Cake", makes: "cake", s: [{ a: { butter: 2, sugar: 3 } }, { m: "m3", v: "fast" }, { a: { egg: 2 } }, { m: "m3", v: "fast" }, { a: { flour: 2, cocoa: 2, powder: 3, milk: 3 } }, { m: "m3", v: "slow" }], o: { pan: "cake", heat: "medium", min: 45 } },
    { id: "angel", name: "Egg White Cake", makes: "cake", s: [{ a: { white: 8 } }, { m: "f2", v: "fast" }, { a: { sugar: 3 } }, { m: "f2", v: "fast" }, { a: { flour: 1 } }, { m: "m3", v: "slow" }], o: { pan: "cake", heat: "medium", min: 30 } },
    { id: "soda", name: "Soda Pop Cake", makes: "cake", s: [{ a: { butter: 2, sugar: 2 } }, { m: "m3", v: "fast" }, { a: { egg: 2 } }, { m: "m3", v: "fast" }, { a: { flour: 2, cocoa: 1, powder: 2, cola: 2 } }, { m: "m3", v: "slow" }], o: { pan: "cake", heat: "medium", min: 30 } },
    { id: "banana", name: "Banana Bread", makes: "cake", s: [{ a: { butter: 2, sugar: 2 } }, { m: "m3", v: "fast" }, { a: { egg: 2, banana: 3 } }, { m: "m3", v: "fast" }, { a: { flour: 3, soda: 1, powder: 1, salt: 1 } }, { m: "m3", v: "slow" }], o: { pan: "loaf", heat: "medium", min: 45 } },
    { id: "peanut", name: "Peanut Butter Cookies", makes: "cookie", s: [{ a: { peanut: 4, sugar: 2, egg: 1 } }, { m: "m3", v: "slow" }], o: { pan: "sheet", heat: "medium", min: 10 } },
    { id: "oat", name: "Oatmeal Cookies", makes: "cookie", s: [{ a: { butter: 3, brown: 2 } }, { m: "m3", v: "fast" }, { a: { egg: 1, vanilla: 1 } }, { m: "m3", v: "fast" }, { a: { flour: 1, oats: 3, cinnamon: 1, soda: 1 } }, { m: "m3", v: "slow" }], o: { pan: "sheet", heat: "medium", min: 10 } },
    { id: "berry", name: "Blueberry Yogurt Cake", makes: "cake", s: [{ a: { oil: 2, sugar: 2, egg: 2, yogurt: 2 } }, { m: "m3", v: "fast" }, { a: { flour: 2, powder: 2, blue: 2 } }, { m: "m3", v: "slow" }], o: { pan: "cake", heat: "medium", min: 45 } },
    { id: "muffins", name: "Blueberry Muffins", makes: "cake", s: [{ a: { oil: 1, sugar: 1, egg: 1, milk: 2 } }, { m: "m3", v: "fast" }, { a: { flour: 2, powder: 2, blue: 2 } }, { m: "m3", v: "slow" }], o: { pan: "muffin", heat: "hot", min: 20 } }
  ];
  // t: toast the bowl in a dry pan for this many minutes. w: let it wait on the counter for this many
  // l: pour the melted sugar into the pan, so the rest goes in on top of it
  TK.recipeSteps = function (q) {
    var out = [];
    q.s.forEach(function (st) {
      if (st.t) out.push({ do: "toast", min: st.t });
      if (st.w) out.push({ do: "rest", min: st.w });
      if (st.l) out.push({ do: "line" });
      if (st.m) out.push({ do: "mix", speed: st.v, until: st.m });
      for (var k in st.a || {}) out.push({ do: "add", what: k, n: st.a[k] });
    });
    return out.concat(TK.finish(q.o));
  };
})(typeof window !== "undefined" ? window : globalThis);
