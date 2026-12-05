// For each id: head crops (top 40% of cell figure) of down0,down1,down2,left0,left1,left2 at 2x, with neutral width guides.
const sharp=require('sharp');const SRC='/Users/andriastaniwan/Documents/github/water-margin-game/assets/sprites/';
const [out,...ids]=process.argv.slice(2);const CW=200,CH=150,S=2;
(async()=>{const comps=[];let svg=`<svg width="${CW*6+110}" height="${CH*ids.length}" xmlns="http://www.w3.org/2000/svg">`;
for(let i=0;i<ids.length;i++){const{data,info}=await sharp(SRC+ids[i]+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const cells=[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]];
 for(let k=0;k<6;k++){const[c,r]=cells[k];let top=256;for(let y=0;y<256&&top===256;y++)for(let x=0;x<192;x++)if(data[((r*256+y)*576+c*192+x)*4+3]>=128){top=y;break;}
  const b=await sharp(SRC+ids[i]+'.png').extract({left:c*192+46,top:r*256+Math.max(0,top-4),width:100,height:75}).resize(CW,CH,{kernel:'nearest'}).png().toBuffer();
  comps.push({input:b,left:110+k*CW,top:i*CH});}
 svg+=`<text x="4" y="${i*CH+75}" font-size="14" font-family="Helvetica">${ids[i].replace('npc-','n:')}</text>`;
 for(let k=0;k<=6;k++)svg+=`<line x1="${110+k*CW}" x2="${110+k*CW}" y1="${i*CH}" y2="${i*CH+CH}" stroke="#bbb"/>`;}
svg+=`</svg>`;await sharp({create:{width:CW*6+110,height:CH*ids.length,channels:4,background:'#efeae0'}}).composite([...comps,{input:Buffer.from(svg)}]).png().toFile(out);})();
