'use strict';
const assert=require('assert/strict'),{load}=require('./headless');
const sb=load(),W=sb.WM,pending=[],draws=[];W.S.newGame();
sb.Image=function(){Object.defineProperty(this,'src',{set:s=>{this.path=s;pending.push(this);}});};W.tiles.reloadArt();pending.forEach(i=>i.onload());
const ctx=new Proxy({drawImage:(...a)=>draws.push(a)},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>(t[k]=v,true)});
function map(rows){return{theme:'spring',interior:true,def:{},w:rows[0].length,h:rows.length,get(x,y){return rows[y]?.[x]??null;}};}
let m=map(['nnnnnnnn','nnnnnnnn','nccccccn','nnnnnnnn']);for(let x=1;x<=6;x++)W.tiles.drawTall(ctx,x*16,32,x,2,W.tiles.THEMES.spring,m,'c');
assert.equal(draws.length,6);assert(draws.every(d=>d[0].path.endsWith('counter-refined.png')),'one continuous counter');assert.equal(Object.keys(W.tiles.propLayout(m).occupied).length,0,'counter uses authored solid run');for(let x=1;x<=6;x++)assert(W.tiles.solidAt(m,x,2));assert(!W.tiles.solidAt(m,1,3));
draws.length=0;m=map(['nnnnnn','nnnnnn','nccnnn','nnnnnn']);W.tiles.drawTall(ctx,16,32,1,2,W.tiles.THEMES.spring,m,'c');assert(draws.some(d=>d[0].path.endsWith('objects.png')),'small counter retained');
let censers=0, courtyardCensers=0, triads=0, soloBuddhas=0, fahuaGroups=0, daoistGroups=0, pillars=0, indoorLights=0;
for (const [id,d] of Object.entries(W.data.maps)) {
 const rows=typeof d.rows==='function'?d.rows():d.rows;
 if(!Array.isArray(rows))continue;
 const m=Object.assign(map(rows),{id,def:d,theme:d.theme||'spring',interior:d.interior,w:Math.max(...rows.map(r=>r.length))});
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){
  const ch=m.get(x,y);
  if(ch==='3'){
   censers++;
   if(id==='longhu')courtyardCensers++;
   const a=W.tiles.propLayout(m).anchors[x+','+y];
   assert.equal(a.w,2,id);assert.equal(a.h,2,id);
   for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++)assert(W.tiles.solidAt(m,a.x+dx,a.y+dy));
  }
  if(ch==='5'&&m.get(x-1,y)!=='5'){
   daoistGroups++;
   assert.equal(W.tiles.propLayout(m).anchors[x+','+y].w,5,id+' full Daoist pedestal footprint');
  }
  const buddha=ch==='1'||ch==='9', expected=buddha?
   (id==='jingyang_shrine'?['buddha-solo',32,52]:ch==='9'?['fahua-buddhas',96,62]:['buddha-triad',112,96]):
   ch==='i'?['temple-pillar',32,62]:ch==='L'&&m.interior?['indoor-paper-lantern-v2',32,68]:null;
  if(!expected||buddha&&m.get(x-1,y)===ch)continue;
  const [file,width,height]=expected;
  draws.length=0;
  W.tiles.drawTall(ctx,x*16,y*16,x,y,W.tiles.THEMES[m.theme],m,ch);
  const image=draws.find(draw=>draw[0].path.endsWith('/'+file+'.png'));
  assert(image,id+' uses '+file);
  assert.deepEqual([image[3],image[4],image[7]*2,image[8]*2],[width,height,width,height],id+' keeps native proportions');
  if(file==='buddha-triad'){
   triads++;
   assert.equal(W.tiles.propLayout(m).anchors[x+','+y].w,5,id+' full Buddha pedestal footprint');
  }else if(file==='buddha-solo'){
   soloBuddhas++;
   assert(W.tiles.solidAt(m,x,y),'the narrow shrine retains its single solid statue tile');
  }else if(file==='fahua-buddhas')fahuaGroups++;
  else if(ch==='i')pillars++;
  else indoorLights++;
 }
}
assert(courtyardCensers>0);
assert.equal(censers-courtyardCensers,8);   // (interior censers after the interior refurnish)
assert.deepEqual([triads,soloBuddhas,fahuaGroups,daoistGroups,pillars],[6,1,1,3,38]);
assert(indoorLights>0);
assert.equal(W.TILE_ART.tiles['1@spring'].sheet,'buddhistStatues');assert.equal(W.TILE_ART.tiles['5@spring'].sheet,'taoistStatues');assert.equal(W.TILE_ART.tiles['6@spring'].sheet,'objects');assert.equal(W.TILE_ART.tiles['7@spring'].sheet,'objects');assert(W.TILE_ART.tiles['6@spring'].object.pedestal);assert.equal(W.TILE_ART.tiles['2@spring'].object.at[0],4);assert.equal(W.TILE_ART.tiles['8@spring'].object.at[0],24);
console.log('PASS: joined counters, censer boundaries, original altar identities and native temple statues, pillars and indoor lanterns.');
