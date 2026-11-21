from pathlib import Path
import json,re
hub=Path(__file__).resolve().parent
art=hub.parent
batch=json.loads((hub/'batch.json').read_text())
qa=json.loads((hub/'parent-review.json').read_text())
ready=[c for c in batch if c.get('status')=='packed-review-ready' and qa.get(c['id'])=='passed']
assert ready
p=art/'luda-classic-motion-v1/in-game.js';s=p.read_text()
for c in ready:
 cid,name,folder=c['id'],c['name'],c['folder'];d=art/folder
 checks=json.loads((d/'asset-checks.json').read_text())['checks'];assert all(checks.values()),cid
 entry="{id:'%s',name:'%s · Standing review',detail:'%s',file:'art/%s/%s-review-sheet.png',standing:true}"%(cid,name,folder,folder,cid)
 pattern=r"\{id:'"+cid+r"',[^\n]+?\}"
 if re.search(pattern,s):
  current=re.search(pattern,s).group(0)
  if 'standing:true' not in current:
   continue  # A reviewed walk supersedes this frozen standing-only catalog entry.
  s=re.sub(pattern,lambda _:entry,s,count=1)
 else:s=s.replace('  ];',',\n   '+entry+'\n  ];',1)
has_walks=any(re.search(r"\{id:'"+c['id']+r"',[^\n]*Walking review",s) for c in ready)
label=f'Pei Xuan batch · {len(ready)} standing designs'
if "'peixuantwenty'" not in s:s=s.replace("new Option('All characters together','all')","new Option('"+label+"','peixuantwenty'),new Option('All characters together','all')")
elif not has_walks:s=re.sub(r"new Option\('[^']*','peixuantwenty'\)","new Option('"+label+"','peixuantwenty')",s)
ids=json.dumps([c['id'] for c in ready])
if 'peixuantwenty:' not in s:s=s.replace('const groups={','const groups={peixuantwenty:'+ids+',',1)
else:s=re.sub(r'peixuantwenty:\[[^\]]*\]',lambda _:'peixuantwenty:'+ids,s,count=1)
s=s.replace("['all','tenbatch','newtenbatch','nexttwenty']","['all','tenbatch','newtenbatch','nexttwenty','peixuantwenty']")
s=s.replace("(entries.length>24?10:8)","(entries.length>40?12:entries.length>24?10:8)")
s=s.replace("*29:20)","*(selection==='all'&&entries.length>40?24:29):20)")
s=s.replace("/2)*36:0)","/2)*(selection==='all'&&entries.length>40?32:36):0)")
p.write_text(s)
t=(art/'luda-classic-motion-v1/in-game.html').read_text()
t=re.sub(r'<title>.*?</title>','<title>Pei Xuan batch Classic standing designs</title>',t)
t=re.sub(r'<body[^>]*>','<body data-character="peixuantwenty">',t)
(hub/'in-game.html').write_text(t)
print('Published',len(ready),'standing designs')
