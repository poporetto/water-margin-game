// Actual-scale lineup, feet aligned, upscaled x? args: out scale id...
const sharp=require('sharp');const SRC='/Users/andriastaniwan/Documents/github/water-margin-game/assets/sprites/';
const [out,sc,...ids]=process.argv.slice(2);const s=+sc;const CW=Math.round(150*s),CH=Math.round(256*s)+22;
(async()=>{const comps=[];let svg=`<svg width="${CW*ids.length}" height="${CH}" xmlns="http://www.w3.org/2000/svg">`;
for(let k=0;k<ids.length;k++){const b=await sharp(SRC+ids[k]+'.png').extract({left:21,top:0,width:150,height:256}).resize(CW,Math.round(256*s),{kernel:'nearest'}).png().toBuffer();
comps.push({input:b,left:k*CW,top:0});svg+=`<text x="${k*CW+4}" y="${CH-6}" font-size="14" font-family="Helvetica">${ids[k].replace('npc-','n:')}</text>`;}
svg+='</svg>';await sharp({create:{width:CW*ids.length,height:CH,channels:4,background:'#efeae0'}}).composite([...comps,{input:Buffer.from(svg)}]).png().toFile(out);})();
