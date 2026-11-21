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
 g=json.loads((d/'generation.json').read_text());native=d/g.get('nativeSource',cid+'-original.png')
 assert hashlib.sha256(native.read_bytes()).hexdigest()==q['nativeSHA256'],cid+' source changed'
 for f,digest in q['frameSHA256'].items():assert hashlib.sha256((d/f).read_bytes()).hexdigest()==digest,cid+' export changed'
 assert all(json.loads((d/'asset-checks.json').read_text())['checks'].values()),cid
 prefix=cid if (d/(cid+'-review-sheet.png')).exists() else cid.removeprefix('npc-')
 entry="{id:%s,name:%s,detail:%s,file:%s,standing:true}"%(
  json.dumps(cid,ensure_ascii=False),
  json.dumps(c['name']+' · Standing review',ensure_ascii=False),
  json.dumps(c['folder'],ensure_ascii=False),
  json.dumps(f"art/{c['folder']}/{prefix}-review-sheet.png",ensure_ascii=False))
 pat=r"\{id:['\"]"+re.escape(cid)+r"['\"][^\n]+?\}"
 if re.search(pat,s):s=re.sub(pat,lambda _:entry,s,count=1)
 else:s=s.replace('  ];',',\n   '+entry+'\n  ];',1)
label=f'Early-story batch · {len(ready)}/20 standing designs'
if "'storytwenty'" not in s:s=s.replace("new Option('All characters together','all')","new Option('"+label+"','storytwenty'),new Option('All characters together','all')")
else:s=re.sub(r"new Option\('[^']*','storytwenty'\)","new Option('"+label+"','storytwenty')",s)
ids=json.dumps([c['id'] for c in ready])
if 'storytwenty:' not in s:s=s.replace('const groups={','const groups={storytwenty:'+ids+',',1)
else:s=re.sub(r'storytwenty:\[[^\]]*\]',lambda _:'storytwenty:'+ids,s,count=1)
s=s.replace("'tanglongtwenty']","'tanglongtwenty','storytwenty']")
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
if 'entries.length>128?20:' not in s:
 s=s.replace('entries.length>96?18:', 'entries.length>128?20:entries.length>96?18:')
 s=s.replace("selection==='all'&&entries.length>96?17:", "selection==='all'&&entries.length>128?16:selection==='all'&&entries.length>96?17:")
(art/'luda-classic-motion-v1/in-game.js').write_text(s)
t=(art/'luda-classic-motion-v1/in-game.html').read_text();t=re.sub(r'<title>.*?</title>','<title>Early-story batch · Classic standing review</title>',t);t=re.sub(r'<body[^>]*>','<body data-character="storytwenty">',t);(h/'in-game.html').write_text(t)
(h/'progress.json').write_text(json.dumps({'status':'review-ready' if len(ready)==20 else 'in-progress','total':20,'published':[c['id'] for c in ready],'remaining':[c['id'] for c in b if c not in ready],'productionInstalled':False},indent=2)+'\n')
print('Published',len(ready),'of20 standing designs')
