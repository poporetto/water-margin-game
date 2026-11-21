"""Add visually reviewed NPC walks to the existing local sprite selector."""

import html
import json
import re
import sys
from pathlib import Path

folder = Path(__file__).resolve().parent
art = folder.parent
root = art.parent
standing = art / "classic-batch-remaining-npcs-v1"
selector = art / "luda-classic-motion-v1" / "in-game.js"
roster = {row["id"]: row for row in json.loads((standing / "roster.json").read_text())}
evidence = json.loads((standing / "movement-inventory.json").read_text())["entries"]
entrances = {row["id"]: row for row in json.loads((folder / "verified-entrances.json").read_text())}
eligible = {row["id"]: row for row in evidence if row["moves"] or row["id"] in entrances}
source = selector.read_text()
published = []

for sprite_id in dict.fromkeys(sys.argv[1:]):
    assert sprite_id in eligible, f"No direct movement evidence for {sprite_id}"
    character = roster[sprite_id]
    candidate = folder / "candidates" / sprite_id
    sheet = candidate / f"{sprite_id}-walking.png"
    report = json.loads((candidate / "validation.json").read_text())
    contact = f"{sprite_id}-game-contact.png"
    assert sheet.is_file() and (candidate / contact).is_file()
    assert report["losslessPacking"] and len(report["checks"]) == 4

    detail = str(candidate.relative_to(art))
    sprite = str(sheet.relative_to(root))
    name = character["name"]
    record = ",".join(f"{key}:{json.dumps(value)}" for key, value in {
        "id": sprite_id, "name": name + " · Walking review", "detail": detail, "file": sprite,
    }.items())
    pattern = r"^   \{id:" + re.escape(json.dumps(sprite_id)) + r",[^\n]*\}$"
    source, changes = re.subn(pattern, lambda _: "   {" + record + "}", source, flags=re.M)
    assert changes == 1, f"Missing unique preview entry for {sprite_id}"

    name = html.escape(name)
    (candidate / "compare.html").write_text(f"""<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{name} walking review</title>
<style>
  body {{ max-width: 720px; margin: auto; padding: 20px; background: #181711; color: #f5e6cc;
    font: 16px/1.5 system-ui, sans-serif; }}
  a {{ color: #edc58b; }}
  img {{ max-width: 100%; height: auto; image-rendering: pixelated; }}
</style>
<h1>{name}</h1>
<p>Neutral, first stride and opposing stride. Rows show front, left, right and back.</p>
<p><a href="../../in-game.html">In-game preview</a> · <a href="{sheet.name}">Walking PNG</a></p>
<img src="{contact}" alt="{name} walking poses on the game background">
</html>
""")

for sprite_id in eligible:
    if f'file:"art/{folder.name}/candidates/{sprite_id}/{sprite_id}-walking.png"' in source:
        published.append(sprite_id)

if published:
    groups = {
        f"recentNpcWalk{i // 20 + 1}": published[i:i + 20]
        for i in range(0, len(published), 20)
    }
    group = "  const recentNpcWalks=" + json.dumps(groups) + ";"
    options = "...Object.entries(recentNpcWalks).map(([key,ids],i)=>new Option('Recent NPC walks · Group '+(i+1)+' ('+ids.length+')',key)),"
    if "  const recentNpcWalks=" in source:
        source = re.sub(r"^  const recentNpcWalks=.*;$", lambda _: group, source, count=1, flags=re.M)
        source = source.replace("new Option('Recent NPCs · Walking reviews','recentNpcWalks'),", options, 1)
        source = source.replace("const groups={...remainingNpcGroups,recentNpcWalks,", "const groups={...remainingNpcGroups,...recentNpcWalks,", 1)
        source = source.replace("'storynexttwenty','recentNpcWalks',...Object.keys(remainingNpcGroups)",
                                "'storynexttwenty',...Object.keys(recentNpcWalks),...Object.keys(remainingNpcGroups)", 1)
    else:
        source = source.replace("  selector.replaceChildren(", group + "\n  selector.replaceChildren(", 1)
        source = source.replace("new Option('All characters together','all')",
                                options + "new Option('All characters together','all')", 1)
        source = source.replace("const groups={...remainingNpcGroups,", "const groups={...remainingNpcGroups,...recentNpcWalks,", 1)
        source = source.replace("'storynexttwenty',...Object.keys(remainingNpcGroups)",
                                "'storynexttwenty',...Object.keys(recentNpcWalks),...Object.keys(remainingNpcGroups)", 1)
    selector.write_text(source)
    page = (standing / "in-game.html").read_text()
    page = re.sub(r"<title>.*?</title>", "<title>Recent NPC walking review</title>", page)
    page = re.sub(r'<body data-character="[^"]*">', '<body data-character="recentNpcWalk1">', page, count=1)
    (folder / "in-game.html").write_text(page)

progress = {
    "scope": "NPCs with direct movement evidence among the 143 latest standing designs.",
    "published": published,
    "remaining": [sprite_id for sprite_id in eligible if sprite_id not in published],
    "conditionalEntrances": [row["id"] for row in evidence if row["id"] not in eligible and row["stagedEntries"]],
}
(folder / "progress.json").write_text(json.dumps(progress, indent=2) + "\n")
print(f"{len(published)} of {len(eligible)} documented movers in the walking preview")
