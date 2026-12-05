const sharp=require('sharp');const fs=require('fs');const path=require('path');
const DIR='/Users/andriastaniwan/Documents/github/water-margin-game/assets/sprites';
const m=require('./m.json').filter(r=>!r.odd&&r.cells.down0);
const mode=process.argv[2]; // 'front' | 'walk'
const ids=process.argv[3]?process.argv[3].split(','):null;
(async()=>{
 if(mode==='front'){
  const heroes=m.filter(r=>!r.id.startsWith('npc-')).sort((a,b)=>a.cells.down0.h-b.cells.down0.h);
  const npcs=m.filter(r=>r.id.startsWith('npc-')).sort((a,b)=>a.cells.down0.h-b.cells.down0.h);
  const groups=[['heroes',heroes],['npcs',npcs]];
  for(const [g,list] of groups){
   const per=36,cols=12,tw=96,th=150;
   for(let p=0;p*per<list.length;p++){
    const page=list.slice(p*per,p*per+per);const rows=Math.ceil(page.length/cols);
    const comps=[];let svg='';
    for(let i=0;i<page.length;i++){const r=page[i];const x=(i%cols)*tw,y=Math.floor(i/cols)*th;
     const buf=await sharp(path.join(DIR,r.id+'.png')).extract({left:0,top:0,width:192,height:256}).resize(96,128,{kernel:'nearest'}).png().toBuffer();
     comps.push({input:buf,left:x,top:y});
     svg+=`<text x="${x+48}" y="${y+142}" font-size="10" font-family="Helvetica" text-anchor="middle" fill="#000">${r.id.replace('npc-','')} ${r.cells.down0.h}</text>`;
     for(const gy of [128-1-108/2*0+0]){} }
    // guide lines: baseline at 127, median top at 128-108=20, tall top at 128-121
    for(let rr=0;rr<rows;rr++){const y=rr*th;svg+=`<line x1="0" x2="${cols*tw}" y1="${y+127}" y2="${y+127}" stroke="#c00" stroke-width="1"/><line x1="0" x2="${cols*tw}" y1="${y+19}" y2="${y+19}" stroke="#08c" stroke-width="1" stroke-dasharray="3 3"/>`}
    const W=cols*tw,H=rows*th;
    await sharp({create:{width:W,height:H,channels:4,background:'#d8d4cc'}}).composite([{input:Buffer.from(`<svg width="${W}" height="${H}">${svg}</svg>`),left:0,top:0},...comps]).png().toFile(`front-${g}-${p+1}.png`);
   }
  }
 } else {
  // walk strips: each character one row: 12 cells (down0-2,left0-2,right0-2,up0-2) at half scale
  const list=ids.map(id=>m.find(r=>r.id===id)).filter(Boolean);
  const tw=96,th=140,W=tw*12+120,H=th*list.length;const comps=[];let svg='';
  for(let i=0;i<list.length;i++){const r=list[i];const y=i*th;
   const full=await sharp(path.join(DIR,r.id+'.png')).resize(288,512,{kernel:'nearest'}).png().toBuffer();
   comps.push({input:full,left:120,top:y,raw:undefined});
   svg+=`<text x="4" y="${y+70}" font-size="12" font-family="Helvetica">${r.id.replace('npc-','')}</text><line x1="120" x2="${W}" y1="${y+127}" y2="${y+127}" stroke="#c00"/>`;
  }
  // instead of full sheet (3x4), rearrange to one row
  const comps2=[];
  for(let i=0;i<list.length;i++){const r=list[i];for(let row=0;row<4;row++){
    const buf=await sharp(path.join(DIR,r.id+'.png')).extract({left:0,top:row*256,width:576,height:256}).resize(288,128,{kernel:'nearest'}).png().toBuffer();
    comps2.push({input:buf,left:120+row*288,top:i*th});}}
  await sharp({create:{width:W,height:H,channels:4,background:'#d8d4cc'}}).composite([{input:Buffer.from(`<svg width="${W}" height="${H}">${svg}</svg>`),left:0,top:0},...comps2]).png().toFile(process.argv[4]);
 }
})();
