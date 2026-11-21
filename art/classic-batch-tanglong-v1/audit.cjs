const fs=require('fs'),path=require('path'),sharp=require('sharp'),crypto=require('crypto');
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
(async()=>{
 const ids=process.argv.slice(2);
 const batch=JSON.parse(fs.readFileSync(path.join(__dirname,'batch.json'))).filter(c=>(ids.length?ids.includes(c.id):c.status==='packed-review-ready'));
 const report={method:'One nearest-neighbour reduction from directional native PNG, RGBA byte-copy packing, no quantization',records:[]};
 for(const c of batch){
  const dir=path.join(__dirname,'..',c.folder),source=path.join(dir,c.id+'-original.png');
  const g=JSON.parse(fs.readFileSync(path.join(dir,'generation.json'))),cache=new Map(),frames=[];
  for(const direction of ['front','left','back']){
   const directionalSource=path.resolve(dir,g.directionSources?.[direction]||c.id+'-original.png');
   if(!cache.has(directionalSource)){
    const native=await sharp(directionalSource).ensureAlpha().raw().toBuffer(),colors=new Set();
    for(let i=0;i<native.length;i+=4)colors.add(native.readUInt32BE(i));
    cache.set(directionalSource,colors);
   }
   const colors=cache.get(directionalSource),f=path.join(dir,c.id+'-'+direction+'.png');
   const buf=await sharp(f).ensureAlpha().raw().toBuffer();let nonSource=0;
   for(let i=0;i<buf.length;i+=4)if(buf[i+3]!==0&&!colors.has(buf.readUInt32BE(i)))nonSource++;
   if(nonSource)throw Error(c.id+' contains altered source colors '+direction);
   frames.push({direction,sha256:hash(f),nativeSource:path.relative(dir,directionalSource),nativeSHA256:hash(directionalSource),allVisibleRGBAFromNative:true});
  }
  report.records.push({id:c.id,sourceSha256:hash(source),prompt:g.selectedPrompt,promptSha256:hash(path.join(dir,g.selectedPrompt)),frames});
 }
 fs.writeFileSync(path.join(__dirname,ids.length?'packing-audit-'+ids.join('-')+'.json':'packing-audit.json'),JSON.stringify(report,null,2));
 console.log('Verified exact original RGBA colors in',report.records.length,'sets');
})().catch(e=>{console.error(e);process.exitCode=1});
