#!/usr/bin/env python3
"""Puts everything in src/ into index.html, and src/sweep.html into sweep.html. Needs only Python 3."""
import base64, json, pathlib

src = pathlib.Path(__file__).resolve().parent
read = lambda name: (src / name).read_text(encoding="utf-8").rstrip()

fonts = ""
for family, stem, weights in (("Barlow", "barlow", (500, 600)),
                              ("Barlow Semi Condensed", "barlow-semi-condensed", (600, 700))):
    for weight in weights:
        data = base64.b64encode((src / "fonts" / f"{stem}-latin-{weight}-normal.woff2").read_bytes()).decode()
        fonts += (f"@font-face{{font-family:'{family}';font-weight:{weight};font-display:block;"
                  f"src:url(data:font/woff2;base64,{data}) format('woff2')}}\n")

page = read("page.html") + "\n"
page = page.replace("/*STYLE*/", read("style.css").replace("/*FONTS*/", fonts) + "\n")
page = page.replace("/*MENUS*/", "const STOCK_TEXT=" + json.dumps(json.dumps(json.loads(read("menus.json")), ensure_ascii=False, separators=(",", ":")), ensure_ascii=False).replace("</", "<\\/") + ";")
for mark, name in (("/*CORE*/", "core.js"), ("/*PANEL*/", "panel.js"), ("/*USB*/", "usb.js"), ("/*PRACTICE*/", "practice.js"), ("/*UI*/", "ui.js")):
    page = page.replace(mark, read(name))

(src.parent / "index.html").write_text(page, encoding="utf-8")
print(f"index.html: {len(page) // 1024} KB")
(src.parent / "sweep.html").write_text(read("sweep.html").replace("/*FONTS*/", fonts) + "\n", encoding="utf-8")
