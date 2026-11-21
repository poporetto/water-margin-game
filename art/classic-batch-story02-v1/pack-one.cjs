const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const dir=path.resolve(process.argv[2]), selected=process.argv[3]; if(!dir||!selected)throw Error("Usage: node pack-one.cjs FOLDER SHORT_ID");
const targetHeight = Number(process.argv[4] ?? 216);
if (!Number.isFinite(targetHeight) || targetHeight <= 0 || targetHeight >= 255) throw Error('Invalid target height');
// Resize a coordinate index (opaque RGB) with the same nearest kernel/geometry,
// then copy selected source RGBA tuples verbatim. This bypasses alpha premultiplication.
async function nearestRGBA(source,b,width,height,labels,componentId,sourceWidth){
 const native=await sharp(source).extract(b).ensureAlpha().raw().toBuffer();
 if(labels){
  for(let y=0;y<b.height;y++)for(let x=0;x<b.width;x++){
   const n=y*b.width+x, at=(b.top+y)*sourceWidth+b.left+x;
   if(labels[at]===componentId)continue;
   let owner=false;
   if(native[n*4+3] && native[n*4+3]<200){
    for(let dy=-2;dy<=2&&!owner;dy++)for(let dx=-2;dx<=2;dx++){
     const xx=b.left+x+dx, yy=b.top+y+dy;
     if(xx>=0&&yy>=0&&xx<sourceWidth&&labels[yy*sourceWidth+xx]===componentId){owner=true;break;}
    }
   }
   if(!owner)native.fill(0,n*4,n*4+4);
  }
 }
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
 for(const character of [selected]){
  const source=path.join(dir,character+'-original.png'),{data,info}=await sharp(source).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const labels=new Int32Array(info.width*info.height),queue=new Int32Array(info.width*info.height),components=[];
  let nextId=0;
  for(let seed=0;seed<labels.length;seed++){
   if(labels[seed]||data[seed*4+3]<200)continue;
   const id=++nextId;let head=0,tail=0,l=info.width,t=info.height,r=-1,b=-1;
   labels[seed]=id;queue[tail++]=seed;
   while(head<tail){const n=queue[head++],x=n%info.width,y=Math.floor(n/info.width);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
    for(const k of [x? n-1:-1,x+1<info.width?n+1:-1,y?n-info.width:-1,y+1<info.height?n+info.width:-1])if(k>=0&&!labels[k]&&data[k*4+3]>=200){labels[k]=id;queue[tail++]=k;}
   }
   if(tail>1000)components.push({id,size:tail,left:Math.max(0,l-2),top:Math.max(0,t-2),right:Math.min(info.width,r+3),bottom:Math.min(info.height,b+3)});
  }
  components.sort((a,b)=>a.left-b.left);
  if(components.length!==3)throw Error('Expected three separated figures: '+character+' '+JSON.stringify(components));
  const bounds=components.map(({left,top,right,bottom})=>({left,top,width:right-left,height:bottom-top}));
  records.push({character,source:character+'-original.png',bounds,sourceSize:[info.width,info.height],labels,componentIds:components.map(c=>c.id)});
 }
 // Use one shared scale for the three native views.
 const scale=Math.min(targetHeight/Math.max(...records.flatMap(r=>r.bounds.map(b=>b.height))),184/Math.max(...records.flatMap(r=>r.bounds.map(b=>b.width))));
 for(const rec of records){const frames=[];
  for(const [i,b]of rec.bounds.entries()){const width=Math.round(b.width*scale),height=Math.round(b.height*scale),pixels=await nearestRGBA(path.join(dir,rec.source),b,width,height,rec.labels,rec.componentIds[i],rec.sourceSize[0]);const canvas=Buffer.alloc(192*256*4),left=Math.floor((192-width)/2),top=255-height;for(let y=0;y<height;y++)pixels.copy(canvas,((top+y)*192+left)*4,y*width*4,(y+1)*width*4);const frame=await sharp(canvas,{raw:{width:192,height:256,channels:4}}).png().toBuffer();fs.writeFileSync(path.join(dir,rec.character+'-'+['front','left','back'][i]+'.png'),frame);frames.push(frame);}
  await grid([frames],path.join(dir,rec.character+'-turnaround.png'));await grid([Array(3).fill(frames[0]),Array(3).fill(frames[1]),[null,null,null],Array(3).fill(frames[2])],path.join(dir,rec.character+'-review-sheet.png'));
 }
 fs.writeFileSync(path.join(dir,'packing.json'),JSON.stringify({scale,frame:[192,256],footBaseline:255,logicalSize:[24,32],artScale:8,records:records.map(({labels,componentIds,...rest})=>rest)},null,2));console.log('Packed '+selected+' v1 with one scale, original colours and no palette reduction.');
})();
