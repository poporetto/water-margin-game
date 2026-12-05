// Head/body landmark measurement on the front and left neutral cells.
const fs = require('node:fs'), path = require('node:path'), sharp = require('sharp');
const DIR = process.argv[2], OUT = process.argv[3];
function hsv(r,g,b){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d){if(mx===r)h=((g-b)/d)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;if(h<0)h+=360;}return[h,mx?d/mx:0,mx/255];}
function isSkin(r,g,b){const[h,s,v]=hsv(r,g,b);return h>=8&&h<=42&&s>=0.18&&s<=0.62&&v>=0.42&&r>g&&g>=b;}
function cell(data,W,x0,y0){
  const cw=192,ch=256;let top=ch,bot=-1;const L=new Array(ch).fill(-1),R=new Array(ch).fill(-1),skin=new Array(ch).fill(0),sL=new Array(ch).fill(999),sR=new Array(ch).fill(-1);
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const i=((y0+y)*W+x0+x)*4;if(data[i+3]<128)continue;
    if(y<top)top=y;if(y>bot)bot=y;if(L[y]<0)L[y]=x;R[y]=x;
    if(isSkin(data[i],data[i+1],data[i+2])){skin[y]++;if(x<sL[y])sL[y]=x;if(x>sR[y])sR[y]=x;}}
  if(bot<0)return null;const H=bot-top+1;const w=y=>L[y]<0?0:R[y]-L[y]+1;
  // face: flood-fill from a seed colour sampled at the face centre (rows 14-24% of height, silhouette centre)
  const lim=top+Math.floor(H*0.45);const px=(x,y)=>((y0+y)*W+x0+x)*4;
  const seeds=[];for(let y=top+Math.floor(H*0.13);y<=top+Math.floor(H*0.24);y++){if(L[y]<0)continue;const c=(L[y]+R[y])>>1;for(let x=c-4;x<=c+4;x++){const i=px(x,y);if(data[i+3]>=128&&data[i]>data[i+2]+8&&data[i]>45)seeds.push([x,y,data[i],data[i+1],data[i+2]]);}}
  let best=null,comp=null;
  if(seeds.length>8){const md=k=>seeds.map(s=>s[k]).sort((a,b)=>a-b)[seeds.length>>1];const sr=md(2),sg=md(3),sb=md(4);
    const seen=new Uint8Array(cw*ch);const st=[];for(const s of seeds){const i=px(s[0],s[1]);const d=Math.hypot(data[i]-sr,data[i+1]-sg,data[i+2]-sb);if(d<40){st.push([s[0],s[1]]);seen[s[1]*cw+s[0]]=1;}}
    comp=[];while(st.length){const[x,y]=st.pop();comp.push([x,y]);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<top||nx>=cw||ny>lim||seen[ny*cw+nx])continue;const i=px(nx,ny);if(data[i+3]<128)continue;const d=Math.hypot(data[i]-sr,data[i+1]-sg,data[i+2]-sb);if(d<60){seen[ny*cw+nx]=1;st.push([nx,ny]);}}}
    if(comp.length>40){let a=ch,b=-1;for(const[,y]of comp){if(y<a)a=y;if(y>b)b=y;}best={a,b};}}
  let faceTop=-1,faceBot=-1,faceW=0,eyeY=-1,headW=0;
  if(best){faceTop=best.a;faceBot=best.b;const rl={},rr={};for(const[x,y]of comp){if(rl[y]==null||x<rl[y])rl[y]=x;if(rr[y]==null||x>rr[y])rr[y]=x;}for(const y in rl)faceW=Math.max(faceW,rr[y]-rl[y]+1);
    for(let y=faceTop;y<=faceBot;y++)headW=Math.max(headW,w(y));}
  let shoulderW=0;if(faceBot>0)for(let y=faceBot;y<faceBot+H*0.14&&y<=bot;y++)shoulderW=Math.max(shoulderW,w(y));
  let maxW=0;for(let y=top;y<=bot;y++)maxW=Math.max(maxW,w(y));
  return{faceMask:comp?comp.length:0,top,bot,H,faceTop,faceBot,faceH:best?faceBot-faceTop+1:0,faceW,headW,shoulderW,maxW,
    crownToChin:best?(faceBot-top+1)/H:null,faceHr:best?(faceBot-faceTop+1)/H:null,faceWr:faceW/H,headWr:headW/H,shoulderWr:shoulderW/H,
    headToShoulder:shoulderW?headW/shoulderW:null,headsTall:best?H/(faceBot-top+1):null};
}
(async()=>{const files=fs.readdirSync(DIR).filter(f=>f.endsWith('.png')&&!f.endsWith('-battle.png'));const out=[];
for(const f of files){const{data,info}=await sharp(path.join(DIR,f)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  if(info.width!==576||info.height!==1024)continue;const id=f.replace(/\.png$/,'');
  out.push({id,npc:id.startsWith('npc-'),front:cell(data,info.width,0,0),left:cell(data,info.width,0,256)});}
fs.writeFileSync(OUT,JSON.stringify(out,null,1));console.log(out.length);})();
