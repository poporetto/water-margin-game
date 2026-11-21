const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const sharp = require('sharp');
const hub = __dirname;
const art = path.dirname(hub);
const roster = process.argv[2] ? path.resolve(process.argv[2]) : path.join(hub, 'batch.json');
const selected = new Set(process.argv.slice(3));
const batch = JSON.parse(fs.readFileSync(roster)).filter(entry => selected.size === 0 || selected.has(entry.id));
if (selected.size && selected.size !== batch.length) throw Error('Selected NPC is missing from the roster');
const hash = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const rgba = async p => sharp(p).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const tuple = (b, i) => ((b[i] * 0x1000000 + b[i+1] * 0x10000 + b[i+2] * 0x100 + b[i+3]) >>> 0);

(async () => {
  const records = [];
  for (const c of batch) {
    const id = c.npcId, dir = path.join(art,c.folder);
    const nativePath = path.join(dir, `${id}-original.png`);
    const native = await rgba(nativePath);
    const colors = new Set();
    let nativeTransparent = 0, nativeSolid = 0;
    for(let i=0;i<native.data.length;i+=4){
      if(native.data[i+3]===0)nativeTransparent++;
      if(native.data[i+3]>=200)nativeSolid++;
      if(native.data[i+3])colors.add(tuple(native.data,i));
    }
    if(!nativeTransparent||!nativeSolid)throw Error(`${id}: native alpha`);
    const frames=[];
    for(const facing of ['front','left','back']){
      const file=`${id}-${facing}.png`, p=path.join(dir,file), raw=await rgba(p);
      if(raw.info.width!==192||raw.info.height!==256)throw Error(`${id} ${facing}: frame size`);
      let l=192,t=256,r=-1,b=-1,visible=0;
      for(let y=0;y<256;y++)for(let x=0;x<192;x++){
        const i=(y*192+x)*4,a=raw.data[i+3];if(!a)continue;
        if(!colors.has(tuple(raw.data,i)))throw Error(`${id} ${facing}: non-native RGBA at ${x},${y}`);
        visible++;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
      }
      if(!visible||l===0||r===191||t===0||b===255)throw Error(`${id} ${facing}: clipped or empty`);
      frames.push({facing,file,sha256:hash(p),bounds:[l,t,r,b],visiblePixels:visible,raw:raw.data});
    }
    const turn=await rgba(path.join(dir,`${id}-turnaround.png`));
    if(turn.info.width!==576||turn.info.height!==256)throw Error(`${id}: turnaround dimensions`);
    const sheet=await rgba(path.join(dir,`${id}-review-sheet.png`));
    if(sheet.info.width!==576||sheet.info.height!==1024)throw Error(`${id}: sheet dimensions`);
    for(let row=0;row<4;row++)for(let col=0;col<3;col++)for(let y=0;y<256;y++){
      const start=((row*256+y)*576+col*192)*4;
      const actual=sheet.data.subarray(start,start+192*4);
      if(row===2){if(actual.some(v=>v!==0))throw Error(`${id}: right row not blank`);continue;}
      const expected=frames[row===3?2:row].raw.subarray(y*192*4,(y+1)*192*4);
      if(!actual.equals(expected))throw Error(`${id}: sheet cell mismatch`);
      if(row===0&&!turn.data.subarray((y*576+col*192)*4,(y*576+col*192+192)*4).equals(frames[col].raw.subarray(y*192*4,(y+1)*192*4)))throw Error(`${id}: turnaround mismatch`);
    }
    const record={id:c.id,name:c.name,nativeSource:path.basename(nativePath),nativeSha256:hash(nativePath),promptSha256:hash(path.join(dir,'prompt-v1.txt')),frames:frames.map(({raw,...f})=>f),sheetSha256:hash(path.join(dir,`${id}-review-sheet.png`)),checks:{nativeTransparency:true,sourceVisibleRGBA:true,frameDimensions:true,noCellEdgeClipping:true,turnaroundByteCopy:true,atlasByteCopy:true,rightRowBlank:true}};
    fs.writeFileSync(path.join(dir,'asset-checks.json'),JSON.stringify(record,null,2)+'\n');
    records.push(record);
  }
  if (!selected.size) fs.writeFileSync(path.join(path.dirname(roster),'asset-validation.json'),JSON.stringify({count:records.length,records},null,2)+'\n');
  console.log(`Validated ${records.length} native three-view standing sets`);
})().catch(e=>{console.error(e);process.exitCode=1;});
