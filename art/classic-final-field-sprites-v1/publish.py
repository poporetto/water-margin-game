"""Publish visually reviewed field sprites to the shared game preview."""

import argparse
import html
import json
import re
from pathlib import Path

hub = Path(__file__).resolve().parent
art = hub.parent
root = art.parent
shared = art / "luda-classic-motion-v1"
catalog = shared / "in-game.js"
batch = json.loads((hub / "batch.json").read_text())
by_id = {entry["id"]: entry for entry in batch}
progress_file = hub / "progress.json"
progress = json.loads(progress_file.read_text()) if progress_file.exists() else {}
standing = set(progress.get("publishedStanding", []))
walking = set(progress.get("publishedWalking", []))
script = catalog.read_text()

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--standing", nargs="*", default=[])
parser.add_argument("--walking", nargs="*", default=[])
args = parser.parse_args()


def publish(entry, detail, sheet, still):
    global script
    sprite_id = entry["id"]
    fields = {
        "id": sprite_id,
        "name": entry["name"] + (" · Standing review" if still else " · Walking review"),
        "detail": detail.relative_to(art).as_posix(),
        "file": sheet.relative_to(root).as_posix(),
    }
    if still:
        fields["standing"] = True
    line = "   {" + ",".join(f"{key}:{json.dumps(value)}" for key, value in fields.items()) + "}"
    target = r"^   \{id:(['\"])" + re.escape(sprite_id) + r"\1,[^\n]*\}$"
    script, count = re.subn(target, lambda _: line, script, flags=re.M)
    if not count:
        marker = "\n  ];\n  const selector="
        assert script.count(marker) == 1
        script = script.replace(marker, "\n   ,\n" + line + marker, 1)
    else:
        assert count == 1


def detail_page(directory, name, asset, caption, preview):
    title = html.escape(name)
    (directory / "compare.html").write_text(f"""<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} sprite review</title>
<style>
  body {{ max-width: 720px; margin: auto; padding: 20px; background: #181711; color: #f5e6cc;
    font: 16px/1.5 system-ui, sans-serif; }}
  a {{ color: #edc58b; }}
  img {{ max-width: 100%; height: auto; image-rendering: pixelated; }}
</style>
<h1>{title}</h1>
<p>{caption}</p>
<p><a href="{preview}">In-game preview</a></p>
<img src="{asset}" alt="{title} sprite artwork">
</html>
""")


for sprite_id in args.standing:
    entry = by_id[sprite_id]
    assert entry["category"] == "npc"
    directory = art / entry["folder"]
    check = json.loads((directory / "asset-checks.json").read_text())
    assert check["id"] == sprite_id and all(check["checks"].values())
    name = entry["npcId"]
    detail_page(directory, entry["name"], name + "-turnaround.png", "Front, left and back standing views.",
                "../" + hub.name + "/in-game.html")
    if sprite_id not in walking:
        publish(entry, directory, directory / (name + "-review-sheet.png"), True)
    standing.add(sprite_id)

for sprite_id in args.walking:
    entry = by_id[sprite_id]
    assert entry["walking"]
    directory = hub / "candidates" / sprite_id
    report = json.loads((directory / "validation.json").read_text())
    sheet = directory / (sprite_id + "-walking.png")
    contact = sprite_id + "-game-contact.png"
    assert report["losslessPacking"] and report["nativeRGBAColors"] and len(report["checks"]) == 4
    assert sheet.exists() and (directory / contact).exists()
    detail_page(directory, entry["name"], contact,
                "Front, left, right and back. Each row shows the neutral and the two strides.", "../../in-game.html")
    publish(entry, directory, sheet, False)
    walking.add(sprite_id)

npc_ids = [entry["id"] for entry in batch if entry["category"] == "npc" and entry["id"] in standing]
if npc_ids:
    group = "  const finalStoryNpcs=" + json.dumps(npc_ids) + ";"
    if "  const finalStoryNpcs=" in script:
        script = re.sub(r"^  const finalStoryNpcs=.*;$", lambda _: group, script, count=1, flags=re.M)
    else:
        script = script.replace("  selector.replaceChildren(", group + "\n  selector.replaceChildren(", 1)
        script = script.replace("new Option('All characters together','all')",
                                "new Option('Cai Jing, Han Bolong and Ouyang','finalStoryNpcs'),new Option('All characters together','all')", 1)
        script = script.replace("const groups={", "const groups={finalStoryNpcs,", 1)
        script = script.replace("'storynexttwenty',...Object.keys(recentNpcWalks)",
                                "'storynexttwenty','finalStoryNpcs',...Object.keys(recentNpcWalks)", 1)

party_count = sum(entry["category"] == "party" and entry["id"] in walking for entry in batch)
if party_count:
    script = re.sub(r"'Tang Long batch · [^']+'(?=,'tanglongtwenty')",
                    f"'Tang Long batch · {party_count}/20 walking reviews'", script, count=1)
catalog.write_text(script)

page = (art / "classic-batch-tanglong-v1" / "in-game.html").read_text()
page = re.sub(r"<title>.*?</title>", "<title>Final Classic field sprite reviews</title>", page)
(hub / "in-game.html").write_text(page)

progress = {
    "publishedStanding": npc_ids,
    "publishedWalking": [entry["id"] for entry in batch if entry["id"] in walking],
    "remainingStanding": [entry["id"] for entry in batch if entry["category"] == "npc" and entry["id"] not in standing],
    "remainingWalking": [entry["id"] for entry in batch if entry["walking"] and entry["id"] not in walking],
}
progress_file.write_text(json.dumps(progress, indent=2) + "\n")
print(f"{len(standing)}/3 NPC standing sets, {len(walking)}/22 walking sets in the shared preview")
