from pathlib import Path
import hashlib
import json
import re

hub = Path(__file__).resolve().parent
art = hub.parent
root = art.parent
batch = json.loads((hub / 'batch.json').read_text())
checks = json.loads((hub / 'asset-validation.json').read_text())
assert checks['count'] == 20
assert all(all(r['checks'].values()) for r in checks['records'])
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
shared = art / 'luda-classic-motion-v1/in-game.js'
script = shared.read_text()

for old in json.loads((hub / 'previous-roster-sha256.json').read_text()):
    assert old['catalogEntry'] in script, old['id'] + ' catalog changed'
    assert sha(root / old['file']) == old['sha256'], old['id'] + ' sheet changed'

for c in batch:
    cid = c['id']
    folder = art / c['folder']
    short = c['npcId']
    asset = next(r for r in checks['records'] if r['id'] == cid)
    assert sha(folder / (short + '-original.png')) == asset['nativeSha256']
    for f in asset['frames']:
        assert sha(folder / f['file']) == f['sha256']
    entry = '{id:%s,name:%s,detail:%s,file:%s,standing:true}' % (
        json.dumps(cid, ensure_ascii=False),
        json.dumps(c['name'] + ' · Standing review', ensure_ascii=False),
        json.dumps(c['folder'], ensure_ascii=False),
        json.dumps(f'art/{c["folder"]}/{short}-review-sheet.png', ensure_ascii=False),
    )
    pattern = r'\{id:[\'\"]' + re.escape(cid) + r'[\'\"][^\n]+?\}'
    if re.search(pattern, script):
        script = re.sub(pattern, lambda _: entry, script, count=1)
    else:
        script = script.replace('  ];', ',\n   ' + entry + '\n  ];', 1)

option = "new Option('Next story NPCs · 20/20 standing designs','storynexttwenty')"
if "'storynexttwenty')" not in script:
    script = script.replace("new Option('All characters together','all')", option + ",new Option('All characters together','all')")
ids = json.dumps([c['id'] for c in batch])
if 'storynexttwenty:' not in script:
    script = script.replace('const groups={', 'const groups={storynexttwenty:' + ids + ',', 1)
else:
    script = re.sub(r'storynexttwenty:\[[^\]]*\]', lambda _: 'storynexttwenty:' + ids, script, count=1)
script = script.replace("'storytwenty'].includes(selection)", "'storytwenty','storynexttwenty'].includes(selection)")
script = script.replace("'storytwenty'].includes(selection)&&mapId", "'storytwenty','storynexttwenty'].includes(selection)&&mapId")
shared.write_text(script)

html = (art / 'luda-classic-motion-v1/in-game.html').read_text()
html = re.sub(r'<title>.*?</title>', '<title>Next story NPCs · Classic standing review</title>', html)
html = re.sub(r'<body[^>]*>', '<body data-character="storynexttwenty">', html)
(hub / 'in-game.html').write_text(html)
(hub / 'progress.json').write_text(json.dumps({
    'status': 'review-ready', 'total': 20,
    'published': [c['id'] for c in batch], 'remaining': [],
    'productionInstalled': False,
}, indent=2) + '\n')
print('Published 20 standing review sets; shared preview has 154 total sets')
