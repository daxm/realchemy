"""Validate the data, then build the installable app and a one-file preview."""
import hashlib
import json
import re
import shutil
import subprocess
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).parent.parent
SRC, DIST = ROOT / "src", ROOT / "dist"
APP = DIST / "app"
MAJOR = 1  # raise by hand for a big change


def next_version(content):
    """MAJOR.YYYYMMDD.patch, kept in the VERSION file beside a fingerprint of the app.

    It is worked out from the last *committed* VERSION, so building repeatedly while working does not
    run the number up: only a commit that changes the app does."""
    mark = hashlib.sha256(content.encode()).hexdigest()[:10]
    last = subprocess.run(["git", "-C", ROOT, "show", "HEAD:VERSION"], capture_output=True, text=True).stdout.split()
    if last and last[1] == mark and last[0].startswith(f"{MAJOR}."):
        version = last[0]
    else:
        today = date.today().strftime("%Y%m%d")
        major, day, patch = last[0].split(".") if last else ("0", "", "0")
        patch = int(patch) + 1 if (major, day) == (str(MAJOR), today) else 0
        version = f"{MAJOR}.{today}.{patch}"
    (ROOT / "VERSION").write_text(f"{version} {mark}\n")
    return version


def main():
    subprocess.run([sys.executable, ROOT / "data" / "gen_data.py"], check=True)
    subprocess.run([sys.executable, ROOT / "tools" / "validate.py"], check=True)
    data = json.dumps(json.loads((ROOT / "data" / "data.json").read_text()))
    data_js = "window.REALCHEMY_DATA=" + data.replace("<", "\\u003c") + ";"
    scripts = [data_js, (SRC / "engine.js").read_text(), (SRC / "app.js").read_text()]
    page = (SRC / "page.html").read_text()
    number = next_version(page + "".join(scripts) + Path(__file__).read_text())
    scripts.insert(0, f'window.REALCHEMY_VERSION="{number}";')

    preview = page + "".join(f"<script>\n{s}\n</script>\n" for s in scripts)
    (DIST / "preview.html").write_text(preview)

    APP.mkdir(parents=True, exist_ok=True)
    head_end = page.index("</style>") + len("</style>")
    head, body = page[:head_end], page[head_end:]
    head = re.sub(r'<meta name="claude:[^>]+>\n', "", head)
    html = (
        '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
        '<meta name="theme-color" content="#17120e">\n'
        '<link rel="manifest" href="manifest.webmanifest">\n'
        '<link rel="apple-touch-icon" href="icon-192.png">\n'
        '<style>[hidden]{display:none!important}body{padding-top:env(safe-area-inset-top)}</style>\n'
        f"{head}\n</head><body>{body}"
        '<script src="app.js"></script>\n'
        # A new copy takes over by itself in the background. The page on screen is still the old one,
        # so offer a reload. The very first visit also gets a new worker, which is not an update.
        '<script>if("serviceWorker" in navigator){const s=navigator.serviceWorker,had=!!s.controller;\n'
        's.addEventListener("controllerchange",()=>{if(had)document.getElementById("update").hidden=false});\n'
        'document.getElementById("update").onclick=()=>location.reload();\n'
        's.register("sw.js").then(r=>document.addEventListener("visibilitychange",()=>{if(!document.hidden)r.update().catch(()=>{})}));}</script>\n'
        "</body></html>\n"
    )
    bundle = "\n".join(scripts)
    (APP / "index.html").write_text(html)
    (APP / "app.js").write_text(bundle)
    (APP / "manifest.webmanifest").write_text(json.dumps({
        "name": "ReAlchemy", "short_name": "ReAlchemy", "start_url": "./", "scope": "./",
        "display": "standalone", "orientation": "portrait",
        "background_color": "#17120e", "theme_color": "#17120e",
        "icons": [{"src": f"icon-{n}.png", "sizes": f"{n}x{n}", "type": "image/png",
                   "purpose": "any maskable"} for n in (192, 512)],
    }, indent=1))
    for icon in (ROOT / "src").glob("icon-*.png"):
        shutil.copy(icon, APP / icon.name)
    version = hashlib.sha256((html + bundle).encode()).hexdigest()[:10]
    (APP / "sw.js").write_text(
        f'const CACHE="realchemy-{version}";\n'
        'const FILES=["./","index.html","app.js","manifest.webmanifest","icon-192.png","icon-512.png"];\n'
        'self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));\n'
        'self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("realchemy-")&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));\n'
        'self.addEventListener("fetch",e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));\n'
    )
    print(f"built version {number}: {APP} and {DIST / 'preview.html'}")


if __name__ == "__main__":
    main()
