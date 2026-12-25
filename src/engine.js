// Pure game rules. No DOM, so it can be tested with Node.
//
// Written reactions (chemistry, materials, a few nuclear steps) live in data.reactions.
// Everything about nuclei is worked out here from the isotope table (data.nuclides):
//   capture   two nuclei join if the combined nucleus exists
//   decay     an unstable nucleus turns into its daughter(s) by the mode the table lists
//   atom      a nucleus plus enough electrons makes a neutral atom
const Engine = (() => {
  const fmtT = (k) => {
    if (k >= 1e12) return `${+(k / 1e12).toPrecision(2)} trillion K`;
    if (k >= 1e9) return `${+(k / 1e9).toPrecision(2)} billion K`;
    if (k >= 1e6) return `${+(k / 1e6).toPrecision(2)} million K`;
    return `${Math.round(k).toLocaleString("en-US")} K`;
  };
  const YEAR = 31556926;
  const SPANS = [["yoctoseconds", 1e-24], ["zeptoseconds", 1e-21], ["attoseconds", 1e-18], ["femtoseconds", 1e-15],
    ["picoseconds", 1e-12], ["nanoseconds", 1e-9], ["microseconds", 1e-6], ["milliseconds", 1e-3], ["seconds", 1],
    ["minutes", 60], ["hours", 3600], ["days", 86400], ["years", YEAR], ["thousand years", 1e3 * YEAR],
    ["million years", 1e6 * YEAR], ["billion years", 1e9 * YEAR], ["trillion years", 1e12 * YEAR],
    ["million trillion years", 1e18 * YEAR], ["trillion trillion years", 1e24 * YEAR]];
  const UNIVERSE = 13.8e9 * YEAR; // its age in seconds
  const ageNote = (half) => (half > UNIVERSE ? " That is longer than the age of the universe." : "");
  const fmtSpan = (s) => {
    const [name, unit] = SPANS.filter(([, u]) => s >= u).pop() || SPANS[0];
    return `${+(s / unit).toPrecision(3)} ${name}`;
  };
  const SUP = "\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079";
  const sup = (n) => String(n).replace(/\d/g, (d) => SUP[d]);
  const KEV_PER_K = 1.16045e7; // 1 keV of energy is this many kelvin
  const ELECTRON_PAIR = 1021.998; // keV needed to make an electron and a positron

  const size = (r) => Object.values(r.inputs).reduce((a, b) => a + b, 0);
  const fits = (r, bench) => Object.entries(r.inputs).every(([k, n]) => (bench[k] || 0) >= n);
  const key = (o) => Object.keys(o).sort().map((k) => `${k}:${o[k]}`).join(",");

  // ---- Setting up the isotope table ----
  const nid = (data, Z, A) => data.legacy[Z * 1000 + A] || (Z ? `${A}${data.sym[Z - 1]}` : "n");
  const nucOf = (data, id) => (data.items[id] || {}).nuc;
  const rowOf = (data, Z, A) => data.nuc.get(Z * 1000 + A);
  const delta = (data, id) => rowOf(data, ...nucOf(data, id))[2];
  const name = (data, id) => data.items[id].name;

  const MODE_TEXT = {
    "B-": "beta-minus decay: a neutron turns into a proton, and an electron and an antineutrino fly off.",
    "B+": "beta-plus decay: a proton turns into a neutron, and a positron and a neutrino fly off.",
    EC: "electron capture: the nucleus swallows an electron, and a proton turns into a neutron.",
    "2B-": "double beta decay: two neutrons turn into protons at once, and two electrons and two antineutrinos fly off. It is one of the rarest things ever seen.",
    A: "alpha decay: it ejects a helium-4 nucleus.",
    p: "proton emission: it simply ejects a proton.",
    n: "neutron emission: it simply ejects a neutron.",
    p2: "two-proton emission.",
    n2: "two-neutron emission.",
  };

  function nuclideItem(data, [Z, A, , half, modes], id) {
    const s = data.sym[Z - 1];
    const life = half ? `Radioactive, with a half-life of ${fmtSpan(half)}.` : "Stable.";
    return {
      symbol: sup(A) + s, name: `${data.elements[Z - 1][1]}-${A}`, q: Z, B: A, L: 0, mass: null,
      shelf: "nucleus", element: s, nuc: [Z, A],
      blurb: `${Z} proton${Z > 1 ? "s" : ""} and ${A - Z} neutron${A - Z === 1 ? "" : "s"}. ${life}`,
    };
  }

  // Fill in the isotope items and look-up tables. Safe to call twice.
  function expand(data) {
    if (data.nuc) return data;
    data.sym = data.elements.map((e) => e[0]);
    data.nuc = new Map(data.nuclides.map((r) => [r[0] * 1000 + r[1], r]));
    data.legacy = {};
    for (const [id, it] of Object.entries(data.items)) if (it.nuc) data.legacy[it.nuc[0] * 1000 + it.nuc[1]] = id;
    data.hand = Object.fromEntries(data.reactions.map((r) => [r.id, r]));
    data.handKeys = new Set(data.reactions.map((r) => key(r.inputs)));
    data.decayCache = {};
    for (const row of data.nuclides) {
      const id = nid(data, row[0], row[1]);
      if (!data.items[id]) data.items[id] = nuclideItem(data, row, id);
    }
    return data;
  }

  // ---- Reactions worked out from the table ----
  // How hot two nuclei must be to get through their repulsion. A neutron (no protons) needs none.
  const repulsionHeat = (Z1, Z2) => 1e7 * Math.pow(Z1 * Z2, 1.1);
  // Worth suggesting: it releases energy, has a temperature that works, and no written recipe replaces it.
  const worthSuggesting = (data, r) => r && !r.endo && !(r.tmin && r.tmax && r.tmin >= r.tmax) && !data.handKeys.has(key(r.inputs));
  function capture(data, a, b) {
    const [Z1, A1] = nucOf(data, a), [Z2, A2] = nucOf(data, b);
    const row = rowOf(data, Z1 + Z2, A1 + A2);
    if (!row) return null;
    const out = nid(data, row[0], row[1]);
    const Q = delta(data, a) + delta(data, b) - row[2];
    const neutron = !Z1 || !Z2;
    const tmin = neutron ? null : repulsionHeat(Z1, Z2);
    const tmax = Q > 0 ? (Q * KEV_PER_K) / 26 : null;
    let best = [null, tmax ? tmax / 3 : null];
    if (tmin && tmax) {
      const mid = Math.sqrt(tmin * tmax);
      best = [mid / 1.5, mid * 1.5];
    }
    const [x, y] = [name(data, a), name(data, b)];
    return {
      id: `cap|${a}|${b}`, kind: "nuclear", Q,
      inputs: a === b ? { [a]: 2 } : { [a]: 1, [b]: 1 }, outputs: { [out]: 1 }, emits: ["gamma"],
      note: `${x} and ${y} join to make ${name(data, out)}. ` + (neutron
        ? "A neutron has no charge, so nothing repels it. This works at any temperature, which is how stars and neutron-star collisions build the heavy elements."
        : "Both nuclei are positive, so they must collide hard enough to get through their repulsion. Heavier nuclei repel more, which is why each stage of a star's life needs more heat."),
      source: "Masses and half-lives: AME2020 and NUBASE2020, IAEA Atomic Mass Data Center. Temperatures are rounded for play.",
      tmin, tmax, best, pmin: null, energy: `${(Q / 1000).toFixed(3)} MeV`, barrier: !neutron, endo: Q <= 0, wall: row[1] > 56,
    };
  }

  function atom(data, id) {
    const [Z] = nucOf(data, id);
    if (!Z || Z > data.sym.length) return null;
    const sym = data.sym[Z - 1];
    const tmax = 1e4 * Math.sqrt(Z);
    return {
      id: `atom|${id}`, kind: "atomic",
      inputs: { [id]: 1, e: Z }, outputs: { [sym]: 1 }, emits: ["gamma"],
      note: `${name(data, id)} gathers ${Z} electron${Z > 1 ? "s" : ""} and becomes a neutral ${data.elements[Z - 1][1].toLowerCase()} atom. Which isotope it was no longer matters to the chemistry. Only the number of electrons does.`,
      source: "Ionisation energies: NIST. Temperatures are rounded for play.",
      tmin: null, tmax, best: [null, tmax / 3], pmin: null, energy: null, barrier: false,
    };
  }

  // A proton-rich nucleus can turn a proton into a neutron two ways: throw out a positron, or capture
  // an electron. This is the share (0 to 1) that throws out a positron, for the many nuclei where the
  // table does not say. It is only asked when a positron is possible at all.
  //   spare: energy left after paying for the positron, in keV (more than 0)
  //   Z: protons in the decaying nucleus
  function positronFraction(spare, Z) {
    // A smooth curve: nearly all capture when little is spare, nearly all positron when a lot is.
    // The half-way point rises with Z, because heavy nuclei hold their inner electrons close and
    // capture them more readily. Chosen against the table's measured splits plus carbon-11 (99.8%
    // positron), fluorine-18 (97%) and copper-64 (about 29% of its B+ branch). Heavy nuclei scatter
    // widely around it.
    const half = 11 * Z ** (4 / 3);
    const x = (spare / half) ** 2;
    return x / (1 + x);
  }

  // A heavy nucleus can split in hundreds of ways. These are a few common ones, each named by its
  // heavier piece: [protons, mass number, neutrons thrown off, weight]. The lighter piece is what is
  // left over. A split is skipped if that leftover is not in the table. A split's place in this list is
  // part of its saved id, so add new ones at the end.
  const SPLITS = [
    [52, 134, 3, 35], // tellurium-134
    [54, 140, 2, 35], // xenon-140
    [56, 144, 4, 20], // barium-144
    [50, 132, 3, 10], // tin-132, an especially tightly bound piece
  ];

  function fissions(data, id, [Z, A, mass, half], share) {
    const found = SPLITS.map(([Zh, Ah, spare, weight], i) => {
      const heavy = rowOf(data, Zh, Ah), light = rowOf(data, Z - Zh, A - Ah - spare);
      if (!heavy || !light) return null;
      const Q = mass - heavy[2] - light[2] - spare * 8071.318;
      return Q > 0 ? { i, weight, spare, Q, a: nid(data, Zh, Ah), b: nid(data, Z - Zh, A - Ah - spare) } : null;
    }).filter(Boolean);
    const total = found.reduce((sum, f) => sum + f.weight, 0);
    return found.map(({ i, weight, spare, Q, a, b }) => {
      const out = { [a]: 1 };
      out[b] = (out[b] || 0) + 1;
      out.n = (out.n || 0) + spare;
      return {
        id: `decay|${id}|SF${i}`, kind: "decay", fission: true, half_life: half,
        share: (share * weight) / total, Q, inputs: { [id]: 1 }, outputs: out, emits: ["gamma"],
        note: `${name(data, id)} splits into ${name(data, a)} and ${name(data, b)} and throws off ${spare} neutrons. This is spontaneous fission. It can split many ways, and this is one of them. Half-life: ${fmtSpan(half)}.${ageNote(half)}`,
        source: "Masses and half-lives: AME2020 and NUBASE2020, IAEA Atomic Mass Data Center. Which pieces come out is simplified to a few common splits.",
        energy: `${(Q / 1000).toFixed(3)} MeV`,
      };
    });
  }

  // All the ways one nucleus can decay, each with its share of the decays.
  function decays(data, id) {
    if (data.decayCache[id]) return data.decayCache[id];
    const nuc = nucOf(data, id);
    const row = nuc && rowOf(data, ...nuc);
    const list = [];
    if (row && row[3]) {
      const [Z, A, , half, modes] = row;
      const dp = row[2];
      // Each B+ entry becomes up to two branches: positron emission and electron capture.
      const split = modes.flatMap(([mode, share, measured]) => {
        if (mode !== "B+") return [[mode, share, mode]];
        const spare = dp - rowOf(data, Z - 1, A)?.[2] - ELECTRON_PAIR;
        const f = spare > 0 ? measured ?? positronFraction(spare, Z) : 0;
        // A capture that is the only way keeps the id "B+", so saved games still find it.
        return [["B+", share * f, "B+"], ["EC", share * (1 - f), f > 0 ? "EC" : "B+"]].filter((b) => b[1] > 0);
      });
      for (const [mode, share, tag] of split) {
        if (mode === "SF") { list.push(...fissions(data, id, row, share)); continue; }
        const to = { "B-": [Z + 1, A], "B+": [Z - 1, A], EC: [Z - 1, A], "2B-": [Z + 2, A], A: [Z - 2, A - 4], p: [Z - 1, A - 1], n: [Z, A - 1],
          p2: [Z - 2, A - 2], n2: [Z, A - 2] }[mode];
        const d = rowOf(data, ...to);
        if (!d) continue;
        const daughter = nid(data, to[0], to[1]);
        const out = { [daughter]: 1 }, inputs = { [id]: 1 };
        let emits = [], Q = dp - d[2];
        if (mode === "B-") emits = ["e", "anu"];
        else if (mode === "2B-") emits = ["e", "e", "anu", "anu"];
        else if (mode === "B+") { emits = ["ep", "nu"]; Q -= ELECTRON_PAIR; }
        else if (mode === "EC") { inputs.e = 1; emits = ["nu"]; }
        else {
          const [piece, count, mass] = { A: ["he4", 1, 2424.916], p: ["p", 1, 7288.971], n: ["n", 1, 8071.318],
            p2: ["p", 2, 7288.971], n2: ["n", 2, 8071.318] }[mode];
          out[piece] = (out[piece] || 0) + count;
          Q -= count * mass;
        }
        if (Q <= 0) continue;
        list.push({
          id: `decay|${id}|${tag}`, kind: "decay", half_life: half, share, Q, inputs, outputs: out, emits,
          double: mode === "2B-",
          note: `${name(data, id)} turns into ${name(data, daughter)} by ${MODE_TEXT[mode]} Half-life: ${fmtSpan(half)}.${ageNote(half)}`
            + (inputs.e ? " It needs an electron from the bench to capture." : ""),
          source: "Masses and half-lives: AME2020 and NUBASE2020, IAEA Atomic Mass Data Center.",
          energy: `${(Q / 1000).toFixed(3)} MeV`,
        });
      }
      // The table's shares can cover ways the game does not have. The ones it does have then happen
      // only as often as they really would (physics calls this the partial half-life).
      const playable = Math.min(1, list.reduce((a, r) => a + r.share, 0) / 100);
      for (const r of list) r.wait = half / playable;
    }
    return (data.decayCache[id] = list);
  }

  const ALIAS = { ndecay: "decay|n|B-", tdecay: "decay|t|B-" };
  function reactionById(data, id) {
    id = ALIAS[id] || id;
    if (data.hand[id]) return data.hand[id];
    const [kind, a, b] = id.split("|");
    if (!nucOf(data, a) || (kind === "cap" && !nucOf(data, b))) return null;
    if (kind === "cap") return capture(data, a, b);
    if (kind === "atom") return atom(data, a);
    if (kind === "decay") return decays(data, a).find((r) => r.id === id) || null;
    return null;
  }

  // Captures and atoms that could happen with what is on the bench.
  function generated(data, bench) {
    const nuclei = Object.keys(bench).filter((i) => nucOf(data, i));
    const found = [];
    nuclei.forEach((a, i) => {
      for (const b of nuclei.slice(i)) {
        if (a === b && bench[a] < 2) continue;
        const r = capture(data, a, b);
        if (r && !data.handKeys.has(key(r.inputs))) found.push(r);
      }
      const r = bench.e >= (nucOf(data, a)[0] || Infinity) ? atom(data, a) : null;
      if (r && !data.handKeys.has(key(r.inputs))) found.push(r);
    });
    return found;
  }

  // ---- Rules ----
  function blocker(data, r, c) {
    if (r.endo)
      return { why: "endo", wall: r.wall, text: r.wall
        ? "Fusing these absorbs energy instead of releasing it. Iron-peak nuclei are the most tightly bound, so a star gains nothing by going further. Heavier nuclei are built by catching neutrons instead."
        : "The result would be less tightly bound than the pieces, so joining them absorbs energy and the product falls apart at once." };
    if (r.tmin && r.tmax && r.tmin >= r.tmax)
      return { why: "never", text: `Getting these nuclei together needs about ${fmtT(r.tmin)}, but by then light tears the product apart as fast as it forms.` };
    if (r.tmin && c.T < r.tmin && !(r.spark && c.spark))
      return r.spark
        ? { why: "spark", text: "The mixture just sits there. It needs a push to get started: a spark, or much more heat." }
        : { why: "cold", text: r.barrier
          ? `These nuclei repel each other. They need to hit much harder: at least ${fmtT(r.tmin)}.`
          : `Too cold. Try at least ${fmtT(r.tmin)}.` };
    if (r.tmax && c.T > r.tmax)
      return { why: "hot", text: r.kind === "hadron"
        ? `Too hot. Above about ${fmtT(r.tmax)} quarks and gluons form a soup and nothing holds together.`
        : `Too hot. Above about ${fmtT(r.tmax)} the product is torn apart as fast as it forms.` };
    if (r.pmin && c.P < r.pmin)
      return { why: "pressure", text: r.id === "pp"
        ? "Protons meet too rarely here. This needs the crushing pressure of a star's core."
        : r.id === "triple_alpha"
          ? "Three helium nuclei must meet within an instant. That needs the crushing density of a red giant's core."
          : "The atoms hardly ever meet in such a thin gas. Raise the pressure." };
    if (r.cat && r.cat.some((k) => !c.bench[k]))
      return { why: "catalyst", text: "This is far too slow on its own. Something that helps it along without being used up needs to be on the bench." };
    if (r.spark_below && c.T < r.spark_below && !c.spark)
      return { why: "spark", text: "The mixture just sits there. The molecules need a push to get started." };
    if (r.elec && !c.elec)
      return { why: "elec", text: "Heat alone will not do this. It needs an electric current to drive it." };
    if (r.light && !c.light)
      return { why: "light", text: "This runs on light. Switch the light on." };
    return null;
  }

  // 1 inside the sweet spot, falling to 0.25 at the edge of the window (log scale).
  function quality(r, T) {
    const [lo, hi] = r.best;
    const fall = (edge, sweet) =>
      1 - 0.75 * Math.min(1, Math.abs(Math.log(T / sweet) / (Math.log(edge / sweet) || 1)));
    if (hi && T > hi && r.tmax) return fall(r.tmax, hi);
    if (lo && T < lo && r.tmin) return fall(r.tmin, lo);
    return 1;
  }

  function apply(r, bench) {
    const next = { ...bench };
    for (const [k, n] of Object.entries(r.inputs)) next[k] -= n;
    for (const [k, n] of Object.entries(r.outputs)) next[k] = (next[k] || 0) + n;
    for (const k of r.emits || []) next[k] = (next[k] || 0) + 1; // thrown-off particles stay on the bench
    for (const k of Object.keys(next)) if (!next[k]) delete next[k];
    return next;
  }

  const LOOSE = new Set(["gamma", "nu", "anu", "ep"]); // spare particles do not change what a nucleus can do
  function explainNothing(data, bench, c) {
    const ids = Object.keys(bench).filter((i) => !LOOSE.has(i));
    if (!Object.keys(bench).length) return { text: "The bench is empty. Tap an ingredient to add it, or tap Hint for a suggestion." };
    if (!ids.length) return { text: "Gamma rays, neutrinos and positrons do nothing here. Add something else." };
    if (ids.every((i) => i === "u" || i === "d")) {
      const n = (bench.u || 0) + (bench.d || 0);
      if (n < 3) return { text: "Protons and neutrons are made of three quarks. Add more." };
      if (n === 3) return { text: "Three matching quarks make a Delta particle, which falls apart almost instantly. Mix up and down." };
    }
    const nuclei = ids.filter((i) => nucOf(data, i));
    const count = nuclei.reduce((a, i) => a + bench[i], 0);
    if (nuclei.length === 1 && count === 1 && bench.e) {
      const [Z] = nucOf(data, nuclei[0]);
      if (Z && bench.e < Z) return { text: `A neutral atom of this needs ${Z} electrons. You have ${bench.e}.` };
    }
    if (count === 2 && nuclei.length === ids.length) {
      const [a, b] = nuclei.length === 1 ? [nuclei[0], nuclei[0]] : nuclei;
      const Z = nucOf(data, a)[0] + nucOf(data, b)[0], A = nucOf(data, a)[1] + nucOf(data, b)[1];
      return { why: "none", text: `Together these would make a nucleus with ${Z} proton${Z === 1 ? "" : "s"} and ${A - Z} neutron${A - Z === 1 ? "" : "s"}. No such nucleus holds together, so it falls apart at once.` };
    }
    if (count >= 2 && c.T < 1e6)
      return { why: "cold", barrier: true, text: "Nuclei are all positive, so they repel. At this temperature they never get close enough to touch." };
    if (count > 2 && nuclei.length === ids.length)
      return { text: "Nuclei fuse two at a time. Try a pair." };
    return { text: "ReAlchemy doesn't model this combination yet. Try fewer ingredients or another pairing." };
  }

  // A reaction with real alternatives lists them as branches. One is chosen by its share.
  function choose(r, random) {
    if (!r.branches) return r;
    let roll = random() * r.branches.reduce((a, b) => a + b.share, 0);
    const pick = r.branches.find((b) => (roll -= b.share) <= 0) || r.branches[0];
    return { ...r, ...pick, chosen: pick };
  }

  function react(data, bench, c, random = Math.random) {
    c = { ...c, bench };
    const written = data.reactions.filter((r) => fits(r, bench));
    const candidates = [...written, ...generated(data, bench)].sort((a, b) => size(b) - size(a));
    // A recipe for when something is scarce (carbon monoxide) gives way if there is plenty of it.
    const plenty = (r) => r.short && (bench[r.short[0]] || 0) >= (bench[r.short[1]] || 0);
    const able = candidates.filter((r) => !blocker(data, r, c));
    const ready = able.find((r) => !plenty(r)) || able[0];
    if (ready) {
      const r = choose(ready, random);
      return { ok: true, reaction: r, bench: apply(r, bench), quality: quality(ready, c.T) };
    }
    if (candidates.length) {
      const b = blocker(data, candidates[0], c);
      return { ok: false, why: b.why, wall: b.wall, barrier: candidates[0].barrier, text: b.text };
    }
    return { ok: false, ...explainNothing(data, bench, c) };
  }

  // Half-life in seconds, 0 for stable. Some radioactive nuclei have no decay the game can play.
  function halfLife(data, id) {
    const nuc = nucOf(data, id);
    return (nuc && rowOf(data, ...nuc)?.[3]) || 0;
  }

  // A wait may be at most this many times as long as the decay takes, so the player has to know the
  // half-life roughly. A short wait is always allowed, so nobody has to deal in milliseconds.
  const PATIENCE = 1000, ALWAYS_ALLOWED = 60; // seconds

  // Each unstable particle decays with probability 1 - 2^(-time / half-life).
  // When a nucleus can decay more than one way, the table's percentages choose.
  function wait(data, bench, seconds, random = Math.random) {
    let next = { ...bench };
    const decayed = [], survived = [], stuck = [], tooLong = [];
    for (const id of Object.keys(bench)) {
      const options = decays(data, id);
      if (!options.length) {
        if (halfLife(data, id)) stuck.push(id);
        continue;
      }
      if (seconds > Math.max(ALWAYS_ALLOWED, PATIENCE * options[0].wait)) {
        tooLong.push({ id, reaction: options[0] });
        continue;
      }
      // expm1 keeps very small chances accurate, where 1 - 2^x would lose them to rounding.
      const chance = -Math.expm1((-Math.LN2 * seconds) / options[0].wait);
      for (let i = 0, n = bench[id]; i < n; i++) {
        let pick = options[0];
        if (options.length > 1) {
          let roll = random() * options.reduce((a, r) => a + r.share, 0);
          pick = options.find((r) => (roll -= r.share) <= 0) || pick;
        }
        // Choosing a capture with no electron to hand means it stays. The other ways do not speed up.
        const kept = random() >= chance;
        if (kept || !fits(pick, next)) {
          // Stuck for want of an electron, not just lucky: every way needs one, or the way it would have gone does.
          const needsElectron = !next.e && (!kept || options.every((r) => r.inputs.e));
          survived.push({ id, reaction: options[0], chance, needsElectron });
          continue;
        }
        next = apply(pick, next);
        decayed.push(pick);
      }
    }
    return { bench: next, decayed, survived, stuck, tooLong };
  }

  // A nudge toward something the player can make with what they already have but has not found yet.
  // Level 1 says what kind of thing it is, 2 names the ingredients, 3 adds the conditions.
  const KIND_WORD = { nuclear: "a nuclear reaction", hadron: "a nuclear reaction", atomic: "an atom",
    chemical: "a chemical reaction", mix: "a material" };
  // How far up the periodic table something sits: a nucleus or atom is its proton count, and a
  // compound or material is the heaviest element that goes into its easiest recipe.
  function levelOf(data, id, seen = new Set()) {
    const it = data.items[id];
    if (it.nuc) return it.nuc[0];
    if (it.shelf === "atom") return data.sym.indexOf(id) + 1;
    if (it.shelf !== "molecule" && it.shelf !== "material") return 0;
    data.levels = data.levels || {};
    if (id in data.levels) return data.levels[id];
    if (seen.has(id)) return Infinity; // a recipe that needs itself does not count
    seen.add(id);
    let best = it.gift ? levelOf(data, it.gift, seen) : Infinity;
    for (const r of data.reactions) {
      if (!r.outputs[id]) continue;
      best = Math.min(best, Math.max(...Object.keys(r.inputs).concat(r.cat || []).map((i) => levelOf(data, i, seen))));
    }
    seen.delete(id);
    if (best < Infinity) data.levels[id] = best;
    return best;
  }

  const steadiness = (data, nuc) => { const half = rowOf(data, ...nuc)[3]; return !half ? 0 : half > YEAR ? 1 : 2; };

  const SHELF_RANK = { elementary: 0, particle: 1, nucleus: 2, atom: 3, molecule: 4, material: 5 };

  // Everything new that can be made in one step, lowest first. Written recipes and the isotope table
  // (captures, decays, atoms) compete on equal terms. Extra isotopes of an element the player has
  // already met are side quests, so they wait until nothing else is left.
  function hintOptions(data, have, known) {
    const isNew = (o) => data.items[o] && !data.items[o].gift && !known.has(o) && (data.items[o].shelf || nucOf(data, o));
    const fresh = (r) => Object.keys(r.outputs).some(isNew);
    const options = data.reactions.filter((r) =>
      Object.keys(r.inputs).concat(r.cat || []).every((i) => have.has(i)) && fresh(r));

    // The lightest nuclei matter most; the most recent ones are where the player is working.
    const all = [...have].filter((i) => nucOf(data, i));
    const light = [...all].sort((a, b) => nucOf(data, a)[1] - nucOf(data, b)[1]).slice(0, 80);
    const nuclei = [...new Set([...light, ...all.slice(-80)])];
    nuclei.forEach((a, i) => {
      for (const b of nuclei.slice(i)) {
        const r = capture(data, a, b);
        if (worthSuggesting(data, r) && fresh(r)) options.push(r);
      }
      // A way of decaying that almost never happens is no use as a suggestion.
      for (const r of decays(data, a)) if (r.share >= 1 && fresh(r) && (!r.inputs.e || have.has("e"))) options.push(r);
      if (have.has("e")) {
        const r = atom(data, a);
        if (r && !data.handKeys.has(key(r.inputs)) && fresh(r)) options.push(r);
      }
    });

    const met = new Set([...known].filter((i) => nucOf(data, i)).map((i) => nucOf(data, i)[0]));
    const written = new Set(data.reactions.flatMap((r) => Object.keys(r.outputs)));
    const score = (r) => Math.min(...Object.keys(r.outputs).filter(isNew).map((o) => {
      const it = data.items[o];
      const side = it.nuc && !written.has(o) && met.has(it.nuc[0]) ? 1 : 0;
      return side * 1e9 + Math.min(levelOf(data, o), 999) * 1e6 + SHELF_RANK[it.shelf || "elementary"] * 1e4
        // Within an element: a stable nucleus, then a long-lived one, then the rest; lighter first.
        + (it.nuc ? steadiness(data, it.nuc) * 3000 + it.nuc[1] * 10 : 0);
    })) + Math.min(size(r), 9);
    // A wait longer than the universe has lasted goes to the back of the queue.
    const endless = (r) => (r.kind === "decay" && r.wait > UNIVERSE ? 2e9 : 0);
    return options.map((r) => [score(r) + endless(r), r]).sort((x, y) => x[0] - y[0]).map(([s, r]) => Object.assign({ score: s }, r));
  }

  // A short, spoiler-free look at what is within reach, for the box that shows when nothing has just happened.
  const KIND_COUNT = { nuclear: ["nuclear reaction", "nuclear reactions"], hadron: ["nuclear reaction", "nuclear reactions"],
    atomic: ["atom", "atoms"], chemical: ["chemical reaction", "chemical reactions"], mix: ["material", "materials"],
    decay: ["decay", "decays"] };
  function heatWords(T) {
    return T < 400 ? "works at about room temperature" : T < 1500 ? "wants furnace heat" : T < 1e4 ? "wants white-hot heat"
      : T < 1e6 ? "wants more heat than the surface of any star" : T < 1e8 ? "wants the heat of a star's core"
      : T < 1e10 ? "wants the heat of an exploding star" : "wants the heat of the newborn universe";
  }
  function nearby(data, have, found) {
    const all = hintOptions(data, have, new Set(found));
    const main = all.filter((r) => r.score < 1e9);
    const options = main.length ? main : all;
    if (!options.length) return { count: 0, text: "Everything within reach has been made. Try new temperatures, a spark, current or light, or bring in ingredients you have not used together yet." };
    const counts = {};
    for (const r of options) {
      const w = KIND_COUNT[r.kind] || ["reaction", "reactions"];
      counts[w[0]] = counts[w[0]] || { n: 0, plural: w[1] };
      counts[w[0]].n++;
    }
    const parts = Object.entries(counts).map(([one, c]) => `${c.n} ${c.n === 1 ? one : c.plural}`);
    const r = options[0];
    const T = r.kind === "decay" ? null : (r.best && (r.best[1] || r.best[0])) || r.tmin || r.tmax;
    const tail = r.kind === "decay" ? "The nearest one needs only time." : T ? `The nearest one ${heatWords(T)}.` : "";
    return { count: options.length, text: `With what you hold, ${parts.join(", ")} ${options.length === 1 ? "is" : "are"} within reach. ${tail}`.trim() };
  }

  // Filling in: a missing isotope of an element the player already has, made in one step. It works
  // backwards from each gap to what could make it, so it looks at every nucleus held.
  // Easiest first: just waiting, then adding a neutron, then a proton, then anything else.
  // Among equals a stable nucleus comes first, then the lightest.
  function gapHint(data, have, known) {
    const held = new Map();
    for (const id of have) { const nuc = nucOf(data, id); if (nuc) held.set(nuc[0] * 1000 + nuc[1], id); }
    const met = new Set([...known].map((i) => nucOf(data, i)?.[0]).filter((Z) => Z !== undefined));
    const ways = new Map(); // missing isotope -> [effort, heat needed, reaction]
    const offer = (o, effort, heat, r) => {
      const nuc = nucOf(data, o), best = ways.get(o);
      if (!nuc || known.has(o) || data.items[o].gift || !met.has(nuc[0])) return;
      if (!best || effort < best[0] || (effort === best[0] && heat < best[1])) ways.set(o, [effort, heat, r]);
    };
    const effortOf = (r) => (r.inputs.n ? 1 : r.inputs.p ? 2 : 3);
    for (const r of data.reactions) {
      if (!Object.keys(r.inputs).concat(r.cat || []).every((i) => have.has(i))) continue;
      for (const o of Object.keys(r.outputs)) offer(o, effortOf(r), r.tmin || 0, r);
    }
    for (const a of held.values()) {
      for (const r of decays(data, a)) {
        // A rare branch, or a wait longer than the game offers, is no help.
        if (r.share < 5 || r.wait > 1e17 || (r.inputs.e && !have.has("e"))) continue;
        for (const o of Object.keys(r.outputs)) offer(o, 0, 0, r);
      }
    }
    for (const row of data.nuclides) {
      const [Z, A] = row;
      if (!met.has(Z)) continue;
      const o = nid(data, Z, A);
      if (known.has(o)) continue;
      for (const [key1000, a] of held) {
        const Za = Math.floor(key1000 / 1000), Aa = key1000 % 1000;
        const b = held.get((Z - Za) * 1000 + (A - Aa));
        if (Za > Z || !b) continue;
        const heat = repulsionHeat(Za, Z - Za);
        const effort = a === "n" || b === "n" ? 1 : a === "p" || b === "p" ? 2 : 3;
        const best = ways.get(o);
        if (best && (best[0] < effort || (best[0] === effort && best[1] <= heat))) continue;
        const r = capture(data, a, b);
        if (worthSuggesting(data, r)) offer(o, effort, heat, r);
      }
    }
    const rank = ([o, [effort]]) => {
      const [Z, A] = nucOf(data, o);
      return effort * 1e9 + steadiness(data, [Z, A]) * 1e8 + Z * 1000 + A;
    };
    const first = [...ways].sort((x, y) => rank(x) - rank(y))[0];
    return first ? first[1][2] : null;
  }

  // side "forward" heads for something new; "fill" goes back for a missing isotope. When the side
  // asked for has nothing to offer, the other one answers.
  function hint(data, have, found, level = 1, side = "forward") {
    const known = new Set(found);
    const options = hintOptions(data, have, known);
    const ahead = options.find((o) => o.score < 1e9);
    const gap = side === "fill" || !ahead ? gapHint(data, have, known) : null;
    const filling = gap && (side === "fill" || !ahead);
    const r = filling ? gap : ahead || options[0];
    if (!r) return null;
    const list = Object.entries(r.inputs).map(([k, n]) => (n > 1 ? `${n} \u00d7 ` : "") + data.items[k].name);
    const kind = r.kind === "decay" ? "a decay" : KIND_WORD[r.kind] || "a reaction";
    const text = [r.kind === "decay"
      ? `Something you already have is not stable. It is ${kind}, and it only needs time.`
      : `There is something here you can make with ${list.length === 1 ? "a single kind of ingredient" : list.length + " kinds of ingredient"}. It is ${kind}.`];
    if (level >= 2) text[0] = r.kind === "decay"
      ? `Put ${list.join(" and ")} on the bench and wait.`
      : `Try combining ${list.join(" and ")}${r.cat ? `, with ${r.cat.map((k) => data.items[k].name).join(" and ")} sitting alongside to help` : ""}.`;
    if (filling) text[0] = `Filling a gap. ${text[0]}`;
    if (level >= 3) {
      if (r.kind === "decay") text.push(`${r.wait > r.half_life * 1.5 ? `This way of decaying takes about ${fmtSpan(r.wait)} on average` : `Its half-life is ${fmtSpan(r.half_life)}`}, so ${r.wait < ALWAYS_ALLOWED ? "a 1 minute wait is plenty" : `pick a wait of about that length, or longer, but no more than ${PATIENCE.toLocaleString("en-US")} times as long`}.${ageNote(r.wait)}`);
      else {
        const lo = r.tmin, hi = r.tmax, sweet = r.best && (r.best[1] || r.best[0]);
        const extras = [r.spark && "a spark may help", r.spark_below && "it needs a spark unless it is very hot", r.elec && "switch the current on",
          r.light && "switch the light on", r.pmin && `pressure of at least ${r.pmin >= 1 ? Math.round(r.pmin).toLocaleString("en-US") : r.pmin} atmospheres`].filter(Boolean);
        text.push(`Aim for about ${fmtT(sweet || lo || hi)}${lo && hi ? ` (it works between ${fmtT(lo)} and ${fmtT(hi)})` : ""}${extras.length ? `; ${extras.join("; ")}` : ""}.`);
      }
    }
    return { id: r.id, level, text: text.join(" "), max: level >= 3, side: filling ? "fill" : "forward" };
  }

  // Does an item match what was typed in a search box? True keeps it on screen.
  // Looks at the name, the symbol (with or without raised digits), the element's symbol
  // and the element's name, so "iron", "Fe" and "56Fe" all find Iron-56.
  const PLAIN = { "\u2070": 0, "\u00b9": 1, "\u00b2": 2, "\u00b3": 3, "\u2074": 4, "\u2075": 5, "\u2076": 6, "\u2077": 7, "\u2078": 8, "\u2079": 9,
    "\u2080": 0, "\u2081": 1, "\u2082": 2, "\u2083": 3, "\u2084": 4, "\u2085": 5, "\u2086": 6, "\u2087": 7, "\u2088": 8, "\u2089": 9 };
  function matches(item, query) {
    const q = query.trim().toLowerCase();
    const plain = item.symbol.replace(/[\u2070-\u2089\u00b2\u00b3\u00b9]/g, (c) => PLAIN[c]);
    return [item.name, item.symbol, plain, item.element].some((s) => s && s.toLowerCase().includes(q));
  }

  return { react, wait, quality, fmtT, fmtSpan, ageNote, matches, hint, nearby, expand, reactionById, capture, atom, decays, halfLife, nid };
})();
if (typeof module !== "undefined") module.exports = Engine;
