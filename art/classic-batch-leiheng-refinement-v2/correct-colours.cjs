// User authorized colour-only correction, 25 October 2026.
// No geometry edits, resampling, palette quantization or alpha changes.
const fs=require('fs'),path=require('path'),sharp=require('sharp'),assert=require('node:assert/strict'),crypto=require('crypto');
const hub=__dirname,art=path.resolve(hub,'..');
const ids=['zhangshun','lijun','shixiu','yangxiong','shiqian','husanniang','guansheng'],dirs=['front','left','right','back'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function rgbLab(r,g,b){const lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;};r=lin(r);g=lin(g);b=lin(b);const f=v=>v>.008856?Math.cbrt(v):7.787*v+16/116;const x=f((.4124564*r+.3575761*g+.1804375*b)/.95047),y=f(.2126729*r+.7151522*g+.072175*b),z=f((.0193339*r+.119192*g+.9503041*b)/1.08883);return [116*y-16,500*(x-y),200*(y-z)];}
function labRgb(L,a,b){let y=(L+16)/116,x=a/500+y,z=y-b/200;const f=v=>v**3>.008856?v**3:(v-16/116)/7.787;x=.95047*f(x);y=f(y);z=1.08883*f(z);const enc=v=>Math.round(clamp(v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055,0,1)*255);return [enc(3.2404542*x-1.5371385*y-.4985314*z),enc(-.969266*x+1.8760108*y+.041556*z),enc(.0556434*x-.2040259*y+1.0572252*z)];}
function q(v,p){const pos=(v.length-1)*p,i=Math.floor(pos);return v[i]+(v[Math.min(i+1,v.length-1)]-v[i])*(pos-i);}

function groups(image,id){
 const {data,info}=image;let top=256,bottom=0;
 for(let i=3;i<data.length;i+=4)if(data[i]>200){const y=Math.floor(i/4/info.width);top=Math.min(top,y);bottom=Math.max(bottom,y);}
 const labels=[],samples={},labs=[];
 for(let i=0;i<data.length;i+=4){
  const [r,g,b,a]=data.subarray(i,i+4),z=(Math.floor(i/4/info.width)-top)/Math.max(1,bottom-top),lab=rgbLab(r,g,b),L=lab[0]; labs.push(lab);
  let group='';const warm=r>g*1.12&&g>b*1.1,skin=r>110&&r-g>37&&g-b>17;
  if(a&&L>8){
   if(id==='guansheng'&&z<.33&&r>g*1.65&&r>b*1.5)group='redFace';
   else if(z<.33&&skin)group='skin';
   else if(z<.28&&L<42&&!((id==='yangxiong')&&r>g*1.45))group='hair';
   else if(['yangxiong','husanniang'].includes(id)&&r>g*1.55&&r>b*1.35&&!(skin&&r>150))group='redCloth';
   else if(['zhangshun','lijun'].includes(id)&&b>r*1.1&&b>g*.98)group='blueCloth';
   else if(id==='guansheng'&&g>r*1.08&&g>b*1.07)group='greenCloth';
   else if(skin&&r>150)group='skin';
   else if(['husanniang','guansheng'].includes(id)&&warm&&r>85&&g-b>18&&r-g<78)group='metalGold';
   else if(L>53&&r-g<48&&g-b<48&&r>=b*.94)group='ivory';
   else if(z>.69&&z<.88&&!warm&&L<45)group='trousers';
   else if(!warm&&L<35)group='darkCloth';
   else if(warm)group='leather';
   else group='neutralCloth';
  }
  labels.push(group);if(group&&a>=240)(samples[group]??=[]).push(lab);
 }
 return {labels,samples,labs};
}
function summaries(samples){return Object.fromEntries(Object.entries(samples).map(([k,p])=>[k,{count:p.length,channels:[0,1,2].map(c=>p.map(v=>v[c]).sort((a,b)=>a-b))}]));}
const quantiles=[.01,.05,.15,.3,.5,.7,.85,.95,.99];
function transfer(source,reference){const knots=[];for(const p of quantiles){const x=q(source,p),y=q(reference,p);if(knots.length&&x-knots.at(-1)[0]<.3)continue;knots.push([x,y]);}return v=>{let n=1;while(n<knots.length-1&&v>knots[n][0])n++;const [x0,y0]=knots[n-1],[x1,y1]=knots[n],slope=clamp((y1-y0)/(x1-x0),.25,3);return clamp(y0+(v-x0)*slope,0,100);};}
async function rgba(file){return sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});}
async function grid(rows,file){const w=576,h=rows.length*256,data=Buffer.alloc(w*h*4);for(let r=0;r<rows.length;r++)for(let c=0;c<3;c++){const p=await sharp(rows[r][c]).ensureAlpha().raw().toBuffer();for(let y=0;y<256;y++)p.copy(data,((r*256+y)*w+c*192)*4,y*192*4,(y+1)*192*4);}await sharp(data,{raw:{width:w,height:h,channels:4}}).png().toFile(file);}

(async()=>{
 const results=[];
 for(const id of ids){
  const src=path.join(art,id+'-classic-motion-v1'),dst=path.join(art,id+'-classic-motion-v2');fs.mkdirSync(dst,{recursive:true});
  const rows=[],reports=[];let changed=0;
  for(const dir of dirs){const frames=[0,1,2].map(c=>fs.readFileSync(path.join(src,dir+'-'+c+'.png')));
   if(dir==='front'||dir==='back'){
    const ref=summaries(groups(await rgba(frames[0]),id).samples);
    for(const c of [1,2]){
     const im=await rgba(frames[c]),before=groups(im,id),current=summaries(before.samples),maps={},params={};
     for(const [g,s]of Object.entries(current)){const r=ref[g];if(!r||r.count<30||s.count<30)continue;
      const da=clamp(q(r.channels[1],.5)-q(s.channels[1],.5),-6,6),db=clamp(q(r.channels[2],.5)-q(s.channels[2],.5),-6,6);
      maps[g]={lightness:transfer(s.channels[0],r.channels[0]),da,db};
      params[g]={samples:[r.count,s.count],before:[.1,.5,.9].map(p=>q(s.channels[0],p)),reference:[.1,.5,.9].map(p=>q(r.channels[0],p)),chromaOffset:[da,db]};
     }
     const output=Buffer.from(im.data);
     for(let px=0;px<before.labels.length;px++){const m=maps[before.labels[px]];if(!m)continue;
      const [L,a,b]=before.labs[px],fade=clamp((L-8)/5,0,1),target=L+clamp(m.lightness(L)-L,-12,12)*fade;
      const rgb=labRgb(target,a+m.da*fade,b+m.db*fade);for(let ch=0;ch<3;ch++)output[px*4+ch]=rgb[ch];
     }
     for(let px=0;px<before.labels.length;px++){const i=px*4;assert.equal(output[i+3],im.data[i+3]);if(!im.data[i+3]||before.labs[px][0]<=8)assert(output.subarray(i,i+4).equals(im.data.subarray(i,i+4)));}
     for(const[g,p]of Object.entries(params)){const v=[];for(let px=0;px<before.labels.length;px++)if(before.labels[px]===g&&output[px*4+3]>=240)v.push(rgbLab(...output.subarray(px*4,px*4+3))[0]);v.sort((a,b)=>a-b);p.after=[.1,.5,.9].map(p=>q(v,p));}
     frames[c]=await sharp(output,{raw:im.info}).png().toBuffer();changed++;reports.push({direction:dir,frame:c,materials:params});
    }
   }
   for(let c=0;c<3;c++)fs.writeFileSync(path.join(dst,dir+'-'+c+'.png'),frames[c]);rows.push(frames);await grid([frames],path.join(dst,dir+'-strip.png'));
  }
  await grid(rows,path.join(dst,id+'-walking.png'));fs.copyFileSync(path.join(src,id+'-standing.png'),path.join(dst,id+'-standing.png'));
  for(const file of ['source.json','frames.json','compare.html','in-game.html','validate.cjs'])fs.copyFileSync(path.join(src,file),path.join(dst,file));
  const untouched=[];for(const dir of dirs)for(let c=0;c<3;c++)if(c===0||dir==='left'||dir==='right'){const name=dir+'-'+c+'.png';assert(fs.readFileSync(path.join(src,name)).equals(fs.readFileSync(path.join(dst,name))));untouched.push(name);}
  const report={method:'Continuous material-specific Lab lightness quantile transfer and bounded median chroma offsets. Preserves every alpha byte, transparent RGB, geometry and near-black outline (L<=8). No resampling or palette reduction.',source:'../'+id+'-classic-motion-v1',authorization:'User explicitly approved colour-only correction on 25 October 2026',changedFrames:changed,untouchedFiles:untouched,report:reports};
  fs.writeFileSync(path.join(dst,'colour-report.json'),JSON.stringify(report,null,2));
  fs.writeFileSync(path.join(dst,'generation.json'),JSON.stringify({method:'User-authorized scripted colour-only correction',sourceGeneration:'../'+id+'-classic-motion-v1/generation.json',nativeSource:'../'+id+'-classic-motion-v1/',script:'../classic-batch-leiheng-refinement-v2/correct-colours.cjs'},null,2));
  fs.writeFileSync(path.join(dst,'README.md'),'# '+id+' colour-only walking revision\n\nFront and back strides matched to their unchanged approved neutral. All eight other frame PNGs preserved exactly. Source art/native masters remain in ../'+id+'-classic-motion-v1/. See colour-report.json for transformations and ../classic-batch-leiheng-refinement-v2/correct-colours.cjs to reproduce. Review candidate only.\n');
  results.push({id,changedFrames:changed,untouched:untouched.length,alphaUnchanged:true,outlineUnchanged:true});
 }
 fs.writeFileSync(path.join(hub,'colour-validation.json'),JSON.stringify(results,null,2));console.log('Colour correction complete:',results);
})().catch(e=>{console.error(e);process.exitCode=1;});
