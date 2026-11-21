const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const assert=require('node:assert/strict');
const sharp=require('sharp');
const root=__dirname;
const id=JSON.parse(fs.readFileSync(path.join(root,'source.json'))).character;
const config=JSON.parse(fs.readFileSync(path.join(root,'colour-config.json')));
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const light=(r,g,b)=>{const lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;const y=.2126*lin(r)+.7152*lin(g)+.0722*lin(b);return y>216/24389?116*Math.cbrt(y)-16:24389/27*y;};
function weight(r,g,b,y){
 if(y<105)return 0;
 if(id==='hantao'){
  // Restrict to muted red textile, away from exposed warm skin and bright bronze.
  return smooth(1.3,1.55,r/Math.max(g,1))*smooth(48,70,r)*(1-smooth(170,198,r))*(1-smooth(88,118,g))*smooth(.12,.23,b/Math.max(r,1))*(1-smooth(.60,.76,b/Math.max(r,1)));
 }
 // Navy textile is the only saturated blue below the face; silver is achromatic.
 return smooth(1.12,1.27,b/Math.max(r,1))*smooth(1.04,1.18,b/Math.max(g,1))*smooth(35,55,b)*(1-smooth(120,155,b));
}
async function grid(rows,file){const out=Buffer.alloc(576*256*rows.length*4);for(let r=0;r<rows.length;r++)for(let c=0;c<3;c++){const p=await sharp(rows[r][c]).ensureAlpha().raw().toBuffer();for(let y=0;y<256;y++)p.copy(out,((r*256+y)*576+c*192)*4,y*192*4,(y+1)*192*4);}await sharp(out,{raw:{width:576,height:rows.length*256,channels:4}}).png().toFile(file);}
(async()=>{
 const beforeDir=path.join(root,'pre-colour-v2');fs.mkdirSync(beforeDir,{recursive:true});
 const records=[];
 for(const cfg of config.frames){
  assert(!/^(front|left|back)-0\.png$/.test(cfg.file),'approved neutral is immutable');
  const file=path.join(root,cfg.file),before=path.join(beforeDir,cfg.file);
  if(!fs.existsSync(before))fs.copyFileSync(file,before);
  const src=await sharp(before).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  assert.equal(src.info.width,192);assert.equal(src.info.height,256);
  const out=Buffer.from(src.data);let changed=0,protectedDark=0,protectedTransparent=0;
  for(let y=0;y<256;y++)for(let x=0;x<192;x++){
   const k=(y*192+x)*4,[r,g,b,a]=src.data.subarray(k,k+4);
   if(a===0){protectedTransparent++;continue;}
   if(light(r,g,b)<=8){protectedDark++;continue;}
   const w=weight(r,g,b,y);if(!w)continue;
   for(let c=0;c<3;c++)out[k+c]=Math.max(0,Math.min(255,Math.round(src.data[k+c]*(1+w*(cfg.factors[c]-1)))));
   if(!out.subarray(k,k+3).equals(src.data.subarray(k,k+3)))changed++;
  }
  for(let k=0;k<out.length;k+=4){const [r,g,b,a]=src.data.subarray(k,k+4);assert.equal(out[k+3],a);if(a===0||light(r,g,b)<=8)assert(out.subarray(k,k+4).equals(src.data.subarray(k,k+4)));}
  await sharp(out,{raw:src.info}).png().toFile(file);
  records.push({file:cfg.file,before:'pre-colour-v2/'+cfg.file,beforeSha256:sha(before),afterSha256:sha(file),material:config.material,transform:{method:'continuous material-weighted per-channel gain',factors:cfg.factors,alphaPreserved:true,transparentRGBPreserved:true,darkLabLAtMost8Preserved:true,pixelPositionsPreserved:true},changedPixels:changed,protectedCounts:{transparent:protectedTransparent,dark:protectedDark}});
 }
 const rows=['front','left','right','back'].map(d=>[0,1,2].map(c=>path.join(root,`${d}-${c}.png`)));
 for(let r=0;r<4;r++)await grid([rows[r]],path.join(root,`${['front','left','right','back'][r]}-strip.png`));
 await grid(rows,path.join(root,`${id}-walking.png`));
 await grid(rows.map(r=>[r[0],r[0],r[0]]),path.join(root,`${id}-standing.png`));
 fs.writeFileSync(path.join(root,'colour-correction.json'),JSON.stringify({authorization:'User approved colour-only correction for all twenty classic walking sets, conveyed by parent',sourceMaster:'Uncorrected direct-native exports saved in pre-colour-v2/',frames:records},null,2)+'\n');
 console.log(id+' colour correction '+records.length+' frames, '+records.reduce((n,r)=>n+r.changedPixels,0)+' pixels');
})().catch(e=>{console.error(e);process.exitCode=1});
