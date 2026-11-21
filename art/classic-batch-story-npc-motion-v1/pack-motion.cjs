const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const dir=path.resolve(process.argv[2]||''),cfg=JSON.parse(fs.readFileSync(path.join(dir,'source.json'))),id=cfg.character,standingPrefix=cfg.standingPrefix||id;
const rgba=async p=>sharp(p).ensureAlpha().raw().toBuffer({resolveWithObject:true});
function bbox(raw,threshold=1){let l=raw.info.width,t=raw.info.height,r=-1,b=-1;for(let y=0;y<raw.info.height;y++)for(let x=0;x<raw.info.width;x++)if(raw.data[(y*raw.info.width+x)*4+3]>=threshold){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}if(r<0)throw Error('empty RGBA');return{left:l,top:t,width:r-l+1,height:b-t+1};}
function components(raw){const {data,info}=raw,N=info.width*info.height,labels=new Int32Array(N),queue=new Int32Array(N),found=[];let next=0;
 for(let seed=0;seed<N;seed++){if(labels[seed]||data[seed*4+3]<200)continue;const id=++next;let head=0,tail=0,l=info.width,t=info.height,r=-1,b=-1;labels[seed]=id;queue[tail++]=seed;
  while(head<tail){const n=queue[head++],x=n%info.width,y=Math.floor(n/info.width);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);for(const k of [x?n-1:-1,x+1<info.width?n+1:-1,y?n-info.width:-1,y+1<info.height?n+info.width:-1])if(k>=0&&!labels[k]&&data[k*4+3]>=200){labels[k]=id;queue[tail++]=k;}}
  if(tail>1000)found.push({id,pixels:tail,left:Math.max(0,l-2),top:Math.max(0,t-2),width:Math.min(info.width,r+3)-Math.max(0,l-2),height:Math.min(info.height,b+3)-Math.max(0,t-2)});
 }
 found.sort((a,b)=>a.left-b.left);if(found.length!==3)throw Error('expected three figures, found '+JSON.stringify(found));return{labels,found};
}
function isolate(raw,labels,c){const b=c,out=Buffer.alloc(b.width*b.height*4),{data,info}=raw;for(let y=0;y<b.height;y++)for(let x=0;x<b.width;x++){const sx=b.left+x,sy=b.top+y,n=sy*info.width+sx,at=n*4,a=data[at+3];if(!a)continue;let own=labels[n]===c.id;if(!own&&a<200)for(let dy=-2;dy<=2&&!own;dy++)for(let dx=-2;dx<=2;dx++){const xx=sx+dx,yy=sy+dy;if(xx>=0&&xx<info.width&&yy>=0&&yy<info.height&&labels[yy*info.width+xx]===c.id){own=true;break;}}if(own)data.copy(out,(y*b.width+x)*4,at,at+4);}return out;}
async function nearestExact(pixels,iw,ih,ow,oh){const index=Buffer.alloc(iw*ih*3);for(let n=0;n<iw*ih;n++){index[n*3]=(n>>>16)&255;index[n*3+1]=(n>>>8)&255;index[n*3+2]=n&255;}const map=await sharp(index,{raw:{width:iw,height:ih,channels:3}}).resize(ow,oh,{kernel:'nearest'}).raw().toBuffer(),out=Buffer.alloc(ow*oh*4);for(let n=0;n<ow*oh;n++){const at=(map[n*3]<<16)|(map[n*3+1]<<8)|map[n*3+2];pixels.copy(out,n*4,at*4,at*4+4);}return out;}
async function png(data,w,h){return sharp(data,{raw:{width:w,height:h,channels:4}}).png().toBuffer();}
async function grid(rows,fw,fh,file){const w=fw*3,h=fh*rows.length,all=Buffer.alloc(w*h*4);for(let row=0;row<rows.length;row++)for(let col=0;col<3;col++){const frame=rows[row][col];for(let y=0;y<fh;y++)frame.copy(all,((row*fh+y)*w+col*fw)*4,y*fw*4,(y+1)*fw*4);}fs.writeFileSync(file,await png(all,w,h));}
function headCenter(pixels,w,h,b){let l=w,r=-1;const limit=Math.min(h,Math.floor(b.height*.25)+b.top);for(let y=b.top;y<limit;y++)for(let x=b.left;x<b.left+b.width;x++)if(pixels[(y*w+x)*4+3]>=200){l=Math.min(l,x);r=Math.max(r,x);}return r<0?b.left+b.width/2:(l+r)/2;}
function place(pixels,w,h,left,top,fw,fh){if(left<0||top<0||left+w>fw||top+h>fh)throw Error('cell overflow '+JSON.stringify({left,top,w,h,fw,fh}));const out=Buffer.alloc(fw*fh*4);for(let y=0;y<h;y++)pixels.copy(out,((top+y)*fw+left)*4,y*w*4,(y+1)*w*4);return out;}
(async()=>{const rows=[],masters=[],reports=[],masterBaseline=Math.max(950,...Object.values(cfg.native).map(rec=>rec.bounds.height+20)),masterH=masterBaseline+74;for(const facing of ['front','left','right','back']){
 const raw=await rgba(path.join(dir,`${facing}-raw.png`)),{labels,found}=components(raw),ref=await rgba(path.resolve(dir,cfg.approved,`${standingPrefix}-${facing==='right'?'left':facing}.png`)),rb=bbox(ref),targetHead=facing==='right'?192-headCenter(ref.data,192,256,rb):headCenter(ref.data,192,256,rb),baseScale=rb.height/found[0].height,fitScale=184/Math.max(...found.map(c=>c.width)),scale=Math.min(baseScale,fitScale);
 if(scale/baseScale<.94)throw Error(`${facing}: stride too wide at standing scale; revise native strip`);
 const frames=[],native=[];for(let i=0;i<3;i++){const c=found[i],isolated=isolate(raw,labels,c),w=Math.max(1,Math.round(c.width*scale)),h=Math.max(1,Math.round(c.height*scale)),scaled=await nearestExact(isolated,c.width,c.height,w,h),localHead=headCenter(isolated,c.width,c.height,{left:0,top:0,width:c.width,height:c.height}),x=Math.max(0,Math.min(192-w,Math.round(targetHead-localHead*scale))),y=255-h;let pixels=place(scaled,w,h,x,y,192,256);
  if(i===0&&facing!=='right')pixels=ref.data;
  const frameFile=path.join(dir,`${facing}-${i}.png`);
  if(i===0&&facing!=='right')fs.copyFileSync(path.resolve(dir,cfg.approved,`${standingPrefix}-${facing}.png`),frameFile);
  else fs.writeFileSync(frameFile,await png(pixels,192,256));
  frames.push(pixels);
  let masterSource=isolated,mw=c.width,mh=c.height;if(i===0&&facing!=='right'){const rec=cfg.native[facing],seed=await rgba(path.resolve(dir,rec.source));masterSource=await sharp(seed.data,{raw:seed.info}).extract(rec.bounds).raw().toBuffer();mw=rec.bounds.width;mh=rec.bounds.height;}
  const mx=Math.floor((768-mw)/2),my=masterBaseline-mh;if(mx<0||my<0)throw Error(`${facing}: native master overflow`);native.push(place(masterSource,mw,mh,mx,my,768,masterH));
 }
 rows.push(frames);masters.push(native);await grid([frames],192,256,path.join(dir,`${facing}-strip.png`));reports.push({facing,rawSize:[raw.info.width,raw.info.height],components:found.map(({id,...rest})=>rest),baseScale,scale,fitRatio:scale/baseScale,approvedNeutral:facing!=='right',targetHead});
 }
 await grid(rows,192,256,path.join(dir,`${id}-walking.png`));await grid(rows.map(r=>[r[0],r[0],r[0]]),192,256,path.join(dir,`${id}-standing.png`));await grid(masters,768,masterH,path.join(dir,`${id}-walking-master.png`));fs.writeFileSync(path.join(dir,'frames.json'),JSON.stringify({frame:[192,256],sheet:[576,1024],nativeMasterFrame:[768,masterH],artScale:8,logicalSize:[24,32],rows:['down','left','right','up'],columns:['neutral','strideA','strideB'],sequence:[0,1,0,2],fps:5,paletteQuantization:false,reports},null,2)+'\n');console.log(`${id}: packed four directions, exact RGBA nearest sampling`);
})().catch(e=>{console.error(e);process.exitCode=1;});
