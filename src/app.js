(() => {
  const DATA = Engine.expand(window.REALCHEMY_DATA);
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const KEY = "realchemy-save-v1";
  const STARTERS = ["u", "d", "e"];
  const DISCOVERABLE = Object.keys(DATA.items).filter((k) => DATA.items[k].shelf && !DATA.items[k].gift);
  const DISC = new Set(DISCOVERABLE);
  const GIFTS = Object.keys(DATA.items).filter((k) => DATA.items[k].gift);
  const BONUS = Object.keys(DATA.items).filter((k) => DATA.items[k].bonus);
  const isNucleus = (id) => !!DATA.items[id].nuc;
  // A proton is also the nucleus of hydrogen-1, so it is listed twice: under Particles and under Nuclei.
  // The second listing is for show only. It is the same ingredient, and is never saved or reacted with.
  const H1 = "p:nucleus";
  DATA.items[H1] = { ...DATA.items.p, symbol: "\u00b9H", name: "Hydrogen-1", shelf: "nucleus",
    blurb: "One proton and nothing else: the simplest nucleus there is. It is the very same thing as the proton under Particles." };
  const real = (id) => (id === H1 ? "p" : id);

  const fresh = () => ({ found: [], badges: [], done: [], sandbox: false, gifts: false, folded: [] });
  const clean = (s) => ({
    found: (s.found || []).filter((k) => DISC.has(k)),
    badges: (s.badges || []).filter((k) => DATA.badges.some((b) => b.id === k)),
    // reactionById also translates the names older saves used.
    done: [...new Set((s.done || []).map((k) => Engine.reactionById(DATA, k)?.id).filter(Boolean))],
    sandbox: !!s.sandbox,
    gifts: !!s.gifts,
    folded: (s.folded || []).filter((k) => typeof k === "string"),
  });
  let save = fresh();
  try { save = clean(JSON.parse(localStorage.getItem(KEY)) || {}); } catch (_) {}
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (_) {} };

  let bench = {};
  const TOGGLES = { spark: "Spark", elec: "Current", light: "Light" };
  const on = { spark: false, elec: false, light: false };
  const sym = (id) => DATA.items[id].symbol;
  const equation = (r) => {
    const side = (o, extra = []) =>
      [...Object.entries(o).map(([k, n]) => (n > 1 ? `${n} ` : "") + sym(k)), ...extra.map(sym)].join(" + ");
    const arrow = (o, extra) => `${side(r.inputs)} \u2192 ${side(o, extra)}`;
    return r.branches
      ? r.branches.map((b) => `${arrow(b.outputs, b.emits)}  (${Math.round(b.share * 100)}%)`).join("\n or ")
      : arrow(r.outputs, r.emits);
  };

  // Dials are logarithmic: the slider holds the exponent.
  // A typed value is kept exactly, until the slider or a button moves.
  const typed = {};
  const T = () => typed.temp ?? Math.pow(10, +$("#temp").value);
  const P = () => typed.press ?? Math.pow(10, +$("#press").value);
  const near = (v, marks) => marks.reduce((a, m) => (v >= m[0] * 0.7 ? m : a), marks[0])[1];
  const T_MARKS = [[10, "deep space"], [300, "room"], [1500, "flame"], [5800, "Sun's surface"],
    [1.5e7, "Sun's core"], [1.5e8, "fusion reactor"], [8e8, "a few minutes after the Big Bang"],
    [1e11, "first second"], [3e12, "quark soup"]];
  const P_MARKS = [[1e-10, "hard vacuum"], [1e-4, "thin gas"], [1, "air"], [1e3, "ocean trench"],
    [1e7, "giant planet's core"], [1e11, "star's core"], [1e13, "red giant's core"], [1e17, "dying giant's core"], [1e25, "supernova"]];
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
    const lit = Object.keys(TOGGLES).filter((k) => on[k]).map((k) => TOGGLES[k].toLowerCase());
    $("#condsum").textContent = [Engine.fmtT(T()), fmtP(P()), ...lit].join(", ");
  }

  const ownIds = () => save.sandbox
    ? [...STARTERS, ...DISCOVERABLE, ...GIFTS]
    : [...new Set([...STARTERS, ...save.found, ...GIFTS.filter((g) => save.found.includes(DATA.items[g].gift)),
      ...(save.gifts ? BONUS.filter((g) => save.found.includes(DATA.items[g].bonus)) : [])])];
  const shelfIds = () => { const ids = ownIds(); return ids.includes("p") ? [...ids, H1] : ids; };

  // Reactions the player has actually done that produce this item.
  const done = () => save.done.map((id) => Engine.reactionById(DATA, id)).filter(Boolean);
  const howMade = (id) => done().filter((r) => (r.branches || [r]).some((b) => id in b.outputs));
  const energyText = (r) => (r.branches
    ? `Energy released: ${r.branches.map((b) => `${b.energy} (${Math.round(b.share * 100)}%)`).join(" or ")}. `
    : r.energy ? `Energy released: ${r.energy}. ` : "");
  function explain(id) {
    return howMade(id).flatMap((r) => {
      const d = el("details");
      d.append(el("summary", null, "Equation and source"), el("p", "eq", equation(r)),
        el("p", "src", `${energyText(r)}${r.source}`));
      // Compounds and materials use one sentence for both; the pop-up already shows it.
      return r.note === DATA.items[id].blurb ? [d] : [el("p", null, r.note), d];
    });
  }

  // Warnings: written ones from the data, plus radioactivity worked out from the isotope table.
  // Elements with no stable isotope (bismuth is so nearly stable that it is left out).
  const radioElement = (id) => {
    const z = DATA.sym.indexOf(id) + 1;
    return z === 43 || z === 61 || z >= 84;
  };
  function radiation(id) {
    const item = DATA.items[id];
    if (item.shelf === "atom") {
      return radioElement(id) ? "Radioactive: every form of this element breaks down, giving off radiation." : null;
    }
    const half = item.nuc ? Engine.halfLife(DATA, id) : 0;
    if (!half) return null;
    return half > 1e17
      ? `Very weakly radioactive. Half-life: ${Engine.fmtSpan(half)}.${Engine.ageNote(half)}`
      : `Radioactive. Half-life: ${Engine.fmtSpan(half)}. Strong sources are dangerous to be near.`;
  }
  const warnings = (id) => [DATA.items[id].hazard, radiation(id)].filter(Boolean)
    .map((text) => el("p", "hazard", `\u26a0 ${text}`));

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
    box.replaceChildren(title, chip(id, 1, null, item.name), el("p", null, item.blurb), ...warnings(id), ...explain(id), done);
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

  // Particles keep their round shape, the proton included.
  const protons = (id) => DATA.items[id].Z || (kindOf(id) === "nucleus" ? DATA.items[id].nuc[0] : 0);
  function chip(id, count, onClick, label) {
    const b = el("button", "chip " + (DATA.items[id].shelf || "elementary"));
    b.type = "button";
    b.append(el("b", null, sym(id)), el("span", null, count > 1 ? `${DATA.items[id].name} \u00d7${count}` : DATA.items[id].name));
    // Atoms and nuclei are drawn like periodic table tiles: proton count in the corner, weight underneath.
    const z = protons(id);
    if (z) {
      b.classList.add("tile");
      b.prepend(el("small", "z", z));
      if (DATA.items[id].weight) b.append(el("small", "weight", DATA.items[id].weight));
    }
    b.setAttribute("aria-label", label);
    if (onClick) holdable(b, () => about(id), onClick);
    return b;
  }

  // A search box and kind buttons for one list. Each list keeps its own settings.
  const KINDS = [["", "All"], ["elementary", "Elementary"], ["particle", "Particles"],
    ["nucleus", "Nuclei"], ["atom", "Atoms"], ["molecule", "Molecules"], ["material", "Materials"]];
  const kindOf = (id) => DATA.items[id].shelf || "elementary";
  const STEP = 120;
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
    matcher.state = state;
    matcher.reset = () => { input.value = state.query = ""; buttons[0].onclick(); };
    return matcher;
  }
  const inShelf = makeFilter($("#shelffilter"), KINDS.map(([k]) => k), "Search ingredients", () => renderShelf());
  const inThings = makeFilter($("#thingsfilter"), DISCOVERABLE.map(kindOf), "Search discoveries", () => renderCollection());
  const orEmpty = (nodes) => (nodes.length ? nodes : [el("p", "empty", "Nothing matches.")]);
  // Simplest first: quarks and electrons, then particles, nuclei, atoms, molecules, materials.
  // Inside a group, nuclei and atoms run in the order of the periodic table; the rest keep the order they were found in.
  // Each group: its kind, its heading, and the hint behind its "i" button.
  const GROUPS = [
    ["elementary", "Elementary", "You start with these. Nothing makes them; they make everything else."],
    ["particle", "Particles", "Quarks cooling from enormous heat lock together in threes. Others fly out of nuclear reactions and decays."],
    ["nucleus", "Nuclei", "Protons, neutrons and nuclei join in great heat (neutrons join at any temperature). Unstable ones change if you wait."],
    ["atom", "Atoms", "A nucleus, as many electrons as it has protons (the number in its top corner), and gentle heat."],
    ["molecule", "Molecules", "Atoms join in the right numbers. Some need flame heat, a spark, electricity or light."],
    ["material", "Materials", "Mix atoms and molecules, often hot enough to melt them. Some need living helpers."],
  ];
  // Hints left open, per list. Not saved: each visit starts tidy.
  const openHints = new Set();
  const rank = (id) => GROUPS.findIndex(([k]) => k === kindOf(id));
  const place = (id) => {
    const it = DATA.items[id];
    return it.nuc ? it.nuc[0] * 1000 + it.nuc[1] : DATA.sym.indexOf(id) + 1;
  };
  const byComplexity = (ids) => ids.map((id, i) => [id, i]).sort((a, b) => {
    const [x, y] = [rank(a[0]), rank(b[0])];
    if (x !== y) return x - y;
    return (GROUPS[x][0] === "nucleus" || GROUPS[x][0] === "atom") ? place(a[0]) - place(b[0]) : a[1] - b[1];
  }).map(([id]) => id);

  // Everything there is to get, and how much of it the player really has. Sandbox loans and free gifts
  // of flasks don't count as found, so the score only moves when something is made or unlocked.
  const EVERY = [...new Set([...STARTERS, ...DISCOVERABLE, ...GIFTS, H1])];
  function tally(kind) {
    const have = new Set([...STARTERS, ...save.found, ...GIFTS.filter((g) => save.found.includes(DATA.items[g].gift))]);
    const all = EVERY.filter((id) => kindOf(id) === kind);
    return `${all.filter((id) => have.has(real(id))).length}/${all.length}`;
  }
  // Sandbox opens everything to look at, but the score still says how much was really made.
  const headTally = (kind) => (save.sandbox && kind !== "elementary" ? `${tally(kind)} \u00b7 all open` : tally(kind));

  // Each category scrolls inside its own box, filling in more as the reader nears the bottom.
  // Where each box was left is remembered, because every tap redraws the lists.
  const boxes = new Map();
  function scrollBox(key, ids, make) {
    const state = boxes.get(key) || { top: 0, count: STEP };
    boxes.set(key, state);
    // Something about to fly in has to be there to land on.
    const last = ids.reduce((m, id, i) => (arriving.has(id) ? i : m), -1);
    state.count = Math.max(state.count, last + 1);
    const box = el("div", "groupbox");
    box.append(...ids.slice(0, state.count).map(make));
    box.onscroll = () => {
      state.top = box.scrollTop;
      if (state.count >= ids.length || box.scrollTop + box.clientHeight < box.scrollHeight - 200) return;
      box.append(...ids.slice(state.count, state.count + STEP).map(make));
      state.count += STEP;
    };
    // The box can only be scrolled once it is on the page.
    queueMicrotask(() => {
      box.scrollTop = state.top;
      box.classList.toggle("scrolls", box.scrollHeight > box.clientHeight); // shades the bottom edge
    });
    return box;
  }

  // With no kind chosen and nothing typed, a heading starts each group, and tapping it folds the group away.
  function paged(ids, filter, redraw, make) {
    ids = byComplexity(ids);
    const grouped = !filter.state.kind && !filter.state.query.trim();
    const nodes = [];
    if (grouped) {
      for (const [k, name, how] of GROUPS) {
        const folded = save.folded.includes(k);
        const items = ids.filter((id) => kindOf(id) === k);
        const head = el("button", "group", `${name} \u00b7 ${headTally(k)}`);
        head.type = "button";
        head.setAttribute("aria-expanded", !folded);
        head.onclick = () => {
          save.folded = folded ? save.folded.filter((f) => f !== k) : [...save.folded, k];
          persist();
          renderShelf();
          renderCollection();
        };
        const key = `${redraw.name} ${k}`;
        const info = el("button", "info", "i");
        info.type = "button";
        info.setAttribute("aria-label", `How ${name.toLowerCase()} are made`);
        info.setAttribute("aria-expanded", openHints.has(key));
        info.onclick = () => {
          if (!openHints.delete(key)) openHints.add(key);
          redraw();
        };
        const row = el("div", "grouphead");
        row.append(head, info);
        if (openHints.has(key)) row.append(el("p", "how", how));
        nodes.push(row);
        if (!folded && items.length) nodes.push(scrollBox(key, items, make));
      }
    } else if (ids.length) {
      nodes.push(scrollBox(`${redraw.name} ${filter.state.kind} ${filter.state.query}`, ids, make));
    }
    return orEmpty(nodes);
  }

  // New items stay invisible on the shelf until their flight lands.
  const arriving = new Set();
  function renderShelf() {
    $("#shelf").replaceChildren(...paged(shelfIds().filter((id) => inShelf(id)), inShelf, renderShelf, (id) => {
      const c = chip(id, 1, () => {
        const total = Object.values(bench).reduce((a, b) => a + b, 0);
        const n = Math.min(+$("#amount").value, 500 - total);
        if (n > 0) bench[real(id)] = (bench[real(id)] || 0) + n;
        render();
      }, `Add ${DATA.items[id].name}`);
      c.setAttribute("data-id", id);
      if (arriving.has(id)) c.classList.add("arriving");
      return c;
    }));
  }

  // One pop-up per discovery; closing it sends the item down to the shelf.
  // One pop-up for everything a single action discovered. Each item flies to its own place on the shelf.
  function celebrate(ids, extras) {
    if (!ids.length) return;
    const box = $("#discovery");
    const badges = ids.map((id) => {
      const b = chip(id, 1, null, DATA.items[id].name);
      b.tabIndex = -1;
      return b;
    });
    const title = el("h2", null, ids.length > 1 ? "New discoveries!" : "New discovery!");
    title.id = "dtitle";
    const go = el("button", "go", "Add to ingredients");
    go.type = "button";
    let from;
    const leave = () => { from = badges.map((b) => b.getBoundingClientRect()); box.close(); };
    go.onclick = leave;
    box.oncancel = (e) => { e.preventDefault(); leave(); };
    box.onclose = async () => {
      for (const [i, id] of ids.entries()) await fly(id, from[i]);
    };
    box.replaceChildren(title,
      el("p", null, `Congratulations, you made ${ids.map((id) => DATA.items[id].name).join(" and ")}.`),
      ...ids.flatMap((id, i) => [badges[i], el("p", null, DATA.items[id].blurb), ...warnings(id),
        // Items from the same reaction share one explanation.
        ...(i && howMade(id).every((r) => howMade(ids[i - 1]).includes(r)) ? [] : explain(id))]),
      ...extras.map((t) => el("p", "news", t)), go);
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
        if (!target()) break; // The shelf was filtered or redrawn meanwhile.
        const y = target().getBoundingClientRect().top;
        same = y === last ? same + 1 : 0;
        last = y;
      }
      if (!target()) { arriving.delete(id); return; }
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
    const before = new Set(save.found);
    const news = action();
    const fresh = save.found.filter((k) => !before.has(k));
    if (fresh.length) {
      bench = {}; // A discovery leaves a clean crucible for the next experiment.
      fresh.forEach((k) => arriving.add(k));
      // Open the group a new item belongs to, so it has somewhere to land.
      save.folded = save.folded.filter((f) => !fresh.some((k) => kindOf(k) === f));
      persist();
      inShelf.reset();
    }
    return { news, show: () => celebrate(fresh, news.filter((n) => !n.startsWith("Discovered:"))) };
  }

  function render() {
    $("#bench").replaceChildren(...Object.entries(bench).map(([id, n]) =>
      chip(id, n, () => { if (!--bench[id]) delete bench[id]; render(); }, `Remove one ${DATA.items[id].name}`)));
    const total = Object.values(bench).reduce((a, b) => a + b, 0);
    $("#benchsum").textContent = total ? Object.entries(bench).map(([k, n]) => (n > 1 ? `${n} ` : "") + sym(k)).join(" + ") : "empty";
    $("#shelfsum").textContent = `${ownIds().length} available`;
    if (!Object.keys(bench).length) $("#bench").append(el("p", "empty", "Tap ingredients below to fill the crucible."));
    renderShelf();
    $("#sparkwrap").hidden = !save.found.includes("H2") && !save.sandbox;
    $("#gifts").setAttribute("aria-pressed", save.gifts);
    $("#gifts").textContent = save.gifts ? "Free gifts: on" : "Free gifts: off";
    $("#sandbox").setAttribute("aria-pressed", save.sandbox);
    $("#sandbox").textContent = save.sandbox ? "Sandbox: on" : "Sandbox: off";
    $("#count").textContent = `${save.badges.length}/${DATA.badges.length}`;
    renderCollection();
    renderTrophies();
  }

  function renderCollection() {
    const seen = new Set(save.found.map((k) => DATA.items[k].element).filter(Boolean));
    $("#ptable").replaceChildren(...DATA.elements.map(([s, name], i) => {
      const [row, col] = tablePlace(i + 1);
      const found = seen.has(s) || save.sandbox;
      const cell = el("div", "cell" + (seen.has(s) ? " found" : found ? " lent" : ""));
      cell.style.gridColumn = col;
      cell.style.gridRow = row;
      cell.title = found ? name : "Not yet discovered";
      cell.append(el("small", null, i + 1), el("b", null, found ? s : "?"));
      return cell;
    }));
    const found_ = new Set(save.found);
    $("#isocount").textContent = `Elements ${seen.size} of ${DATA.elements.length}. Nuclei ${tally("nucleus").replace("/", " of ")}. ${save.sandbox ? "Sandbox shows them all." : "Unfound nuclei stay hidden."}`;
    const open = (id) => save.sandbox || found_.has(real(id));
    // Undiscovered isotopes would be thousands of blanks, so only the ones you have found are listed.
    const listed = [...DISCOVERABLE, H1].filter((id) =>
      (open(id) || !isNucleus(id)) && inThings(id, open(id)));
    $("#things").replaceChildren(...paged(listed, inThings, renderCollection, (id) => {
      const found = open(id);
      const card = el("div", "card" + (found ? "" : " unknown"));
      card.append(el("b", null, found ? sym(id) : "?"), el("h3", null, found ? DATA.items[id].name : "Undiscovered"),
        el("p", null, found ? DATA.items[id].blurb : `A ${DATA.items[id].shelf} waiting to be made.`));
      if (found && protons(id)) {
        const weight = DATA.items[id].weight;
        card.append(el("p", "src", `Protons: ${protons(id)}${weight ? `. Atomic weight: ${weight}` : ""}`));
      }
      if (found) card.append(...warnings(id));
      return card;
    }));
    const notes = done().reverse().slice(0, grimoireLimit);
    $("#grimoire").replaceChildren(...notes.map((r) => {
      const d = el("details");
      d.append(el("summary", null, equation(r)), el("p", null, r.note),
        el("p", "src", `${energyText(r)}${r.source}`));
      return d;
    }));
    if (!notes.length) $("#grimoire").append(el("p", "empty", "Reactions you discover are written here."));
    if (save.done.length > notes.length) {
      const more = el("button", "more", `Show more (${notes.length} of ${save.done.length})`);
      more.type = "button";
      more.onclick = () => { grimoireLimit += STEP; renderCollection(); };
      $("#grimoire").append(more);
    }
  }
  let grimoireLimit = STEP;

  // Where each element sits in the long-form periodic table: [row, column].
  // Lanthanides and actinides go in two rows underneath, after a small gap.
  function tablePlace(z) {
    if (z === 1) return [1, 1];
    if (z === 2) return [1, 18];
    if (z <= 4) return [2, z - 2];
    if (z <= 10) return [2, z + 8];
    if (z <= 12) return [3, z - 10];
    if (z <= 18) return [3, z];
    if (z <= 36) return [4, z - 18];
    if (z <= 54) return [5, z - 36];
    if (z <= 56) return [6, z - 54];
    if (z <= 71) return [9, z - 54];
    if (z <= 86) return [6, z - 68];
    if (z <= 88) return [7, z - 86];
    if (z <= 103) return [10, z - 86];
    return [7, z - 100];
  }

  // How far along a seal is: [have, needed], or null for the ones that are a single moment.
  function progress(b) {
    if (b.items) return [b.items.filter((k) => save.found.includes(k)).length, b.items.length];
    if (b.tier) return [save.found.filter((k) => !b.kind || kindOf(k) === b.kind).length, b.tier];
    return null;
  }

  function renderTrophies() {
    const nodes = [];
    for (const group of new Set(DATA.badges.map((b) => b.group))) {
      const list = DATA.badges.filter((b) => b.group === group);
      const earned = list.filter((b) => save.badges.includes(b.id)).length;
      nodes.push(el("h3", "sealgroup", `${group} \u00b7 ${earned}/${list.length}`), ...list.map((b) => {
        const got = save.badges.includes(b.id);
        const card = el("div", "badge" + (got ? " got" : ""));
        const hidden = b.secret && !got;
        const text = el("div");
        text.append(el("h3", null, hidden ? "Secret seal" : b.name),
          el("p", null, got ? b.fact : hidden ? "Keep experimenting." : b.how));
        const p = !got && progress(b);
        if (p && p[1] > 1) {
          const bar = el("progress");
          bar.max = p[1];
          bar.value = Math.min(p[0], p[1]);
          text.append(bar, el("small", null, `${bar.value} of ${p[1]}`));
        }
        card.append(el("span", "seal", got ? "\u2726" : hidden ? "?" : ""), text);
        return card;
      }));
    }
    $("#trophies").replaceChildren(...nodes);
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
      // A reaction with real alternatives teaches all of them, even though only one happened this time.
      for (const id of (reaction.branches || [reaction]).flatMap((b) => [...Object.keys(b.outputs), ...(b.emits || [])])) {
        if (DISC.has(id) && !save.found.includes(id)) {
          save.found.push(id);
          news.push(`Discovered: ${DATA.items[id].name}`);
          if (id === "H2") news.push(`Unlocked: the spark, current and light switches${save.gifts ? ", and a free flask of oxygen" : ""}`);
          const gifts = GIFTS.filter((g) => DATA.items[g].gift === id && id !== "H2");
          if (gifts.length) news.push(`Unlocked: ${gifts.map((g) => DATA.items[g].name).join(" and ")}`);
        }
      }
    }
    DATA.badges.filter((b) => b.item && save.found.includes(b.item)).forEach((b) => earn(b.id));
    DATA.badges.filter((b) => { const p = progress(b); return p && p[0] >= p[1]; }).forEach((b) => earn(b.id));
    extra.forEach(earn);
    persist();
    return news;
  }

  // Offered only when nothing happened. Each tap says a little more about the same suggestion,
  // and a different suggestion starts again at the first level. A coin flip picks whether a new
  // suggestion moves forward or fills in a missing isotope.
  let hinted = { id: null, level: 0, side: "forward" };
  function hintButton() {
    const wrap = el("div");
    const btn = el("button", "hintbtn", "Hint");
    btn.type = "button";
    const say = el("p", "hinttext");
    btn.onclick = () => {
      const have = new Set([...shelfIds(), ...STARTERS]);
      let first = Engine.hint(DATA, have, save.found, 1, hinted.side);
      // Stay with a suggestion until it has been made or told in full.
      if (!first || first.id !== hinted.id || hinted.level >= 3) {
        hinted = { id: null, level: 0, side: Math.random() < 0.5 ? "fill" : "forward" };
        first = Engine.hint(DATA, have, save.found, 1, hinted.side);
      }
      if (!first) {
        say.textContent = "Everything you can make from your ingredients, you have already made. Try new temperatures, a spark, current or light, or search the ingredients for something you have not combined yet.";
        btn.hidden = true;
        return;
      }
      const level = first.id === hinted.id ? Math.min(3, hinted.level + 1) : 1;
      const h = Engine.hint(DATA, have, save.found, level, hinted.side);
      hinted = { id: h.id, level, side: hinted.side };
      say.textContent = `Hint ${level} of 3: ${h.text}`;
      btn.textContent = level < 3 ? "More hint" : "Hint";
      btn.hidden = level >= 3;
    };
    wrap.append(btn, say);
    return wrap;
  }

  function report(title, text, { news = [], reaction, quality, ok, hint } = {}) {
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
        el("p", "src", `${energyText(reaction)}${reaction.source}`));
      box.append(d);
    }
    news.forEach((n) => box.append(el("p", "news", n)));
    if (hint) box.append(hintButton());
    // The result sits above the crucible, so bring it into view if the player is working further down.
    box.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  $("#react").onclick = () => {
    const live = !$("#sparkwrap").hidden;
    const out = Engine.react(DATA, bench, { T: T(), P: P(), spark: on.spark && live, elec: on.elec && live, light: on.light && live });
    if (out.ok) {
      bench = out.bench;
      const made = Object.keys(out.reaction.outputs).map((k) => DATA.items[k].name).join(" and ");
      const found = discovering(() => record(out.reaction));
      const split = out.reaction.chosen
        ? ` This one can go either way. This time it gave ${made}, which happens ${Math.round(out.reaction.chosen.share * 100)}% of the time. The other outcome is ${out.reaction.branches.filter((b) => b !== out.reaction.chosen).map((b) => Object.keys(b.outputs).map((k) => DATA.items[k].name).join(" and ")).join(" or ")}.` : "";
      report(made, out.reaction.note + split, { ok: true, reaction: out.reaction, quality: out.quality, news: found.news });
      render();
      found.show();
      return;
    } else {
      const cold = out.why === "cold" && out.barrier && T() < 1e5;
      report("Nothing happens", out.text, { hint: true, news: record(null, [...(cold ? ["cold"] : []), ...(out.wall ? ["iron_wall"] : [])]) });
    }
    render();
  };

  const BADGE_FOR_DECAY = { "decay|n|B-": ["gone"], "decay|t|B-": ["patient"] };
  $("#wait").onclick = () => {
    const seconds = +$("#span").value;
    const out = Engine.wait(DATA, bench, seconds);
    bench = out.bench;
    // Said whether or not something else decayed, so a wait that was too long never passes in silence.
    const long = out.tooLong[0];
    let tooLong = "";
    if (long) {
      const r = long.reaction, what = DATA.items[long.id].name;
      // A rare way of decaying takes far longer than the half-life, so say which figure matters.
      const takes = r.wait > r.half_life * 1.5 ? `This way of decaying takes ${what} about ${Engine.fmtSpan(r.wait)}` : `${what} has a half-life of ${Engine.fmtSpan(r.half_life)}`;
      tooLong = `${takes}. Waiting ${$("#span").selectedOptions[0].text} is far too long: it would have decayed long before you looked. Try a shorter wait.`;
    }
    if (out.decayed.length) {
      const found = discovering(() =>
        out.decayed.flatMap((r) => record(r, r.double ? ["unreachable"] : BADGE_FOR_DECAY[r.id] || [])));
      // With several decays at once, a split is the one worth showing.
      const r = out.decayed.find((d) => d.double) || out.decayed.find((d) => d.fission) || out.decayed[0];
      report(r.double ? "The unreachable happened" : r.fission ? "It split in two" : "Something decayed", r.note, { ok: true, reaction: r, news: tooLong ? [...found.news, tooLong] : found.news });
      render();
      found.show();
      return;
    } else if (out.survived.some((s) => s.needsElectron)) {
      const what = DATA.items[out.survived.find((s) => s.needsElectron).id].name;
      report("It needs an electron", `${what} could not capture an electron, because there is none on the bench. Add one and wait again.`);
    } else if (tooLong) {
      report("Far too long", tooLong);
    } else if (out.survived.length) {
      const pct = out.survived[0].chance * 100;
      report("Still there", `It survived this time. The chance of decay over that wait was ${pct < 0.01 ? "under 0.01" : +pct.toPrecision(2)}%.${Engine.ageNote(out.survived[0].reaction.half_life)}`);
    } else if (out.stuck.length) {
      const what = DATA.items[out.stuck[0]].name;
      report("Time passes", `${what} is radioactive, but the game does not yet have the way it breaks down, so it stays as it is.`);
    } else {
      report("Time passes", "Nothing on the bench is radioactive, so nothing changes.");
    }
    render();
  };

  // The resting message. A new player is pointed at quarks. Once something is found, it says what is within reach.
  function idle() {
    if (!save.found.length && !save.sandbox) return;
    const have = new Set([...shelfIds(), ...STARTERS]);
    const n = Engine.nearby(DATA, have, save.found);
    const box = $("#result");
    box.className = "";
    box.replaceChildren(el("h2", null, "Within reach"), el("p", null, n.text));
  }

  $("#clear").onclick = () => { bench = {}; render(); idle(); };
  for (const k of Object.keys(TOGGLES)) {
    $(`#${k}`).onclick = () => {
      on[k] = !on[k];
      $(`#${k}`).setAttribute("aria-pressed", on[k]);
      $(`#${k}`).textContent = `${TOGGLES[k]}: ${on[k] ? "on" : "off"}`;
      condSummary();
    };
  }
  $("#gifts").onclick = () => { save.gifts = !save.gifts; persist(); render(); };
  $("#sandbox").onclick = () => { save.sandbox = !save.sandbox; if (save.sandbox) save.folded = []; persist(); render(); };
  $("#temp").oninput = $("#press").oninput = (e) => { delete typed[e.target.id]; dials(); };
  // A finger cannot place a slider finely enough for the narrow windows.
  document.querySelectorAll("[data-nudge]").forEach((b) => {
    b.onclick = () => { delete typed[b.dataset.nudge]; $("#" + b.dataset.nudge).stepUp(+b.dataset.by); dials(); };
  });

  // Reads "300", "3,000", "1e7", "3 billion" or "5\u00d710^-4". Returns null for anything else.
  const WORDS = { thousand: 1e3, million: 1e6, billion: 1e9, trillion: 1e12 };
  function readNumber(text) {
    const m = text.toLowerCase().replace(/,|\s|k$|atm$/g, "").replace(/(\u00d7|x)10\^/, "e")
      .match(/^(\d*\.?\d+(?:e[+-]?\d+)?)(thousand|million|billion|trillion)?$/);
    return m && +m[1] > 0 ? +m[1] * (WORDS[m[2]] || 1) : null;
  }
  function typeInto(readout, id) {
    const box = document.createElement("input"), slider = $("#" + id);
    box.className = "readout";
    box.inputMode = "decimal";
    box.enterKeyHint = "done";
    box.setAttribute("aria-label", readout.title);
    box.placeholder = id === "temp" ? "kelvin" : "atm";
    let open = true;
    const close = (keep) => {
      if (!open) return;
      open = false;
      const v = keep ? readNumber(box.value) : null;
      if (v !== null) {
        typed[id] = Math.min(10 ** +slider.max, Math.max(10 ** +slider.min, v));
        slider.value = Math.log10(typed[id]);
      }
      box.replaceWith(readout);
      dials();
    };
    box.onblur = () => close(true);
    box.onkeydown = (e) => { if (e.key === "Enter") close(true); else if (e.key === "Escape") close(false); };
    readout.replaceWith(box);
    box.focus();
  }
  $("#tval").onclick = (e) => typeInto(e.currentTarget, "temp");
  $("#pval").onclick = (e) => typeInto(e.currentTarget, "press");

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
      save = restored; bench = {}; record(null); render(); idle();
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

  $("#version").textContent = `ReAlchemy version ${window.REALCHEMY_VERSION || "dev"}`;
  dials();
  record(null); // Seals added since the player last visited are awarded for what they already have.
  render();
  idle();
})();
