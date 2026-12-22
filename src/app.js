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
  }

  const shelfIds = () => [...STARTERS, ...save.found, ...(save.found.includes("H2") ? ["O2"] : [])];

  function chip(id, count, onClick, label) {
    const b = el("button", "chip " + (DATA.items[id].shelf || "elementary"));
    b.type = "button";
    b.append(el("b", null, sym(id)), el("span", null, count > 1 ? `${DATA.items[id].name} \u00d7${count}` : DATA.items[id].name));
    b.setAttribute("aria-label", label);
    b.onclick = onClick;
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
    return (id, known = true) =>
      (!state.kind || kindOf(id) === state.kind) &&
      // Searching never reveals something not yet discovered.
      (!state.query.trim() || (known && Engine.matches(DATA.items[id], state.query)));
  }
  const inShelf = makeFilter($("#shelffilter"), KINDS.map(([k]) => k), "Search ingredients", () => renderShelf());
  const inThings = makeFilter($("#thingsfilter"), DISCOVERABLE.map(kindOf), "Search discoveries", () => renderCollection());
  const orEmpty = (nodes) => (nodes.length ? nodes : [el("p", "empty", "Nothing matches.")]);

  function renderShelf() {
    $("#shelf").replaceChildren(...orEmpty(shelfIds().filter((id) => inShelf(id)).map((id) =>
      chip(id, 1, () => {
        const total = Object.values(bench).reduce((a, b) => a + b, 0);
        if (total < 12) bench[id] = (bench[id] || 0) + 1;
        render();
      }, `Add ${DATA.items[id].name}`))));
  }

  function render() {
    $("#bench").replaceChildren(...Object.entries(bench).map(([id, n]) =>
      chip(id, n, () => { if (!--bench[id]) delete bench[id]; render(); }, `Remove one ${DATA.items[id].name}`)));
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
      report(made, out.reaction.note, { ok: true, reaction: out.reaction, quality: out.quality, news: record(out.reaction) });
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
      let news = [];
      for (const r of out.decayed) news = news.concat(record(r, [r.id === "ndecay" ? "gone" : "patient"]));
      const r = out.decayed[0];
      report("Something decayed", r.note, { ok: true, reaction: r, news });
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

  dials();
  render();
})();
