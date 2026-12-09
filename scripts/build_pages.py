#!/usr/bin/env python3
"""Generate the static GitHub Pages build in docs/ from static/."""
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STATIC = ROOT / "static"
DOCS = ROOT / "docs"
BASE = "/giallpro"


def main():
    DOCS.mkdir(exist_ok=True)
    out_static = DOCS / "static"
    if out_static.exists():
        shutil.rmtree(out_static)
    out_static.mkdir()

    for item in STATIC.iterdir():
        if item.name == "index.html":
            continue
        dest = out_static / item.name
        if item.is_dir():
            shutil.copytree(item, dest)
        else:
            shutil.copy2(item, dest)

    html = (STATIC / "index.html").read_text()
    html = html.replace('href="/static/', f'href="{BASE}/static/')
    html = html.replace('src="/static/', f'src="{BASE}/static/')
    html = html.replace('href="/manifest.webmanifest"', f'href="{BASE}/manifest.webmanifest"')
    (DOCS / "index.html").write_text(html)

    app_js = (out_static / "app.js").read_text()
    app_js = app_js.replace('"/static/', f'"{BASE}/static/')
    app_js = app_js.replace('"/sw.js"', f'"{BASE}/sw.js"')
    (out_static / "app.js").write_text(app_js)

    sw = (STATIC / "sw.js").read_text()
    sw = sw.replace('"/static/', f'"{BASE}/static/')
    sw = sw.replace('"/manifest.webmanifest"', f'"{BASE}/manifest.webmanifest"')
    sw = sw.replace('"/api/"', f'"{BASE}/api/"')
    sw = sw.replace('  "/",', f'  "{BASE}/",')
    sw = sw.replace('caches.put("/", copy)', f'caches.put("{BASE}/", copy)')
    sw = sw.replace('caches.match("/")', f'caches.match("{BASE}/")')
    (DOCS / "sw.js").write_text(sw)

    manifest = json.loads((STATIC / "manifest.webmanifest").read_text())
    manifest["id"] = f"{BASE}/"
    manifest["start_url"] = f"{BASE}/"
    manifest["scope"] = f"{BASE}/"
    for icon in manifest.get("icons", []):
        icon["src"] = BASE + icon["src"]
    for shortcut in manifest.get("shortcuts", []):
        shortcut["url"] = BASE + shortcut["url"]
        for icon in shortcut.get("icons", []):
            icon["src"] = BASE + icon["src"]
    (DOCS / "manifest.webmanifest").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n"
    )

    (DOCS / ".nojekyll").write_text("")
    print("docs/ generated for", BASE)


if __name__ == "__main__":
    main()
