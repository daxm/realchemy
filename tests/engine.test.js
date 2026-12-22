const test = require("node:test");
const assert = require("node:assert");
const Engine = require("../src/engine.js");
const DATA = require("../data/data.json");

const go = (bench, T, P = 1, spark = false) => Engine.react(DATA, bench, { T, P, spark });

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
  assert.deepEqual(go({ p: 2, n: 1 }, 1e8).bench, { p: 1, d2: 1 });
});

test("decay follows the half-life", () => {
  const n = { n: 1 };
  assert.deepEqual(Engine.wait(DATA, n, 610, () => 0.49).bench, { p: 1 });
  assert.deepEqual(Engine.wait(DATA, n, 610, () => 0.51).bench, { n: 1 });
  assert.deepEqual(Engine.wait(DATA, { p: 1 }, 1e12).bench, { p: 1 });
});

test("sweet spot scores higher than the edge", () => {
  const r = DATA.reactions.find((x) => x.id === "deuteron");
  assert.equal(Engine.quality(r, 1e8), 1);
  assert.ok(Engine.quality(r, 9.9e8) < 0.4);
});
