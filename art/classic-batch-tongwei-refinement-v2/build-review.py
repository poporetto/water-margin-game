"""Build an isolated three-way game preview; do not change the shared catalog."""
from pathlib import Path
import json
import re

hub = Path(__file__).resolve().parent
art = hub.parent
batch = json.loads((hub / 'batch.json').read_text())
catalog = []
for c in batch['characters']:
    progress_file = art / c['motion'] / 'progress.json'
    progress = json.loads(progress_file.read_text()) if progress_file.exists() else {}
    available = (art / c['motion'] / (c['id'] + '-walking.png')).is_file() and progress.get('status') in ['candidate-for-parent-qa', 'candidate-for-parent-v2-qa', 'review-ready']
    folder = c['motion'] if available else c['baseline']
    catalog.append(dict(id=c['id'], name=str(c['number']) + '. ' + c['name'] + ('' if available else ' · Revision pending'),
                        detail=folder, file=f"art/{folder}/{c['id']}-walking.png",
                        baseline=f"art/{c['baseline']}/{c['id']}-walking.png"))

js = (art / 'luda-classic-motion-v1/in-game.js').read_text()
js = re.sub(r'const catalog=\[.*?\n  \];', lambda _: 'const catalog=' + json.dumps(catalog) + ';', js, count=1, flags=re.S)
js = re.sub(r'  selector.replaceChildren\(.*?;\n', "  selector.replaceChildren(...catalog.map(c=>new Option(c.name,c.id)),new Option('All 11 flagged characters','tongweirevisions'));\n", js, count=1)
js = re.sub(r'  const groups=\{.*?;\n', '  const groups={tongweirevisions:' + json.dumps([c['id'] for c in catalog]) + '};\n', js, count=1)
needle = '  WM.boot();'
baseline = '''  const baselineSheets=new Map(await Promise.all(catalog.map(async entry=>{
   const img=new Image();img.src=entry.baseline;await img.decode();
   const cv=WM.util.makeCanvas(img.width,img.height);cv.getContext('2d').drawImage(img,0,0);
   Object.assign(cv,{artScale:8,isOverride:true,cw:24,ch:32,spriteId:entry.id});return [entry.id,cv];
  })));
'''
assert needle in js
js = js.replace(needle, baseline + needle, 1)
js = js.replace("):20),y=origin.y", "):40),y=origin.y")
js = js.replace("mapId=['all','tenbatch','newtenbatch','tongweirevisions'].includes(selection)?'liangshan':'zhugui_in'", "mapId='liangshan'")
old = "   if(!grouped()){reference=Object.create(p);reference.isPlayer=false;reference.x=origin.x-20;reference.y=origin.y;reference.sheet=()=>sheets.get(isStanding()?'songjiang':selection);WM.field.actors.push(reference);}"
new = """   if(!grouped()){
    reference=Object.create(p);reference.isPlayer=false;reference.x=origin.x-40;reference.y=origin.y;reference.sheet=()=>baselineSheets.get(selection);WM.field.actors.push(reference);
    const previous=Object.create(p);previous.isPlayer=false;previous.sheet=()=>baselineSheets.get(selection);WM.field.actors.push(previous);walkers.push({actor:previous,id:selection+'-previous',x:origin.x,y:origin.y,standing:false});
   }"""
assert old in js
js = js.replace(old, new)
js = js.replace('Left: standing reference · Right: walking · Arrow keys move the walking sprite.', 'Left: approved standing · Centre: previous walking · Right: revised walking. All shown at the same world scale.')
js = re.sub(r"mapId=\[[^\]]+\]\.includes\(selection\)\?'liangshan':'zhugui_in'", "mapId='liangshan'", js, count=1)
(hub / 'review.js').write_text(js)
html = (art / 'luda-classic-motion-v1/in-game.html').read_text()
first_ready = next((c['id'] for c in catalog if 'Revision pending' not in c['name']), catalog[0]['id'])
html = re.sub(r'<body[^>]*>', '<body data-character="' + first_ready + '">', html)
html = html.replace('Classic character sprites · Design and movement preview', 'Classic walking · Tone and proportion comparison')
html = html.replace('art/luda-classic-motion-v1/in-game.js', 'art/classic-batch-tongwei-refinement-v2/review.js')
(hub / 'in-game.html').write_text(html)
print('Built isolated standing / previous / revised game preview.')
