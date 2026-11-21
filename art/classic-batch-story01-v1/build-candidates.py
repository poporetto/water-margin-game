from pathlib import Path
import json,re
h=Path(__file__).resolve().parent;art=h.parent
b=json.loads((h/'batch.json').read_text());ready=[c for c in b if (art/c['folder']/'asset-checks.json').exists()]
assert ready,'No packed candidates yet'
def sheet(c):
 d=art/c['folder'];prefix=c['id'] if (d/(c['id']+'-review-sheet.png')).exists() else c['id'].removeprefix('npc-')
 return f"art/{c['folder']}/{prefix}-review-sheet.png"
catalog=[dict(id='songjiang',name='Original Classic',detail='songjiang-classic-motion-v3')]+[dict(id=c['id'],name=c['name'],detail=c['folder'],file=sheet(c),standing=True) for c in ready]
s=(art/'luda-classic-motion-v1/in-game.js').read_text()
s=re.sub(r'const catalog=\[.*?\n  \];',lambda _:'const catalog='+json.dumps(catalog)+';',s,count=1,flags=re.S)
s=re.sub(r'  selector.replaceChildren\(.*?;\n',"  selector.replaceChildren(new Option('Early-story batch','storytwenty'),...catalog.filter(c=>c.id!=='songjiang').map(c=>new Option(c.name,c.id)));\n",s,count=1)
s=re.sub(r'  const groups=\{.*?;\n','  const groups={storytwenty:'+json.dumps([c['id'] for c in ready])+'};\n',s,count=1)
s=re.sub(r"mapId=\[[^\]]+\]\.includes\(selection\)\?'liangshan':'zhugui_in'","mapId='liangshan'",s,count=1)
(h/'candidates.js').write_text(s)
t=(art/'luda-classic-motion-v1/in-game.html').read_text();t=re.sub(r'<body[^>]*>','<body data-character="storytwenty">',t);t=t.replace('art/luda-classic-motion-v1/in-game.js','art/classic-batch-story01-v1/candidates.js');t=re.sub(r'<title>.*?</title>','<title>Early-story candidates</title>',t);(h/'candidates.html').write_text(t)
print('Built',len(ready),'candidates')
