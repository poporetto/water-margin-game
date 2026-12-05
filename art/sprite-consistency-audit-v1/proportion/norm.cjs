// Front neutrals scaled to a common figure height, feet aligned, with Song Jiang's chin and belt guides.
const sharp=require('sharp');const fs=require('fs');const d=require(process.env.PROP_JSON||'./landmarks.json');
const SRC='/Users/andriastaniwan/Documents/github/water-margin-game/assets/sprites/';
const HT=200,CW=150,CH=232,PER=12,ROWS=3,BASE=210;
const G={chin:0.264,belt:0.449,hem:0.725};
const ids=d.map(r=>r.id).sort((a,b)=>(a.startsWith('npc-')-b.startsWith('npc-'))||a.localeCompare(b));
(async()=>{let page=0;for(let p=0;p<ids.length;p+=PER*ROWS){const chunk=ids.slice(p,p+PER*ROWS);const comps=[];
let svg=`<svg width="${PER*CW}" height="${ROWS*CH}" xmlns="http://www.w3.org/2000/svg">`;
for(let k=0;k<chunk.length;k++){const r=d.find(x=>x.id===chunk[k]);const f=r.front;const x=(k%PER)*CW,y=Math.floor(k/PER)*CH;
 const top=y+BASE-HT;
 for(const[n,v]of Object.entries(G))svg+=`<line x1="${x+4}" x2="${x+CW-4}" y1="${top+v*HT}" y2="${top+v*HT}" stroke="${n==='chin'?'#d22':n==='belt'?'#26c':'#999'}" stroke-width="1"/>`;
 svg+=`<line x1="${x+4}" x2="${x+CW-4}" y1="${top}" y2="${top}" stroke="#999" stroke-dasharray="3 3"/>`;
 svg+=`<text x="${x+4}" y="${y+CH-6}" font-size="13" font-family="Helvetica">${r.id.replace('npc-','n:')} ${f.H}</text>`;
 const crop=await sharp(SRC+r.id+'.png').extract({left:f? 0:0,top:f.top,width:192,height:f.H}).resize({height:HT,kernel:'lanczos3'}).png().toBuffer();
 const meta=await sharp(crop).metadata();comps.push({input:crop,left:Math.round(x+CW/2-meta.width/2),top:top});}
svg+='</svg>';
await sharp({create:{width:PER*CW,height:ROWS*CH,channels:4,background:'#efeae0'}}).composite([...comps,{input:Buffer.from(svg)}]).png().toFile(`norm-${String(++page).padStart(2,'0')}.png`);}
console.log(page);})();
