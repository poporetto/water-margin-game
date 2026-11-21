const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const dir=__dirname;
// Resize a coordinate index (opaque RGB) with the same nearest kernel/geometry,
// then copy selected source RGBA tuples verbatim. This bypasses alpha premultiplication.
async function nearestRGBA(source,b,width,height){
 const native=await sharp(source).extract(b).ensureAlpha().raw().toBuffer();
 const index=Buffer.alloc(b.width*b.height*3);
 for(let n=0;n<b.width*b.height;n++){index[n*3]=(n>>>16)&255;index[n*3+1]=(n>>>8)&255;index[n*3+2]=n&255;}
 const map=await sharp(index,{raw:{width:b.width,height:b.height,channels:3}}).resize(width,height,{kernel:'nearest'}).raw().toBuffer();
 const pixels=Buffer.alloc(width*height*4);
 for(let n=0;n<width*height;n++){const at=(map[n*3]<<16)|(map[n*3+1]<<8)|map[n*3+2];native.copy(pixels,n*4,at*4,at*4+4);}
 return pixels;
}

async function grid(rows,file){const w=576,h=rows.length*256,data=Buffer.alloc(w*h*4);for(let r=0;r<rows.length;r++)for(let c=0;c<3;c++){if(!rows[r][c])continue;const p=await sharp(rows[r][c]).ensureAlpha().raw().toBuffer();for(let y=0;y<256;y++)p.copy(data,((r*256+y)*w+c*192)*4,y*192*4,(y+1)*192*4);}await sharp(data,{raw:{width:w,height:h,channels:4}}).png().toFile(file);}
(async()=>{
 const records=[];
 for(const character of ['yangchun']){
  const source=path.join(dir,character+'-original.png'),{data,info}=await sharp(source).ensureAlpha().raw().toBuffer({resolveWithObject:true});const runs=[];let start=-1,last=-1;
  for(let x=0;x<info.width;x++){let count=0;for(let y=0;y<info.height;y++)if(data[(y*info.width+x)*4+3]>=200)count++;if(count>2){if(start<0)start=x;last=x;}if(start>=0&&(x-last>12||x===info.width-1)){if(last-start>40)runs.push([start,last]);start=-1;}}
  if(runs.length!==3)throw Error('Expected three separated figures: '+character+' '+JSON.stringify(runs));const bounds=[];
  for(const [x0,x1]of runs){let l=info.width,t=info.height,r=-1,b=-1;for(let y=0;y<info.height;y++)for(let x=x0;x<=x1;x++)if(data[(y*info.width+x)*4+3]>=200){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}const left=Math.max(0,l-2),top=Math.max(0,t-2);bounds.push({left,top,width:Math.min(info.width,r+3)-left,height:Math.min(info.height,b+3)-top});}
  records.push({character,source:character+'-original.png',bounds,sourceSize:[info.width,info.height],directionSources:{front:character+'-original.png',left:'../'+character+'-classic-v1/'+character+'-original.png',back:'../'+character+'-classic-v1/'+character+'-original.png'}});
 }
 // Target native figure height: 228px; one shared scale for all three native views.
 const scale=0.29726205997392435; // v1 scale preserved for front body size
 for(const rec of records){const frames=[];
  for(const [i,b]of rec.bounds.entries()){if(i>0){const face=['front','left','back'][i];const frame=fs.readFileSync(path.join(dir,'../yangchun-classic-v1',rec.character+'-'+face+'.png'));fs.writeFileSync(path.join(dir,rec.character+'-'+face+'.png'),frame);frames.push(frame);continue;}const width=Math.round(b.width*scale),height=Math.round(b.height*scale),pixels=await nearestRGBA(path.join(dir,rec.source),b,width,height);const canvas=Buffer.alloc(192*256*4),left=Math.floor((192-width)/2),top=255-height;for(let y=0;y<height;y++)pixels.copy(canvas,((top+y)*192+left)*4,y*width*4,(y+1)*width*4);const frame=await sharp(canvas,{raw:{width:192,height:256,channels:4}}).png().toBuffer();fs.writeFileSync(path.join(dir,rec.character+'-'+['front','left','back'][i]+'.png'),frame);frames.push(frame);}
  await grid([frames],path.join(dir,rec.character+'-turnaround.png'));await grid([Array(3).fill(frames[0]),Array(3).fill(frames[1]),[null,null,null],Array(3).fill(frames[2])],path.join(dir,rec.character+'-review-sheet.png'));
 }
 fs.writeFileSync(path.join(dir,'packing.json'),JSON.stringify({scale,frame:[192,256],footBaseline:255,logicalSize:[24,32],artScale:8,records},null,2));console.log('Packed Yang Chun with one scale, original colours and no palette reduction.');
})();
