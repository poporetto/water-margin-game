"""Direct, region-specific material tone transfer from untouched native frames."""
from pathlib import Path
import hashlib, json, shutil
import numpy as np
from PIL import Image

p=Path(__file__).resolve().parent
id=p.name.split('-')[0]
pre=p/'pre-colour';pre.mkdir(exist_ok=True)
dirs=('front','left','right','back')
def read(f):return np.array(Image.open(f).convert('RGBA'))
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def lightness(rgb):
 c=rgb.astype(np.float32)/255
 lin=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
 y=.2126*lin[:,:,0]+.7152*lin[:,:,1]+.0722*lin[:,:,2]
 return np.where(y>216/24389,116*np.cbrt(y)-16,24389/27*y)
def masks(a,d):
 rgb=a[:,:,:3].astype(np.float32);r,g,b=rgb.transpose(2,0,1)
 yy=np.arange(256)[:,None];xx=np.arange(192)[None,:]
 opaque=a[:,:,3]>=200;dark=lightness(rgb)<=8
 top=int(np.where(a[:,:,3]>=100)[0].min())
 face_box={'front':(72,120),'left':(55,115),'right':(77,144)}.get(d)
 face=opaque&~dark&(r>165)&(g>94)&(b>48)&(yy>=top+26)&(yy<top+76)&(xx>=face_box[0])&(xx<face_box[1]) if face_box else np.zeros_like(opaque)
 hand_region=(yy>=105)&(yy<180)&((xx<77)|(xx>115))
 if d=='back':hand_region=(yy>=120)&(yy<185)&((xx<76)|(xx>116))
 hands=opaque&~dark&~face&hand_region&(r>160)&(g>90)&(b>48)&(r>g*1.13)&(g>b*1.10)
 region=(yy>=75)&(yy<190)
 cream=opaque&region&~dark&~face&~hands&(r>108)&(g>97)&(b>82)&(r/np.maximum(g,1)<1.31)&(g/np.maximum(b,1)<1.34)
 cloth=opaque&(yy>=85)&(yy<190)&~dark&~face&~hands&~cream&(r>g*1.18)&(g>b*1.08)&(r>=90)&(r<200)&(g>40)
 m={}
 for name,base in [('russet_robe',cloth),('cream_trim',cream)]:
  for band,where in [('upper',yy<135),('lower',yy>=135)]:m[name+'_'+band]=base&where
 if face_box:m['skin_face']=face
 m['skin_hands']=hands
 for i,x in enumerate(m.values()):
  for y in list(m.values())[i+1:]:assert not np.any(x&y)
 return m,dark
def correct(a,ref,d):
 out=a.copy();m,dark=masks(a,d);rm,_=masks(ref,'left' if d=='right' else d);report={}
 for name,mask in m.items():
  vals=a[:,:,:3][mask].astype(np.float32);refvals=ref[:,:,:3][rm[name]].astype(np.float32)
  if len(vals)<50 or len(refvals)<50:
   report[name]={'status':'insufficient pixels','pixels':int(len(vals)),'referencePixels':int(len(refvals))};continue
  sq=np.quantile(vals,[.1,.5,.9],axis=0);rq=np.quantile(refvals,[.1,.5,.9],axis=0)
  delta=np.clip(rq-sq,-45 if name.startswith('skin') else -36,0);active=bool(np.max(np.abs(delta))>=2)
  if active:
   moved=vals.copy()
   for ch in range(3):moved[:,ch]+=np.interp(vals[:,ch],sq[:,ch],delta[:,ch])
   out[:,:,:3][mask]=np.rint(np.clip(moved,0,255)).astype(np.uint8)
  report[name]={'pixels':int(len(vals)),'referencePixels':int(len(refvals)),'beforeRGB10_50_90':np.rint(sq).astype(int).tolist(),'referenceRGB10_50_90':np.rint(rq).astype(int).tolist(),'offsetRGB10_50_90':np.round(delta,1).tolist() if active else [[0,0,0]]*3,'afterRGB10_50_90':np.rint(np.quantile(out[:,:,:3][mask],[.1,.5,.9],axis=0)).astype(int).tolist(),'status':'adjusted' if active else 'matched'}
 assert np.array_equal(a[:,:,3],out[:,:,3])
 assert np.array_equal(a[:,:,:3][a[:,:,3]==0],out[:,:,:3][a[:,:,3]==0])
 assert np.array_equal(a[dark],out[dark])
 return out,report,int(np.count_nonzero(np.any(a!=out,axis=2)))
frames=json.loads((p/'frames.json').read_text());records=[]
for d in dirs:
 ref=read(p/('left-0.png' if d=='right' else d+'-0.png'))
 row=next(x for x in frames['reports'] if x['facing']==d)
 for c in ([0,1,2] if d=='right' else [1,2]):
  name=f'{d}-{c}.png';dst=p/name;before=pre/name
  if not before.exists():shutil.copy2(dst,before)
  original=read(before);result,stats,count=correct(original,ref,d)
  Image.fromarray(result,'RGBA').save(dst)
  item=row.get('frameSources',row.get('placements'))[c]
  records.append({'file':name,'before':str(before.relative_to(p)),'beforeSha256':sha(before),'afterSha256':sha(dst),'beforeSource':item.get('file',item.get('source')),'changedPixels':count,'materials':stats,'alphaPreserved':True,'transparentRGBPreserved':True,'darkLstarAtMost8Preserved':True,'geometryUnchanged':True})
for d in dirs:
 strip=Image.new('RGBA',(576,256))
 for c in range(3):strip.paste(Image.open(p/f'{d}-{c}.png').convert('RGBA'),(c*192,0))
 strip.save(p/f'{d}-strip.png')
atlas=Image.new('RGBA',(576,1024))
for row,d in enumerate(dirs):
 for c in range(3):atlas.paste(Image.open(p/f'{d}-{c}.png').convert('RGBA'),(c*192,row*256))
atlas.save(p/f'{id}-walking.png')
atlas.resize((2304,4096),Image.Resampling.NEAREST).save(p/f'{id}-walking-master.png')
(p/'colour-correction.json').write_text(json.dumps({'authorization':'Tong Wei batch user-approved colour-only refinement','method':'Exclusive upper/lower cloth and cream plus face/hand anatomical region quantile transfer from untouched pre-colour RGBA; protects exact alpha/invisible RGB and source CIELAB L*<=8','script':'region-tone-v2.py','preColourSource':'unmodified v1 native packed frames','frames':records},indent=2)+'\n')
print(id,'changed',sum(x['changedPixels'] for x in records),'pixels')
