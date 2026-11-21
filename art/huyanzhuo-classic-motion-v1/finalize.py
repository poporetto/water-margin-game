from pathlib import Path
import json,hashlib,shutil,sys,os,subprocess
root=Path(__file__).resolve().parents[1];template=root/'huyanzhuo-classic-motion-v1'
ids=sys.argv[1:] or ['huyanzhuo']
env=os.environ.copy();env['NODE_PATH']='/Users/andriastaniwan/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'
hashfile=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for id in ids:
 d=root/(id+'-classic-motion-v1');cfg=json.loads((d/'source.json').read_text())
 if id!='huyanzhuo':
  for f in ['pack.cjs','validate.cjs']:shutil.copy2(template/f,d/f)
 for f in ['compare.html','in-game.html']:(d/f).write_text((root/'chaijin-classic-motion-v1'/f).read_text().replace('chaijin',id))
 rawdirs=[direction for direction in ['front','left','right','back'] if (d/(direction+'-raw.png')).exists()]
 previous=json.loads((d/'progress.json').read_text());previous.update(rawDirections=rawdirs,remaining=[x for x in ['front','left','right','back'] if x not in rawdirs]);(d/'progress.json').write_text(json.dumps(previous,indent=2))
 if len(rawdirs)<4:continue
 subprocess.run(['node',str(d/'pack.cjs')],env=env,check=True)
 if (d/'colour-config.json').exists():subprocess.run(['node',str(d/'colour-correct.cjs')],env=env,check=True)
 subprocess.run(['node',str(d/'validate.cjs')],env=env,check=True)
 frames=json.loads((d/'frames.json').read_text());records=[]
 for row in frames['reports']:
  direction=row['facing'];selected=[]
  for placement in row['placements']:
   c=placement['column'];fn=direction+'-'+str(c)+'.png';source=placement['source'];entry=dict(column=c,file=fn,sha256=hashfile(d/fn),nativeSource=source,exactApprovedNeutral=c==0 and direction!='right')
   if entry['exactApprovedNeutral']:entry.update(source=cfg['approved']+'/'+id+'-'+direction+'.png',nativeMasterSource=direction+'-seed.png')
   else:
    recpath=d/source.replace('-raw.png','-generation.json');g=json.loads(recpath.read_text());entry.update(prompt=g.get('prompt',source.replace('-raw.png','-prompt.txt')),generatedOutputPath=g['nativeGeneratedPath'],nativeSha256=hashfile(d/source))
   selected.append(entry)
  records.append(dict(direction=direction,frames=selected))
 g=dict(character=id,method='built-in imagegen complete directional strips plus whole-frame phase edits',approvedInputs=cfg,selected=records,neutralPolicy='Exact approved front/left/back PNGs frozen; separately authored right; no head/body splicing; any explicitly authorized colour-only final corrections recorded separately.',packing='Direct nearest raw RGBA tuple sampling; byte-copy atlas; stable face/helmet registration; no plume anchoring or width cap.')
 (d/'generation.json').write_text(json.dumps(g,indent=2))
 (d/'README.md').write_text(f'# {id} Classic four-direction walking review\n\n[Compare neutral and animation](compare.html) · [Game-background preview](in-game.html).\n\nExact approved front/left/back standing PNGs are preserved byte for byte; the right view is separately generated. Twelve 192 × 256 cells form the 576 × 1024 walking sheet, at 24 × 32 logical size and artScale 8. The source-scale master uses 768 × 1024 cells. Native strips, edit canvases, prompts, selected whole-frame source mapping and generation provenance are retained.\n\nPacking uses direct nearest source RGBA copies, one scale per native strip, and whole-frame translation from stable face/helmet/torso landmarks. No palette reduction, mirrored final direction or head/body splices. Any explicitly authorized final colour-only corrections are recorded in colour-correction.json; native strips and source-scale master retain original colours. Original material tones are inspected against the frozen neutrals. See frames.json, neutral-hashes.json, generation.json and validation.json.\n\nWalking review candidate; production assets are unchanged.\n')
 print(id+': assets and provenance finalized; visual QA status retained.')
