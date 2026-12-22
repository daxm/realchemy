"""Check that every hand-written reaction conserves what it must and states the right energy.

Chemical recipes are balanced atom by atom while the data is generated. Reactions the engine
works out from the isotope table are checked by tests/engine.test.js.
"""
import json
import re
import sys
from pathlib import Path

DATA = Path(__file__).parent.parent / "data" / "data.json"


def props(data, item_id):
    """Charge, baryon number and lepton number of an item, including isotopes named like 12C."""
    it = data["items"].get(item_id)
    if it:
        return it["q"], it["B"], it["L"]
    m = re.fullmatch(r"(\d+)([A-Z][a-z]?)", item_id)
    z = [e[0] for e in data["elements"]].index(m[2]) + 1
    return z, int(m[1]), 0


def delta(data, item_id):
    """Atomic mass excess in keV from the isotope table."""
    it = data["items"].get(item_id)
    if it and it.get("nuc"):
        z, a = it["nuc"]
    else:
        m = re.fullmatch(r"(\d+)([A-Z][a-z]?)", item_id)
        z, a = [e[0] for e in data["elements"]].index(m[2]) + 1, int(m[1])
    return next(r[2] for r in data["nuclides"] if r[0] == z and r[1] == a)


def validate(data):
    items, errors = data["items"], []
    expanded = []
    for r in data["reactions"]:
        for b in r.get("branches") or [None]:
            expanded.append({**r, **b} if b else r)
        if r.get("branches") and abs(sum(b["share"] for b in r["branches"]) - 1) > 1e-9:
            errors.append(f"{r['id']}: branch shares do not add to 1")
    for r in expanded:
        if r["kind"] in ("chemical", "mix") and r["id"] not in ("h2", "water"):
            continue  # balanced atom by atom when generated
        out = dict(r["outputs"])
        for e in r["emits"]:
            out[e] = out.get(e, 0) + 1
        for k, label in ((0, "charge"), (1, "baryon number"), (2, "lepton number")):
            a = sum(props(data, i)[k] * n for i, n in r["inputs"].items())
            b = sum(props(data, i)[k] * n for i, n in out.items())
            if abs(a - b) > 1e-9:
                errors.append(f"{r['id']}: {label} {a} -> {b}")
        if r["kind"] in ("nuclear", "decay") and r.get("energy"):
            stated = float(r["energy"].split()[0])
            ids = list(r["inputs"]) + list(r["outputs"])
            if all(items.get(i, {}).get("mass") is not None for i in ids):
                # Nuclear energies are recomputed from rest masses (gamma rays carry none).
                q = sum(items[i]["mass"] * n for i, n in r["inputs"].items()) - \
                    sum((items[i]["mass"] or 0) * n for i, n in out.items())
            else:
                # Carbon-12 and heavier come from the isotope table instead.
                q = (sum(delta(data, i) * n for i, n in r["inputs"].items()) -
                     sum(delta(data, i) * n for i, n in r["outputs"].items())) / 1000
            if abs(q - stated) > 0.002:
                errors.append(f"{r['id']}: energy stated {stated} MeV, computed {q:.4f}")
    ids = [r["id"] for r in data["reactions"]]
    errors += [f"duplicate reaction id {i}" for i in sorted({i for i in ids if ids.count(i) > 1})]
    total = sum(1 for v in items.values() if v["shelf"] and not v["gift"]) + len(data["nuclides"]) \
        - sum(1 for v in items.values() if v.get("nuc"))
    errors += [f"badge {b['id']}: needs {b['tier']} of {total}" for b in data["badges"] if b.get("tier", 0) > total]
    return errors


if __name__ == "__main__":
    data = json.loads(DATA.read_text())
    problems = validate(data)
    print("\n".join(problems) or f"OK: {len(data['reactions'])} written reactions balance")
    sys.exit(bool(problems))
