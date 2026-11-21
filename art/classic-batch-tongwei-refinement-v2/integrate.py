"""Publish only the fully audited consistency revision to the shared preview."""
from pathlib import Path
import hashlib
import json
import re

hub=Path(__file__).resolve().parent
art=hub.parent
batch=json.loads((hub/'batch.json').read_text())
review=json.loads((hub/'parent-visual-review.json').read_text())
audit={r['id']:r for r in json.loads((hub/'revision-audit.json').read_text())['results']}
baseline=json.loads((hub/'baseline-sha256.json').read_text())
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for c in batch['characters']:
    cid=c['id'];folder=art/c['motion']
    assert review.get(cid,{}).get('status')=='packed-review-passed', cid+' visual review pending'
    assert sha(folder/(cid+'-walking.png'))==review[cid]['sheetSHA256'], cid+' changed since visual review'
    assert json.loads((folder/'progress.json').read_text())['status']=='review-ready', cid
    assert len(audit[cid]['frames'])==12 and len(audit[cid]['exactNeutrals'])==3, cid
    for frame in audit[cid]['frames']:
        assert sha(folder/frame['file'])==frame['sha256'], cid+' changed since audit'
    for filename,digest in baseline[cid].items():
        assert sha(art/c['baseline']/filename)==digest, cid+' original review changed'
    for direction,digest in c['neutralSHA256'].items():
        assert sha(folder/(direction+'-0.png'))==digest, cid+' original neutral changed'

shared=art/'luda-classic-motion-v1/in-game.js'
script=shared.read_text()
for frozen in json.loads((hub/'unaffected-catalog-sha256.json').read_text()):
    assert frozen['entry'] in script, frozen['id']+' unaffected catalog changed'
    assert sha(art.parent/frozen['file'])==frozen['sha256'], frozen['id']+' unaffected sheet changed'
template=(art/'luda-classic-motion-v1/in-game.html').read_text()
for c in batch['characters']:
    cid=c['id'];folder=art/c['motion']
    entry="{id:'%s',name:'%s · Consistency revision',detail:'%s',file:'art/%s/%s-walking.png'}"%(cid,c['name'],c['motion'],c['motion'],cid)
    script,n=re.subn(r"\{id:'"+cid+r"',[^\n]+?\}",lambda _:entry,script,count=1)
    assert n==1,cid
    page=re.sub(r'<title>.*?</title>','<title>'+c['name']+' · Revised walking</title>',template)
    page=re.sub(r'<body[^>]*>','<body data-character="'+cid+'">',page)
    (folder/'in-game.html').write_text(page)
    if not (folder/'compare.html').exists():
        (folder/'compare.html').write_text((art/c['baseline']/'compare.html').read_text())
script=re.sub(r"new Option\('[^']*','tongweitwenty'\)","new Option('Tong Wei batch · Revised tones and proportions','tongweitwenty')",script,count=1)
shared.write_text(script)
(hub/'progress.json').write_text(json.dumps({'status':'review-ready','published':[c['id'] for c in batch['characters']],'remaining':[],'productionInstalled':False},indent=2)+'\n')
print('Published all 11 revised sets; original v1 frames and production sprites preserved.')
