"""Isolated Classic / previous / revised standing comparison on the game map."""
from pathlib import Path
import json
import re

h = Path(__file__).resolve().parent
art = h.parent
batch = json.loads((h / 'batch.json').read_text())
ready = [c for c in batch if (art / c['folder'] / 'asset-checks.json').exists()]
assert ready, 'No packed revisions yet'
catalog = [dict(id='songjiang', name='Original Classic', detail='songjiang-classic-motion-v3')]
catalog += [dict(id=c['id'], name=c['name'], detail=c['folder'],
                file=f"art/{c['folder']}/{c['id']}-review-sheet.png", standing=True,
                baseline=f"art/{c['baseline']}/{c['id']}-review-sheet.png") for c in ready]
s = (art / 'luda-classic-motion-v1/in-game.js').read_text()
s = re.sub(r'const catalog=\[.*?\n  \];', lambda _: 'const catalog=' + json.dumps(catalog) + ';', s, count=1, flags=re.S)
s = re.sub(r'  selector.replaceChildren\(.*?;\n', "  selector.replaceChildren(...catalog.filter(c=>c.id!=='songjiang').map(c=>new Option(c.name,c.id)));\n", s, count=1)
s = re.sub(r'  const groups=\{.*?;\n', '  const groups={};\n', s, count=1)
loader = '''  const baselineSheets=new Map(await Promise.all(catalog.filter(c=>c.baseline).map(async entry=>{
   const img=new Image();img.src=entry.baseline;await img.decode();
   const cv=WM.util.makeCanvas(img.width,img.height);cv.getContext('2d').drawImage(img,0,0);
   Object.assign(cv,{artScale:8,isOverride:true,cw:24,ch:32,spriteId:entry.id});return [entry.id,cv];
  })));
'''
s = s.replace('  WM.boot();', loader + '  WM.boot();', 1)
s = re.sub(r"mapId=\[[^\]]+\]\.includes\(selection\)\?'liangshan':'zhugui_in'", "mapId='liangshan'", s, count=1)
s = s.replace('):20),y=origin.y', '):40),y=origin.y')
old = "   if(!grouped()){reference=Object.create(p);reference.isPlayer=false;reference.x=origin.x-20;reference.y=origin.y;reference.sheet=()=>sheets.get(isStanding()?'songjiang':selection);WM.field.actors.push(reference);}"
new = '''   if(!grouped()){
    reference=Object.create(p);reference.isPlayer=false;reference.x=origin.x-40;reference.y=origin.y;reference.sheet=()=>sheets.get('songjiang');WM.field.actors.push(reference);
    const previous=Object.create(p);previous.isPlayer=false;previous.sheet=()=>baselineSheets.get(selection);WM.field.actors.push(previous);walkers.push({actor:previous,id:selection+'-previous',x:origin.x,y:origin.y,standing:true});
   }'''
assert old in s
s = s.replace(old, new)
s = s.replace('Left: Song Jiang Classic reference · Right: standing candidate. Front, left and back only; walking follows design approval.', 'Left: original Classic reference · Centre: previous proportions · Right: revised proportions. Front, left and back standing views.')
(h / 'review.js').write_text(s)
html = (art / 'luda-classic-motion-v1/in-game.html').read_text()
html = re.sub(r'<body[^>]*>', '<body data-character="' + ready[0]['id'] + '">', html)
html = re.sub(r'<title>.*?</title>', '<title>Classic proportions · Before and after</title>', html)
html = html.replace('art/luda-classic-motion-v1/in-game.js', 'art/classic-batch-tanglong-refinement-v3/review.js')
(h / 'in-game.html').write_text(html)
print('Built three-way game comparison:', len(ready), 'revisions')
