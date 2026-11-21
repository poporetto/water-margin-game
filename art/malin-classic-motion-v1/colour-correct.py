"""Bounded blue-robe tone match to approved left neutral; preserves geometry and protected pixels."""
from pathlib import Path
from PIL import Image
import numpy as np, json, hashlib, shutil
p=Path(__file__).resolve().parent
pre=p/'pre-colour';pre.mkdir(exist_ok=True)
provenance=json.loads((p/'frames.json').read_text())
def sha(x):return hashlib.sha256(x.read_bytes()).hexdigest()
def blue_mask(a):
 rgb=a[:,:,:3].astype(np.float32);r,g,b=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2]
 return (a[:,:,3]>240)&(r>35)&(r<165)&(g>r*1.08)&(b>r*1.1)&(b-g>5)&((np.maximum(np.maximum(r,g),b)-np.minimum(np.minimum(r,g),b))>25)
ref=np.array(Image.open(p/'left-0.png').convert('RGBA'))
ref_med=np.median(ref[:,:,:3][blue_mask(ref)],axis=0)
records=[]
for d in ('front','left','right','back'):
 row=next(x for x in provenance['reports'] if x['facing']==d)
 for c in (1,2):
  name=f'{d}-{c}.png';target=p/name;before=pre/name
  if not before.exists():shutil.copy2(target,before)
  a=np.array(Image.open(before).convert('RGBA'));out=a.copy();m=blue_mask(a)
  shift=[0,0,0]
  if d=='left':
   med=np.median(a[:,:,:3][m],axis=0)
   shift=np.clip(np.rint(ref_med-med),-12,12).astype(int).tolist()
   rgb=out[:,:,:3].astype(np.int16);rgb[m]=np.clip(rgb[m]+np.array(shift),0,255);out[:,:,:3]=rgb.astype(np.uint8)
   Image.fromarray(out,'RGBA').save(target)
  assert np.array_equal(a[:,:,3],out[:,:,3])
  assert np.array_equal(a[:,:,:3][a[:,:,3]==0],out[:,:,:3][a[:,:,3]==0])
  assert np.array_equal(a[:,:,:3][a[:,:,:3].max(2)<35],out[:,:,:3][a[:,:,:3].max(2)<35])
  item=row.get('frameSources',row.get('placements'))[c]
  records.append(dict(file=name,before=str(before.relative_to(p)),beforeSha256=sha(before),afterSha256=sha(target),beforeSource=item.get('file',item.get('source')),changedPixels=int(np.count_nonzero(np.any(a!=out,axis=2))),material='blue robe' if d=='left' else 'none',channelOffset=shift,alphaPreserved=True,transparentRGBPreserved=True,darkOutlinesPreserved=True,geometryUnchanged=True))
for d in ('front','left','right','back'):
 strip=Image.new('RGBA',(576,256))
 for c in range(3):strip.paste(Image.open(p/f'{d}-{c}.png').convert('RGBA'),(c*192,0))
 strip.save(p/f'{d}-strip.png')
atlas=Image.new('RGBA',(576,1024))
for ri,d in enumerate(('front','left','right','back')):
 for c in range(3):atlas.paste(Image.open(p/f'{d}-{c}.png').convert('RGBA'),(c*192,ri*256))
atlas.save(p/'malin-walking.png')
(p/'colour-correction.json').write_text(json.dumps(dict(authorization='User-authorized scripted colour-only correction for entire batch',method='Exclusive blue-robe mask with bounded same-direction neutral median offset; no geometry, skin, cream clouds, gold, alpha, transparent RGB or dark outline edits',script='colour-correct.py',reference='left-0.png',referenceBlueMedian=ref_med.tolist(),frames=records),indent=2)+'\n')
print('Ma Lin robe correction',ref_med,[(x['file'],x['channelOffset'],x['changedPixels']) for x in records if x['changedPixels']])
