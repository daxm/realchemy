// Pure game rules. No DOM, so it can be tested with Node.
const Engine = (() => {
  const fmtT = (k) => {
    if (k >= 1e12) return `${+(k / 1e12).toPrecision(2)} trillion K`;
    if (k >= 1e9) return `${+(k / 1e9).toPrecision(2)} billion K`;
    if (k >= 1e6) return `${+(k / 1e6).toPrecision(2)} million K`;
    return `${Math.round(k).toLocaleString("en-US")} K`;
  };
  const size = (r) => Object.values(r.inputs).reduce((a, b) => a + b, 0);
  const fits = (r, bench) => Object.entries(r.inputs).every(([k, n]) => (bench[k] || 0) >= n);

  function blocker(r, c) {
    if (r.tmin && c.T < r.tmin)
      return { why: "cold", text: r.barrier
        ? `These nuclei repel each other. They need to hit much harder: at least ${fmtT(r.tmin)}.`
        : `Too cold. Try at least ${fmtT(r.tmin)}.` };
    if (r.tmax && c.T > r.tmax)
      return { why: "hot", text: r.kind === "hadron"
        ? `Too hot. Above about ${fmtT(r.tmax)} quarks and gluons form a soup and nothing holds together.`
        : `Too hot. Above about ${fmtT(r.tmax)} the product is torn apart as fast as it forms.` };
    if (r.pmin && c.P < r.pmin)
      return { why: "pressure", text: r.id === "pp"
        ? "Protons meet too rarely here. This needs the crushing pressure of a star's core."
        : "The atoms hardly ever meet in such a thin gas. Raise the pressure." };
    if (r.spark_below && c.T < r.spark_below && !c.spark)
      return { why: "spark", text: "The mixture just sits there. The molecules need a push to get started." };
    return null;
  }

  // 1 inside the sweet spot, falling to 0.25 at the edge of the window (log scale).
  function quality(r, T) {
    const [lo, hi] = r.best;
    const fall = (edge, sweet) =>
      1 - 0.75 * Math.min(1, Math.abs(Math.log(T / sweet) / Math.log(edge / sweet)));
    if (hi && T > hi && r.tmax) return fall(r.tmax, hi);
    if (lo && T < lo && r.tmin) return fall(r.tmin, lo);
    return 1;
  }

  function apply(r, bench) {
    const next = { ...bench };
    for (const [k, n] of Object.entries(r.inputs)) next[k] -= n;
    for (const [k, n] of Object.entries(r.outputs)) next[k] = (next[k] || 0) + n;
    for (const k of Object.keys(next)) if (!next[k]) delete next[k];
    return next;
  }

  function explainNothing(data, bench, c) {
    const ids = Object.keys(bench);
    if (!ids.length) return { text: "The bench is empty. Tap an ingredient to add it." };
    if (ids.every((i) => i === "u" || i === "d")) {
      const n = (bench.u || 0) + (bench.d || 0);
      if (n < 3) return { text: "Protons and neutrons are made of three quarks. Add more." };
      if (n === 3) return { text: "Three matching quarks make a Delta particle, which falls apart almost instantly. Mix up and down." };
    }
    const nuclei = ids.filter((i) => ["p", "d2", "t", "he3", "he4"].includes(i));
    const count = nuclei.reduce((a, i) => a + bench[i], 0);
    if (count >= 2 && c.T < 1e6)
      return { why: "cold", barrier: true, text: "Nuclei are all positive, so they repel. At this temperature they never get close enough to touch." };
    return { text: "ReAlchemy doesn't model this combination yet. Try fewer ingredients or another pairing." };
  }

  function react(data, bench, c) {
    const candidates = data.reactions
      .filter((r) => r.kind !== "decay" && fits(r, bench))
      .sort((a, b) => size(b) - size(a));
    const ready = candidates.find((r) => !blocker(r, c));
    if (ready)
      return { ok: true, reaction: ready, bench: apply(ready, bench), quality: quality(ready, c.T) };
    if (candidates.length) {
      const b = blocker(candidates[0], c);
      return { ok: false, why: b.why, barrier: candidates[0].barrier, text: b.text };
    }
    return { ok: false, ...explainNothing(data, bench, c) };
  }

  // Each unstable particle decays with probability 1 - 2^(-time / half-life).
  function wait(data, bench, seconds, random = Math.random) {
    let next = { ...bench };
    const decayed = [], survived = [];
    for (const r of data.reactions.filter((x) => x.kind === "decay")) {
      const [id] = Object.keys(r.inputs);
      const chance = 1 - Math.pow(2, -seconds / r.half_life);
      for (let i = 0, n = bench[id] || 0; i < n; i++) {
        if (random() < chance) { next = apply(r, next); decayed.push(r); }
        else survived.push({ reaction: r, chance });
      }
    }
    return { bench: next, decayed, survived };
  }

  // Does an item match what was typed in a search box? True keeps it on screen.
  // `item` has name ("Hydrogen gas"), symbol ("H\u2082"), element ("H" or null) and blurb.
  function matches(item, query) {
    // TODO(you): decide what a search should find. This placeholder checks the name only.
    return item.name.toLowerCase().includes(query.trim().toLowerCase());
  }

  return { react, wait, quality, fmtT, matches };
})();
if (typeof module !== "undefined") module.exports = Engine;
