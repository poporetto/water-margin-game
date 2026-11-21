const fs=require('fs'),path=require('path'),sharp=require('sharp'),crypto=require('crypto'),assert=require('assert/strict');
const dir=__dirname,id='zhengtianshou',directions=['front','left','right','back'];
const files=directions.flatMap(d=>[1,2].map(c=>`${d}-${c}.png`));
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const clamp=x=>Math.max(0,Math.min(255,Math.round(x)));
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const raw=async f=>sharp(f).ensureAlpha().raw().toBuffer({resolveWithObject:true});
// Exact CIELAB L* calculation used by the independent source audit.
const lightness=(r,g,b)=>{
  const linear=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;
  const y=.2126*linear(r)+.7152*linear(g)+.0722*linear(b);
  return y>216/24389?116*Math.cbrt(y)-16:24389/27*y;
};
function weights(r,g,b,a,y){
  if(a===0||y<75||lightness(r,g,b)<=8)return {brocade:0,cream:0};
  // Purple brocade has blue above green, yet remains warmer than blue steel.
  const brocade=smooth(35,55,r)*smooth(1.06,1.13,b/Math.max(1,g))*smooth(1.02,1.07,r/Math.max(1,g))*(1-smooth(210,235,b));
  // Pale cream is warmer and brighter than the purple fabric. Facial skin is
  // above this ROI; hands have stronger red/yellow chroma and are excluded.
  const cream=smooth(82,120,Math.min(r,g,b))*smooth(1.025,1.07,r/Math.max(1,b))
    *(1-smooth(1.25,1.34,r/Math.max(1,b)))*smooth(1.01,1.05,r/Math.max(1,g))
    *(1-smooth(1.17,1.23,r/Math.max(1,g)))*smooth(.9,.95,g/Math.max(1,b))
    *(1-smooth(1.16,1.22,g/Math.max(1,b)))*smooth(87,96,y);
  return {brocade,cream:cream*(1-brocade)};
}
function stats(p,kind){
  const v=[[],[],[]];
  for(let y=75;y<225;y++)for(let x=15;x<177;x++){
    const k=(y*192+x)*4,[r,g,b,a]=p.data.subarray(k,k+4);
    if(a>240&&weights(r,g,b,a,y)[kind]>.8)for(let j=0;j<3;j++)v[j].push(p.data[k+j]);
  }
  assert(v[0].length>200,`${kind} sample too small`);
  const q=v.map(a=>{a.sort((x,y)=>x-y);return [.1,.5,.9].map(t=>a[Math.floor(t*(a.length-1))])});
  return {pixels:v[0].length,q10q50q90RGB:q};
}
function transfer(x,from,to){
  if(x<=from[0])return x+to[0]-from[0];
  if(x>=from[2])return x+to[2]-from[2];
  const hi=x<=from[1]?1:2,lo=hi-1;
  return to[lo]+(x-from[lo])*(to[hi]-to[lo])/Math.max(1,from[hi]-from[lo]);
}
async function grid(rows,file){
  const out=Buffer.alloc(576*256*rows.length*4);
  for(let r=0;r<rows.length;r++)for(let c=0;c<3;c++){
    const p=await raw(rows[r][c]);
    for(let y=0;y<256;y++)p.data.copy(out,((r*256+y)*576+c*192)*4,y*192*4,(y+1)*192*4);
  }
  await sharp(out,{raw:{width:576,height:256*rows.length,channels:4}}).png().toFile(file);
}
async function main(){
  fs.mkdirSync(path.join(dir,'pre-colour'),{recursive:true});
  const records=[];
  for(const file of files){
    const f=path.join(dir,file),before=path.join(dir,'pre-colour',file);
    if(!fs.existsSync(before))fs.copyFileSync(f,before);
    const direction=file.split('-')[0],neutral=await raw(path.join(dir,direction+'-0.png')),input=await raw(before),out=Buffer.from(input.data);
    const materials={};
    for(const kind of ['brocade','cream'])materials[kind]={reference:stats(neutral,kind),before:stats(input,kind)};
    let changed=0,protectedCount=0;
    for(let y=0;y<256;y++)for(let x=0;x<192;x++){
      const k=(y*192+x)*4,[r,g,b,a]=input.data.subarray(k,k+4),w=weights(r,g,b,a,y);
      if(w.brocade===0&&w.cream===0){protectedCount++;continue;}
      for(let j=0;j<3;j++){
        let value=input.data[k+j];
        for(const kind of ['brocade','cream']){
          const weight=w[kind];if(!weight)continue;
          const m=materials[kind];
          value+=weight*(transfer(input.data[k+j],m.before.q10q50q90RGB[j],m.reference.q10q50q90RGB[j])-input.data[k+j]);
        }
        out[k+j]=clamp(value);
      }
      if(!out.subarray(k,k+3).equals(input.data.subarray(k,k+3)))changed++;
    }
    for(let k=0;k<out.length;k+=4){
      const [r,g,b,a]=input.data.subarray(k,k+4),y=Math.floor(k/4/192),w=weights(r,g,b,a,y);
      assert.equal(out[k+3],a,'Alpha changed');
      if(a===0||lightness(r,g,b)<=8||(w.brocade===0&&w.cream===0))
        assert(out.subarray(k,k+4).equals(input.data.subarray(k,k+4)),'Protected pixel changed');
    }
    await sharp(out,{raw:input.info}).png().toFile(f);
    for(const kind of ['brocade','cream'])materials[kind].after=stats({data:out,info:input.info},kind);
    records.push({file,before:'pre-colour/'+file,beforeSha256:sha(before),afterSha256:sha(f),reference:direction+'-0.png',materials,changedPixels:changed,protectedCount,geometryUnchanged:true,alphaPreserved:true,transparentRGBPreserved:true,nearBlackPreserved:true});
  }
  const rows=directions.map(d=>[0,1,2].map(c=>path.join(dir,`${d}-${c}.png`)));
  for(let i=0;i<4;i++)await grid([rows[i]],path.join(dir,directions[i]+'-strip.png'));
  await grid(rows,path.join(dir,id+'-walking.png'));
  await grid(rows.map(r=>[r[0],r[0],r[0]]),path.join(dir,id+'-standing.png'));
  fs.writeFileSync(path.join(dir,'colour-correction.json'),JSON.stringify({authorization:'art/classic-batch-tongwei-motion-v1/colour-authorization.json',materials:'purple brocade and warm cream trim only; skin, hair, silver, alpha and exact CIELAB L*<=8 outlines protected',method:'continuous material-specific piecewise q10/q50/q90 RGB transfer from untouched pre-colour frames; no palette reduction',sourceMaster:'Native source colours retained in source-scale master',priorCandidate:'prior-colour/colour-correction-v1.json',frames:records},null,2)+'\n');
  console.log('Zheng Tianshou colour-only correction',records.map(r=>`${r.file}: ${r.changedPixels} pixels`).join(', '));
}
main().catch(e=>{console.error(e);process.exit(1)});
