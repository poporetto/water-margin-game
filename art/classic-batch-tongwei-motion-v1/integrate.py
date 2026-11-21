"""Publish this completed walking review to the shared art preview."""
from pathlib import Path
import hashlib
import json
import re
import sys

hub = Path(__file__).resolve().parent
art = hub.parent
batch = json.loads((hub / 'batch.json').read_text())
parent_review = json.loads((hub / 'parent-visual-review.json').read_text())
characters = batch['characters']
if '--ready-only' in sys.argv:
    characters = [c for c in characters if (art / c['motion'] / 'progress.json').exists() and json.loads((art / c['motion'] / 'progress.json').read_text())['status'] == 'review-ready' and parent_review.get(c['id'], {}).get('status') == 'packed-review-passed']
assert characters, 'No completed walking reviews to publish'

for character in characters:
    assert parent_review.get(character['id'], {}).get('status') == 'packed-review-passed', character['id'] + ' requires parent visual review'
    folder = art / character['motion']
    progress = json.loads((folder / 'progress.json').read_text())
    assert progress['status'] == 'review-ready', character['id']
    validation = json.loads((folder / 'validation.json').read_text())
    assert validation['losslessPacking'], character['id']
    assert len(validation['checks']) == 4, character['id']
    for check in validation['checks']:
        assert check['distinctFrames'] and check['noClipping'], character['id']
    assert len(character['neutralSHA256']) == 3, character['id'] + ' requires final neutral hashes'
    for facing, digest in character['neutralSHA256'].items():
        assert hashlib.sha256((folder / (facing + '-0.png')).read_bytes()).hexdigest() == digest, (character['id'], facing)
    for name in [character['id'] + '-walking.png', 'compare.html', 'generation.json']:
        assert (folder / name).is_file(), folder / name
    reviewed = parent_review[character['id']]
    assert hashlib.sha256((folder / (character['id'] + '-walking.png')).read_bytes()).hexdigest() == reviewed['sheetSHA256'], character['id'] + ' changed after visual review'
    audit = json.loads((hub / reviewed['sourceAudit']).read_text())
    checked = next(r for r in audit['results'] if r['id'] == character['id'])
    assert checked['completeExports'] and checked['losslessAtlasCells'] == 12, character['id'] + ' requires independent source audit'
    for frame in checked['frames']:
        assert hashlib.sha256((folder / frame['file']).read_bytes()).hexdigest() == frame['sha256'], character['id'] + ' frame changed after source audit'

preview = art / 'luda-classic-motion-v1/in-game.js'
script = preview.read_text()
for frozen in json.loads((hub / 'previous-roster-sha256.json').read_text()):
    assert frozen['catalogEntry'] in script, frozen['id'] + ' previous catalog changed'
    assert hashlib.sha256((art.parent / frozen['file']).read_bytes()).hexdigest() == frozen['sha256'], frozen['id'] + ' previous sheet changed'
template = (art / 'luda-classic-motion-v1/in-game.html').read_text()

def page(character, title):
    html = re.sub(r'<title>.*?</title>', '<title>' + title + '</title>', template)
    return re.sub(r'<body[^>]*>', '<body data-character="' + character + '">', html)

for character in characters:
    cid, name, folder = (character[key] for key in ['id', 'name', 'motion'])
    entry = "{id:'%s',name:'%s · Walking review',detail:'%s',file:'art/%s/%s-walking.png'}" % (cid, name, folder, folder, cid)
    script, count = re.subn(r"\{id:'" + cid + r"',[^\n]+?\}", lambda _: entry, script, count=1)
    assert count == 1, cid
    (art / folder / 'in-game.html').write_text(page(cid, name + ' · Classic walking review'))

complete = len(characters) == len(batch['characters'])
caption = 'Tong Wei batch · Walking reviews' if complete else f'Tong Wei batch · {len(characters)}/20 walking, others standing'
script, count = re.subn(r"new Option\('[^']*','tongweitwenty'\)", lambda _: "new Option('" + caption + "','tongweitwenty')", script, count=1)
assert count == 1, 'Batch selector label not found'
preview.write_text(script)
(hub / 'in-game.html').write_text(page(batch['group'], caption))
(hub / 'progress.json').write_text(json.dumps({
    'status': 'review-ready' if complete else 'in-progress',
    'total': len(batch['characters']),
    'published': [c['id'] for c in characters],
    'remaining': [c['id'] for c in batch['characters'] if c not in characters],
    'productionInstalled': False,
}, indent=2) + '\n')
print(f'Published {len(characters)} walking reviews into the shared preview.')
