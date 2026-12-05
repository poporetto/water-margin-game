// Repack audited tall heroes from native walking strips, never from the installed sheet.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const sharp = require('sharp');
const root = path.resolve(__dirname, '../..');
const art = path.join(root, 'art');
const ids = 'baoxu caifu caozheng dengfei duxing huyanzhuo jiaoting lingzhen liutang sunli suochao tanglong taozongwang yangzhi yanshun zhangheng'.split(' ');
const directions = ['front', 'left', 'right', 'back'];
const audit = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(art, 'sprite-consistency-audit-v1/measurements.json'))).map(x => [x.id, x]));
const json = file => JSON.parse(fs.readFileSync(file));
const sha = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
async function read(file) {const {data, info} = await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true}); return {data, w:info.width, h:info.height};}
function box(im, threshold=128) {let l=im.w,t=im.h,r=-1,b=-1;for(let y=0;y<im.h;y++)for(let x=0;x<im.w;x++)if(im.data[(y*im.w+x)*4+3]>=threshold){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}return r<0?null:{l,t,r,b,w:r-l+1,h:b-t+1};}
function crop(im,l,t,r,b){const w=r-l,h=b-t,data=Buffer.alloc(w*h*4);for(let y=0;y<h;y++)im.data.copy(data,y*w*4,((y+t)*im.w+l)*4,((y+t)*im.w+r)*4);return{data,w,h};}
function nearest(im,w,h){const data=Buffer.alloc(w*h*4);for(let y=0;y<h;y++){const sy=Math.min(im.h-1,Math.floor((y+.5)*im.h/h));for(let x=0;x<w;x++){const sx=Math.min(im.w-1,Math.floor((x+.5)*im.w/w));im.data.copy(data,(y*w+x)*4,(sy*im.w+sx)*4,(sy*im.w+sx)*4+4);}}return{data,w,h};}
function paste(dst,src,x,y){for(let sy=0;sy<src.h;sy++)for(let sx=0;sx<src.w;sx++){const tx=x+sx,ty=y+sy;if(tx<0||ty<0||tx>=dst.w||ty>=dst.h){if(src.data[(sy*src.w+sx)*4+3]>=128)throw Error('visible clipping');continue;}src.data.copy(dst.data,(ty*dst.w+tx)*4,(sy*src.w+sx)*4,(sy*src.w+sx)*4+4);}}
async function save(im,file){await sharp(im.data,{raw:{width:im.w,height:im.h,channels:4}}).png().toFile(file);}
function sourceDir(id){const batch=path.join(art,'classic-final-field-sprites-v1/candidates',id);return fs.existsSync(path.join(batch,'frames.json'))?batch:path.join(art,`${id}-classic-motion-v${['yangzhi','taozongwang'].includes(id)?2:1}`);}
async function run(id){
 const srcDir=sourceDir(id),versions=fs.readdirSync(art).filter(x=>new RegExp(`^${id}-classic-motion-v\\d+$`).test(x)).map(x=>Number(x.split('-v').pop()));
 const out=process.env.SPRITE_REPACK_OUTPUT_DIR || path.join(art,`${id}-classic-motion-v${Math.max(0,...versions)+1}`);fs.mkdirSync(out,{recursive:true});
 const outputVersion=Number(path.basename(out).split('-v').pop());
 const previous=path.join(art,`${id}-classic-motion-v${outputVersion-1}`,`${id}-walking.png`);
 const baseline=fs.existsSync(previous)?previous:path.join(srcDir,`${id}-walking.png`);
 const original=await read(baseline);
 const reports=Object.fromEntries(json(path.join(srcDir,'frames.json')).reports.map(x=>[x.facing,x]));
 const oldHeight=audit[id].cells.down0.h,ratio=227/oldHeight,atlas={data:Buffer.alloc(576*1024*4),w:576,h:1024},records=[];
 for(let row=0;row<4;row++){const facing=directions[row],report=reports[facing];for(let col=0;col<3;col++){
  const placement=report.placements?.[col],frameSource=report.frameSources?.[col];
  const special=id==='liutang'&&facing==='front',rawDir=special?path.join(art,'liutang-classic-motion-v2'):srcDir;
  const front=special?json(path.join(rawDir,'front-packing.json')):null;
  const name=front?'front-raw.png':placement?.source||frameSource?.file||`${facing}-raw.png`,file=path.join(rawDir,name),raw=await read(file);
  let b;if(front)b=front.bounds[col];else if(frameSource&&name!==`${facing}-raw.png`){const q=box(raw);b={left:q.l,top:q.t,width:q.w,height:q.h};}else b=placement?.sourceBounds||report.bounds?.[col]||report.components?.[col];
  const x0=Math.max(0,b.left-2),y0=Math.max(0,b.top-2),x1=Math.min(raw.w,b.left+b.width+2),y1=Math.min(raw.h,b.top+b.height+2);
  const native=crop(raw,x0,y0,x1,y1),oldScale=front?front.sharedScale:placement?placement.scale:frameSource?frameSource.finalNativeToTargetScale:(report.scale??report.baseScale)*(report.adjustments?.[col]??1),scale=oldScale*ratio;
  const resized=nearest(native,Math.round(native.w*scale),Math.round(native.h*scale)),rb=box(resized);
  const old= crop(original,col*192,row*256,(col+1)*192,(row+1)*256),ob=box(old);
  const targetCenter=96+((ob.l+ob.r)/2-96)*ratio,targetBottom=Math.min(254,Math.max(252,ob.b));
  const x=Math.round(targetCenter-(rb.l+rb.r)/2),y=targetBottom-rb.b;
  const cell={data:Buffer.alloc(192*256*4),w:192,h:256};paste(cell,resized,x,y);const cb=box(cell);paste(atlas,cell,col*192,row*256);
  await save(cell,path.join(out,`${facing}-${col}.png`));
  records.push({direction:facing,column:col,source:path.relative(root,file),sourceSHA256:sha(file),sourceBounds:b,oldScale,newScale:scale,scaleMultiplier:ratio,oldHeight:ob.h,newHeight:cb.h,bottom:cb.b});
 }}
 const target=path.join(out,`${id}-walking.png`);await save(atlas,target);
 fs.writeFileSync(path.join(out,'packing.json'),JSON.stringify({character:id,source:path.relative(root,srcDir),baseline:path.relative(root,baseline),targetFrontHeight:227,oldFrontHeight:oldHeight,uniformScaleMultiplier:ratio,frames:records},null,2)+'\n');
 fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify({character:id,frontHeight:records[0].newHeight,allFramesUnclipped:true,sourceIsNative:true,baselines:records.map(r=>r.bottom)},null,2)+'\n');
 fs.writeFileSync(path.join(out,'README.md'),`# ${id} walking scale correction\n\nRepacked all twelve frames from native walking sources in \`${path.relative(root,srcDir)}\`. One multiplier, 227/${oldHeight} = ${ratio.toFixed(9)}, applies to every source scale. Nearest-neighbour sampling preserves native detail; feet remain on the prior baseline and horizontal placement follows the prior body centre. \`packing.json\` records every crop and scale.\n`);
 for(const base of ['assets/sprites','docs/assets/sprites'])fs.copyFileSync(target,path.join(root,base,`${id}.png`));
 console.log(id,oldHeight,'->',records[0].newHeight);
}
(async()=>{const selected=process.argv.slice(2);for(const id of selected.length?selected:ids){if(!ids.includes(id))throw Error('unknown hero '+id);await run(id);}})().catch(e=>{console.error(e);process.exitCode=1;});
