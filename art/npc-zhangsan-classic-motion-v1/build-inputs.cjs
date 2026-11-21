const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const dir=__dirname,cfg=JSON.parse(fs.readFileSync(path.join(dir,'source.json')));
(async()=>{
 for(const direction of ['front','left','back']){
  const rec=cfg.native[direction],bounds=rec.bounds,original=path.resolve(dir,rec.source);
  const seed=await sharp(original).extract(bounds).ensureAlpha().png().toBuffer();
  fs.writeFileSync(path.join(dir,`${direction}-seed-original.png`),seed);
  const factor=Math.min(1,920/bounds.height,740/bounds.width);
  const width=Math.round(bounds.width*factor),height=Math.round(bounds.height*factor);
  const fitted=factor===1?seed:await sharp(seed).resize(width,height,{kernel:'nearest'}).png().toBuffer();
  fs.writeFileSync(path.join(dir,`${direction}-seed.png`),fitted);
  const out=Buffer.alloc(2304*1024*4),rgba=await sharp(fitted).ensureAlpha().raw().toBuffer();
  const left=Math.floor((768-width)/2),top=960-height;
  for(let y=0;y<height;y++)rgba.copy(out,((top+y)*2304+left)*4,y*width*4,(y+1)*width*4);
  await sharp(out,{raw:{width:2304,height:1024,channels:4}}).png().toFile(path.join(dir,`${direction}-edit.png`));
 }
 fs.copyFileSync(path.join(dir,'left-edit.png'),path.join(dir,'right-edit.png'));
})().catch(e=>{console.error(e);process.exitCode=1});
