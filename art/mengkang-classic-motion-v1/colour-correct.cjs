const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const crypto = require('crypto');
const assert = require('assert/strict');

const dir = __dirname;
const id = 'mengkang';
const directions = ['front', 'left', 'right', 'back'];
const targets = ['front-1.png', 'front-2.png', 'left-1.png', 'left-2.png', 'right-1.png', 'right-2.png', 'back-1.png', 'back-2.png'];
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const clamp = x => Math.max(0, Math.min(255, Math.round(x)));
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x-a)/(b-a))); return t*t*(3-2*t); };
const median = a => { a.sort((x,y) => x-y); return a[Math.floor(a.length/2)]; };
const raw = async f => sharp(f).ensureAlpha().raw().toBuffer({resolveWithObject:true});

// Slate-blue robe only. Hue separates it from skin, ochre rope, ivory trim,
// black hair and leather. The taper protects the dark ink outlines.
function clothWeight(r,g,b,a,y) {
  if (a === 0 || y < 86) return 0;
  return smooth(45,60,Math.max(r,g,b)) * (1-smooth(205,230,Math.max(r,g,b)))
    * smooth(1.07,1.13,b/Math.max(1,r)) * smooth(1.03,1.075,b/Math.max(1,g))
    * smooth(35,48,r) * smooth(35,48,g);
}
function stats(p) {
  const v=[[],[],[]];
  for(let y=86;y<225;y++) for(let x=15;x<177;x++) {
    const k=(y*192+x)*4, r=p.data[k],g=p.data[k+1],b=p.data[k+2],a=p.data[k+3];
    if(a>240 && clothWeight(r,g,b,a,y)>.8){v[0].push(r);v[1].push(g);v[2].push(b);}
  }
  assert(v[0].length>300,'Slate-blue sample too small');
  const quantiles=v.map(a=>{a.sort((x,y)=>x-y);return [.1,.5,.9].map(q=>a[Math.floor(q*(a.length-1))]);});
  return {pixels:v[0].length,medianRGB:v.map(a=>a[Math.floor(a.length/2)]),q10q50q90RGB:quantiles};
}
function transfer(x,from,to){
  if(x<=from[0])return x+(to[0]-from[0]);
  if(x>=from[2])return x+(to[2]-from[2]);
  const hi=x<=from[1]?1:2,lo=hi-1;
  return to[lo]+(x-from[lo])*(to[hi]-to[lo])/Math.max(1,from[hi]-from[lo]);
}
async function grid(rows,file){
  const out=Buffer.alloc(576*256*rows.length*4);
  for(let r=0;r<rows.length;r++) for(let c=0;c<3;c++) {
    const p=await raw(rows[r][c]);
    for(let y=0;y<256;y++) p.data.copy(out,((r*256+y)*576+c*192)*4,y*192*4,(y+1)*192*4);
  }
  await sharp(out,{raw:{width:576,height:256*rows.length,channels:4}}).png().toFile(file);
}
async function main(){
  fs.mkdirSync(path.join(dir,'pre-colour'),{recursive:true});
  const records=[];
  for(const file of targets){
    const f=path.join(dir,file), before=path.join(dir,'pre-colour',file);
    if(!fs.existsSync(before)) fs.copyFileSync(f,before);
    const direction=file.split('-')[0],neutral=await raw(path.join(dir,direction+'-0.png'));
    const input=await raw(before),ns=stats(neutral),bs=stats(input);
    const out=Buffer.from(input.data); let changed=0,protectedCount=0;
    for(let y=0;y<256;y++) for(let x=0;x<192;x++){
      const k=(y*192+x)*4,[r,g,b,a]=input.data.subarray(k,k+4),w=clothWeight(r,g,b,a,y);
      if(w===0){protectedCount++;continue;}
      for(let j=0;j<3;j++) {
        const mapped=transfer(input.data[k+j],bs.q10q50q90RGB[j],ns.q10q50q90RGB[j]);
        out[k+j]=clamp(input.data[k+j]+w*(mapped-input.data[k+j]));
      }
      if(!out.subarray(k,k+3).equals(input.data.subarray(k,k+3))) changed++;
    }
    for(let k=0;k<out.length;k+=4){
      assert.equal(out[k+3],input.data[k+3],'Alpha changed');
      const [r,g,b,a]=input.data.subarray(k,k+4),y=Math.floor(k/4/192);
      if(a===0 || Math.max(r,g,b)<=45 || clothWeight(r,g,b,a,y)===0)
        assert(out.subarray(k,k+4).equals(input.data.subarray(k,k+4)),'Protected pixel changed');
    }
    await sharp(out,{raw:input.info}).png().toFile(f);
    records.push({file,before:'pre-colour/'+file,beforeSha256:sha(before),afterSha256:sha(f),reference:direction+'-0.png',referenceMaterial:ns,beforeMaterial:bs,afterMaterial:stats({data:out,info:input.info}),changedPixels:changed,protectedCount,geometryUnchanged:true,alphaPreserved:true,transparentRGBPreserved:true,nearBlackPreserved:true});
  }
  const rows=directions.map(d=>[0,1,2].map(c=>path.join(dir,`${d}-${c}.png`)));
  for(let i=0;i<4;i++) await grid([rows[i]],path.join(dir,directions[i]+'-strip.png'));
  await grid(rows,path.join(dir,id+'-walking.png'));
  await grid(rows.map(r=>[r[0],r[0],r[0]]),path.join(dir,id+'-standing.png'));
  fs.writeFileSync(path.join(dir,'colour-correction.json'),JSON.stringify({authorization:'art/classic-batch-tongwei-motion-v1/colour-authorization.json',material:'slate-blue robe only; skin, hair, ivory, ochre rope, leather, alpha and outlines protected',method:'continuous piecewise q10/q50/q90 transfer per RGB channel weighted by blue cloth hue and luminance; no palette reduction',sourceMaster:'Native source colours retained in source-scale master',priorCandidate:'prior-colour/colour-correction-v1.json',frames:records},null,2)+'\n');
  console.log('Meng Kang cloth corrected',records.map(r=>`${r.file}: ${JSON.stringify(r.beforeMaterial.q10q50q90RGB)} → ${JSON.stringify(r.afterMaterial.q10q50q90RGB)}; target ${JSON.stringify(r.referenceMaterial.q10q50q90RGB)}`).join('\n'));
}
main().catch(e=>{console.error(e);process.exit(1)});
