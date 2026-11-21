"""Colour-only material matching for v2 native packed strides."""
from pathlib import Path
from PIL import Image
import numpy as np, json, hashlib

DIR = Path(__file__).resolve().parent
CHAR = DIR.name.split("-classic")[0]
ROWS = ("front", "left", "right", "back")

def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def smooth(a, b, v):
    t = np.clip((v-a)/(b-a), 0, 1)
    return t*t*(3-2*t)

def lab_l(rgb):
    v = rgb.astype(np.float64)/255
    linear = np.where(v <= .04045, v/12.92, ((v+.055)/1.055)**2.4)
    Y = linear[:,:,0]*.2126729 + linear[:,:,1]*.7151522 + linear[:,:,2]*.072175
    return np.where(Y > .008856, 116*np.cbrt(Y)-16, 903.3*Y)

def family(arr, material):
    rgb = arr[:,:,:3].astype(np.float64)
    r,g,b = rgb[:,:,0],rgb[:,:,1],rgb[:,:,2]
    a = arr[:,:,3]
    y = np.arange(arr.shape[0])[:,None]
    valid = (a >= 240) & (lab_l(arr[:,:,:3]) > 8) & (y >= 75) & (y <= 215)
    if material == "olive":
        mask = valid & (r>45)&(r<175)&(g>45)&(g<170)&(b<g*.87)&(r/g>.86)&(r/g<1.18)
    elif material == "red":
        mask = valid & (r>65)&(g>16)&(g<135)&(b>5)&(b<100)&(r/g>1.55)&(g/b>1.08)&(b/g<.77)
    elif material == "gold":
        mask = valid & (r>90)&(g>60)&(g<200)&(b>10)&(b<115)&(r/g>1.10)&(r/g<1.95)&(g/b>1.35)&(b/g<.62)
    elif material == "lavender":
        mask = valid & (r>60)&(r<205)&(g>58)&(g<195)&(b>70)&(b<215)&(b/r>.92)&(b/r<1.38)&(r/g>.78)&(r/g<1.20)
    else:
        raise ValueError(material)
    return mask

def describe(arr, mask):
    x=arr[:,:,:3][mask]
    return {"count":len(x), "q20":np.percentile(x,20,axis=0).round(2).tolist(), "q50":np.percentile(x,50,axis=0).round(2).tolist(), "q80":np.percentile(x,80,axis=0).round(2).tolist()}

def correct(neutral, current, material):
    nm=family(neutral,material); cm=family(current,material)
    ns,cs=describe(neutral,nm),describe(current,cm)
    if min(ns["count"],cs["count"]) < 100:
        return current.copy(),{"skipped":"insufficient material pixels","neutral":ns,"before":cs}
    n=np.array([ns["q20"],ns["q50"],ns["q80"]])
    L=lab_l(current[:,:,:3])
    weight=smooth(8,28,L)
    out=current.copy()
    original=current[:,:,:3].astype(float)
    iterations=[]
    for _ in range(3):
        s=np.percentile(out[:,:,:3][cm],[20,50,80],axis=0)
        rgb=out[:,:,:3].astype(float)
        target=rgb.copy()
        for j in range(3):
            sx=np.array([0,s[0,j],s[1,j],s[2,j],255.0])
            for k in range(1,5): sx[k]=max(sx[k],sx[k-1]+.01)
            ny=np.array([0,n[0,j],n[1,j],n[2,j],255.0])
            target[:,:,j]=np.interp(rgb[:,:,j],sx,ny)
        target=np.clip(target,original-70,original+70)
        updated=np.clip(np.rint(rgb+(target-rgb)*weight[:,:,None]),0,255).astype(np.uint8)
        out[:,:,:3][cm]=updated[cm]
        q=np.percentile(out[:,:,:3][cm],[20,50,80],axis=0).round(2)
        iterations.append({"sourceQuantiles":s.round(2).tolist(),"targetQuantiles":n.round(2).tolist(),"resultQuantiles":q.tolist()})
        if np.max(np.abs(q-n))<=2: break
    assert np.array_equal(out[:,:,3],current[:,:,3])
    assert np.array_equal(out[:,:,:3][current[:,:,3]==0],current[:,:,:3][current[:,:,3]==0])
    assert np.array_equal(out[:,:,:3][L<=8],current[:,:,:3][L<=8])
    return out,{"neutral":ns,"before":cs,"after":describe(out,cm),"iterations":iterations,"maxChannelDelta":70,"changedPixels":int(np.count_nonzero(np.any(out[:,:,:3]!=current[:,:,:3],axis=2)))}

def png(a,p):
    Image.fromarray(a,"RGBA").save(p,compress_level=9)

def atlas():
    for name,ds in [("walking",ROWS),("standing",ROWS)]:
        sheet=Image.new("RGBA",(576,1024))
        for ri,d in enumerate(ds):
            for c in range(3):
                source=DIR/f"{d}-{0 if name=='standing' else c}.png"
                sheet.paste(Image.open(source).convert("RGBA"),(c*192,ri*256))
        sheet.save(DIR/f"{CHAR}-{name}.png",compress_level=9)
    for d in ROWS:
        strip=Image.new("RGBA",(576,256))
        for c in range(3): strip.paste(Image.open(DIR/f"{d}-{c}.png").convert("RGBA"),(c*192,0))
        strip.save(DIR/f"{d}-strip.png",compress_level=9)

def main():
    mats={"zhuwu":("olive",),"muhong":("red","gold"),"xiaorang":("lavender",)}[CHAR]
    before_dir=DIR/"pre-colour";before_dir.mkdir(exist_ok=True)
    frames=json.loads((DIR/"frames.json").read_text())
    records=[]
    for d in ROWS:
        neutral=np.array(Image.open(DIR/f"{d}-0.png").convert("RGBA"))
        report=next(x for x in frames["reports"] if x["facing"]==d)
        for c in (1,2):
            name=f"{d}-{c}.png";p=DIR/name;before=before_dir/name
            if not before.exists(): before.write_bytes(p.read_bytes())
            current=np.array(Image.open(before).convert("RGBA"));out=current.copy();trans=[]
            for mat in mats:
                out,entry=correct(neutral,out,mat)
                trans.append({"material":mat,**entry})
            png(out,p)
            src=report.get("frameSources",[None]*3)[c] if "frameSources" in report else report["placements"][c]
            records.append({"file":name,"before":str(before.relative_to(DIR)),"beforeSha256":sha(before),"afterSha256":sha(p),"beforeSource":src.get("file",src.get("source")),"materials":trans,"alphaPreserved":True,"transparentRGBPreserved":True,"LabL8AndBelowPreserved":True,"geometryUnchanged":True})
    atlas()
    (DIR/"colour-correction.json").write_text(json.dumps({"authorization":"User authorized colour-only continuous corrections for entire 20-character refinement batch","method":"material-family shadow/midtone/highlight affine match to same-direction approved neutral, soft luminance gate, bounded channel shift; no palette reduction or premultiplication","sourceMaster":"Native sources and source-scale walking master retain uncorrected tuples","frames":records},indent=2)+"\n")
    print(CHAR,"colour-matched",len(records),"frames")

if __name__=="__main__": main()
