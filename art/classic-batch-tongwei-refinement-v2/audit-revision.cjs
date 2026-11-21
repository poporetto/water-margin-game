// Independent source, neutral, colour-only and atlas checks for revised sets.
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),sharp=require('sharp');
const art=path.resolve(__dirname,'..'),dirs=['front','left','right','back'];
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const rgba=p=>sharp(p).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const L=(r,g,b)=>{const f=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;const y=.2126*f(r)+.7152*f(g)+.0722*f(b);return y>216/24389?116*Math.cbrt(y)-16:24389/27*y;};
async function optional(p,fallback){try{return JSON.parse(await fs.readFile(p,'utf8'));}catch(e){if(e.code==='ENOENT')return fallback;throw e;}}
function colourOnly(before,after,label){
 assert.equal(before.length,after.length,label+' dimensions');
 for(let i=0;i<before.length;i+=4){
  assert.equal(before[i+3],after[i+3],label+' alpha');
  if(!before[i+3]||L(...before.subarray(i,i+3))<=8)assert(before.subarray(i,i+4).equals(after.subarray(i,i+4)),label+' transparent RGB / dark outline');
 }
}
(async()=>{
 const batch=JSON.parse(await fs.readFile(path.join(__dirname,'batch.json'),'utf8'));
 const ids=process.argv.slice(2),results=[];
 const frozen=JSON.parse(await fs.readFile(path.join(__dirname,'baseline-sha256.json'),'utf8'));
 for(const c of batch.characters)for(const [file,sha] of Object.entries(frozen[c.id]))assert.equal(hash(await fs.readFile(path.join(art,c.baseline,file))),sha,c.id+' v1 baseline changed '+file);
 for(const c of batch.characters.filter(c=>!ids.length||ids.includes(c.id))){
  const folder=path.join(art,c.motion),base=path.join(art,c.baseline),result={id:c.id,scope:c.scope,exactNeutrals:[],frames:[]};
  const atlas=await rgba(path.join(folder,c.id+'-walking.png'));
  assert.equal(atlas.info.width,576);assert.equal(atlas.info.height,1024);
  const sourceMap=await optional(path.join(folder,'frames.json'),{reports:[]});
  const colours=await optional(path.join(folder,'colour-correction.json'),{frames:[]});
  const native=new Map();
  for(let row=0;row<4;row++){
   const dir=dirs[row],strip=await rgba(path.join(folder,dir+'-strip.png'));
   assert.equal(strip.info.width,576);assert.equal(strip.info.height,256);
   for(let col=0;col<3;col++){
    const file=dir+'-'+col+'.png',bytes=await fs.readFile(path.join(folder,file)),out=await rgba(bytes),oldBytes=await fs.readFile(path.join(base,file)),old=await rgba(oldBytes);
    assert.equal(out.info.width,192);assert.equal(out.info.height,256);
    if(col===0&&dir!=='right'){
     assert.equal(hash(bytes),c.neutralSHA256[dir],c.id+' exact neutral '+dir);
     assert.equal(hash(await fs.readFile(path.join(art,c.standing,c.id+'-'+dir+'.png'))),c.neutralSHA256[dir]);
     result.exactNeutrals.push(dir);
    }
    const info={file,sha256:hash(bytes),baselineSHA256:hash(oldBytes),unchanged:bytes.equals(oldBytes)};
    if(c.scope==='tone-only'){
     colourOnly(old.data,out.data,c.id+' '+file);
     info.colourOnly=true;
    }else if(!info.unchanged){
     const correction=colours.frames?.find(x=>x.file===file);
     const sampled=correction?await rgba(path.resolve(folder,correction.before)):out;
     if(correction){colourOnly(sampled.data,out.data,c.id+' '+file);info.preColour=correction.before;}
     if(sampled.data.equals(old.data)){info.exactBaselineBeforeColour=true;}
     else{
      const map=sourceMap.reports?.find(x=>x.facing===dir);
      const source=map?.frameSources?.[col]?.file||map?.placements?.[col]?.source;
      assert(source,c.id+' '+file+' missing native source');
      if(!native.has(source)){
       const raw=await rgba(path.resolve(folder,source)),tuples=new Set();
       for(let i=0;i<raw.data.length;i+=4)if(raw.data[i+3])tuples.add(raw.data.readUInt32LE(i));
       native.set(source,tuples);
      }
      for(let i=0;i<sampled.data.length;i+=4)if(sampled.data[i+3])assert(native.get(source).has(sampled.data.readUInt32LE(i)),c.id+' '+file+' changed during source sampling');
      info.source=source;info.nativeRGBATuples=true;
     }
    }
    for(let y=0;y<256;y++){
     const bytes=out.data.subarray(y*192*4,(y+1)*192*4);
     assert(bytes.equals(atlas.data.subarray(((row*256+y)*576+col*192)*4,((row*256+y)*576+(col+1)*192)*4)),c.id+' atlas cell '+file);
     assert(bytes.equals(strip.data.subarray((y*576+col*192)*4,(y*576+(col+1)*192)*4)),c.id+' strip cell '+file);
    }
    result.frames.push(info);
   }
  }
  assert.equal(result.exactNeutrals.length,3);results.push(result);
 }
 await fs.writeFile(path.join(__dirname,ids.length?'revision-audit-'+ids.join('-')+'.json':'revision-audit.json'),JSON.stringify({results},null,2)+'\n');
 console.log('PASS: '+results.length+' revised sets; '+results.length*3+' exact neutrals; '+results.length*12+' lossless atlas cells.');
})().catch(e=>{console.error(e);process.exitCode=1;});
