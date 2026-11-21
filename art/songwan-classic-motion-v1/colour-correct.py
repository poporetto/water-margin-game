"""Song Wan continuous material tone correction from packed native geometry."""
from pathlib import Path
import hashlib,json,shutil
import numpy as np
from PIL import Image
p=Path(__file__).resolve().parent;pre=p/'pre-colour';pre.mkdir(exist_ok=True)
dirs=('front','left','right','back')
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def read(f):return np.array(Image.open(f).convert('RGBA'))
def masks(a):
 rgb=a[:,:,:3].astype(np.float32);r,g,b=rgb.transpose(2,0,1);yy=np.arange(256)[:,None];xx=np.arange(192)[None,:]
 opaque=a[:,:,3]>=200;region=(yy>=75)&(yy<190);dark=rgb.max(2)<35
 # Warm face and fists remain byte exact. The anatomical bands prevent beige face pixels entering cream.
 skin=(r>g*1.18)&(g>b*1.13)&(r>90)&(((xx<65)|(xx>127))|(yy<90))
 cream=opaque&region&~dark&~skin&(r>100)&(g>95)&(b>80)&(r/np.maximum(g,1)<1.30)&(g/np.maximum(b,1)<1.30)
 brown=opaque&region&~dark&~skin&~cream&(r>g*1.10)&(g>b*1.05)&(r<185)&(g>35)
 assert not np.any(cream&brown)
 return {'brown_robe':brown,'cream_trim':cream},skin,dark
def adjust(a,ref):
 out=a.copy();source_masks,skin,dark=masks(a);ref_masks,_,_=masks(ref);reports={}
 for name,mask in source_masks.items():
  vals=a[:,:,:3][mask].astype(np.float32);refvals=ref[:,:,:3][ref_masks[name]].astype(np.float32)
  if len(vals)<50 or len(refvals)<50:continue
  sq=np.quantile(vals,[.1,.5,.9],axis=0);rq=np.quantile(refvals,[.1,.5,.9],axis=0)
  delta=np.clip((rq-sq)*.82,-26,26)
  active=bool(np.max(np.abs(delta))>=3)
  if active:
   moved=vals.copy()
   for ch in range(3):moved[:,ch]+=np.interp(vals[:,ch],sq[:,ch],delta[:,ch])
   out[:,:,:3][mask]=np.rint(np.clip(moved,0,255)).astype(np.uint8)
  reports[name]={'pixels':int(len(vals)),'referencePixels':int(len(refvals)),'beforeRGB10_50_90':np.rint(sq).astype(int).tolist(),'referenceRGB10_50_90':np.rint(rq).astype(int).tolist(),'appliedOffset10_50_90':np.round(delta,1).tolist() if active else [[0,0,0]]*3,'afterRGB10_50_90':np.rint(np.quantile(out[:,:,:3][mask],[.1,.5,.9],axis=0)).astype(int).tolist(),'status':'adjusted' if active else 'already matched'}
 assert np.array_equal(a[:,:,3],out[:,:,3])
 assert np.array_equal(a[:,:,:3][a[:,:,3]==0],out[:,:,:3][a[:,:,3]==0])
 assert np.array_equal(a[dark],out[dark])
 assert np.array_equal(a[skin],out[skin])
 assert np.array_equal(a[:,:,3]>0,out[:,:,3]>0)
 return out,reports,int(np.count_nonzero(np.any(a!=out,axis=2)))
frames=json.loads((p/'frames.json').read_text());records=[]
for d in dirs:
 ref=read(p/('left-0.png' if d=='right' else d+'-0.png'))
 row=next(x for x in frames['reports'] if x['facing']==d)
 for c in ([0,1,2] if d=='right' else [1,2]):
  name=f'{d}-{c}.png';dst=p/name;before=pre/name
  if not before.exists():shutil.copy2(dst,before)
  a=read(before);out,reports,count=adjust(a,ref)
  if count:Image.fromarray(out,'RGBA').save(dst)
  else:shutil.copy2(before,dst)
  item=row.get('frameSources',row.get('placements'))[c]
  records.append({'file':name,'before':str(before.relative_to(p)),'beforeSha256':sha(before),'afterSha256':sha(dst),'beforeSource':item.get('file',item.get('source')),'changedPixels':count,'materials':reports,'alphaPreserved':True,'transparentRGBPreserved':True,'darkOutlinesPreserved':True,'protectedSkinPreserved':True,'geometryUnchanged':True})
for d in dirs:
 strip=Image.new('RGBA',(576,256))
 for c in range(3):strip.paste(Image.open(p/f'{d}-{c}.png').convert('RGBA'),(c*192,0))
 strip.save(p/f'{d}-strip.png')
atlas=Image.new('RGBA',(576,1024))
for row,d in enumerate(dirs):
 for c in range(3):atlas.paste(Image.open(p/f'{d}-{c}.png').convert('RGBA'),(c*192,row*256))
atlas.save(p/'songwan-walking.png')
(p/'colour-correction.json').write_text(json.dumps({'authorization':'User authorized continuous scripted colour-only tone matching for the full Tong Wei walking batch','method':'Exclusive brown-robe and cream-trim masks in fixed anatomical bands; continuous bounded RGB quantile offsets from exact same-direction neutrals (left neutral for authored right); exact skin/alpha/transparent RGB/near-dark outlines/geometry','script':'colour-correct.py','preColourSource':'native packed motion-v1 frames','frames':records},indent=2)+'\n')
print('songwan changed',sum(x['changedPixels'] for x in records),'pixels')
