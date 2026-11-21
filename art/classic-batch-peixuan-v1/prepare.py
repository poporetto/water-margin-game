"""Prepare selected native standing images with one direct RGBA sampling pass."""
from pathlib import Path
import json, os, subprocess, sys
hub=Path(__file__).resolve().parent
art=hub.parent
batch=json.loads((hub/'batch.json').read_text())
env=os.environ.copy()
env['NODE_PATH']='/Users/andriastaniwan/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'
selected=set(sys.argv[1:])
for c in batch:
 cid=c['id']; name=c['name']; d=art/c['folder']
 if selected and cid not in selected: continue
 if not (d/(cid+'-original.png')).exists(): continue
 for filename in ['pack.cjs','check-assets.cjs','compare.html','in-game.html']:
  if (d/filename).exists(): continue
  source=hub/'pack-template.cjs' if filename=='pack.cjs' else art/'chaijin-classic-v1'/filename
  text=source.read_text().replace('chaijin',cid).replace('Chai Jin',name)
  target=244 if cid in ['dengfei','yanshun','lingzhen','baoxu'] else 208 if cid=='wangying' else 228
  if filename=='pack.cjs': text=text.replace('228/',str(target)+'/')
  (d/filename).write_text(text)
 subprocess.run(['node',str(d/'pack.cjs')],env=env,check=True)
 subprocess.run(['node',str(d/'check-assets.cjs')],env=env,check=True)
 gpath=d/'generation.json'
 g=json.loads(gpath.read_text()) if gpath.exists() else {}
 g.update(name=name,nativeSource=cid+'-original.png',selectedPrompt=g.get('selectedPrompt','prompt-v1.txt'),portrait=f'assets/portraits/{cid}-expressions.png',style='art/songjiang-style-variations-v8/variant-a-original.png',status='packed-review-ready')
 gpath.write_text(json.dumps(g,indent=2)+'\n')
 (d/'README.md').write_text(f'# {name} Classic standing review\n\nFront, left and back only. Native image and prompt retained. Built-in imagegen with own portrait and original Classic style reference. Direct nearest RGBA sampling and lossless atlas packing; no palette reduction. Walking, right and battle pending.\n')
 c['status']='packed-review-ready'
(hub/'batch.json').write_text(json.dumps(batch,indent=2)+'\n')
ready=[c['id'] for c in batch if c['status']=='packed-review-ready']
progress=json.loads((hub/'progress.json').read_text()) if (hub/'progress.json').exists() else {}
progress.update(status='packed-review-ready' if len(ready)==20 else 'in-progress',packed=ready,remaining=[c['id'] for c in batch if c['id'] not in ready],productionInstalled=False)
progress.pop('blocker',None)
(hub/'progress.json').write_text(json.dumps(progress,indent=2)+'\n')
print('Prepared',len(ready),'of',len(batch))
