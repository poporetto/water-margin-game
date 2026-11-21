"""Publish reviewed single-pose PNGs to the local battle art gallery."""

import html
import json
import sys
from pathlib import Path

folder = Path(__file__).resolve().parent
roster = json.loads((folder / "roster.json").read_text())
by_id = {entry["id"]: entry for entry in roster}
progress = folder / "progress.json"
published = set(json.loads(progress.read_text())["published"] if progress.exists() else [])

for sprite_id in sys.argv[1:]:
    entry = by_id[sprite_id]
    if not (folder / "candidates" / sprite_id / entry["filename"]).is_file():
        raise FileNotFoundError(sprite_id)
    published.add(sprite_id)

cards = []
for entry in roster:
    sprite_id = entry["id"]
    if sprite_id not in published:
        continue
    name = html.escape(entry["name"])
    background = html.escape(entry["background"], quote=True)
    filename = html.escape(entry["filename"], quote=True)
    packing = json.loads((folder / "candidates" / sprite_id / "packing.json").read_text())
    aliases = ", ".join(alias["name"] for alias in entry["aliases"][1:])
    alias_label = f"<small>{html.escape(aliases)}</small>" if aliases else ""
    cards.append(f'''<figure>
  <div class="scene" style="background-image:url('../../assets/backgrounds-web/{background}.webp')">
    <img loading="lazy" alt="{name}" width="{packing["width"] // 2}" height="128"
      src="candidates/{sprite_id}/{filename}">
  </div>
  <figcaption>{name}{alias_label}</figcaption>
</figure>''')

(folder / "index.html").write_text(f'''<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Water Margin static combat art</title>
<style>
  body {{ margin: 0 auto; max-width: 1440px; padding: 24px; background: #171510; color: #f1e3c6;
    font: 16px/1.45 system-ui,sans-serif; }}
  h1 {{ font: 700 32px/1.2 Georgia,serif; margin-bottom: 8px; }}
  p {{ margin: 0 0 24px; }}
  a {{ color: #ffd79d; }}
  main {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(min(290px,100%),1fr)); gap: 16px; }}
  figure {{ margin: 0; background: #211c15; border: 1px solid #554739; }}
  .scene {{ height: 190px; display: flex; justify-content: center; align-items: start;
    background-position: center; background-size: cover; overflow: hidden; }}
  img {{ margin-top: 35px; max-width: 100%; object-fit: contain; image-rendering: pixelated; }}
  figcaption {{ padding: 9px 12px; font-weight: 600; }}
  small {{ display: block; color: #c6b79c; font-weight: 400; }}
</style>
<h1>Static combat art</h1>
<p>{len(published)} of {len(roster)} designs ready for review · <a href="../classic-batch-remaining-npcs-v1/in-game.html">Standing NPC preview</a></p>
<main>
{chr(10).join(cards)}
</main>
</html>
''')
progress.write_text(json.dumps({
    "published": [entry["id"] for entry in roster if entry["id"] in published],
    "remaining": [entry["id"] for entry in roster if entry["id"] not in published],
}, indent=2) + "\n")
print(f"{len(published)} of {len(roster)} designs in static art preview")
