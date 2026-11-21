const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const root=path.resolve(__dirname,'../..');
const id=process.argv[2];
if(!id)throw Error('character id required');
const dir=process.argv[3]?path.resolve(process.argv[3]):path.join(root,'art',`${id}-classic-motion-v1`);
const screenshot=path.join(root,'art/luda-classic-motion-v1/game-liangshan.png');
const tileW=220,tileH=260,cols=3,rows=4;
(async()=>{
 const bg=await sharp(screenshot).extract({left:180,top:30,width:tileW,height:tileH}).png().toBuffer();
 const output=Buffer.alloc(tileW*cols*tileH*rows*4);
 const image=sharp(output,{raw:{width:tileW*cols,height:tileH*rows,channels:4}});
 const layers=[];
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const x=col*tileW,y=row*tileH;
  layers.push({input:bg,left:x,top:y});
  const facing=['front','left','right','back'][row];
  const sprite=await sharp(path.join(dir,`${facing}-${col}.png`)).resize(96,128,{kernel:'nearest'}).png().toBuffer();
  layers.push({input:sprite,left:x+62,top:y+102});
 }
 const out=path.join(dir,`${id}-game-contact.png`);
 await image.composite(layers).png().toFile(out);
 console.log(out);
})().catch(e=>{console.error(e);process.exitCode=1});
