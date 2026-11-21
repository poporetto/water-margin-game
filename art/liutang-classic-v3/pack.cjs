const fs=require('fs'),sharp=require('sharp'),path=require('path');
const dir=__dirname,config=JSON.parse(fs.readFileSync(dir+'/source.json'));
async function paste(cells,width,height,file){const out=Buffer.alloc(width*height*4);for(const {input,left,top} of cells){const {data,info}=await sharp(input).ensureAlpha().raw().toBuffer({resolveWithObject:true});for(let y=0;y<info.height;y++)data.copy(out,((top+y)*width+left)*4,y*info.width*4,(y+1)*info.width*4);}const png=await sharp(out,{raw:{width,height,channels:4}}).png().toBuffer();if(file)fs.writeFileSync(file,png);return png;}
(async()=>{
 const scale=Math.min(config.targetHeight/Math.max(...config.sources.map(s=>s.bounds.height)),184/Math.max(...config.sources.map(s=>s.bounds.width))),frames=[];
 for(const s of config.sources){const b=s.bounds,w=Math.round(b.width*scale),h=Math.round(b.height*scale),buf=await sharp(path.join(dir,s.source)).extract(b).resize(w,h,{kernel:'nearest'}).png().toBuffer();const frame=await paste([{input:buf,left:Math.floor((192-w)/2),top:255-h}],192,256,dir+'/liutang-'+s.facing+'.png');frames.push(frame);}
 await paste(frames.map((input,i)=>({input,left:i*192,top:0})),576,256,dir+'/liutang-turnaround.png');
 const cells=[];for(const [i,frame] of frames.entries())for(let c=0;c<3;c++)cells.push({input:frame,left:c*192,top:(i===2?3:i)*256});await paste(cells,576,1024,dir+'/liutang-review-sheet.png');
 fs.writeFileSync(dir+'/packing.json',JSON.stringify({scale,targetHeight:250,frame:[192,256],logicalSize:[24,32],artScale:8,footBaseline:255,records:config.sources},null,2));console.log('Packed taller Liu Tang from native front and side sources.');
})().catch(e=>{console.error(e);process.exitCode=1;});
