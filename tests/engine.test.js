const test = require("node:test");
const assert = require("node:assert");
const Engine = require("../src/engine.js");
const DATA = Engine.expand(require("../data/data.json"));

const go = (bench, T, P = 1, spark = false, extra = {}) => Engine.react(DATA, bench, { T, P, spark, ...extra });

test("quarks make nucleons only in the right heat", () => {
  assert.equal(go({ u: 2, d: 1 }, 5e11).reaction.id, "proton");
  assert.equal(go({ u: 1, d: 2 }, 5e11).reaction.id, "neutron");
  assert.equal(go({ u: 2, d: 1 }, 5e12).why, "hot");
  assert.equal(go({ u: 2, d: 1 }, 300).why, "cold");
});

test("the whole slice can be played through", () => {
  const steps = [
    [{ p: 1, n: 1 }, 3e8, 1, "deuteron"], [{ d2: 1, p: 1 }, 2e7, 1, "dp"],
    [{ he3: 2 }, 1e8, 1, "he3he3"], [{ p: 1, e: 1 }, 2000, 1, "hatom"],
    [{ he4: 1, e: 2 }, 2000, 1, "heatom"], [{ H: 2 }, 300, 1, "h2"],
  ];
  for (const [bench, T, P, id] of steps) assert.equal(go(bench, T, P).reaction.id, id);
});

test("water needs a spark or heat", () => {
  const mix = { H2: 2, O2: 1 };
  assert.equal(go(mix, 300).why, "spark");
  assert.deepEqual(go(mix, 300, 1, true).bench, { H2O: 2 });
  assert.equal(go(mix, 1000).ok, true);
  assert.equal(go(mix, 5000).why, "hot");
});

test("protons need a star", () => {
  assert.equal(go({ p: 2 }, 1.5e7, 1).why, "pressure");
  assert.equal(go({ p: 2 }, 1.5e7, 1e11).reaction.id, "pp");
  assert.equal(go({ p: 2 }, 300).why, "cold");
});

test("leftovers stay on the bench", () => {
  assert.deepEqual(go({ p: 2, n: 1 }, 1e8).bench, { p: 1, d2: 1, gamma: 1 });
});

test("decay follows the half-life", () => {
  const n = { n: 1 };
  assert.deepEqual(Engine.wait(DATA, n, 610, () => 0.49).bench, { p: 1, e: 1, anu: 1 });
  assert.deepEqual(Engine.wait(DATA, n, 610, () => 0.51).bench, { n: 1 });
  assert.deepEqual(Engine.wait(DATA, { p: 1 }, 1e12).bench, { p: 1 });
});

test("sweet spot scores higher than the edge", () => {
  const r = DATA.reactions.find((x) => x.id === "deuteron");
  assert.equal(Engine.quality(r, 1e8), 1);
  assert.ok(Engine.quality(r, 9.9e8) < 0.4);
});

// ---- Rules worked out from the isotope table ----
const item = (id) => DATA.items[id];
const charge = (o) => Object.entries(o).reduce((a, [k, n]) => a + item(k).q * n, 0);
const baryon = (o) => Object.entries(o).reduce((a, [k, n]) => a + item(k).B * n, 0);
const lepton = (o) => Object.entries(o).reduce((a, [k, n]) => a + item(k).L * n, 0);
const whole = (r) => ({ ...r.outputs, ...Object.fromEntries(r.emits.map((e) => [e, 1])) });
const sum = (a, b) => { const o = { ...a }; for (const [k, n] of Object.entries(b)) o[k] = (o[k] || 0) + n; return o; };

test("every decay of every isotope conserves charge, baryon and lepton number", () => {
  let n = 0;
  for (const row of DATA.nuclides) {
    const id = Engine.nid(DATA, row[0], row[1]);
    for (const r of Engine.decays(DATA, id)) {
      const out = {};
      for (const [k, c] of Object.entries(r.outputs)) out[k] = c;
      for (const e of r.emits) out[e] = (out[e] || 0) + 1;
      assert.equal(charge(r.inputs), charge(out), r.id);
      assert.equal(baryon(r.inputs), baryon(out), r.id);
      assert.ok(Math.abs(lepton(r.inputs) - lepton(out)) < 1e-9, `${r.id} lepton`);
      assert.ok(r.Q > 0, r.id);
      n++;
    }
  }
  assert.ok(n > 3000, `only ${n} decays`);
});

test("captures conserve charge and baryon number, and release the energy the table says", () => {
  const stable = DATA.nuclides.filter((r) => !r[3]).map((r) => Engine.nid(DATA, r[0], r[1]));
  let n = 0;
  for (const a of stable) for (const b of ["n", "p", "he4", "12C"]) {
    const r = Engine.capture(DATA, a, b);
    if (!r) continue;
    assert.equal(charge(r.inputs), charge(whole(r)), r.id);
    assert.equal(baryon(r.inputs), baryon(r.outputs), r.id);
    n++;
  }
  assert.ok(n > 300, `only ${n} captures`);
  assert.equal(Engine.capture(DATA, "n", "56Fe").energy, "7.646 MeV");
});

test("atoms form from a nucleus and its electrons", () => {
  assert.equal(go({ "56Fe": 1, e: 26 }, 300).reaction.outputs.Fe, 1);
  assert.match(go({ "56Fe": 1, e: 5 }, 300).text, /26 electrons/);
  assert.equal(go({ "56Fe": 1, e: 26 }, 1e6).why, "hot");
});

test("stars build carbon, and the iron wall is real", () => {
  assert.equal(go({ he4: 3 }, 2e8, 1e13).reaction.outputs["12C"], 1);
  assert.equal(go({ he4: 3 }, 2e8, 1).why, "pressure");
  assert.equal(go({ he4: 1, "12C": 1 }, 3e8).reaction.outputs["16O"], 1);
  assert.equal(go({ "56Fe": 2 }, 5e10).why, "endo");
  assert.equal(go({ "56Fe": 2 }, 5e10).wall, true);
  assert.equal(go({ he4: 2 }, 5e8).wall, false);
  assert.equal(go({ "56Fe": 1, n: 1 }, 300).reaction.outputs["57Fe"], 1);
});

test("a pair with no bound result is explained", () => {
  assert.match(go({ he4: 1, p: 1 }, 1e9).text, /3 protons and 2 neutrons/);
});

test("isotopes decay by the mode and share the table gives", () => {
  assert.deepEqual(Engine.wait(DATA, { "14C": 1 }, 5730 * 31556926, () => 0.1).bench, { "14N": 1, e: 1, anu: 1 });
  assert.deepEqual(Engine.wait(DATA, { "238U": 1 }, 4.468e9 * 31556926, () => 0.1).bench, { "234Th": 1, he4: 1 });
  assert.deepEqual(Engine.wait(DATA, { "56Fe": 1 }, 1e30).bench, { "56Fe": 1 });
  // Electron capture needs an electron on the bench.
  assert.deepEqual(Engine.wait(DATA, { "7Be": 1 }, 1e9, () => 0.1).bench, { "7Be": 1 });
  assert.deepEqual(Engine.wait(DATA, { "7Be": 1, e: 1 }, 1e9, () => 0.1).bench, { "7Li": 1, nu: 1 });
});

test("waiting says when a capture is held up for want of an electron", () => {
  const starved = (bench, roll) => Engine.wait(DATA, bench, 31556926, () => roll).survived[0].needsElectron;
  assert.equal(starved({ "7Be": 1 }, 0.1), true);
  assert.equal(starved({ "7Be": 1 }, 0.999), true); // it can only capture, so luck makes no difference
  assert.equal(starved({ "7Be": 1, e: 1 }, 0.999), false);
  assert.equal(starved({ "14C": 1 }, 0.999), false); // no electron wanted
});

test("loose particles alone are not mistaken for quarks", () => {
  assert.match(go({ gamma: 1 }, 300).text, /do nothing/);
});

test("a wait far longer than the half-life shows nothing", () => {
  const year = 31556926, th = { "234Th": 1 }; // half-life 24 days
  assert.equal(Engine.wait(DATA, th, year, () => 0).decayed.length, 1);
  const long = Engine.wait(DATA, th, 100 * year, () => 0);
  assert.deepEqual(long.bench, th);
  assert.equal(long.tooLong[0].id, "234Th");
  // Very short-lived nuclei can always be waited on for a minute.
  assert.equal(Engine.wait(DATA, { "259Fm": 1 }, 60, () => 0).tooLong.length, 0);
});

// The waits on offer must leave no gap: every half-life from a minute to a billion years needs one
// that is at least as long, and not too long.
test("the menu has a fitting wait for every half-life", () => {
  const page = require("fs").readFileSync(__dirname + "/../src/page.html", "utf8");
  const spans = [...page.split('id="span"')[1].split("</select>")[0].matchAll(/value="([^"]+)"/g)].map((m) => +m[1]);
  for (const row of DATA.nuclides) {
    const [r] = Engine.decays(DATA, Engine.nid(DATA, row[0], row[1]));
    if (!r || r.wait < 60 || r.wait > spans.at(-1)) continue;
    const fit = spans.find((s) => s >= r.wait);
    assert.ok(fit <= 1000 * r.wait, r.id);
  }
});

test("search finds names, symbols and elements", () => {
  const m = (id, q) => Engine.matches(item(id), q);
  assert.ok(m("56Fe", "iron") && m("56Fe", "fe") && m("56Fe", "56fe") && !m("56Fe", "gold"));
  assert.ok(m("H2O", "water") && m("H2O", "h2o"));
});

test("chemistry needs its catalysts, current and light", () => {
  const c = (id) => DATA.hand[id];
  assert.equal(go({ N2: 1, H2: 3 }, 750, 100).why, "catalyst");
  assert.deepEqual(go({ N2: 1, H2: 3, Fe: 1 }, 750, 100).bench, { NH3: 2, Fe: 1 });
  assert.equal(go({ Al2O3: 2 }, 1300).why, "elec");
  assert.deepEqual(go({ Al2O3: 2 }, 1300, 1, false, { elec: true }).bench, { Al: 4, O2: 3 });
  assert.equal(go({ CO2: 6, H2O: 6, chlorophyll: 1 }, 295).why, "light");
  assert.equal(go({ C: 1, O2: 1 }, 300).why, "spark");
  assert.deepEqual(go({ C: 1, O2: 1 }, 300, 1, true).bench, { CO2: 1 });
  assert.ok(c("mk|NH3"));
});

test("old saves still find their reactions", () => {
  assert.equal(Engine.reactionById(DATA, "ndecay").id, "decay|n|B-");
  assert.equal(Engine.reactionById(DATA, "tdecay").id, "decay|t|B-");
  assert.equal(Engine.reactionById(DATA, "deuteron").id, "deuteron");
  assert.equal(Engine.reactionById(DATA, "nonsense|x|y"), null);
});

// Walk outward from quarks, ignoring temperatures, to see what a player could ever make.
test("everything in the collection can be reached", () => {
  const have = new Set(["u", "d", "e"]);
  const nuclei = new Set();      // Z*1000+A
  const pairs = [];
  let done = 0;
  const addNucleus = (id) => {
    const [Z, A] = item(id).nuc;
    const k = Z * 1000 + A;
    if (nuclei.has(k)) return;
    nuclei.add(k);
    for (const other of nuclei) pairs.push([other, k]);
  };
  const keyToId = (k) => Engine.nid(DATA, Math.floor(k / 1000), k % 1000);
  const give = (id) => { if (have.has(id)) return false; have.add(id); if (item(id).nuc) addNucleus(id); return true; };
  const hands = DATA.reactions;
  for (let changed = true; changed;) {
    changed = false;
    for (const r of hands) {
      if (!Object.keys(r.inputs).every((i) => have.has(i)) || (r.cat || []).some((i) => !have.has(i))) continue;
      for (const o of [...Object.keys(r.outputs), ...r.emits]) changed = give(o) || changed;
    }
    for (const g of Object.keys(DATA.items)) if (item(g).gift && have.has(item(g).gift)) changed = give(g) || changed;
    for (; done < pairs.length; done++) {
      const [ka, kb] = pairs[done];
      const [a, b] = [keyToId(ka), keyToId(kb)];
      const r = Engine.capture(DATA, a, b);
      if (r && !r.endo) for (const o of [...Object.keys(r.outputs), ...r.emits]) changed = give(o) || changed;
    }
    for (const k of [...nuclei]) {
      for (const d of Engine.decays(DATA, keyToId(k))) for (const o of [...Object.keys(d.outputs), ...d.emits]) changed = give(o) || changed;
      const r = Engine.atom(DATA, keyToId(k));
      if (r) changed = give(Object.keys(r.outputs)[0]) || changed;
    }
  }
  const curated = Object.keys(DATA.items).filter((k) => item(k).shelf && !item(k).nuc && !item(k).gift);
  const missing = curated.filter((k) => !have.has(k));
  const gone = DATA.sym.filter((s) => !have.has(s));
  console.log(`reachable: ${nuclei.size} of ${DATA.nuclides.length} nuclei; missing elements: ${gone.join(" ")}; missing items: ${missing.join(" ")}`);
  assert.deepEqual(missing.filter((k) => !gone.includes(k)), []);
  assert.ok(nuclei.size > 2000);
  assert.ok(have.has("238U") && have.has("197Au") && have.has("12C"));
});

test("deuteron + deuteron splits between helium-3 + neutron and tritium + proton", () => {
  const seen = new Set();
  for (const roll of [0.1, 0.9]) {
    const out = Engine.react(DATA, { d2: 2 }, { T: 2e8, P: 1 }, () => roll);
    assert.ok(out.ok);
    seen.add(Object.keys(out.bench).sort().join());
    assert.ok(out.reaction.chosen);
  }
  assert.deepEqual([...seen].sort(), ["he3,n", "p,t"]);
  const counts = { a: 0, b: 0 };
  for (let i = 0; i < 2000; i++) counts[Engine.react(DATA, { d2: 2 }, { T: 2e8, P: 1 }).bench.he3 ? "a" : "b"]++;
  assert.ok(Math.abs(counts.a - 1000) < 150, JSON.stringify(counts));
});

test("hints lead a new player to quarks, then deepen, then move on once it is found", () => {
  const have = new Set(["u", "d", "e"]);
  const h1 = Engine.hint(DATA, have, [], 1), h3 = Engine.hint(DATA, have, [], 3);
  assert.equal(h1.id, h3.id);
  assert.match(h1.text, /nuclear/);
  assert.match(Engine.hint(DATA, have, [], 2).text, /Up quark/);
  assert.match(h3.text, /K/);
  const next = Engine.hint(DATA, new Set(["u", "d", "e", "p", "n"]), ["p", "n"], 1);
  assert.notEqual(next.id, h1.id);
  assert.equal(Engine.hint(DATA, new Set(["u"]), [], 1), null);
});

test("hints fall back to the isotope table once written recipes are used up", () => {
  const written = new Set(DATA.reactions.flatMap((r) => Object.keys(r.outputs)));
  const found = [...written].filter((i) => DATA.items[i].shelf);
  const have = new Set(["u", "d", "e", ...found]);
  const h = Engine.hint(DATA, have, found, 3);
  assert.ok(h, "should still have a suggestion");
  assert.ok(/^(cap|decay|atom)\|/.test(h.id), h.id);
  const d = Engine.hint(DATA, new Set(["u", "d", "e", "n", "p", "d2", "t", "he3", "he4", "H", "H2", "O2", "H2O", "12C"]), ["n", "p", "d2", "t", "he3", "he4", "H", "H2", "O2", "H2O", "12C"], 2);
  assert.ok(d && d.text.length > 10);
});

test("a filling hint goes back for a missing isotope, waiting before anything else", () => {
  const found = ["p", "n", "d2", "t", "he3", "he4", "H", "He", "36Cl", "Cl"];
  const have = new Set(["u", "d", "e", ...found]);
  const ahead = Engine.hint(DATA, have, found, 2), back = Engine.hint(DATA, have, found, 2, "fill");
  assert.equal(ahead.side, "forward");
  assert.equal(back.side, "fill");
  assert.match(back.text, /^Filling a gap/);
  // Neutron plus chlorine-36 makes the stable chlorine-37, the easiest gap here.
  assert.equal(back.id, "cap|n|36Cl");
  // With calcium met, just waiting on potassium-40 comes before any capture.
  assert.equal(Engine.hint(DATA, new Set([...have, "40K", "Ca", "44Ca"]), [...found, "40K", "Ca", "44Ca"], 1, "fill").id, "decay|40K|B-");
});

test("a filling hint answers when there is nothing ahead, and the other way round", () => {
  assert.equal(Engine.hint(DATA, new Set(["u", "d", "e"]), [], 1, "fill").side, "forward");
});

test("a two-outcome reaction teaches both products on first discovery", () => {
  assert.equal(DATA.hand.dd.branches.flatMap((b) => Object.keys(b.outputs)).sort().join(), "he3,n,p,t");
});

test("nearby describes what is within reach without naming it", () => {
  const n = Engine.nearby(DATA, new Set(["u", "d", "e"]), []);
  assert.ok(n.count >= 1);
  assert.match(n.text, /within reach/);
  assert.match(n.text, /newborn universe/);
  assert.doesNotMatch(n.text, /Proton/);
  assert.equal(Engine.nearby(DATA, new Set(["u"]), []).count, 0);
});

test("hints aim for the lowest element not yet reached, ahead of carbon chemistry", () => {
  const found = ["p", "n", "d2", "t", "he3", "he4", "12C", "H", "He", "C", "H2"];
  const have = new Set(["u", "d", "e", ...found]);
  const known = [...found];
  const made = [];
  for (let i = 0; i < 6; i++) {
    const h = Engine.hint(DATA, have, known, 1);
    const r = Engine.reactionById(DATA, h.id);
    for (const o of Object.keys(r.outputs)) if (!have.has(o)) { have.add(o); known.push(o); made.push(o); }
  }
  assert.ok(made.some((o) => /Li$/.test(o)), made.join());
  assert.ok(!made.some((o) => ["methane", "CO2", "CO"].includes(o)), made.join());
});

test("hazardous gases can be made and carry a warning", () => {
  const made = (inputs) => DATA.reactions.some((r) => inputs in r.outputs);
  for (const id of ["Cl2", "F2", "O3", "SO2", "H2S", "NO", "NO2", "CO"]) {
    assert.ok(made(id), `${id} has a recipe`);
    assert.ok(DATA.items[id].hazard, `${id} has a warning`);
  }
});

test("atoms carry their atomic number and weight", () => {
  const atom = (s) => [DATA.items[s].Z, DATA.items[s].weight];
  assert.deepStrictEqual(atom("H"), [1, "1.008"]);
  assert.deepStrictEqual(atom("C"), [6, "12.01"]);
  assert.deepStrictEqual(atom("Cl"), [17, "35.45"]);
  assert.deepStrictEqual(atom("Tc"), [43, "[97]"]);
});

test("every seal can be earned and has a unique id", () => {
  assert.strictEqual(new Set(DATA.badges.map((b) => b.id)).size, DATA.badges.length);
  for (const b of DATA.badges) {
    for (const id of b.items || (b.item ? [b.item] : [])) assert.ok(DATA.items[id], `${b.id}: ${id} exists`);
    if (b.kind) {
      const most = Object.values(DATA.items).filter((i) => i.shelf === b.kind && !i.gift).length;
      assert.ok(b.tier <= most, `${b.id}: needs ${b.tier} of ${most}`);
    }
  }
});

test("glucose turns to fructose when warm, and the two make table sugar", () => {
  const made = (bench, T) => go({ enzyme: 1, ...bench }, T).bench;
  assert.ok(made({ glucose: 1 }, 340).fructose);
  assert.ok(made({ glucose: 1 }, 300).C3H6O3);
  assert.ok(made({ glucose: 1, fructose: 1 }, 300).C12H22O11);
});

test("carbon makes monoxide only when oxygen is short", () => {
  const burn = (C, O2, T = 1500) => Engine.react(DATA, { C, O2 }, { T, P: 1 }).bench;
  assert.deepStrictEqual(burn(2, 1), { CO: 2 });
  assert.deepStrictEqual(burn(1, 1), { CO2: 1 });
  assert.deepStrictEqual(burn(2, 2), { C: 1, O2: 1, CO2: 1 });
  assert.strictEqual(burn(2, 2, 2800).CO, 2); // too hot for the dioxide to hold together
});

test("beta-plus splits into positron and capture", () => {
  const branches = (id) => Object.fromEntries(Engine.decays(DATA, id).map((r) => [r.id.split("|")[2], r]));
  // Potassium-40 almost always captures; a positron is about one in ten thousand of that branch.
  const k = branches("40K");
  assert.ok(k["B+"].share < 0.002 && k.EC.share > 10.7);
  assert.equal(k["B+"].energy, "0.482 MeV");
  assert.equal(k.EC.energy, "1.504 MeV");
  // Sodium-22's split is measured.
  const na = branches("22Na");
  assert.ok(Math.abs(na["B+"].share - 90.57) < 0.01);
  assert.equal(na["B+"].energy, "1.821 MeV");
  assert.equal(na.EC.inputs.e, 1);
  // With no electron on the bench, a capture cannot happen and positrons do not take its place.
  const out = Engine.wait(DATA, { "40K": 1 }, 1e18, () => 0.95);
  assert.deepEqual(out.bench, { "40K": 1 });
});

test("unmeasured beta-plus splits follow the curve", () => {
  const positronShare = (id) => {
    const of = Object.fromEntries(Engine.decays(DATA, id).map((r) => [r.id.split("|")[2], r.share]));
    return (of["B+"] || 0) / ((of["B+"] || 0) + (of.EC || 0));
  };
  assert.ok(positronShare("11C") > 0.95); // real: 99.8%
  assert.ok(positronShare("18F") > 0.85); // real: 97%
  assert.ok(positronShare("65Zn") < 0.1); // real: 1.4%
});

test("heavy nuclei split in two, keeping every proton and neutron", () => {
  const splits = Engine.decays(DATA, "252Cf").filter((r) => r.fission);
  assert.equal(splits.length, 4);
  assert.ok(Math.abs(splits.reduce((a, r) => a + r.share, 0) - 3.1) < 0.1);
  for (const r of splits) assert.ok(r.Q > 150000 && r.Q < 260000, `${r.id} ${r.Q}`);
  assert.ok(Engine.decays(DATA, "259Fm").every((r) => r.fission));
  const out = Engine.wait(DATA, { "259Fm": 1 }, 60, () => 0);
  assert.equal(out.decayed.length, 1);
  assert.ok(out.bench.n >= 2);
});

test("a rare way of decaying stays rare when it is the only one played", () => {
  const [alpha] = Engine.decays(DATA, "244Bk").filter((r) => !r.fission);
  assert.ok(alpha.wait > alpha.half_life * 1000);
  assert.equal(Engine.wait(DATA, { "244Bk": 1 }, alpha.half_life, () => 0.01).decayed.length, 0);
});

test("a radioactive nucleus with no playable decay is reported as stuck", () => {
  assert.deepEqual(Engine.wait(DATA, { "49Ni": 1 }, 1e9).stuck, ["49Ni"]);
});

test("double beta decay is possible but all but never happens", () => {
  const [r] = Engine.decays(DATA, "128Te");
  assert.ok(r.double);
  assert.deepEqual(r.outputs, { "128Xe": 1 });
  assert.match(r.note, /longer than the age of the universe/);
  const long = Engine.wait(DATA, { "128Te": 1 }, 3.1556926e16, () => 1e-12);
  assert.equal(long.decayed.length, 0);
  assert.ok(long.survived[0].chance > 0);
  assert.equal(Engine.wait(DATA, { "128Te": 1 }, 3.1556926e16, () => 0).decayed.length, 1);
});

test("every recipe's window has a stop on the dials", () => {
  const page = require("node:fs").readFileSync(require("node:path").join(__dirname, "../src/page.html"), "utf8");
  for (const [dial, lo, hi] of [["temp", "tmin", "tmax"], ["press", "pmin", "pmax"]]) {
    const [, min, max, step] = page.match(new RegExp(`id="${dial}" min="([^"]+)" max="([^"]+)" step="([^"]+)"`));
    const stops = [];
    for (let i = 0; +min + i * step <= +max + 1e-9; i++) stops.push(10 ** (+min + i * step));
    for (const r of DATA.reactions) {
      if (r[lo] && r[hi] && r[lo] >= r[hi]) continue; // deliberately impossible
      assert.ok(stops.some((v) => !(v < r[lo]) && !(v > r[hi])), `${r.id}: no ${dial} stop`);
    }
  }
});
