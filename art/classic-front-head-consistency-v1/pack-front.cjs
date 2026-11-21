const fs=require('fs'),path=require('path'),sharp=require('sharp'),assert=require('node:assert/strict');
const rgba=async file=>sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
function bounds(raw,l=0,r=raw.info.width,t=0,b=raw.info.height){let x0=r,x1=-1,y0=b,y1=-1;for(let y=t;y<b;y++)for(let x=l;x<r;x++)if(raw.data[(y*raw.info.width+x)*4+3]>=200){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}assert(x1>=x0);return{left:x0,top:y0,width:x1-x0+1,height:y1-y0+1};}
function figures(raw){const runs=[];let first=-1,last=-1;for(let x=0;x<raw.info.width;x++){let count=0;for(let y=0;y<raw.info.height;y++)if(raw.data[(y*raw.info.width+x)*4+3]>=200)count++;if(count>2){if(first<0)first=x;last=x;}if(first>=0&&(x-last>12||x===raw.info.width-1)){if(last-first>40)runs.push([first,last]);first=-1;}}assert.equal(runs.length,3);return runs.map(([l,r])=>bounds(raw,l,r+1));}
async function png(data,w,h,file){await sharp(data,{raw:{width:w,height:h,channels:4}}).png().toFile(file);}
function paste(dst,dw,src,sw,sh,x,y){assert(x>=0&&y>=0&&x+sw<=dw&&((y+sh)*dw*4)<=dst.length);for(let row=0;row<sh;row++)src.copy(dst,((y+row)*dw+x)*4,row*sw*4,(row+1)*sw*4);}
(async()=>{
 const id=process.argv[2];assert(/^[a-z]+$/.test(id));const folder=path.resolve(__dirname,'../'+id+'-classic-motion-v2'),previous=path.resolve(__dirname,'../'+id+'-classic-motion-v1');
 const raw=await rgba(folder+'/front-raw.png'),bb=figures(raw),neutral=await rgba(folder+'/front-0.png'),ab=bounds(neutral);
 // Shared uniform source scale; cap the complete row to avoid clipping a stride.
 const scale=Math.min(ab.height/bb[0].height,254/Math.max(...bb.map(b=>b.height+2)),190/Math.max(...bb.map(b=>b.width+2)));
 const row=Buffer.alloc(576*256*4);paste(row,576,neutral.data,192,256,0,0);
 const master=await rgba(previous+'/'+id+'-walking-master.png');assert.equal(master.info.width,2304);master.data.fill(0,0,2304*1024*4);
 const seed=await rgba(folder+'/front-seed.png'),sb=bounds(seed),density=sb.height/ab.height;paste(master.data,2304,seed.data,seed.info.width,seed.info.height,Math.floor((768-seed.info.width)/2),950-seed.info.height);
 const positions=[];
 for(let c=1;c<3;c++){
  const b=bb[c],left=Math.max(0,b.left-1),top=Math.max(0,b.top-1),width=Math.min(raw.info.width,b.left+b.width+1)-left,height=Math.min(raw.info.height,b.top+b.height+1)-top;
  const crop=await sharp(raw.data,{raw:raw.info}).extract({left,top,width,height}).png().toBuffer(),w=Math.round(width*scale),h=Math.round(height*scale);
  const head=bounds(raw,b.left,b.left+b.width,b.top,b.top+Math.round(b.height*.2)),nh=bounds(neutral,ab.left,ab.left+ab.width,ab.top,ab.top+Math.round(ab.height*.2)),hc=head.left+head.width/2-left,target=nh.left+nh.width/2;
  const x=Math.max(0,Math.min(192-w,Math.round(target-hc*scale))),y=Math.min(256-h,Math.max(0,Math.round(ab.top+(top-bb[0].top)*scale)));
  const resized=await sharp(crop).resize(w,h,{kernel:'nearest'}).ensureAlpha().raw().toBuffer(),frame=Buffer.alloc(192*256*4);paste(frame,192,resized,w,h,x,y);await png(frame,192,256,folder+'/front-'+c+'.png');paste(row,576,frame,192,256,c*192,0);
  const mw=Math.round(width*scale*density),mh=Math.round(height*scale*density),mc=await sharp(crop).resize(mw,mh,{kernel:'nearest'}).ensureAlpha().raw().toBuffer();paste(master.data,2304,mc,mw,mh,c*768+Math.round(384-hc*scale*density),950-mh);positions.push({column:c,scale,x,y,w,h});
 }
 await png(row,576,256,folder+'/front-strip.png');const atlas=await rgba(previous+'/'+id+'-walking.png');row.copy(atlas.data,0);await png(atlas.data,576,1024,folder+'/'+id+'-walking.png');await png(master.data,2304,4096,folder+'/'+id+'-walking-master.png');
 const unchanged=[];for(const d of ['front','left','right','back'])for(let c=0;c<3;c++)if(d!=='front'||c===0){assert(fs.readFileSync(folder+'/'+d+'-'+c+'.png').equals(fs.readFileSync(previous+'/'+d+'-'+c+'.png')));unchanged.push(d+'-'+c);}
 fs.writeFileSync(folder+'/front-packing.json',JSON.stringify({sourceSize:[raw.info.width,raw.info.height],bounds:bb,sharedScale:scale,positions,unchangedFrames:unchanged},null,2));console.log(id+' front packed; other ten frames exact.');
})().catch(e=>{console.error(e);process.exitCode=1;});
