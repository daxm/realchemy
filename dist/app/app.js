window.REALCHEMY_DATA={"items": {"u": {"symbol": "u", "name": "Up quark", "q": 0.6666666666666666, "B": 0.3333333333333333, "L": 0, "blurb": "Charge +2/3. Never found alone in nature.", "mass": null, "shelf": null, "element": null}, "d": {"symbol": "d", "name": "Down quark", "q": -0.3333333333333333, "B": 0.3333333333333333, "L": 0, "blurb": "Charge \u22121/3. Never found alone in nature.", "mass": null, "shelf": null, "element": null}, "e": {"symbol": "e\u207b", "name": "Electron", "q": -1, "B": 0, "L": 1, "blurb": "A light, negatively charged elementary particle.", "mass": 0.51099895, "shelf": null, "element": null}, "p": {"symbol": "p", "name": "Proton", "q": 1, "B": 1, "L": 0, "blurb": "Two up quarks and one down. The nucleus of hydrogen.", "mass": 938.27208816, "shelf": "particle", "element": "H"}, "n": {"symbol": "n", "name": "Neutron", "q": 0, "B": 1, "L": 0, "blurb": "One up quark and two down. Unstable on its own.", "mass": 939.56542052, "shelf": "particle", "element": null}, "d2": {"symbol": "\u00b2H", "name": "Deuteron", "q": 1, "B": 2, "L": 0, "blurb": "Heavy hydrogen nucleus: one proton, one neutron.", "mass": 1875.61294257, "shelf": "nucleus", "element": "H"}, "t": {"symbol": "\u00b3H", "name": "Triton", "q": 1, "B": 3, "L": 0, "blurb": "Tritium nucleus: one proton, two neutrons. Radioactive.", "mass": 2808.92113298, "shelf": "nucleus", "element": "H"}, "he3": {"symbol": "\u00b3He", "name": "Helium-3", "q": 2, "B": 3, "L": 0, "blurb": "Two protons, one neutron.", "mass": 2808.39160743, "shelf": "nucleus", "element": "He"}, "he4": {"symbol": "\u2074He", "name": "Helium-4", "q": 2, "B": 4, "L": 0, "blurb": "The alpha particle. Very tightly bound.", "mass": 3727.3794066, "shelf": "nucleus", "element": "He"}, "H": {"symbol": "H", "name": "Hydrogen atom", "q": 0, "B": 1, "L": 1, "blurb": "A proton holding one electron.", "mass": null, "shelf": "atom", "element": "H"}, "He": {"symbol": "He", "name": "Helium atom", "q": 0, "B": 4, "L": 2, "blurb": "A noble gas. It bonds with almost nothing.", "mass": null, "shelf": "atom", "element": "He"}, "H2": {"symbol": "H\u2082", "name": "Hydrogen gas", "q": 0, "B": 2, "L": 2, "blurb": "Two hydrogen atoms sharing their electrons.", "mass": null, "shelf": "molecule", "element": "H"}, "O2": {"symbol": "O\u2082", "name": "Oxygen gas", "q": 0, "B": 32, "L": 16, "blurb": "A gift for now. You will make oxygen in the stars later.", "mass": null, "shelf": "molecule", "element": "O"}, "H2O": {"symbol": "H\u2082O", "name": "Water", "q": 0, "B": 18, "L": 10, "blurb": "Two hydrogens bonded to one oxygen.", "mass": null, "shelf": "molecule", "element": null}, "gamma": {"symbol": "\u03b3", "name": "Gamma ray", "q": 0, "B": 0, "L": 0, "blurb": "", "mass": null, "shelf": null, "element": null}, "ep": {"symbol": "e\u207a", "name": "Positron", "q": 1, "B": 0, "L": -1, "blurb": "", "mass": 0.51099895, "shelf": null, "element": null}, "nu": {"symbol": "\u03bd", "name": "Neutrino", "q": 0, "B": 0, "L": 1, "blurb": "", "mass": 0, "shelf": null, "element": null}, "anu": {"symbol": "\u03bd\u0304", "name": "Antineutrino", "q": 0, "B": 0, "L": -1, "blurb": "", "mass": 0, "shelf": null, "element": null}}, "reactions": [{"id": "proton", "inputs": {"u": 2, "d": 1}, "outputs": {"p": 1}, "emits": [], "note": "As the early universe cooled below about 2 trillion kelvin, quarks were locked into protons and neutrons.", "source": "Lattice QCD places the transition near 155 MeV (about 1.8\u00d710\u00b9\u00b2 K).", "tmin": 10000000000.0, "tmax": 2000000000000.0, "best": [100000000000.0, 1500000000000.0], "pmin": null, "spark_below": null, "energy": null, "barrier": false, "kind": "hadron", "half_life": null}, {"id": "neutron", "inputs": {"u": 1, "d": 2}, "outputs": {"n": 1}, "emits": [], "note": "Swap one up quark for a down and you get a neutron, very slightly heavier than a proton.", "source": "Lattice QCD places the transition near 155 MeV (about 1.8\u00d710\u00b9\u00b2 K).", "tmin": 10000000000.0, "tmax": 2000000000000.0, "best": [100000000000.0, 1500000000000.0], "pmin": null, "spark_below": null, "energy": null, "barrier": false, "kind": "hadron", "half_life": null}, {"id": "deuteron", "inputs": {"p": 1, "n": 1}, "outputs": {"d2": 1}, "emits": ["gamma"], "note": "A neutron has no charge, so nothing pushes it away. The catch is heat: above about a billion kelvin, light breaks deuterons apart as fast as they form.", "source": "Masses: CODATA 2018.", "tmin": null, "tmax": 1000000000.0, "best": [null, 600000000.0], "pmin": null, "spark_below": null, "energy": "2.224 MeV", "barrier": false, "kind": "nuclear", "half_life": null}, {"id": "pp", "inputs": {"p": 2}, "outputs": {"d2": 1}, "emits": ["ep", "nu"], "note": "The Sun's first step. While the protons touch, one must turn into a neutron through the weak force. That is so rare that an average proton in the Sun waits billions of years.", "source": "Masses: CODATA 2018.", "tmin": 4000000.0, "tmax": 1000000000.0, "best": [10000000.0, 300000000.0], "pmin": 1000000000.0, "spark_below": null, "energy": "0.420 MeV", "barrier": true, "kind": "nuclear", "half_life": null}, {"id": "dp", "inputs": {"d2": 1, "p": 1}, "outputs": {"he3": 1}, "emits": ["gamma"], "note": "Deuterium burns easily. Young stars do this before they can fuse ordinary hydrogen.", "source": "Masses: CODATA 2018.", "tmin": 1000000.0, "tmax": 3000000000.0, "best": [5000000.0, 1000000000.0], "pmin": null, "spark_below": null, "energy": "5.493 MeV", "barrier": true, "kind": "nuclear", "half_life": null}, {"id": "dd", "inputs": {"d2": 2}, "outputs": {"he3": 1, "n": 1}, "emits": [], "note": "Two deuterons make helium-3 and a neutron about half the time. The other half gives tritium and a proton.", "source": "Masses: CODATA 2018.", "tmin": 10000000.0, "tmax": 5000000000.0, "best": [100000000.0, 2000000000.0], "pmin": null, "spark_below": null, "energy": "3.269 MeV", "barrier": true, "kind": "nuclear", "half_life": null}, {"id": "dn", "inputs": {"d2": 1, "n": 1}, "outputs": {"t": 1}, "emits": ["gamma"], "note": "A deuteron swallows a neutron and becomes tritium.", "source": "Masses: CODATA 2018.", "tmin": null, "tmax": 3000000000.0, "best": [null, 1000000000.0], "pmin": null, "spark_below": null, "energy": "6.257 MeV", "barrier": false, "kind": "nuclear", "half_life": null}, {"id": "dt", "inputs": {"d2": 1, "t": 1}, "outputs": {"he4": 1, "n": 1}, "emits": [], "note": "The easiest fusion reaction to run on Earth, and the one most fusion reactors aim for.", "source": "Masses: CODATA 2018.", "tmin": 30000000.0, "tmax": 5000000000.0, "best": [100000000.0, 1000000000.0], "pmin": null, "spark_below": null, "energy": "17.589 MeV", "barrier": true, "kind": "nuclear", "half_life": null}, {"id": "he3he3", "inputs": {"he3": 2}, "outputs": {"he4": 1, "p": 2}, "emits": [], "note": "One of the ways the Sun finishes making helium. It hands back two protons.", "source": "Masses: CODATA 2018.", "tmin": 10000000.0, "tmax": 5000000000.0, "best": [30000000.0, 2000000000.0], "pmin": null, "spark_below": null, "energy": "12.860 MeV", "barrier": true, "kind": "nuclear", "half_life": null}, {"id": "hatom", "inputs": {"p": 1, "e": 1}, "outputs": {"H": 1}, "emits": ["gamma"], "note": "When the universe was about 380,000 years old it cooled enough for protons to keep electrons, and light could finally travel freely.", "source": "Hydrogen ionisation energy: NIST.", "tmin": null, "tmax": 10000.0, "best": [null, 3000], "pmin": null, "spark_below": null, "energy": "13.6 eV", "barrier": false, "kind": "atomic", "half_life": null}, {"id": "heatom", "inputs": {"he4": 1, "e": 2}, "outputs": {"He": 1}, "emits": ["gamma"], "note": "Helium holds its electrons more tightly than any other element.", "source": "Helium ionisation energies: NIST.", "tmin": null, "tmax": 15000.0, "best": [null, 4000], "pmin": null, "spark_below": null, "energy": "79.0 eV", "barrier": false, "kind": "atomic", "half_life": null}, {"id": "h2", "inputs": {"H": 2}, "outputs": {"H2": 1}, "emits": [], "note": "Two atoms need something to carry off the spare energy, such as a third atom or a dust grain. In near-empty space this is very slow.", "source": "H\u2013H bond energy: NIST.", "tmin": null, "tmax": 4000, "best": [null, 2000], "pmin": 0.0001, "spark_below": null, "energy": "436 kJ/mol", "barrier": false, "kind": "chemical", "half_life": null}, {"id": "water", "inputs": {"H2": 2, "O2": 1}, "outputs": {"H2O": 2}, "emits": [], "note": "The mixture can sit quietly for years. A spark starts a chain reaction. Far above 2,500 K, water starts to split again.", "source": "Enthalpy of formation of water vapour: NIST Chemistry WebBook.", "tmin": null, "tmax": 3500, "best": [null, 2200], "pmin": null, "spark_below": 850, "energy": "484 kJ per 2 mol of water vapour", "barrier": false, "kind": "chemical", "half_life": null}, {"id": "ndecay", "inputs": {"n": 1}, "outputs": {"p": 1}, "emits": ["e", "anu"], "note": "A free neutron turns into a proton, an electron and an antineutrino. Its half-life is about 10 minutes.", "source": "Half-life: NUBASE2020.", "tmin": null, "tmax": null, "best": [null, null], "pmin": null, "spark_below": null, "energy": "0.782 MeV", "barrier": false, "kind": "decay", "half_life": 609.8}, {"id": "tdecay", "inputs": {"t": 1}, "outputs": {"he3": 1}, "emits": ["e", "anu"], "note": "Tritium decays to helium-3 with a half-life of 12.3 years.", "source": "Half-life: NUBASE2020.", "tmin": null, "tmax": null, "best": [null, null], "pmin": null, "spark_below": null, "energy": "0.0186 MeV", "barrier": false, "kind": "decay", "half_life": 388789632.0}], "badges": [{"id": "first_light", "name": "First Light", "how": "Make your first proton.", "fact": "Protons are so stable that no decay has ever been observed."}, {"id": "heavy", "name": "Heavy Water, Light Work", "how": "Make a deuteron.", "fact": "Nearly all the deuterium that exists was made in the first few minutes after the Big Bang."}, {"id": "gone", "name": "Gone in Minutes", "how": "Watch a lone neutron decay.", "fact": "Neutrons inside stable nuclei do not decay, which is why you are still here."}, {"id": "cold", "name": "Cold Shoulder", "how": "Try to fuse nuclei when it is far too cold.", "fact": "Even the Sun's core relies on quantum tunnelling to get past the repulsion."}, {"id": "spark", "name": "Just Add Spark", "how": "Make water.", "fact": "Rocket engines burning hydrogen and oxygen exhaust mostly steam."}, {"id": "noble", "name": "Keeps to Itself", "how": "Make a helium atom.", "fact": "Helium was spotted in the Sun's spectrum before it was found on Earth."}, {"id": "patient", "name": "The Long Wait", "how": "Watch tritium decay.", "secret": true, "fact": "Tritium's steady glow lights some exit signs and watch dials."}, {"id": "bronze", "name": "Apprentice", "how": "Discover 4 things.", "tier": 4, "fact": "The shelf is filling."}, {"id": "silver", "name": "Journeyman", "how": "Discover 8 things.", "tier": 8, "fact": "Over halfway there."}, {"id": "gold", "name": "Master", "how": "Discover all 10 things.", "tier": 10, "fact": "You have filled this chapter's shelf."}]};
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

(() => {
  const DATA = window.REALCHEMY_DATA;
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const KEY = "realchemy-save-v1";
  const STARTERS = ["u", "d", "e"];
  const DISCOVERABLE = Object.keys(DATA.items).filter((k) => DATA.items[k].shelf && k !== "O2");

  const fresh = () => ({ found: [], badges: [], done: [] });
  const clean = (s) => ({
    found: (s.found || []).filter((k) => DISCOVERABLE.includes(k)),
    badges: (s.badges || []).filter((k) => DATA.badges.some((b) => b.id === k)),
    done: (s.done || []).filter((k) => DATA.reactions.some((r) => r.id === k)),
  });
  let save = fresh();
  try { save = clean(JSON.parse(localStorage.getItem(KEY)) || {}); } catch (_) {}
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (_) {} };

  let bench = {};
  let spark = false;
  const sym = (id) => DATA.items[id].symbol;
  const equation = (r) => {
    const side = (o, extra = []) =>
      [...Object.entries(o).map(([k, n]) => (n > 1 ? `${n} ` : "") + sym(k)), ...extra.map(sym)].join(" + ");
    return `${side(r.inputs)} \u2192 ${side(r.outputs, r.emits)}`;
  };

  // Dials are logarithmic: the slider holds the exponent.
  const T = () => Math.pow(10, +$("#temp").value);
  const P = () => Math.pow(10, +$("#press").value);
  const near = (v, marks) => marks.reduce((a, m) => (v >= m[0] * 0.7 ? m : a), marks[0])[1];
  const T_MARKS = [[10, "deep space"], [300, "room"], [1500, "flame"], [5800, "Sun's surface"],
    [1.5e7, "Sun's core"], [1.5e8, "fusion reactor"], [8e8, "a few minutes after the Big Bang"],
    [1e11, "first second"], [3e12, "quark soup"]];
  const P_MARKS = [[1e-10, "hard vacuum"], [1e-4, "thin gas"], [1, "air"], [1e3, "ocean trench"],
    [1e7, "giant planet's core"], [1e9, "star's core"]];
  const fmtP = (p) => (p >= 0.01 && p < 1e5 ? +p.toPrecision(2) : p.toExponential(0).replace("e+", "\u00d710^").replace("e-", "\u00d710^-")) + " atm";

  function dials() {
    $("#tval").textContent = Engine.fmtT(T());
    $("#tnote").textContent = near(T(), T_MARKS);
    $("#pval").textContent = fmtP(P());
    $("#pnote").textContent = near(P(), P_MARKS);
    condSummary();
  }
  // Keeps the settings readable while the section is folded away.
  function condSummary() {
    $("#condsum").textContent = `${Engine.fmtT(T())}, ${fmtP(P())}${spark ? ", spark" : ""}`;
  }

  const shelfIds = () => [...STARTERS, ...save.found, ...(save.found.includes("H2") ? ["O2"] : [])];

  // Reactions the player has actually done that produce this item.
  const howMade = (id) => DATA.reactions.filter((r) => save.done.includes(r.id) && id in r.outputs);
  function explain(id) {
    return howMade(id).flatMap((r) => {
      const d = el("details");
      d.append(el("summary", null, "Equation and source"), el("p", "eq", equation(r)),
        el("p", "src", `Energy released: ${r.energy || "locked into new particles"}. ${r.source}`));
      return [el("p", null, r.note), d];
    });
  }

  // Information pop-up for an ingredient you already have.
  function about(id) {
    const box = $("#discovery");
    if (box.open) return;
    box.onclose = box.oncancel = null;
    const item = DATA.items[id];
    const title = el("h2", null, item.name);
    title.id = "dtitle";
    const done = el("button", "go", "Close");
    done.type = "button";
    done.onclick = () => box.close();
    box.replaceChildren(title, chip(id, 1, null, item.name), el("p", null, item.blurb), ...explain(id), done);
    box.showModal();
    box.scrollTop = 0;
  }

  // Tap does one thing; press-and-hold (or right-click) does another.
  function holdable(node, onHold, onTap) {
    let timer, held, x, y;
    const cancel = () => clearTimeout(timer);
    const fire = () => { cancel(); if (!held) { held = true; onHold(); } };
    node.onpointerdown = (e) => { held = false; x = e.clientX; y = e.clientY; timer = setTimeout(fire, 500); };
    // A moving finger means scrolling, not holding.
    node.onpointermove = (e) => { if (Math.hypot(e.clientX - x, e.clientY - y) > 10) cancel(); };
    node.onpointerup = node.onpointercancel = node.onpointerleave = cancel;
    node.oncontextmenu = (e) => { e.preventDefault(); fire(); };
    node.onclick = () => { if (!held) onTap(); held = false; };
  }

  function chip(id, count, onClick, label) {
    const b = el("button", "chip " + (DATA.items[id].shelf || "elementary"));
    b.type = "button";
    b.append(el("b", null, sym(id)), el("span", null, count > 1 ? `${DATA.items[id].name} \u00d7${count}` : DATA.items[id].name));
    b.setAttribute("aria-label", label);
    if (onClick) holdable(b, () => about(id), onClick);
    return b;
  }

  // A search box and kind buttons for one list. Each list keeps its own settings.
  const KINDS = [["", "All"], ["elementary", "Elementary"], ["particle", "Particles"],
    ["nucleus", "Nuclei"], ["atom", "Atoms"], ["molecule", "Molecules"]];
  const kindOf = (id) => DATA.items[id].shelf || "elementary";
  function makeFilter(box, kinds, label, redraw) {
    const state = { query: "", kind: "" };
    const input = el("input");
    input.type = "search";
    input.placeholder = "Search";
    input.setAttribute("aria-label", label);
    input.oninput = () => { state.query = input.value; redraw(); };
    const buttons = KINDS.filter(([k]) => !k || kinds.includes(k)).map(([kind, text]) => {
      const b = el("button", null, text);
      b.type = "button";
      b.setAttribute("aria-pressed", !kind);
      b.onclick = () => {
        state.kind = kind;
        buttons.forEach((o) => o.setAttribute("aria-pressed", o === b));
        redraw();
      };
      return b;
    });
    box.append(input, ...buttons);
    const matcher = (id, known = true) =>
      (!state.kind || kindOf(id) === state.kind) &&
      // Searching never reveals something not yet discovered.
      (!state.query.trim() || (known && Engine.matches(DATA.items[id], state.query)));
    matcher.reset = () => { input.value = state.query = ""; buttons[0].onclick(); };
    return matcher;
  }
  const inShelf = makeFilter($("#shelffilter"), KINDS.map(([k]) => k), "Search ingredients", () => renderShelf());
  const inThings = makeFilter($("#thingsfilter"), DISCOVERABLE.map(kindOf), "Search discoveries", () => renderCollection());
  const orEmpty = (nodes) => (nodes.length ? nodes : [el("p", "empty", "Nothing matches.")]);

  // New items stay invisible on the shelf until their flight lands.
  const arriving = new Set();
  function renderShelf() {
    $("#shelf").replaceChildren(...orEmpty(shelfIds().filter((id) => inShelf(id)).map((id) => {
      const c = chip(id, 1, () => {
        const total = Object.values(bench).reduce((a, b) => a + b, 0);
        if (total < 12) bench[id] = (bench[id] || 0) + 1;
        render();
      }, `Add ${DATA.items[id].name}`);
      c.setAttribute("data-id", id);
      if (arriving.has(id)) c.classList.add("arriving");
      return c;
    })));
  }

  // One pop-up per discovery; closing it sends the item down to the shelf.
  function celebrate(ids, extras) {
    if (!ids.length) return;
    const [id, ...rest] = ids;
    const box = $("#discovery");
    const item = DATA.items[id];
    const badge = chip(id, 1, null, item.name);
    badge.tabIndex = -1;
    const title = el("h2", null, "New discovery!");
    title.id = "dtitle";
    const go = el("button", "go", "Add to ingredients");
    go.type = "button";
    let from;
    const leave = () => { from = badge.getBoundingClientRect(); box.close(); };
    go.onclick = leave;
    box.oncancel = (e) => { e.preventDefault(); leave(); };
    box.onclose = async () => {
      await fly(id, from);
      celebrate(rest, extras);
    };
    box.replaceChildren(title, el("p", null, `Congratulations, you made ${item.name}.`), badge, el("p", null, item.blurb), ...explain(id),
      ...(rest.length ? [] : extras.map((t) => el("p", "news", t))), go);
    box.showModal();
    go.focus({ preventScroll: true });
    box.scrollTop = 0;
  }

  // Scroll to the item's place on the shelf, then shrink it into that place.
  async function fly(id, from) {
    const target = () => $(`#shelf [data-id="${id}"]`);
    $("#p-shelf").open = true;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (from && target() && !still) {
      target().scrollIntoView({ block: "center", behavior: "smooth" });
      // Wait for the scroll to settle so we aim at the right spot.
      for (let last = null, same = 0, i = 0; same < 4 && i < 90; i++) {
        await new Promise(requestAnimationFrame);
        const y = target().getBoundingClientRect().top;
        same = y === last ? same + 1 : 0;
        last = y;
      }
      const to = target().getBoundingClientRect();
      const ghost = target().cloneNode(true);
      ghost.classList.remove("arriving");
      ghost.classList.add("flying");
      Object.assign(ghost.style, { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px`, height: `${to.height}px` });
      document.body.append(ghost);
      const dx = from.left - to.left, dy = from.top - to.top;
      const sx = from.width / to.width, sy = from.height / to.height;
      await ghost.animate([
        { transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})` },
        { transform: `translate(${dx * 0.6}px,${dy * 0.6 - 40}px) scale(${(sx + 1) / 2},${(sy + 1) / 2})`, offset: 0.35 },
        { transform: "none" },
      ], { duration: 800, easing: "cubic-bezier(.45,0,.3,1)" }).finished;
      ghost.remove();
    }
    arriving.delete(id);
    target()?.classList.remove("arriving");
    target()?.classList.add("landed");
  }

  // Run something that may discover items, then celebrate whatever is new.
  function discovering(action) {
    const before = new Set(shelfIds());
    const news = action();
    const fresh = shelfIds().filter((k) => !before.has(k) && save.found.includes(k));
    if (fresh.length) {
      bench = {}; // A discovery leaves a clean crucible for the next experiment.
      fresh.forEach((k) => arriving.add(k));
      inShelf.reset();
    }
    return { news, show: () => celebrate(fresh, news.filter((n) => !n.startsWith("Discovered:"))) };
  }

  function render() {
    $("#bench").replaceChildren(...Object.entries(bench).map(([id, n]) =>
      chip(id, n, () => { if (!--bench[id]) delete bench[id]; render(); }, `Remove one ${DATA.items[id].name}`)));
    const total = Object.values(bench).reduce((a, b) => a + b, 0);
    $("#benchsum").textContent = total ? Object.entries(bench).map(([k, n]) => (n > 1 ? `${n} ` : "") + sym(k)).join(" + ") : "empty";
    $("#shelfsum").textContent = `${shelfIds().length} available`;
    if (!Object.keys(bench).length) $("#bench").append(el("p", "empty", "Tap ingredients below to fill the crucible."));
    renderShelf();
    $("#sparkwrap").hidden = !save.found.includes("H2");
    $("#count").textContent = `${save.badges.length}/${DATA.badges.length}`;
    renderCollection();
    renderTrophies();
  }

  function renderCollection() {
    const has = (sym_) => save.found.some((k) => DATA.items[k].element === sym_);
    const elements = [["H", "Hydrogen", 1, 1], ["He", "Helium", 2, 18], ["Li", "", 3, 1], ["Be", "", 4, 2], ["B", "", 5, 13],
      ["C", "", 6, 14], ["N", "", 7, 15], ["O", "Oxygen", 8, 16], ["F", "", 9, 17], ["Ne", "", 10, 18]];
    $("#ptable").replaceChildren(...elements.map(([s, name, z, col]) => {
      const found = has(s);
      const cell = el("div", "cell" + (found ? " found" : ""));
      cell.style.gridColumn = col;
      cell.style.gridRow = z <= 2 ? 1 : 2;
      cell.title = found ? name : "Not yet discovered";
      cell.append(el("small", null, z), el("b", null, found ? s : "?"));
      return cell;
    }));
    $("#things").replaceChildren(...orEmpty(DISCOVERABLE.filter((id) => inThings(id, save.found.includes(id))).map((id) => {
      const found = save.found.includes(id);
      const card = el("div", "card" + (found ? "" : " unknown"));
      card.append(el("b", null, found ? sym(id) : "?"), el("h3", null, found ? DATA.items[id].name : "Undiscovered"),
        el("p", null, found ? DATA.items[id].blurb : `A ${DATA.items[id].shelf} waiting to be made.`));
      return card;
    })));
    const notes = DATA.reactions.filter((r) => save.done.includes(r.id));
    $("#grimoire").replaceChildren(...notes.map((r) => {
      const d = el("details");
      d.append(el("summary", null, equation(r)), el("p", null, r.note),
        el("p", "src", `Energy released: ${r.energy || "locked into new particles"}. ${r.source}`));
      return d;
    }));
    if (!notes.length) $("#grimoire").append(el("p", "empty", "Reactions you discover are written here."));
  }

  function renderTrophies() {
    $("#trophies").replaceChildren(...DATA.badges.map((b) => {
      const got = save.badges.includes(b.id);
      const card = el("div", "badge" + (got ? " got" : ""));
      const hidden = b.secret && !got;
      const text = el("div");
      text.append(el("h3", null, hidden ? "Secret seal" : b.name),
        el("p", null, got ? b.fact : hidden ? "Keep experimenting." : b.how));
      if (b.tier && !got) {
        const bar = el("progress");
        bar.max = b.tier;
        bar.value = Math.min(save.found.length, b.tier);
        text.append(bar, el("small", null, `${bar.value} of ${b.tier}`));
      }
      card.append(el("span", "seal", got ? "\u2726" : hidden ? "?" : ""), text);
      return card;
    }));
  }

  // Record discoveries and return anything newly earned.
  function record(reaction, extra = []) {
    const news = [];
    const earn = (id) => {
      if (save.badges.includes(id)) return;
      save.badges.push(id);
      news.push(`Seal earned: ${DATA.badges.find((b) => b.id === id).name}`);
    };
    if (reaction) {
      if (!save.done.includes(reaction.id)) save.done.push(reaction.id);
      for (const id of Object.keys(reaction.outputs)) {
        if (DISCOVERABLE.includes(id) && !save.found.includes(id)) {
          save.found.push(id);
          news.push(`Discovered: ${DATA.items[id].name}`);
          if (id === "H2") news.push("Unlocked: the spark, and a flask of oxygen");
        }
      }
    }
    if (save.found.includes("p")) earn("first_light");
    if (save.found.includes("d2")) earn("heavy");
    if (save.found.includes("H2O")) earn("spark");
    if (save.found.includes("He")) earn("noble");
    DATA.badges.filter((b) => b.tier && save.found.length >= b.tier).forEach((b) => earn(b.id));
    extra.forEach(earn);
    persist();
    return news;
  }

  function report(title, text, { news = [], reaction, quality, ok } = {}) {
    const box = $("#result");
    box.className = ok ? "ok" : "";
    box.replaceChildren(el("h2", null, title), el("p", null, text));
    if (quality != null) {
      const m = el("meter");
      m.min = 0; m.max = 1; m.low = 0.5; m.high = 0.9; m.optimum = 1; m.value = quality;
      const label = el("label", "quality", `Your settings: ${quality > 0.95 ? "ideal" : quality > 0.6 ? "good" : "barely enough"} `);
      label.append(m);
      box.append(label);
    }
    if (reaction) {
      const d = el("details");
      d.append(el("summary", null, "Equation and source"), el("p", "eq", equation(reaction)),
        el("p", "src", `Energy released: ${reaction.energy || "locked into new particles"}. ${reaction.source}`));
      box.append(d);
    }
    news.forEach((n) => box.append(el("p", "news", n)));
  }

  $("#react").onclick = () => {
    const out = Engine.react(DATA, bench, { T: T(), P: P(), spark: spark && !$("#sparkwrap").hidden });
    if (out.ok) {
      bench = out.bench;
      const made = Object.keys(out.reaction.outputs).map((k) => DATA.items[k].name).join(" and ");
      const found = discovering(() => record(out.reaction));
      report(made, out.reaction.note, { ok: true, reaction: out.reaction, quality: out.quality, news: found.news });
      render();
      found.show();
      return;
    } else {
      const cold = out.why === "cold" && out.barrier && T() < 1e5;
      report("Nothing happens", out.text, { news: record(null, cold ? ["cold"] : []) });
    }
    render();
  };

  $("#wait").onclick = () => {
    const seconds = +$("#span").value;
    const out = Engine.wait(DATA, bench, seconds);
    bench = out.bench;
    if (out.decayed.length) {
      const found = discovering(() =>
        out.decayed.flatMap((r) => record(r, [r.id === "ndecay" ? "gone" : "patient"])));
      const r = out.decayed[0];
      report("Something decayed", r.note, { ok: true, reaction: r, news: found.news });
      render();
      found.show();
      return;
    } else if (out.survived.length) {
      const pct = out.survived[0].chance * 100;
      report("Still there", `It survived this time. The chance of decay over that wait was ${pct < 0.01 ? "under 0.01" : +pct.toPrecision(2)}%.`);
    } else {
      report("Time passes", "Nothing on the bench is radioactive, so nothing changes.");
    }
    render();
  };

  $("#clear").onclick = () => { bench = {}; render(); };
  $("#spark").onclick = () => {
    spark = !spark;
    $("#spark").setAttribute("aria-pressed", spark);
    $("#spark").textContent = spark ? "Spark: on" : "Spark: off";
    condSummary();
  };
  $("#temp").oninput = $("#press").oninput = dials;

  document.querySelectorAll("nav button").forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll("nav button").forEach((o) => o.setAttribute("aria-pressed", o === b));
      document.querySelectorAll("main > section").forEach((s) => (s.hidden = s.id !== b.dataset.view));
    };
  });

  $("#backup").onclick = () => {
    const code = btoa(JSON.stringify(save));
    $("#code").value = code;
    $("#code").select();
    const msg = (t) => ($("#backupmsg").textContent = t);
    navigator.clipboard?.writeText(code).then(() => msg("Code copied."), () => msg("Copy the selected code."))
      ?? msg("Copy the selected code.");
  };
  $("#restore").onclick = () => {
    try {
      const restored = clean(JSON.parse(atob($("#code").value.trim())));
      save = restored; bench = {}; persist(); render();
      $("#backupmsg").textContent = "Progress restored.";
    } catch (_) {
      $("#backupmsg").textContent = "That code didn't work. Paste the whole backup code and try again.";
    }
  };

  const FOLDS = "realchemy-folds-v1";
  let folded = [];
  try { folded = JSON.parse(localStorage.getItem(FOLDS)) || []; } catch (_) {}
  document.querySelectorAll(".panel").forEach((d) => {
    d.open = !folded.includes(d.id);
    d.ontoggle = () => {
      folded = folded.filter((k) => k !== d.id).concat(d.open ? [] : [d.id]);
      try { localStorage.setItem(FOLDS, JSON.stringify(folded)); } catch (_) {}
    };
  });

  dials();
  render();
})();
