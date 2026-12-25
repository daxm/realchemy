"""Every ground-state nuclide in NUBASE2020 that holds together long enough to exist.

Each row is compact: [Z, A, mass excess in keV, half-life in seconds (0 = stable), modes].
Modes is a list of [decay mode, percent]. The game works out reactions from these rows.
A B+ entry has a third number where the split is measured: the share of it that emits a positron
(the rest captures an electron).
Anything that lives under 10^-20 seconds is dropped as a resonance.
Decay modes kept: B- (beta minus), B+ (beta plus or electron capture), A (alpha),
p, n, p2 (two protons), n2 (two neutrons), SF (spontaneous fission), 2B- (double beta). Delayed emission, including fission
that follows a beta decay, is left out.
"""
import re
from pathlib import Path

SOURCE = Path(__file__).with_name("source") / "nubase_4.mas20.txt"
YEAR = 31556926.0
UNITS = {"ys": 1e-24, "zs": 1e-21, "as": 1e-18, "ps": 1e-12, "ns": 1e-9, "us": 1e-6, "ms": 1e-3,
         "s": 1, "m": 60, "h": 3600, "d": 86400, "y": YEAR, "ky": 1e3 * YEAR, "My": 1e6 * YEAR,
         "Gy": 1e9 * YEAR, "Ty": 1e12 * YEAR, "Py": 1e15 * YEAR, "Ey": 1e18 * YEAR,
         "Zy": 1e21 * YEAR, "Yy": 1e24 * YEAR}
MODE_NAMES = {"B-": "B-", "B+": "B+", "EC": "B+", "EC+B+": "B+", "e+": "B+", "A": "A",
              "p": "p", "2p": "p2", "n": "n", "2n": "n2", "SF": "SF", "2B-": "2B-"}


# Splits the table does not list but that matter. Potassium-40 emits a positron in about 0.001% of
# all its decays, out of the 10.72% on its B+ branch.
POSITRON_SHARE = {(19, 40): 0.001 / 10.72}


def positron_share(text):
    """The measured share of a B+ branch that emits a positron, or None if the line does not say."""
    found = dict(re.findall(r"(?:^|;)\s*(e\+|EC)\s*[=~]\s*([\d.]+)", text))
    if len(found) < 2:
        return None
    total = float(found["e+"]) + float(found["EC"])
    return round(float(found["e+"]) / total, 6) if total else None


def modes_of(text):
    found = {}
    for part in text.split(";"):
        m = re.match(r"\s*([A-Za-z0-9+\-]+)\s*([=~<>?])\s*([\d.]+)?", part)
        name = MODE_NAMES.get(m[1]) if m else None
        if not name or m[2] == "<":
            continue
        share = float(m[3]) if m[3] else (0.0 if m[2] == "?" else 100.0)
        found[name] = max(found.get(name, 0), share)
    # Nothing measured: take the first listed as the expected one. Fission is set aside first, so that a
    # measured fission share does not wipe out an unmeasured main decay: that one gets what is left over.
    fission = found.pop("SF", None)
    if found and not any(found.values()):
        found[next(iter(found))] = 100.0 - (fission or 0)
    if fission is not None:
        found["SF"] = fission if fission or found else 100.0
    return [[k, float(f"{v:.4g}")] for k, v in sorted(found.items(), key=lambda kv: -kv[1]) if v]


def _read():
    for line in SOURCE.read_text().splitlines():
        if line.startswith("#") or line[7] != "0":  # ground states only
            continue
        a, z = int(line[0:3]), int(line[4:7])
        if z == 0 and a > 1:
            continue  # clusters of neutrons are not nuclei
        mass = line[18:31].strip().rstrip("#")
        half, unit = line[69:78].strip().lstrip("<>~ ").rstrip("#"), line[78:80].strip()
        if half == "p-unst" or not mass:
            continue  # falls apart before it can be called a nucleus
        if half == "stbl":
            seconds = 0
        elif half and unit in UNITS:
            seconds = float(f"{float(half) * UNITS[unit]:.4g}")
        else:
            continue
        if 0 < seconds < 1e-20:
            continue  # a resonance: gone before it is a nucleus. Beryllium-8 (82 as) is kept.
        text = line[119:]
        modes = modes_of(text)
        share = POSITRON_SHARE.get((z, a), positron_share(text))
        if share is not None:
            modes = [m + [share] if m[0] == "B+" else m for m in modes]
        ab = re.search(r"IS=([\d.]+)", text)
        yield dict(row=[z, a, round(float(mass), 3), seconds, modes],
                   abundance=float(ab[1]) if ab else 0.0)


def nuclides():
    return [r["row"] for r in _read()]


def main_mass_numbers():
    """For each element, the mass number of its most common isotope (or longest-lived, if none is stable)."""
    best = {}
    for r in _read():
        z, a, _, half, _ = r["row"]
        score = (r["abundance"], 1e99 if half == 0 else half)
        if z and (z not in best or score > best[z][0]):
            best[z] = (score, a)
    return {z: a for z, (_, a) in best.items()}


def atomic_weights():
    """For each element, the figure a periodic table prints under the symbol: the average mass of its
    natural isotopes, weighted by how common each is. Elements with none get the mass number of the
    longest-lived isotope, in square brackets."""
    keV_per_u = 931494.10242
    total, share = {}, {}
    for r in _read():
        z, a, excess, _, _ = r["row"]
        if z and r["abundance"]:
            total[z] = total.get(z, 0) + r["abundance"] * (a + excess / keV_per_u)
            share[z] = share.get(z, 0) + r["abundance"]
    return {z: (f"{total[z] / share[z]:.{3 if total[z] / share[z] < 10 else 2}f}" if z in total else f"[{a}]")
            for z, a in main_mass_numbers().items()}


if __name__ == "__main__":
    r = nuclides()
    print(len(r), "nuclides,", sum(1 for x in r if not x[3]), "stable,", max(x[0] for x in r), "elements")
    print({z: a for z, a in list(main_mass_numbers().items())[:12]})
