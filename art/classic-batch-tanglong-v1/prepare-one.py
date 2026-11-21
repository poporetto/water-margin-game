"""Pack a single standing design without touching shared batch manifests."""
from pathlib import Path
import json,os,subprocess,sys
hub=Path(__file__).resolve().parent;art=hub.parent
cid=sys.argv[1]; c=next(c for c in json.loads((hub/'batch.json').read_text()) if c['id']==cid);d=art/c['folder']
assert (d/(cid+'-original.png')).exists()
for f in ['pack.cjs','check-assets.cjs','compare.html','in-game.html']:
 if (d/f).exists():continue
 source=hub/'pack-template.cjs' if f=='pack.cjs' else art/'chaijin-classic-v1'/f
 s=source.read_text().replace('chaijin',cid).replace('Chai Jin',c['name'])
 if f=='pack.cjs':s=s.replace('228/',str(c['targetHeight'])+'/')
 (d/f).write_text(s)
env=os.environ.copy();env['NODE_PATH']='/Users/andriastaniwan/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'
for f in ['pack.cjs','check-assets.cjs']:subprocess.run(['node',str(d/f)],env=env,check=True)
p=d/'generation.json';g=json.loads(p.read_text()) if p.exists() else {};g.update(name=c['name'],nativeSource=cid+'-original.png',selectedPrompt=g.get('selectedPrompt','prompt-v1.txt'),portrait=c.get('portrait'),descriptionSource=c.get('descriptionSource'),style='art/songjiang-style-variations-v8/variant-a-original.png',status='candidate-for-parent-qa');assert (d/g['selectedPrompt']).exists();p.write_text(json.dumps(g,indent=2)+'\n')
(d/'README.md').write_text(f"# {c['name']} Classic standing review\n\nFront/left/back design candidate. Native image, exact prompt and generation provenance retained. Portrait identity, original Classic proportions, native RGBA nearest sampling and lossless atlas. Walking/right/battle pending.\n")
print(cid,'packed for parent QA')
