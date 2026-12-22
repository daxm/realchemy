"""Check that every reaction conserves what it must and states the right energy."""
import json
import sys
from pathlib import Path

DATA = Path(__file__).parent.parent / "data" / "data.json"


def total(items, side, key):
    return sum(items[i][key] * n for i, n in side.items())


def validate(data):
    items, errors = data["items"], []
    for r in data["reactions"]:
        out = dict(r["outputs"])
        for e in r["emits"]:
            out[e] = out.get(e, 0) + 1
        for key, label in (("q", "charge"), ("B", "baryon number"), ("L", "lepton number")):
            a, b = total(items, r["inputs"], key), total(items, out, key)
            if abs(a - b) > 1e-9:
                errors.append(f"{r['id']}: {label} {a} -> {b}")
        # Nuclear energies are recomputed from rest masses.
        if r["kind"] in ("nuclear", "decay"):
            masses_in = total(items, r["inputs"], "mass")
            # Gamma rays have no mass entry. Positron annihilation is not counted.
            masses_out = sum((items[i]["mass"] or 0) * n for i, n in out.items())
            q = masses_in - masses_out
            stated = float(r["energy"].split()[0])
            if abs(q - stated) > 0.002:
                errors.append(f"{r['id']}: energy stated {stated} MeV, computed {q:.4f}")
    # Every discovery, and so every tier badge, must be reachable from the starters.
    have = {"u", "d", "e", "O2"}
    while True:
        new = {o for r in data["reactions"] if set(r["inputs"]) <= have for o in r["outputs"]} - have
        if not new:
            break
        have |= new
    wanted = {k for k, v in items.items() if v["shelf"] and k != "O2"}
    errors += [f"unreachable: {k}" for k in sorted(wanted - have)]
    errors += [f"badge {b['id']}: needs {b['tier']} of {len(wanted)}"
               for b in data["badges"] if b.get("tier", 0) > len(wanted)]
    return errors


if __name__ == "__main__":
    data = json.loads(DATA.read_text())
    problems = validate(data)
    print("\n".join(problems) or f"OK: {len(data['reactions'])} reactions balance")
    sys.exit(bool(problems))
