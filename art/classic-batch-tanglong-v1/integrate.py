from pathlib import Path
import json,re,hashlib
h=Path(__file__).resolve().parent;art=h.parent;root=art.parent
b=json.loads((h/'batch.json').read_text());qa=json.loads((h/'parent-review.json').read_text());ready=[c for c in b if qa.get(c['id'],{}).get('status')=='passed'];assert ready,'No reviewed designs'
s=(art/'luda-classic-motion-v1/in-game.js').read_text()
for old in json.loads((h/'previous-roster-sha256.json').read_text()):
 assert old['catalogEntry'] in s,old['id']+' old catalog changed'
 assert hashlib.sha256((root/old['file']).read_bytes()).hexdigest()==old['sha256'],old['id']+' old sheet changed'
for c in ready:
 cid=c['id'];d=art/c['folder'];q=qa[cid]
 assert hashlib.sha256((d/(cid+'-original.png')).read_bytes()).hexdigest()==q['nativeSHA256'],cid+' source changed'
 for f,digest in q['frameSHA256'].items():assert hashlib.sha256((d/f).read_bytes()).hexdigest()==digest,cid+' export changed'
 assert all(json.loads((d/'asset-checks.json').read_text())['checks'].values()),cid
 entry="{id:'%s',name:'%s · Standing review',detail:'%s',file:'art/%s/%s-review-sheet.png',standing:true}"%(cid,c['name'],c['folder'],c['folder'],cid)
 pat=r"\{id:'"+cid+r"',[^\n]+?\}"
 if re.search(pat,s):s=re.sub(pat,lambda _:entry,s,count=1)
 else:s=s.replace('  ];',',\n   '+entry+'\n  ];',1)
label=f'Tang Long batch · {len(ready)}/20 standing designs'
if "'tanglongtwenty'" not in s:s=s.replace("new Option('All characters together','all')","new Option('"+label+"','tanglongtwenty'),new Option('All characters together','all')")
else:s=re.sub(r"new Option\('[^']*','tanglongtwenty'\)","new Option('"+label+"','tanglongtwenty')",s)
ids=json.dumps([c['id'] for c in ready])
if 'tanglongtwenty:' not in s:s=s.replace('const groups={','const groups={tanglongtwenty:'+ids+',',1)
else:s=re.sub(r'tanglongtwenty:\[[^\]]*\]',lambda _:'tanglongtwenty:'+ids,s,count=1)
s=s.replace("'peixuantwenty','tongweitwenty']","'peixuantwenty','tongweitwenty','tanglongtwenty']")
s=s.replace('entries.length>64?14:', 'entries.length>84?16:entries.length>64?14:')
s=s.replace("selection==='all'&&entries.length>64?22:","selection==='all'&&entries.length>84?19:selection==='all'&&entries.length>64?22:")
# Idempotent safeguard against re-inserting conditions on later progressive publication.
s=s.replace('entries.length>84?16:entries.length>84?16:','entries.length>84?16:')
s=s.replace("selection==='all'&&entries.length>84?19:selection==='all'&&entries.length>84?19:","selection==='all'&&entries.length>84?19:")
if 'entries.length>96?18:' not in s:
 s=s.replace('entries.length>84?16:', 'entries.length>96?18:entries.length>84?16:')
 s=s.replace("selection==='all'&&entries.length>84?19:", "selection==='all'&&entries.length>96?17:selection==='all'&&entries.length>84?19:")
 s=s.replace("selection==='all'&&entries.length>64?28:", "selection==='all'&&entries.length>96?26:selection==='all'&&entries.length>64?28:")
 s=s.replace('y=origin.y+(grouped()', "y=origin.y-(selection==='all'&&entries.length>96?12:0)+(grouped()")
(art/'luda-classic-motion-v1/in-game.js').write_text(s)
t=(art/'luda-classic-motion-v1/in-game.html').read_text();t=re.sub(r'<title>.*?</title>','<title>Tang Long batch · Classic standing review</title>',t);t=re.sub(r'<body[^>]*>','<body data-character="tanglongtwenty">',t);(h/'in-game.html').write_text(t)
(h/'progress.json').write_text(json.dumps({'status':'review-ready' if len(ready)==20 else 'in-progress','total':20,'published':[c['id'] for c in ready],'remaining':[c['id'] for c in b if c not in ready],'productionInstalled':False},indent=2)+'\n')
print('Published',len(ready),'of20 standing designs')
