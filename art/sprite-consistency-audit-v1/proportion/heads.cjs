// Upper half of each front neutral, normalised to a common figure height, Song Jiang first on every page.
const sharp=require('sharp');const d=require(process.env.PROP_JSON||'./landmarks.json');const SRC='/Users/andriastaniwan/Documents/github/water-margin-game/assets/sprites/';
const HT=330,CW=180,CH=190,PER=10,ROWS=4,CROP=0.5;
const ids=d.map(r=>r.id).filter(i=>i!=='songjiang').sort((a,b)=>(a.startsWith('npc-')-b.startsWith('npc-'))||a.localeCompare(b));
async function tile(r){const f=r.front;const b=await sharp(SRC+r.id+'.png').extract({left:0,top:f.top,width:192,height:f.H}).resize({height:HT,kernel:'lanczos3'}).png().toBuffer();
 const m=await sharp(b).metadata();const w=Math.min(CW,m.width);return sharp(b).extract({left:Math.floor((m.width-w)/2),top:0,width:w,height:Math.round(HT*CROP)}).png().toBuffer();}
(async()=>{const sj=d.find(r=>r.id==='songjiang');const sjT=await tile(sj);let page=0;const per=PER*ROWS-1;
for(let p=0;p<ids.length;p+=per){const chunk=['songjiang',...ids.slice(p,p+per)];const comps=[];let svg=`<svg width="${PER*CW}" height="${ROWS*CH}" xmlns="http://www.w3.org/2000/svg">`;
for(let k=0;k<chunk.length;k++){const r=d.find(x=>x.id===chunk[k]);const x=(k%PER)*CW,y=Math.floor(k/PER)*CH;const t=r.id==='songjiang'?sjT:await tile(r);const m=await sharp(t).metadata();
 comps.push({input:t,left:Math.round(x+(CW-m.width)/2),top:y});
 svg+=`<line x1="${x+3}" x2="${x+CW-3}" y1="${y+0.264*HT}" y2="${y+0.264*HT}" stroke="#d22" stroke-opacity="0.7"/>`;
 svg+=`<text x="${x+4}" y="${y+CH-5}" font-size="13" font-family="Helvetica" ${r.id==='songjiang'?'font-weight="bold"':''}>${r.id.replace('npc-','n:')}</text>`;}
svg+='</svg>';await sharp({create:{width:PER*CW,height:ROWS*CH,channels:4,background:'#efeae0'}}).composite([...comps,{input:Buffer.from(svg)}]).png().toFile(`heads-${String(++page).padStart(2,'0')}.png`);}
console.log(page);})();
