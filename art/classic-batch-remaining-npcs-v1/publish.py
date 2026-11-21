import hashlib
import html
import json
import re
import sys
from pathlib import Path

hub = Path(__file__).resolve().parent
art = hub.parent
root = art.parent
catalog = art / 'luda-classic-motion-v1/in-game.js'
roster = json.loads((hub / 'roster.json').read_text())
script = catalog.read_text()
selection = set(sys.argv[1:])
assert selection and selection <= {entry['id'] for entry in roster}, 'Provide reviewed roster IDs'


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def js(value):
    return json.dumps(value, ensure_ascii=False)


for entry in roster:
    if entry['id'] not in selection:
        continue
    folder = art / entry['folder']
    short = entry['npcId']
    checks = json.loads((folder / 'asset-checks.json').read_text())
    sheet = folder / f'{short}-review-sheet.png'
    assert checks['id'] == entry['id'] and all(checks['checks'].values())
    assert digest(sheet) == checks['sheetSha256']
    assert digest(folder / f'{short}-original.png') == checks['nativeSha256']
    assert digest(folder / 'prompt-v1.txt') == checks['promptSha256']
    assert all(digest(folder / frame['file']) == frame['sha256'] for frame in checks['frames'])
    if re.search(r'\{id:[\'"]' + re.escape(entry['id']) + r'[\'"]', script):
        continue
    relative = str(sheet.relative_to(root))
    record = f'{{id:{js(entry["id"])},name:{js(entry["name"] + " · Standing review")},detail:{js(entry["folder"])},file:{js(relative)},standing:true}}'
    marker = "  ];\n  const selector=document.getElementById('preview-character');"
    assert script.count(marker) == 1, 'Shared preview catalog boundary changed'
    script = script.replace(marker, '   ,\n   ' + record + '\n' + marker, 1)
    detail = (art / 'npc-warden-classic-v1/compare.html').read_text()
    detail = detail.replace('Camp Warden', html.escape(entry['name'])).replace('src="warden-', f'src="{short}-')
    detail = detail.replace('href="warden-original.png"', f'href="{short}-original.png"')
    detail = detail.replace('../classic-batch-story02-v1/in-game.html', '../luda-classic-motion-v1/in-game.html')
    detail = detail.replace('Review candidate; no walking or production installation.', 'Standing sprite review.')
    if entry['portrait']:
        detail = detail.replace('assets/portraits/warden-expressions.png', html.escape(entry['portrait'], quote=True))
    else:
        detail = re.sub(r'<h2>Portrait identity</h2><img class="portrait"[^>]+>', '', detail)
    (folder / 'compare.html').write_text(detail)

published = [entry['id'] for entry in roster if f'{{id:{js(entry["id"])},' in script]
remaining = [entry['id'] for entry in roster if entry['id'] not in published]
assert selection <= set(published)
groups = {
    f'remainingNpcBatch{i // 20 + 1}': published[i:i + 20]
    for i in range(0, len(published), 20)
}
group_declaration = '  const remainingNpcGroups=' + js(groups) + ';'
if '  const remainingNpcGroups=' in script:
    script = re.sub(r'^  const remainingNpcGroups=.*;$', lambda _: group_declaration, script, count=1, flags=re.M)
else:
    options = "  selector.replaceChildren("
    assert script.count(options) == 1
    script = script.replace(options, group_declaration + '\n' + options, 1)
    script = script.replace(
        "new Option('All characters together','all')",
        "...Object.entries(remainingNpcGroups).map(([key,ids],i)=>new Option('Remaining NPCs · Group '+(i+1)+' ('+ids.length+')',key)),new Option('All characters together','all')",
        1,
    )
    script = script.replace('const groups={', 'const groups={...remainingNpcGroups,', 1)
    script = script.replace("'storynexttwenty'].includes(selection)", "'storynexttwenty',...Object.keys(remainingNpcGroups)].includes(selection)")
catalog.write_text(script)
preview = (art / 'luda-classic-motion-v1/in-game.html').read_text()
preview = re.sub(r'<title>.*?</title>', '<title>Remaining NPCs · Classic sprite review</title>', preview)
preview = re.sub(r'<body[^>]*>', '<body data-character="remainingNpcBatch1">', preview, count=1)
(hub / 'in-game.html').write_text(preview)
progress = {
    'status': 'standing-in-progress' if remaining else 'standing-review-ready',
    'total': len(roster),
    'publishedStanding': published,
    'remainingStanding': remaining,
    'walkingPolicy': 'Only animate movement supported by game code',
    'productionInstalled': False,
}
(hub / 'progress.json').write_text(json.dumps(progress, indent=2) + '\n')
print(f'{len(published)} of {len(roster)} standing reviews in the shared preview')
