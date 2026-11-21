"""Publish checked standing candidates without changing the shared roster."""
from pathlib import Path
import hashlib
import json
import re

hub = Path(__file__).resolve().parent
art = hub.parent
batch = json.loads((hub / 'batch.json').read_text())
qa = json.loads((hub / 'parent-review.json').read_text())
ready = [c for c in batch if qa.get(c['id'], {}).get('status') == 'passed']
assert ready, 'No checked candidates'
script = (art / 'luda-classic-motion-v1/in-game.js').read_text()
for c in ready:
    cid, folder = c['id'], c['folder']
    for filename, digest in qa[cid]['frameSHA256'].items():
        assert hashlib.sha256((art / folder / filename).read_bytes()).hexdigest() == digest
    entry = json.dumps(dict(id=cid, name=c['name'] + ' · Standing review', detail=folder,
                            file=f'art/{folder}/{cid}-review-sheet.png', standing=True))
    pattern = r"\{id:'" + cid + r"',[^\n]+?\}"
    if re.search(pattern, script):
        script = re.sub(pattern, lambda _: entry, script, count=1)
    else:
        script = script.replace('  ];', ',\n' + entry + '\n  ];', 1)
label = f'Tang Long batch · {len(ready)}/20 standing designs'
script = script.replace("new Option('All characters together','all')",
                        f"new Option('{label}','tanglongtwenty'),new Option('All characters together','all')")
script = script.replace('const groups={', 'const groups={tanglongtwenty:' + json.dumps([c['id'] for c in ready]) + ',', 1)
script = script.replace("'peixuantwenty','tongweitwenty']", "'peixuantwenty','tongweitwenty','tanglongtwenty']")
# Keep up to 114 characters above the controls at the existing game scale.
script = script.replace('entries.length>84?16:', 'entries.length>96?18:entries.length>84?16:')
script = script.replace("selection==='all'&&entries.length>84?19:", "selection==='all'&&entries.length>96?17:selection==='all'&&entries.length>84?19:")
script = script.replace("selection==='all'&&entries.length>64?28:", "selection==='all'&&entries.length>96?26:selection==='all'&&entries.length>64?28:")
script = script.replace('y=origin.y+(grouped()', "y=origin.y-(selection==='all'&&entries.length>96?12:0)+(grouped()")
(hub / 'review.js').write_text(script)
html = (art / 'luda-classic-motion-v1/in-game.html').read_text()
html = re.sub(r'<title>.*?</title>', '<title>Tang Long batch · Standing designs</title>', html)
html = re.sub(r'<body[^>]*>', '<body data-character="tanglongtwenty">', html)
html = html.replace('art/luda-classic-motion-v1/in-game.js', 'art/classic-batch-tanglong-v1/review.js')
(hub / 'in-game.html').write_text(html)
(hub / 'progress.json').write_text(json.dumps(dict(status='in-progress', total=20,
    published=[c['id'] for c in ready], remaining=[c['id'] for c in batch if c not in ready],
    preview='isolated-review', productionInstalled=False), indent=2) + '\n')
print(f'Published {len(ready)}/20 checked standing designs in isolated game preview')
