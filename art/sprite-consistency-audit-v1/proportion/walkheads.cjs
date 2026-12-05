// Walk-cycle head pulse: for each sheet, opaque area of the head region (top 20% of the figure, above the
// shoulders) in each stride cell divided by the same row's neutral. Median of the 8 ratios per sheet.
// usage: NODE_PATH=<sharp> node walkheads.cjs assets/sprites walk-head-pulse.json
const sharp=require('sharp'),fs=require('node:fs');const[DIR,OUT]=process.argv.slice(2);
function m(d,x0,y0){let top=256,bot=-1;const L=[],R=[];for(let y=0;y<256;y++){L[y]=-1;for(let x=0;x<192;x++){if(d[((y0+y)*576+x0+x)*4+3]<128)continue;if(y<top)top=y;if(y>bot)bot=y;if(L[y]<0)L[y]=x;R[y]=x;}}
 if(bot<0)return null;const hb=top+Math.round((bot-top+1)*0.2);let a=0;for(let y=top;y<hb;y++)if(L[y]>=0)for(let x=L[y];x<=R[y];x++)if(d[((y0+y)*576+x0+x)*4+3]>=128)a++;return a;}
(async()=>{const out=[];for(const f of fs.readdirSync(DIR).filter(f=>f.endsWith('.png')&&!f.endsWith('-battle.png'))){const{data,info}=await sharp(DIR+'/'+f).ensureAlpha().raw().toBuffer({resolveWithObject:true});if(info.width!==576)continue;
 const rs=[];for(let r=0;r<4;r++){const n=m(data,0,r*256);for(const c of[1,2]){const s=m(data,c*192,r*256);if(n&&s)rs.push(s/n);}}
 rs.sort((a,b)=>a-b);out.push({id:f.slice(0,-4),med:+((rs[3]+rs[4])/2).toFixed(3),max:+rs[7].toFixed(3),still:rs.every(x=>Math.abs(x-1)<0.001)});}
out.sort((a,b)=>b.med-a.med);fs.writeFileSync(OUT,JSON.stringify(out,null,1));console.log(out.filter(o=>!o.still&&o.med>=1.1).map(o=>o.id+':'+o.med).join(' '));})();
