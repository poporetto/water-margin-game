"""Verify the reviewed standing batch and freeze the final evidence."""
from pathlib import Path
import datetime, hashlib, json, os, subprocess

hub = Path(__file__).resolve().parent
root = hub.parent.parent
read = lambda p: json.loads(p.read_text())
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
batch = read(hub / 'batch.json')
reviews = read(hub / 'parent-review.json')
progress = read(hub / 'progress.json')
browser = read(hub / 'browser-checks.json')
assert len(batch) == 20
assert progress['published'] == [c['id'] for c in batch]
assert progress['remaining'] == [] and not progress['productionInstalled']
assert browser['ready'] == progress['published']
assert browser['errors'] == [] and browser['allCount'] == 94
env = os.environ.copy()
env['NODE_PATH'] = '/Users/andriastaniwan/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'
script = (root / 'art/luda-classic-motion-v1/in-game.js').read_text()
old = read(hub / 'previous-roster-sha256.json')
assert len(old) == 74
for entry in old:
    assert entry['catalogEntry'] in script, entry['id']
    assert sha(root / entry['file']) == entry['sha256'], entry['id']
for character in batch:
    cid = character['id']
    folder = hub.parent / character['folder']
    reviewed = reviews[cid]
    assert reviewed['status'] == 'passed'
    assert sha(folder / (cid + '-original.png')) == reviewed['nativeSHA256'], cid
    generation = read(folder / 'generation.json')
    declared = generation.get('nativeSha256') or generation.get('selectedNativeSha256') or generation.get('outputSha256')
    assert declared == reviewed['nativeSHA256'], cid + ' provenance hash'
    assert (folder / generation['selectedPrompt']).is_file(), cid + ' selected prompt'
    for name, digest in reviewed['frameSHA256'].items():
        assert sha(folder / name) == digest, cid + ' ' + name
    subprocess.run(['node', str(folder / 'check-assets.cjs')], env=env, check=True, stdout=subprocess.DEVNULL)
subprocess.run(['node', str(hub / 'audit.cjs')], env=env, check=True)
assert len(read(hub / 'packing-audit.json')['records']) == 20
revision_baseline = hub / 'front-revision-baseline.json'
if revision_baseline.exists():
    for entry in read(revision_baseline):
        # Keep original source/exports for before-and-after review.
        for name, digest in entry['files'].items():
            assert sha(hub.parent / entry['folder'] / name) == digest, entry['id'] + ' original changed'
        selected = next(c for c in batch if c['id'] == entry['id'])
        preserved = ['left', 'back'] if entry['id'] in ['yangchun', 'zhoutong'] else ['front', 'left', 'back']
        for direction in preserved:
            name = entry['id'] + '-' + direction + '.png'
            assert sha(hub.parent / selected['folder'] / name) == entry['files'][name], name + ' changed unexpectedly'
report = dict(status='passed', checkedAt=datetime.datetime.now(datetime.timezone.utc).isoformat(),
              standingDesigns=20, directionalViews=60, previousWalkingSetsUnchanged=74,
              selectorEntries=94, nativeRGBAUnchanged=True, losslessStandingAtlases=True,
              transparentBackgrounds=True, noFrameClipping=True, parentVisualReview=True,
              browserErrors=[], productionInstalled=False,
              evidence=['parent-review.json', 'packing-audit.json', 'browser-checks.json',
                        'previous-roster-sha256.json'])
(hub / 'final-validation.json').write_text(json.dumps(report, indent=2) + '\n')
print('PASS: 20 standing designs, 60 views, 74 prior sheets unchanged, 94 preview entries')
