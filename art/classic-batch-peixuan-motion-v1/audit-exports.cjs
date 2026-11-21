// Independent check of exact standing references and unaltered native RGBA samples.
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const sharp = require('sharp');
const art = path.resolve(__dirname, '..');
const readRGBA = p => sharp(p).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const hash = b => crypto.createHash('sha256').update(b).digest('hex');
const lightness = (r,g,b) => {
  const linear = v => (v/=255)<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4;
  const y=.2126*linear(r)+.7152*linear(g)+.0722*linear(b);
  return y>216/24389 ? 116*Math.cbrt(y)-16 : 24389/27*y;
};

(async () => {
  const batch = JSON.parse(await fs.readFile(path.join(__dirname, 'batch.json'), 'utf8'));
  const selected = process.argv.slice(2);
  for (const id of selected) assert(batch.characters.some(c=>c.id===id), 'Unknown character: '+id);
  const results = [];
  const permission=JSON.parse(await fs.readFile(path.join(__dirname,'colour-authorization.json'),'utf8'));
  for (const c of batch.characters) {
    const folder = path.join(art, c.motion), result = {id:c.id, exactNeutrals:[], frames:[]};
    let colour = {frames:[]};
    try { colour = JSON.parse(await fs.readFile(path.join(folder, 'colour-correction.json'), 'utf8')); }
    catch (e) { if (e.code !== 'ENOENT') throw e; }
    assert(!colour.frames.length || permission.authorized, c.id+' scripted colour correction requires batch authorization');
    for (const [face, digest] of Object.entries(c.neutralSHA256)) {
      const original = await fs.readFile(path.join(art, c.standing, c.id+'-'+face+'.png'));
      assert.equal(hash(original), digest, c.id+' approved '+face+' changed');
      if (selected.length && !selected.includes(c.id)) continue;
      let exported;
      try { exported = await fs.readFile(path.join(folder, face+'-0.png')); }
      catch (e) { if (e.code === 'ENOENT') continue; throw e; }
      assert.equal(hash(exported), digest, c.id+' neutral '+face+' changed');
      result.exactNeutrals.push(face);
    }
    if (selected.length && !selected.includes(c.id)) continue;
    let frames;
    try { frames = JSON.parse(await fs.readFile(path.join(folder, 'frames.json'), 'utf8')); }
    catch (e) { if (e.code !== 'ENOENT') throw e; }
    const cache = new Map();
    for (const row of frames?.reports || []) {
      for (let col=0; col<3; col++) {
        if (col===0 && row.facing!=='right') continue;
        const source = row.frameSources?.[col]?.file || row.placements?.[col]?.source;
        assert(source, c.id+' missing native source mapping');
        if (!cache.has(source)) {
          const raw = await readRGBA(path.join(folder, source)), tuples = new Set();
          for (let i=0; i<raw.data.length; i+=4) if (raw.data[i+3]) tuples.add(raw.data.readUInt32LE(i));
          cache.set(source, tuples);
        }
        const filename = row.facing+'-'+col+'.png';
        const bytes = await fs.readFile(path.join(folder, filename));
        const frame = await readRGBA(bytes);
        assert.equal(frame.info.width, 192); assert.equal(frame.info.height, 256);
        const correction = colour.frames.find(x=>x.file===filename);
        let sampled = frame;
        if (correction) {
          sampled = await readRGBA(path.join(folder, correction.before));
          assert.equal(sampled.info.width, frame.info.width);
          assert.equal(sampled.info.height, frame.info.height);
          for (let i=0; i<frame.data.length; i+=4) {
            assert.equal(frame.data[i+3], sampled.data[i+3], c.id+' '+filename+' alpha changed');
            if (!sampled.data[i+3] || lightness(...sampled.data.subarray(i,i+3))<=8)
              assert(frame.data.subarray(i,i+4).equals(sampled.data.subarray(i,i+4)), c.id+' '+filename+' transparent RGB or dark outline changed');
          }
        }
        let visiblePixels=0;
        for (let i=0; i<sampled.data.length; i+=4) if (sampled.data[i+3]) {
          assert(cache.get(source).has(sampled.data.readUInt32LE(i)), c.id+' '+filename+' colour/alpha changed during export');
          visiblePixels++;
        }
        result.frames.push({file:filename, sha256:hash(bytes), source, visiblePixels, exactNativeRGBATuples:!correction, ...(correction ? {colourOnly:true, before:correction.before, beforeHasExactNativeRGBATuples:true, alphaTransparentRGBDarkOutlinesPreserved:true} : {})});
      }
    }
    result.completeExports = result.exactNeutrals.length===3 && result.frames.length===9;
    if(result.completeExports){
      const atlas=await readRGBA(path.join(folder,c.id+'-walking.png'));
      assert.equal(atlas.info.width,576);assert.equal(atlas.info.height,1024);
      for(const [r,dir] of ['front','left','right','back'].entries()){
        const strip=await readRGBA(path.join(folder,dir+'-strip.png'));
        assert.equal(strip.info.width,576);assert.equal(strip.info.height,256);
        for(let col=0;col<3;col++){
          const f=await readRGBA(path.join(folder,dir+'-'+col+'.png'));
          for(let y=0;y<256;y++){
            const line=f.data.subarray(y*192*4,(y+1)*192*4);
            assert(line.equals(atlas.data.subarray(((r*256+y)*576+col*192)*4,((r*256+y)*576+(col+1)*192)*4)),c.id+' atlas cell');
            assert(line.equals(strip.data.subarray((y*576+col*192)*4,(y*576+(col+1)*192)*4)),c.id+' strip cell');
          }
        }
      }
      result.losslessAtlasCells=12;
    }
    results.push(result);
  }
  const auditName = selected.length ? 'export-audit-'+selected.join('-')+'.json' : 'export-audit.json';
  await fs.writeFile(path.join(__dirname, auditName), JSON.stringify({checkedAt:new Date().toISOString(), results}, null, 2)+'\n');
  console.log(JSON.stringify({approvedStandingHashes:60, exportedNeutrals:results.reduce((n,r)=>n+r.exactNeutrals.length,0), nativeFrames:results.reduce((n,r)=>n+r.frames.length,0), completeExports:results.filter(r=>r.completeExports).map(r=>r.id)}, null, 2));
})().catch(e => {console.error(e); process.exitCode=1;});
