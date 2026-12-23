"""Source of truth for ReAlchemy's items, reactions and badges.

Run to regenerate data.json. Hand-written particles and nuclear steps live here.
Elements, isotopes, compounds and materials come from the other files in this folder.
Masses of the hand-written particles are CODATA rest energies in MeV.
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import chemistry  # noqa: E402
import elements  # noqa: E402
import hazards  # noqa: E402
import materials  # noqa: E402
import nuclides  # noqa: E402


def item(symbol, name, q, b, l, blurb, mass=None, shelf=None, element=None, nuc=None, gift=None):
    return dict(symbol=symbol, name=name, q=q, B=b, L=l, blurb=blurb,
                mass=mass, shelf=shelf, element=element, nuc=nuc, gift=gift)


THIRD = 1 / 3
ITEMS = {
    "u": item("u", "Up quark", 2 * THIRD, THIRD, 0, "Charge +2/3. Never found alone in nature."),
    "d": item("d", "Down quark", -THIRD, THIRD, 0, "Charge \u22121/3. Never found alone in nature."),
    "e": item("e\u207b", "Electron", -1, 0, 1, "A light, negatively charged elementary particle.", 0.51099895),
    "p": item("p", "Proton", 1, 1, 0, "Two up quarks and one down. The nucleus of hydrogen.", 938.27208816, "particle", "H", [1, 1]),
    "n": item("n", "Neutron", 0, 1, 0, "One up quark and two down. Unstable on its own.", 939.56542052, "particle", None, [0, 1]),
    "d2": item("\u00b2H", "Deuteron", 1, 2, 0, "Heavy hydrogen nucleus: one proton, one neutron.", 1875.61294257, "nucleus", "H", [1, 2]),
    "t": item("\u00b3H", "Triton", 1, 3, 0, "Tritium nucleus: one proton, two neutrons. Radioactive.", 2808.92113298, "nucleus", "H", [1, 3]),
    "he3": item("\u00b3He", "Helium-3", 2, 3, 0, "Two protons, one neutron.", 2808.39160743, "nucleus", "He", [2, 3]),
    "he4": item("\u2074He", "Helium-4", 2, 4, 0, "The alpha particle. Very tightly bound.", 3727.3794066, "nucleus", "He", [2, 4]),
    "H": item("H", "Hydrogen atom", 0, 1, 1, "A proton holding one electron.", None, "atom", "H"),
    "He": item("He", "Helium atom", 0, 4, 2, "A noble gas. It bonds with almost nothing.", None, "atom", "He"),
    "H2": item("H\u2082", "Hydrogen gas", 0, 2, 2, "Two hydrogen atoms sharing their electrons.", None, "molecule", "H"),
    # "bonus": on the shelf early only if the player turns on free gifts.
    "O2": dict(item("O\u2082", "Oxygen gas", 0, 32, 16, "Two oxygen atoms sharing their electrons. What you breathe.",
                    None, "molecule", "O"), bonus="H2"),
    "H2O": item("H\u2082O", "Water", 0, 18, 10, "Two hydrogens bonded to one oxygen.", None, "molecule"),
    # Particles thrown off by reactions. They land on the bench, and finding one counts as a discovery.
    "gamma": item("\u03b3", "Gamma ray", 0, 0, 0, "A photon: a packet of light with no mass and no charge, energetic enough to come from a nucleus.", 0, "particle"),
    "ep": item("e\u207a", "Positron", 1, 0, -1, "The electron's antimatter twin. Meet an electron and both turn to light.", 0.51099895, "particle"),
    "nu": item("\u03bd", "Neutrino", 0, 0, 1, "Almost no mass and no charge. Trillions pass through you every second without touching anything.", 0, "particle"),
    "anu": item("\u03bd\u0304", "Antineutrino", 0, 0, -1, "The neutrino's antimatter twin, thrown off whenever a neutron turns into a proton.", 0, "particle"),
}
FORMULA = {"H": "H", "He": "He", "H2": "H2", "O2": "O2", "H2O": "H2O"}

AME = "Masses: CODATA 2018."
TABLES = "Masses and half-lives: AME2020 and NUBASE2020, IAEA Atomic Mass Data Center."
TEXTBOOK = "Standard textbook chemistry. Conditions are rounded for play."


def rx(rid, inputs, outputs, note, source, t=(None, None), best=(None, None),
       pmin=None, spark_below=None, emits=(), energy=None, barrier=False, kind="nuclear",
       spark=False, elec=False, light=False, cat=(), branches=()):
    r = dict(id=rid, inputs=inputs, outputs=outputs, emits=list(emits), note=note,
             source=source, tmin=t[0], tmax=t[1], best=list(best), pmin=pmin,
             spark_below=spark_below, energy=energy, barrier=barrier, kind=kind)
    for k, v in (("spark", spark), ("elec", elec), ("light", light), ("cat", list(cat)), ("branches", list(branches))):
        if v:
            r[k] = v
    return r


REACTIONS = [
    rx("proton", {"u": 2, "d": 1}, {"p": 1},
       "As the early universe cooled below about 2 trillion kelvin, quarks were locked into protons and neutrons.",
       "Lattice QCD places the transition near 155 MeV (about 1.8\u00d710\u00b9\u00b2 K).",
       t=(1e10, 2e12), best=(1e11, 1.5e12), kind="hadron"),
    rx("neutron", {"u": 1, "d": 2}, {"n": 1},
       "Swap one up quark for a down and you get a neutron, very slightly heavier than a proton.",
       "Lattice QCD places the transition near 155 MeV (about 1.8\u00d710\u00b9\u00b2 K).",
       t=(1e10, 2e12), best=(1e11, 1.5e12), kind="hadron"),
    rx("deuteron", {"p": 1, "n": 1}, {"d2": 1},
       "A neutron has no charge, so nothing pushes it away. The catch is heat: above about a billion kelvin, light breaks deuterons apart as fast as they form.",
       AME, t=(None, 1e9), best=(None, 6e8), emits=["gamma"], energy="2.224 MeV"),
    rx("pp", {"p": 2}, {"d2": 1},
       "The Sun's first step. While the protons touch, one must turn into a neutron through the weak force. That is so rare that an average proton in the Sun waits billions of years.",
       AME, t=(4e6, 1e9), best=(1e7, 3e8), pmin=1e9, emits=["ep", "nu"],
       energy="0.420 MeV", barrier=True),
    rx("dp", {"d2": 1, "p": 1}, {"he3": 1},
       "Deuterium burns easily. Young stars do this before they can fuse ordinary hydrogen.",
       AME, t=(1e6, 3e9), best=(5e6, 1e9), emits=["gamma"], energy="5.493 MeV", barrier=True),
    rx("dd", {"d2": 2}, {"he3": 1, "n": 1},
       "Two deuterons make helium-3 and a neutron about half the time. The other half gives tritium and a proton. Nothing decides which in advance, so each run is a coin toss.",
       AME, t=(1e7, 5e9), best=(1e8, 2e9), energy="3.269 MeV", barrier=True,
       branches=[dict(share=0.5, outputs={"he3": 1, "n": 1}, emits=[], energy="3.269 MeV"),
                 dict(share=0.5, outputs={"t": 1, "p": 1}, emits=[], energy="4.033 MeV")]),
    rx("dn", {"d2": 1, "n": 1}, {"t": 1},
       "A deuteron swallows a neutron and becomes tritium.",
       AME, t=(None, 3e9), best=(None, 1e9), emits=["gamma"], energy="6.257 MeV"),
    rx("dt", {"d2": 1, "t": 1}, {"he4": 1, "n": 1},
       "The easiest fusion reaction to run on Earth, and the one most fusion reactors aim for.",
       AME, t=(3e7, 5e9), best=(1e8, 1e9), energy="17.589 MeV", barrier=True),
    rx("he3he3", {"he3": 2}, {"he4": 1, "p": 2},
       "One of the ways the Sun finishes making helium. It hands back two protons.",
       AME, t=(1e7, 5e9), best=(3e7, 2e9), energy="12.860 MeV", barrier=True),
    rx("triple_alpha", {"he4": 3}, {"12C": 1},
       "Two helium nuclei make beryllium-8, which falls apart in about 10\u207b\u00b9\u2076 seconds. Only if a third arrives in that instant do you get carbon. It takes a red giant's dense, hot core, and it is the reason you exist.",
       TABLES, t=(1e8, 2e9), best=(1.5e8, 6e8), pmin=1e8, emits=["gamma"],
       energy="7.275 MeV", barrier=True),
    rx("hatom", {"p": 1, "e": 1}, {"H": 1},
       "When the universe was about 380,000 years old it cooled enough for protons to keep electrons, and light could finally travel freely.",
       "Hydrogen ionisation energy: NIST.", t=(None, 1e4), best=(None, 3000),
       emits=["gamma"], energy="13.6 eV", kind="atomic"),
    rx("heatom", {"he4": 1, "e": 2}, {"He": 1},
       "Helium holds its electrons more tightly than any other element.",
       "Helium ionisation energies: NIST.", t=(None, 1.5e4), best=(None, 4000),
       emits=["gamma"], energy="79.0 eV", kind="atomic"),
    rx("h2", {"H": 2}, {"H2": 1},
       "Two atoms need something to carry off the spare energy, such as a third atom or a dust grain. In near-empty space this is very slow.",
       "H\u2013H bond energy: NIST.", t=(None, 4000), best=(None, 2000), pmin=1e-4,
       energy="436 kJ/mol", kind="chemical"),
    rx("water", {"H2": 2, "O2": 1}, {"H2O": 2},
       "The mixture can sit quietly for years. A spark starts a chain reaction. Far above 2,500 K, water starts to split again.",
       "Enthalpy of formation of water vapour: NIST Chemistry WebBook.",
       t=(None, 3500), best=(None, 2200), spark_below=850,
       energy="484 kJ per 2 mol of water vapour", kind="chemical"),
]

BADGES = [
    dict(id="first_light", name="First Light", how="Make your first proton.", item="p",
         fact="Protons are so stable that no decay has ever been observed."),
    dict(id="heavy", name="Heavy Water, Light Work", how="Make a deuteron.", item="d2",
         fact="Nearly all the deuterium that exists was made in the first few minutes after the Big Bang."),
    dict(id="gone", name="Gone in Minutes", how="Watch a lone neutron decay.",
         fact="Neutrons inside stable nuclei do not decay, which is why you are still here."),
    dict(id="cold", name="Cold Shoulder", how="Try to fuse nuclei when it is far too cold.",
         fact="Even the Sun's core relies on quantum tunnelling to get past the repulsion."),
    dict(id="spark", name="Just Add Spark", how="Make water.", item="H2O",
         fact="Rocket engines burning hydrogen and oxygen exhaust mostly steam."),
    dict(id="noble", name="Keeps to Itself", how="Make a helium atom.", item="He",
         fact="Helium was spotted in the Sun's spectrum before it was found on Earth."),
    dict(id="patient", name="The Long Wait", how="Watch tritium decay.", secret=True,
         fact="Tritium's steady glow lights some exit signs and watch dials."),
    dict(id="stardust", name="Stardust", how="Make carbon-12.", item="12C",
         fact="Nearly all the carbon in your body was made inside stars that died before the Sun formed."),
    dict(id="iron_wall", name="The Iron Wall", how="Try to fuse nuclei past the point where fusion pays.", secret=True,
         fact="Iron-peak nuclei are the most tightly bound. Fusing anything heavier costs energy, so stars cannot go further."),
    dict(id="midas", name="Midas Touch", how="Make gold-197.", item="197Au",
         fact="Much of Earth's gold was probably forged when neutron stars collided."),
    dict(id="heavy_metal", name="Heavy Metal", how="Make uranium-238.", item="238U",
         fact="Uranium-238 has a half-life of 4.5 billion years, about the age of the Earth."),
    dict(id="bread_air", name="Bread from Air", how="Make ammonia.", item="NH3",
         fact="The Haber process takes nitrogen from the air and feeds roughly half the people alive."),
    dict(id="bronze", name="Apprentice", how="Discover 4 things.", tier=4, fact="The shelf is filling."),
    dict(id="silver", name="Journeyman", how="Discover 8 things.", tier=8, fact="Over halfway to a dozen."),
    dict(id="gold", name="Master", how="Discover 25 things.", tier=25, fact="A real collection now."),
    dict(id="platinum", name="Sage", how="Discover 100 things.", tier=100, fact="A hundred pieces of how the world fits together."),
    dict(id="mythril", name="Archivist", how="Discover 250 things.", tier=250, fact="Few people know this much of the chart of nuclides."),
    dict(id="adamant", name="Grand Alchemist", how="Discover 500 things.", tier=500, fact="Half a thousand. The shelf groans."),
    dict(id="philosopher", name="Philosopher's Stone", how="Discover 1,000 things.", tier=1000,
         fact="Not gold from lead, but something better: a feel for how everything is built."),
]

# ---- Everything below is generated from the tables and lists in this folder. ----
SUB = str.maketrans("0123456789", "\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089")
NUCLIDES = nuclides.nuclides()
MAIN_A = nuclides.main_mass_numbers()
SYM_Z = {e[0]: z for z, e in enumerate(elements.ELEMENTS, 1)}


def count_atoms(formula):
    tokens = re.findall(r"[A-Z][a-z]?|\d+|\(|\)", formula)
    stack, i = [Counter()], 0
    while i < len(tokens):
        t = tokens[i]
        if t == "(":
            stack.append(Counter())
        else:
            mult = 1
            if t == ")":
                group = stack.pop()
            else:
                group = Counter({t: 1})
            if i + 1 < len(tokens) and tokens[i + 1].isdigit():
                mult = int(tokens[i + 1])
                i += 1
            for k, v in group.items():
                stack[-1][k] += v * mult
        i += 1
    return stack[0]


def side(text):
    out = Counter()
    for term in text.split(" + "):
        m = re.fullmatch(r"(?:(\d+)\s+)?(\S+)", term.strip())
        out[m[2]] += int(m[1] or 1)
    return out


def conditions(text):
    c = dict(t=(None, None), best=(None, None), pmin=None, spark=False, elec=False, light=False, cat=[])
    for tok in text.split():
        if tok.startswith("T"):
            lo, hi = (float(x) for x in tok[1:].split("-"))
            ratio = hi / lo
            c["t"] = (lo, hi)
            c["best"] = (lo * ratio ** 0.25, lo * ratio ** 0.75) if ratio > 2 else (lo, hi)
        elif tok.startswith("P"):
            c["pmin"] = float(tok[1:])
        elif tok.startswith("cat:"):
            c["cat"].append(tok[4:])
        elif tok in ("spark", "elec", "light"):
            c[tok] = True
        else:
            raise ValueError(f"unknown condition {tok!r}")
    return c


def add_atoms():
    weights = nuclides.atomic_weights()
    for z, (sym, name, fact) in enumerate(elements.ELEMENTS, 1):
        FORMULA[sym] = sym
        if sym not in ITEMS:
            ITEMS[sym] = item(sym, f"{name} atom", 0, MAIN_A[z], z, fact, None, "atom", sym)
        ITEMS[sym].update(Z=z, weight=weights[z])
    assert all(z in MAIN_A for z in range(1, 119))


def add_chemistry():
    for cid_spec, name, eq, cond, fact in chemistry.compounds():
        cid, _, formula = cid_spec.partition("=")
        formula = formula or cid
        FORMULA[cid] = formula
        if cid not in ITEMS:
            atoms = count_atoms(formula)
            ITEMS[cid] = item(formula.translate(SUB), name, 0,
                              sum(MAIN_A[SYM_Z[a]] * n for a, n in atoms.items()),
                              sum(SYM_Z[a] * n for a, n in atoms.items()), fact, None, "molecule")
    for cid_spec, name, eq, cond, fact in chemistry.compounds():
        cid = cid_spec.partition("=")[0]
        left, right = (side(s) for s in eq.split(" -> "))
        have, want = Counter(), Counter()
        for k, n in left.items():
            for a, m in count_atoms(FORMULA[k]).items():
                have[a] += n * m
        for k, n in right.items():
            for a, m in count_atoms(FORMULA[k]).items():
                want[a] += n * m
        if have != want:
            raise SystemExit(f"{cid}: does not balance: {dict(have)} -> {dict(want)}")
        c = conditions(cond)
        REACTIONS.append(rx(f"mk|{cid}", dict(left), dict(right), fact, TEXTBOOK, t=c["t"], best=c["best"],
                            pmin=c["pmin"], kind="chemical", spark=c["spark"], elec=c["elec"],
                            light=c["light"], cat=c["cat"]))


def add_materials():
    lines = list(materials.materials())
    for mid, name, symbol, recipe, cond, fact in lines:
        gift = cond if recipe == "gift" else None
        ITEMS[mid] = item(symbol, name, 0, 0, 0, fact, None, "material", None, None, gift)
    for mid, name, symbol, recipe, cond, fact in lines:
        if recipe == "gift":
            continue
        left = side(recipe)
        missing = [k for k in left if k not in ITEMS]
        if missing:
            raise SystemExit(f"{mid}: unknown ingredient {missing}")
        c = conditions(cond)
        REACTIONS.append(rx(f"mix|{mid}", dict(left), {mid: 1}, fact,
                            "Everyday materials. Conditions are rounded for play.", t=c["t"], best=c["best"],
                            pmin=c["pmin"], kind="mix", spark=c["spark"], elec=c["elec"],
                            light=c["light"], cat=c["cat"]))
    for r in REACTIONS:
        for k in list(r["inputs"]) + list(r["outputs"]) + r["emits"] + r.get("cat", []):
            if k not in ITEMS and not re.fullmatch(r"\d+[A-Z][a-z]?", k):
                raise SystemExit(f"{r['id']}: unknown item {k}")


def build():
    add_atoms()
    add_chemistry()
    add_materials()
    for k, warning in hazards.HAZARDS.items():
        ITEMS[k]["hazard"] = warning  # an unknown id stops the build here
    return dict(items=ITEMS, reactions=REACTIONS, badges=BADGES,
                elements=[[e[0], e[1]] for e in elements.ELEMENTS], nuclides=NUCLIDES)


if __name__ == "__main__":
    out = Path(__file__).with_name("data.json")
    data = build()
    out.write_text(json.dumps(data, separators=(",", ":")))
    print(f"wrote {out}: {len(data['items'])} items, {len(data['reactions'])} reactions, "
          f"{len(data['nuclides'])} nuclides, {out.stat().st_size // 1024} KB")
