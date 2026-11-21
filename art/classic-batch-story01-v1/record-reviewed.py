"""Record only unchanged, visually reviewed candidates with complete provenance."""
from pathlib import Path
import datetime
import hashlib
import json
import sys

h = Path(__file__).resolve().parent
art = h.parent
batch = json.loads((h / 'batch.json').read_text())
visual = json.loads((h / 'visual-review-notes.json').read_text())
review = json.loads((h / 'parent-review.json').read_text())
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
for c in batch:
    cid = c['id']
    if cid not in sys.argv[1:]:
        continue
    d = art / c['folder']
    v = visual[cid]
    assert v['status'].startswith('visual-pass'), cid
    generation = json.loads((d / 'generation.json').read_text())
    assert sha(d / generation.get('nativeSource', cid + '-original.png')) == v['nativeSHA256'], cid
    for file, digest in v['frameSHA256'].items():
        assert sha(d / file) == digest, (cid, file)
    assert (d / generation.get('selectedPrompt', generation.get('promptFile'))).is_file(), cid
    assert (d / 'compare.html').is_file(), cid
    assert all(json.loads((d / 'asset-checks.json').read_text())['checks'].values()), cid
    audit = json.loads((h / ('packing-audit-' + cid + '.json')).read_text())
    assert audit['records'][0]['sourceSha256'] == v['nativeSHA256'], cid
    review[cid] = dict(v, status='passed', checkedAt=datetime.datetime.now(datetime.timezone.utc).isoformat())
    c['status'] = 'packed-review-ready'
    print('Recorded', cid)
(h / 'parent-review.json').write_text(json.dumps(review, indent=2) + '\n')
(h / 'batch.json').write_text(json.dumps(batch, indent=2) + '\n')
