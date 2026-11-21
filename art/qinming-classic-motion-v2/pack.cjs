const fs=require('fs'),path=require('path'),cp=require('child_process'),sharp=require('sharp'),crypto=require('crypto');
const dir=__dirname,prior=path.resolve(dir,'../qinming-classic-motion-v1'),dirs=['front','left','right','back'];
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const raw=p=>sharp(p).ensureAlpha().raw().toBuffer({resolveWithObject:true});
function bounds(r){let l=r.info.width,t=r.info.height,z=-1,b=-1;for(let y=0;y<r.info.height;y++)for(let x=0;x<r.info.width;x++)if(r.data[(y*r.info.width+x)*4+3]>=200){l=Math.min(l,x);z=Math.max(z,x);t=Math.min(t,y);b=Math.max(b,y);}return{left:l,top:t,width:z-l+1,height:b-t+1};}
function register(ref,f,roi,maxX,maxY,sample=1){let best={score:Infinity};for(let dy=-maxY;dy<=maxY;dy++)for(let dx=-maxX;dx<=maxX;dx++){let sum=0,n=0;for(let y=roi.top;y<roi.top+roi.height;y+=sample)for(let x=roi.left;x<roi.left+roi.width;x+=sample){const xx=x-dx,yy=y-dy;if(xx<0||xx>=f.info.width||yy<0||yy>=f.info.height)continue;const a=(y*ref.info.width+x)*4,b=(yy*f.info.width+xx)*4;if(ref.data[a+3]<240)continue;sum+=f.data[b+3]<240?255:Math.abs(ref.data[a]-f.data[b])+Math.abs(ref.data[a+1]-f.data[b+1])+Math.abs(ref.data[a+2]-f.data[b+2]);n++;}const score=sum/n;if(score<best.score)best={dx,measuredDy:dy,score};}return best;}
function translate(r,dx){const out=Buffer.alloc(r.data.length);let copied=0;for(let y=0;y<r.info.height;y++)for(let x=0;x<r.info.width;x++){const k=(y*r.info.width+x)*4,xx=x+dx;if(xx<0||xx>=r.info.width){if(r.data[k+3])throw Error('Translation clips visible alpha: '+JSON.stringify({x,y,dx}));continue;}r.data.copy(out,(y*r.info.width+xx)*4,k,k+4);if(r.data[k+3])copied++;}return{data:out,info:r.info,visiblePixelsCopiedByteExact:copied};}
async function png(r,file){await sharp(r.data,{raw:r.info}).png().toFile(file);}
async function grid(rows,fw,fh,file){const w=3*fw,h=rows.length*fh,out=Buffer.alloc(w*h*4);for(let r=0;r<rows.length;r++)for(let c=0;c<3;c++)for(let y=0;y<fh;y++)rows[r][c].data.copy(out,((r*fh+y)*w+c*fw)*4,y*fw*4,(y+1)*fw*4);await sharp(out,{raw:{width:w,height:h,channels:4}}).png().toFile(file);}
(async()=>{
 cp.execFileSync(process.execPath,[dir+'/pack-native.cjs'],{stdio:'inherit'});
 const nativeReports=JSON.parse(fs.readFileSync(dir+'/frames.json')),v1Master=prior+'/qinming-walking-master.png',v2Master=dir+'/qinming-walking-master.png';
 const roi={front:{left:78,top:63,width:35,height:29},back:{left:78,top:65,width:34,height:27},right:{left:95,top:62,width:38,height:31}};
 const rows=[],masters=[],alignment=[];
 for(const [row,d]of dirs.entries()){
  const frames=[],mr=[];
  for(let c=0;c<3;c++){
   if(d!=='right'||c===0)fs.copyFileSync(prior+'/'+d+'-'+c+'.png',dir+'/'+d+'-'+c+'.png');
   frames.push(await raw(dir+'/'+d+'-'+c+'.png'));
   const masterFile=d==='right'&&c>0?v2Master:v1Master;
   const b=await sharp(masterFile).extract({left:c*768,top:row*1024,width:768,height:1024}).png().toBuffer();mr.push(await raw(b));
  }
  if(d!=='left'){
   const fb=bounds(frames[0]),mb=bounds(mr[0]),q=roi[d],masterROI={left:Math.round(mb.left+(q.left-fb.left)*mb.width/fb.width),top:Math.round(mb.top+(q.top-fb.top)*mb.height/fb.height),width:Math.round(q.width*mb.width/fb.width),height:Math.round(q.height*mb.height/fb.height)};
   for(let c=1;c<3;c++){
    await png(frames[c],dir+'/'+d+'-'+c+'-before-alignment.png');await png(mr[c],dir+'/'+d+'-'+c+'-master-before-alignment.png');
    const match=register(frames[0],frames[c],q,45,8),masterMatch=register(mr[0],mr[c],masterROI,145,32,3);
    frames[c]=translate(frames[c],match.dx);mr[c]=translate(mr[c],masterMatch.dx);
    await png(frames[c],dir+'/'+d+'-'+c+'.png');
    const residual=register(frames[0],frames[c],q,3,8);
    alignment.push({direction:d,column:c,stableLandmark:d==='front'?'forehead medallion, eyes and nose':d==='back'?'central rear helmet band and plate':'helmet ear guard, eye and cheek',referenceROI:q,translation:{x:match.dx,y:0},registration:match,residual,sourceMasterTranslation:{x:masterMatch.dx,y:0},sourceMasterROI:masterROI,sourceMasterRegistration:masterMatch,visibleRGBAByteExact:true,visiblePixels:frames[c].visiblePixelsCopiedByteExact});
   }
  }
  rows.push(frames);masters.push(mr);await grid([frames],192,256,dir+'/'+d+'-strip.png');
 }
 await grid(rows,192,256,dir+'/qinming-walking.png');await grid(rows.map(r=>[r[0],r[0],r[0]]),192,256,dir+'/qinming-standing.png');await grid(masters,768,1024,dir+'/qinming-walking-master.png');
 fs.writeFileSync(dir+'/alignment.json',JSON.stringify({method:'whole-frame horizontal translation from stable helmet/face template; plume/cape excluded',verticalBobPreserved:true,noColourTransform:true,noGeometryWarp:true,alignment,exactLeft:rows[1].map((_,c)=>({file:'left-'+c+'.png',sha256:sha(dir+'/left-'+c+'.png'),priorSha256:sha(prior+'/left-'+c+'.png')})),exactNeutrals:['front','back','right'].map(d=>({file:d+'-0.png',sha256:sha(dir+'/'+d+'-0.png'),priorSha256:sha(prior+'/'+d+'-0.png')}))},null,2));
 nativeReports.horizontalAnchor='stable helmet/face, excluding plume and cape';nativeReports.headLock=false;nativeReports.alignment='alignment.json';fs.writeFileSync(dir+'/frames.json',JSON.stringify(nativeReports,null,2));console.log('Qin Ming v2 aligned without colour transforms or body warps');
})();
