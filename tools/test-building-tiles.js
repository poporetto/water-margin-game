'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),sharp=require('sharp');
const{load,ROOT}=require('./headless');
async function main(){
 for(const[name,w,h]of[['roofs',192,96],['walls',128,64],['gate',64,96]]){
  const{data,info}=await sharp(path.join(ROOT,'assets/tiles/building-'+name+'.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  assert.equal(info.width,w);assert.equal(info.height,h);
  for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16){const colors=new Set();for(let dy=0;dy<16;dy++)for(let dx=0;dx<16;dx++){const p=((y+dy)*w+x+dx)*4;assert(data[p+3]===0||data[p+3]===255,'binary alpha');if(data[p+3])colors.add(data.subarray(p,p+3).toString('hex'));}assert(colors.size<=16,'16-colour tile limit');}
  if(name==='gate')for(let y=29;y<45;y++)for(let x=16;x<48;x++){assert.equal(data[(y*64+x)*4+3],0,'open passage alpha');assert.equal(data[((48+y)*64+x)*4+3],255,'closed passage filled');}
 }
 const sb=load(),WM=sb.WM,T=WM.tiles,pending=[],draws=[];
 WM.state={flags:{}};
 sb.Image=function(){Object.defineProperty(this,'src',{set:src=>{this.srcPath=src;pending.push(this);}});};
 T.reloadArt();pending.forEach(img=>img.onload());assert.equal(T.artStatus().waiting,0);
 const ctx=new Proxy({drawImage:(...args)=>draws.push(args)},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>(t[k]=v,true)});
 WM.util.makeCanvas=(width,height)=>({width,height,getContext:()=>ctx});
 function map(rows,opt={}){return Object.assign({id:'test',w:rows[0].length,h:rows.length,theme:'spring',def:{},get(x,y){return x<0||y<0||x>=this.w||y>=this.h?null:rows[y][x];}},opt);}
 const fencePath='assets/tiles/32/wooden-fence.png';
 for (const [tile, sheetPath] of [['F', fencePath], ['▥', 'assets/tiles/32/temple-wall.png']]) {
  const file = fs.readFileSync(path.join(ROOT, sheetPath));
  assert(file.equals(fs.readFileSync(path.join(ROOT, 'docs', sheetPath))), 'both builds use the same boundary graphics');
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  assert.equal(info.width, 128); assert.equal(info.height, tile === '▥' ? 224 : 128);
  const sourceHeight = tile === '▥' ? 56 : 32;
  const edge = (mask, side) => {
    const ox = (mask % 4) * 32, oy = Math.floor(mask / 4) * sourceHeight;
    return Array.from({ length: side === 2 || side === 8 ? sourceHeight : 32 }, (_, i) => {
      const x = side === 2 ? 31 : side === 8 ? 0 : i;
      const y = side === 1 ? 0 : side === 4 ? sourceHeight - 1 : i;
    return data.readUInt32BE(((oy + y) * 128 + ox + x) * 4);
   });
  };
  for (let mask = 0; mask < 16; mask++) {
   const neighbor = bit => mask & bit ? tile : '.';
   const rows = [`.${neighbor(1)}.`, `${neighbor(8)}${tile}${neighbor(2)}`, `.${neighbor(4)}.`];
   draws.length = 0; T.bake(map(rows));
   if (tile === '▥') T.drawTall(ctx, 16, 16, 1, 1, T.THEMES.spring, map(rows), tile);
   const center = draws.find(d => d[0].srcPath === sheetPath && d[5] === 16);
   assert.deepEqual(center.slice(1, 5), [(mask % 4) * 32, Math.floor(mask / 4) * sourceHeight, 32, sourceHeight], 'selects exact topology');
   for (const [side, opposite] of [[1, 4], [2, 8], [4, 1], [8, 2]]) {
    const colors = edge(mask, side);
    assert.equal(colors.some(Boolean), !!(mask & side), 'unconnected edges have no stray pixels');
    if (mask & side) assert.deepEqual(colors, edge(opposite, opposite), 'matching edges meet pixel for pixel');
   }
  }
 }
 draws.length=0;T.bake(map(['FFF'],{interior:true,def:{insideWalls:true}}));
 assert(!draws.some(d=>d[0].srcPath===fencePath),'indoor fences use prison bars');
 assert(T.solid('F'),'outdoor fence cells still block movement');
 const temple = WM.data.maps.longhu;
 const templeMap = map(temple.rows, { id: 'longhu', def: temple, theme: temple.theme });
 const mainDoor = temple.exits.find(exit => exit.to === 'longhu_in');
 const hallPath = 'assets/tiles/32/shangqing-hall.png';
 const hallFile = fs.readFileSync(path.join(ROOT, hallPath));
 assert(hallFile.equals(fs.readFileSync(path.join(ROOT, 'docs', hallPath))), 'both builds use the same main hall');
 const hallInfo = await sharp(hallFile).metadata();
 assert.equal(hallInfo.width, 384); assert.equal(hallInfo.height, 160);
 draws.length = 0; T.animateArt(ctx, templeMap, 0, 0, 0);
 const hall = draws.find(d => d[0].srcPath === hallPath);
 assert.deepEqual(hall.slice(1), [0, 32, 384, 128, 160, 160, 192, 64]);
 assert.equal(hall[5] + hall[7] / 2, (mainDoor.x + mainDoor.w / 2) * 16, 'centered entrance');
 assert.equal(hall[6] + hall[8], (mainDoor.y + 1) * 16, 'threshold aligned to path');
 draws.length = 0;
 const roofTile = templeMap.get(15, 10);
 assert(T.hasTall(roofTile, templeMap), 'the roof anchor participates in depth sorting');
 T.drawTall(ctx, 15 * 16, 10 * 16, 15, 10, T.THEMES[temple.theme], templeMap, roofTile);
 assert.deepEqual(draws[0].slice(1), [160, 0, 32, 32, 240, 144, 16, 16], 'roof extends over the row behind the hall');
 assert(!T.solidAt(templeMap, 15, 9) && T.solidAt(templeMap, 15, 10), 'the roof overhang keeps the rear path walkable');
 assert(T.solidAt(templeMap, 4, 6) && T.solidAt(templeMap, 27, 25), 'solid courtyard corners');
 assert(!T.solidAt(templeMap, 15, 25) && !T.solidAt(templeMap, 16, 25), 'open courtyard entrance');
 const sealedPath = 'assets/tiles/32/subdued-demons-hall-v2.png';
 const sealedFile = fs.readFileSync(path.join(ROOT, sealedPath));
 assert(sealedFile.equals(fs.readFileSync(path.join(ROOT, 'docs', sealedPath))), 'both builds use the same sealed hall');
 const { data: sealedAtlas, info: sealedInfo } = await sharp(sealedFile).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
 assert.equal(sealedInfo.width, 256); assert.equal(sealedInfo.height, 128);
 let doorwayChanged = false;
 for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
  const sealed = (y * 256 + x) * 4, open = sealed + 128 * 4;
  assert.equal(sealedAtlas[sealed + 3], sealedAtlas[open + 3], 'both frames share the same silhouette');
  if (sealedAtlas.readUInt32BE(sealed) === sealedAtlas.readUInt32BE(open)) continue;
  assert(x >= 46 && x <= 81 && y >= 59 && y <= 115, 'only pixels inside the doorway change');
  doorwayChanged = true;
 }
 assert(doorwayChanged, 'opening the sealed hall changes the doorway');
 const sealedDoor = temple.exits.find(exit => exit.to === 'demonhall');
 for (const open of [false, true]) {
  WM.state.flags.pro_tour = open;
  draws.length = 0; T.animateArt(ctx, templeMap, 0, 0, 0);
  const stamp = draws.find(d => d[0].srcPath === sealedPath);
  assert.deepEqual(stamp.slice(1), [open ? 128 : 0, 0, 128, 128, 360, 144, 64, 64]);
  assert.equal(stamp[5] + stamp[7] / 2, (sealedDoor.x + 0.5) * 16, 'wider hall stays centered on its entrance');
  assert.equal(stamp[6] + stamp[8], (sealedDoor.y + 1) * 16, 'sealed hall threshold meets the path');
  assert.equal(sealedDoor.cond(WM.S), open, 'the sealed door artwork follows the entrance condition');
 }
 delete WM.state.flags.pro_tour;
 assert(!T.solidAt(templeMap, 22, 11) && !T.solidAt(templeMap, 26, 11), 'the passages beside the sealed hall stay walkable');
 for (const id of ['wutai', 'waguan', 'xiangguo', 'kaifeng', 'erlong', 'jizhou_n', 'zengtou', 'songfarm', 'liuhe']) {
  const def = WM.data.maps[id];
  const temple = map(def.rows, { id, def, theme: def.theme });
  draws.length = 0; T.animateArt(ctx, temple, 0, 0, 0);
  for (const stamp of def.buildingArt) {
   const sheet = WM.TILE_ART.sheets[stamp.sheet];
   const image = fs.readFileSync(path.join(ROOT, sheet));
   assert(image.equals(fs.readFileSync(path.join(ROOT, 'docs', sheet))), 'both builds use the same temple assets');
   const { width, height, hasAlpha } = await sharp(image).metadata();
   assert.deepEqual([width, height, hasAlpha], [stamp.w * 32, stamp.h * 32, true]);
   if (stamp.sortAtBase) {
    const y = stamp.y + stamp.h - 1;
    for (let x = stamp.x; x < stamp.x + stamp.w; x++) {
     assert(T.hasTall(temple.get(x, y), temple, x, y), 'every pavilion base tile participates in depth sorting');
     assert.equal(T.buildingArtSortAt(temple, x, y), (y + 1) * 16, 'the roof covers actors inside the pavilion');
     T.drawTall(ctx, x * 16, y * 16, x, y, T.THEMES[temple.theme], temple, temple.get(x, y));
    }
   }
   const draw = draws.find(d => d[0].srcPath === sheet);
   assert(draw && draw[6] + draw[8] === (stamp.y + stamp.h) * 16, id + ' hall is drawn at the threshold');
   for (const exit of def.exits) {
    if (exit.y !== stamp.y + stamp.h - 1 || exit.x < stamp.x || exit.x >= stamp.x + stamp.w) continue;
    assert(!T.solidAt(temple, exit.x, exit.y), id + ' hall exit stays reachable');
   }
  }
 }
 const templeGate = map(['▥GG▥']);
 draws.length = 0; T.bake(templeGate);
 T.drawTall(ctx, 0, 0, 0, 0, T.THEMES.spring, templeGate, '▥');
 const gateEnd = draws.find(d => d[0].srcPath.endsWith('/temple-wall.png') && d[5] === 0);
 assert.deepEqual(gateEnd.slice(1, 5), [64, 0, 32, 56], 'temple wall extends to the gate');
 draws.length = 0; T.drawTall(ctx, 16, 0, 1, 0, T.THEMES.spring, templeGate, 'G');
 const frontGatePath = 'assets/tiles/32/song-temple-gates-v2.png';
 const cityGatePath = 'assets/tiles/32/song-city-gates-v2.png';
 assert(draws.some(d => d[0].srcPath === frontGatePath), 'courtyard walls support a tiled gate');
 for (const file of [frontGatePath, cityGatePath]) {
  const art = fs.readFileSync(path.join(ROOT, file));
  assert(art.equals(fs.readFileSync(path.join(ROOT, 'docs', file))), 'both builds use the same front gates');
  const { data: gatePixels, info: gateInfo } = await sharp(art).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  assert.deepEqual([gateInfo.width, gateInfo.height], [960, 704]);
  for (const [start, width, aperture] of [[0,192,32],[192,224,64],[416,256,96],[672,288,128]]) {
   const mid = start + width / 2;
   const alpha = (x, y) => gatePixels[(y * gateInfo.width + x) * 4 + 3];
   for (const snow of [0, 352]) {
    for (let y = 113; y < 176; y++) assert.equal(alpha(mid, snow + y), 0, 'two-tile center clearance');
    for (let y = 118; y < 176; y++) for (let x = mid - aperture / 2 + 2; x < mid + aperture / 2 - 2; x++) {
     assert.equal(alpha(x, snow + y), 0, 'open gate has a clear passage');
     assert.equal(alpha(x, snow + y + 176), 255, 'door leaves cover the passage when closed');
    }
   }
  }
 }
 const courtPath = 'assets/tiles/32/wutai-tall-court-wall.png';
 const court = map(['.▥.', '.▥▥', '...'], { id: 'wutai', theme: 'autumn' });
 const wallTexture = fs.readFileSync(path.join(ROOT, courtPath));
 assert(wallTexture.equals(fs.readFileSync(path.join(ROOT, 'docs', courtPath))), 'both builds use the raised wall');
 const { width: courtW, height: courtH } = await sharp(wallTexture).metadata();
 assert.deepEqual([courtW, courtH], [128, 288]);
 draws.length = 0;
 assert(T.hasTall('▥', court, 1, 1), 'Wutai wall covers actors behind it');
 T.drawTall(ctx, 16, 16, 1, 1, T.THEMES.autumn, court, '▥');
 assert.deepEqual(draws.find(d => d[0].srcPath === courtPath).slice(1), [96, 0, 32, 72, 16, -4, 16, 36], 'raised wall uses the joined corner at natural scale');
 assert(!T.solidAt(templeGate, 1, 0) && !T.solidAt(templeGate, 2, 0), 'gate passage stays open');
 const cityWallPath = 'assets/tiles/32/song-city-walls-v3.png';
 const cityWallFile = fs.readFileSync(path.join(ROOT, cityWallPath));
 assert(cityWallFile.equals(fs.readFileSync(path.join(ROOT, 'docs', cityWallPath))), 'both game builds use the Song walls');
 const { data: wallPixels, info: wallInfo } = await sharp(cityWallFile).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
 assert.deepEqual([wallInfo.width, wallInfo.height], [128, 384]);
 const wallPixel = (mask, x, y) =>
  wallPixels.readUInt32BE(((Math.floor(mask / 4) * 48 + y) * 128 + (mask % 4) * 32 + x) * 4);
 for (let y = 0; y < 48; y++) assert.equal(wallPixel(10, 0, y), wallPixel(10, 31, y), 'east-west rampart seam');
 for (let x = 0; x < 32; x++) assert.equal(wallPixel(5, x, 0), wallPixel(5, x, 31), 'north-south rampart seam');
 for (const theme of ['autumn', 'snow']) for (let mask = 0; mask < 16; mask++) {
  const joined = bit => mask & bit ? (bit === 2 ? 'G' : '#') : '.';
  const m = map([`.${joined(1)}.`, `${joined(8)}#${joined(2)}`, `.${joined(4)}.`], { theme });
  draws.length = 0;
  assert(T.hasTall('#', m), 'city wall uses the depth-sorted field pass');
  T.drawTall(ctx, 16, 16, 1, 1, T.THEMES[theme], m, '#');
  const wall = draws.find(d => d[0].srcPath === cityWallPath);
  assert.deepEqual(wall.slice(1), [(mask % 4) * 32, (Math.floor(mask / 4) + (theme === 'snow' ? 4 : 0)) * 48, 32, 48, 16, 8, 16, 24]);
 }
 draws.length = 0;
 T.bake(map(['▤D▤']));
 assert(draws.some(d => d[0].srcPath.endsWith('/building-walls.png')), 'roofed masonry facades retain their own art');
 assert(T.solid('▤') && T.solid('#') && !T.solid('G'), 'facade, rampart and gate collision');
 const sideRoofPath = 'assets/tiles/32/song-city-side-gates-v2.png';
 const sideRoof = fs.readFileSync(path.join(ROOT, sideRoofPath));
 assert(sideRoof.equals(fs.readFileSync(path.join(ROOT, 'docs', sideRoofPath))), 'both builds use the same side gate roof');
 const sideRoofInfo = await sharp(sideRoof).metadata();
 assert.deepEqual([sideRoofInfo.width, sideRoofInfo.height, sideRoofInfo.hasAlpha], [192, 156, true]);
 for (const length of [1, 2, 3]) {
  const sideGate = map(['.#.', ...Array(length).fill('.G.'), '.#.']);
  draws.length = 0;
  for (let y = 1; y <= length; y++) T.drawTall(ctx, 16, y * 16, 1, y, T.THEMES.spring, sideGate, 'G');
  const tower = draws.filter(d => d[0].srcPath === sideRoofPath);
  assert.deepEqual(tower.map(d => d.slice(1)), [
   [(length-1)*64, 0, 64, length*32+60, 8, -2, 32, length*16+30]
  ], 'each side gate spans the passage at native scale, including the stone footing');
 }
 const deepGate = map(['#GG#', '#GG#']);
 draws.length = 0; T.drawTall(ctx, 0, 0, 0, 0, T.THEMES.spring, deepGate, '#');
 const crestY = draws.find(d => d[0].srcPath === cityWallPath)[6];
 draws.length = 0;
 for (let tx = 1; tx <= 2; tx++) {
  T.drawTall(ctx, tx * 16, 0, tx, 0, T.THEMES.spring, deepGate, 'G');
  T.drawTall(ctx, tx * 16, 16, tx, 1, T.THEMES.spring, deepGate, 'G');
 }
 const tower = draws.filter(d => d[0].srcPath === cityGatePath);
 assert.equal(tower.length, 2, 'the deep gate draws one set of native columns at its front');
 assert(tower.every(d => d[6] + 12 <= crestY && d[8] === 88), 'the native roof clears the rampart');
 assert(tower.every(d => d[6] + d[8] === 32), 'the bases stay at ground level');
 draws.length = 0;
 let m=map(['^^^^^','^^^^^','WWWWW','WODOW']);T.bake(m);
 const roof=draws.filter(d=>d[0].srcPath.endsWith('building-roofs.png'));
 assert.equal(roof.length,10);assert.deepEqual(roof.slice(0,5).map(d=>d[1]),[0,32,32,32,64],'left / repeating middle / right');
 assert(roof.slice(0,5).every(d=>d[2]===0));assert(roof.slice(5).every(d=>d[2]===64),'eave row');
 draws.length=0;T.drawTall(ctx,16,16,1,1,T.THEMES.spring,m,'^');
 const eave=draws.find(d=>d[4]===12);
 assert(eave,'six-pixel overhang');assert.equal(eave[6],22,'roof raised above extended front');
 for (const n of [1, 2, 3, 4, 6]) {
  const width = [96,112,128,144][Math.min(n,4) - 1];
  const wing = (width - 16 * Math.min(n,4)) / 2;
  for (const theme of ['spring','snow']) {
   m = map(['#'.repeat(n+2),'#'+'G'.repeat(n)+'#','#'+'G'.repeat(n)+'#'], { theme });
   for (const shut of [false,true]) {
    WM.state.flags['shut:test'] = shut;
    draws.length = 0;
    for (let tx = 1; tx <= n; tx++) T.drawTall(ctx, tx*16, 32, tx, 2, T.THEMES[theme], m, 'G');
    assert.equal(draws.length, n);
    assert.equal(draws[0][5], 16 - wing, 'left pier outside the passage');
    assert.equal(draws.at(-1)[5] + draws.at(-1)[7], 16 + n*16 + wing, 'right pier outside the passage');
    const row = (theme === 'snow' ? 2 : 0) + (shut ? 1 : 0);
    assert(draws.every(d => d[0].srcPath === cityGatePath && d[2] === row*176), 'the matching seasonal door state');
    assert(draws.every(d => d[3] === 2*d[7] && d[4] === 2*d[8]), 'front gate has no rescaled bands');
   }
   delete WM.state.flags['shut:test'];
   draws.length = 0;
   T.drawTall(ctx, 16, 16, 1, 1, T.THEMES[theme], m, 'G');
   assert.equal(draws.length, 0, 'multi-row gate drawn once');
  }
 }
 m=map(['UGGU']);draws.length=0;T.drawTall(ctx,16,0,1,0,T.THEMES.spring,m,'G');assert.equal(draws.filter(d=>d[0].srcPath===frontGatePath).length,0,'guardian temple gate retains bespoke drawing');
 for(const opt of [{interior:true},{theme:'world',def:{world:true}}]){draws.length=0;T.bake(map(['WDW'],opt));assert(!draws.some(d=>/building-/.test(d[0].srcPath||'')),'interior and world fallback');}
 for(const theme of ['spring','snow']){
  draws.length=0;T.bake(map(['ZZZ','RRR','RDR'],{theme}));
  assert(draws.some(d=>/building-walls/.test(d[0].srcPath||'')&&d[1]===64&&d[2]===96),'shrine uses pale facade');
  draws.length=0;T.bake(map(['vvv','RRR','RDR'],{theme}));
  const redBays=draws.filter(d=>d[0].srcPath?.endsWith('/red-house-facade.png'));
  assert.deepEqual(redBays.map(d=>d[1]),[0,64,96],'red facade uses left, repeating middle and right bays');
  assert(redBays.every(d=>d[6]===6&&d[8]===42),'red bays preserve the full-height facade and footing');
  draws.length=0;
  T.drawTall(ctx,0,16,0,1,T.THEMES[theme],map(['vvv','RRR','RDR'],{theme}),'R');
  assert.equal(draws.length,0,'roofed red walls have no extra wall coping under the eaves');
  draws.length=0;
  T.drawTall(ctx,0,0,0,0,T.THEMES[theme],map(['RRR'],{theme}),'R');
  assert.equal(draws.length,1,'open-air red walls retain their coping');
 }
 for(const theme of ['spring','summer','autumn','snow','dusk','marsh','south','north']){
  for(const rows of [['^^^','WWW','WDW'], ['zzz','WdW']]){
   draws.length=0;T.bake(map(rows,{theme}));
   const door=draws.find(d=>/objects.png/.test(d[0].srcPath||''));
   const base=rows.length*16;
   const walls=draws.filter(d=>/building-walls/.test(d[0].srcPath||'')&&d[5]===16);
   assert(door,theme+' door artwork');
   assert.equal(door[8],32,'visible door is two logical tiles high');
   assert.equal(door[6]+door[8],base,'threshold stays at bottom of authored tile');
   assert.equal(door[2] % 32, rows.length===3 ? 12 : 15,'transparent lintel padding is skipped');
   assert(walls.some(d=>d[6]===base-42&&d[8]===21),'upper facade accommodates eaves');
   assert(walls.some(d=>d[6]===base-21&&d[8]===21),'lower facade reaches threshold');
   draws.length=0;
   T.drawTall(ctx,16,0,1,0,T.THEMES[theme],map(rows,{theme}),rows[0][0]);
   const houseEave=draws.find(d=>d[4]===12&&d[8]===6);
   assert(houseEave,'tall house eave drawn');
   assert.equal(base-(houseEave[6]+houseEave[8]),36,'visible facade is 2.25 tiles');
   assert.equal(door[6]-(houseEave[6]+houseEave[8]),4,'quarter-tile gap over the lintel');
  }
 }
 assert(T.hasTall('#',map(['#'])),'battlements participate in tall pass');
 assert(!T.solid('D')&&!T.solid('G'));for(const ch of ['d','W','R','#','F','p','^','z','v','Z'])assert(T.solid(ch),'collision unchanged '+ch);
 const index=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/tiles/building-index.json')));assert.equal(index.walls.length,32);assert.equal(index.roofs.length,4);
 console.log('PASS: native dimensions, hard alpha, palettes, matching fence and courtyard edges, temple entrances, indoor bars, roof joins/overhangs, 1/2/4/6-wide gates, closed state, guardian fallback, interior/world fallback and collision flags');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
