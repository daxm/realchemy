"""Source of truth for ReAlchemy's items, reactions and badges.

Run to regenerate data.json. Masses are CODATA rest energies in MeV.
"""
import json
from pathlib import Path


def item(symbol, name, q, b, l, blurb, mass=None, shelf=None, element=None):
    return dict(symbol=symbol, name=name, q=q, B=b, L=l, blurb=blurb,
                mass=mass, shelf=shelf, element=element)


THIRD = 1 / 3
ITEMS = {
    "u": item("u", "Up quark", 2 * THIRD, THIRD, 0, "Charge +2/3. Never found alone in nature."),
    "d": item("d", "Down quark", -THIRD, THIRD, 0, "Charge \u22121/3. Never found alone in nature."),
    "e": item("e\u207b", "Electron", -1, 0, 1, "A light, negatively charged elementary particle.", 0.51099895),
    "p": item("p", "Proton", 1, 1, 0, "Two up quarks and one down. The nucleus of hydrogen.", 938.27208816, "particle", "H"),
    "n": item("n", "Neutron", 0, 1, 0, "One up quark and two down. Unstable on its own.", 939.56542052, "particle"),
    "d2": item("\u00b2H", "Deuteron", 1, 2, 0, "Heavy hydrogen nucleus: one proton, one neutron.", 1875.61294257, "nucleus", "H"),
    "t": item("\u00b3H", "Triton", 1, 3, 0, "Tritium nucleus: one proton, two neutrons. Radioactive.", 2808.92113298, "nucleus", "H"),
    "he3": item("\u00b3He", "Helium-3", 2, 3, 0, "Two protons, one neutron.", 2808.39160743, "nucleus", "He"),
    "he4": item("\u2074He", "Helium-4", 2, 4, 0, "The alpha particle. Very tightly bound.", 3727.3794066, "nucleus", "He"),
    "H": item("H", "Hydrogen atom", 0, 1, 1, "A proton holding one electron.", None, "atom", "H"),
    "He": item("He", "Helium atom", 0, 4, 2, "A noble gas. It bonds with almost nothing.", None, "atom", "He"),
    "H2": item("H\u2082", "Hydrogen gas", 0, 2, 2, "Two hydrogen atoms sharing their electrons.", None, "molecule", "H"),
    "O2": item("O\u2082", "Oxygen gas", 0, 32, 16, "A gift for now. You will make oxygen in the stars later.", None, "molecule", "O"),
    "H2O": item("H\u2082O", "Water", 0, 18, 10, "Two hydrogens bonded to one oxygen.", None, "molecule"),
    # Emitted particles leave the bench.
    "gamma": item("\u03b3", "Gamma ray", 0, 0, 0, ""),
    "ep": item("e\u207a", "Positron", 1, 0, -1, "", 0.51099895),
    "nu": item("\u03bd", "Neutrino", 0, 0, 1, "", 0),
    "anu": item("\u03bd\u0304", "Antineutrino", 0, 0, -1, "", 0),
}

AME = "Masses: CODATA 2018."
NUBASE = "Half-life: NUBASE2020."


def rx(rid, inputs, outputs, note, source, t=(None, None), best=(None, None),
       pmin=None, spark_below=None, emits=(), energy=None, barrier=False, kind="nuclear"):
    return dict(id=rid, inputs=inputs, outputs=outputs, emits=list(emits), note=note,
                source=source, tmin=t[0], tmax=t[1], best=list(best), pmin=pmin,
                spark_below=spark_below, energy=energy, barrier=barrier, kind=kind)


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
       "Two deuterons make helium-3 and a neutron about half the time. The other half gives tritium and a proton.",
       AME, t=(1e7, 5e9), best=(1e8, 2e9), energy="3.269 MeV", barrier=True),
    rx("dn", {"d2": 1, "n": 1}, {"t": 1},
       "A deuteron swallows a neutron and becomes tritium.",
       AME, t=(None, 3e9), best=(None, 1e9), emits=["gamma"], energy="6.257 MeV"),
    rx("dt", {"d2": 1, "t": 1}, {"he4": 1, "n": 1},
       "The easiest fusion reaction to run on Earth, and the one most fusion reactors aim for.",
       AME, t=(3e7, 5e9), best=(1e8, 1e9), energy="17.589 MeV", barrier=True),
    rx("he3he3", {"he3": 2}, {"he4": 1, "p": 2},
       "One of the ways the Sun finishes making helium. It hands back two protons.",
       AME, t=(1e7, 5e9), best=(3e7, 2e9), energy="12.860 MeV", barrier=True),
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
    rx("ndecay", {"n": 1}, {"p": 1},
       "A free neutron turns into a proton, an electron and an antineutrino. Its half-life is about 10 minutes.",
       NUBASE, emits=["e", "anu"], energy="0.782 MeV", kind="decay"),
    rx("tdecay", {"t": 1}, {"he3": 1},
       "Tritium decays to helium-3 with a half-life of 12.3 years.",
       NUBASE, emits=["e", "anu"], energy="0.0186 MeV", kind="decay"),
]
for r in REACTIONS:
    r["half_life"] = {"ndecay": 609.8, "tdecay": 12.32 * 31557600}.get(r["id"])

BADGES = [
    dict(id="first_light", name="First Light", how="Make your first proton.",
         fact="Protons are so stable that no decay has ever been observed."),
    dict(id="heavy", name="Heavy Water, Light Work", how="Make a deuteron.",
         fact="Nearly all the deuterium that exists was made in the first few minutes after the Big Bang."),
    dict(id="gone", name="Gone in Minutes", how="Watch a lone neutron decay.",
         fact="Neutrons inside stable nuclei do not decay, which is why you are still here."),
    dict(id="cold", name="Cold Shoulder", how="Try to fuse nuclei when it is far too cold.",
         fact="Even the Sun's core relies on quantum tunnelling to get past the repulsion."),
    dict(id="spark", name="Just Add Spark", how="Make water.",
         fact="Rocket engines burning hydrogen and oxygen exhaust mostly steam."),
    dict(id="noble", name="Keeps to Itself", how="Make a helium atom.",
         fact="Helium was spotted in the Sun's spectrum before it was found on Earth."),
    dict(id="patient", name="The Long Wait", how="Watch tritium decay.", secret=True,
         fact="Tritium's steady glow lights some exit signs and watch dials."),
    dict(id="bronze", name="Apprentice", how="Discover 4 things.", tier=4, fact="The shelf is filling."),
    dict(id="silver", name="Journeyman", how="Discover 8 things.", tier=8, fact="Over halfway there."),
    dict(id="gold", name="Master", how="Discover all 10 things.", tier=10,
         fact="You have filled this chapter's shelf."),
]

if __name__ == "__main__":
    out = Path(__file__).with_name("data.json")
    out.write_text(json.dumps(dict(items=ITEMS, reactions=REACTIONS, badges=BADGES), indent=1))
    print(f"wrote {out}")
