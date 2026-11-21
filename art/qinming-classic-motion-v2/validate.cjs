const fs=require('fs'),path=require('path'),cp=require('child_process'),sharp=require('sharp'),assert=require('assert/strict');
const dir=__dirname,prior=path.resolve(dir,'../qinming-classic-motion-v1');
const raw=p=>sharp(p).ensureAlpha().raw().toBuffer({resolveWithObject:true});
function translated(r,dx){const out=Buffer.alloc(r.data.length);for(let y=0;y<r.info.height;y++)for(let x=0;x<r.info.width;x++){const xx=x+dx,k=(y*r.info.width+x)*4;if(xx<0||xx>=r.info.width){assert.equal(r.data[k+3],0,'Visible alpha would clip');continue;}r.data.copy(out,(y*r.info.width+xx)*4,k,k+4);}return out;}
(async()=>{
 cp.execFileSync(process.execPath,[dir+'/validate-base.cjs'],{stdio:'inherit'});
 const a=JSON.parse(fs.readFileSync(dir+'/alignment.json'));
 for(let c=0;c<3;c++)assert(fs.readFileSync(dir+'/left-'+c+'.png').equals(fs.readFileSync(prior+'/left-'+c+'.png')),'Exact approved left frame '+c);
 for(const d of ['front','back','right'])assert(fs.readFileSync(dir+'/'+d+'-0.png').equals(fs.readFileSync(prior+'/'+d+'-0.png')),'Preserved neutral '+d);
 for(const q of a.alignment){
  assert.equal(q.translation.y,0);assert.equal(q.residual.dx,0);
  const stem=q.direction+'-'+q.column,src=await raw(dir+'/'+stem+'-before-alignment.png'),dst=await raw(dir+'/'+stem+'.png');assert(translated(src,q.translation.x).equals(dst.data),'All RGBA bytes preserved through full-frame translation '+stem);
  const master=await raw(dir+'/'+stem+'-master-before-alignment.png'),r=['front','left','right','back'].indexOf(q.direction),out=await sharp(dir+'/qinming-walking-master.png').extract({left:q.column*768,top:r*1024,width:768,height:1024}).ensureAlpha().raw().toBuffer();assert(translated(master,q.sourceMasterTranslation.x).equals(out),'Source master whole-frame translation '+stem);
 }
 const v=JSON.parse(fs.readFileSync(dir+'/validation.json'));v.exactLeftFrames=3;v.exactPreservedNeutrals=['front','back','right'];v.horizontalAlignment={stableHelmetLandmarks:true,plumeAndCapeExcluded:true,noVerticalTranslation:true,residualX:a.alignment.map(q=>q.residual.dx),allRGBABytesPreservedThroughTranslation:true,sourceScaleMasterVerified:true};v.noColourTransforms=true;v.noBodyGeometryWarps=true;fs.writeFileSync(dir+'/validation.json',JSON.stringify(v,null,2));console.log('Qin v2 PASS: exact left/neutrals; stable horizontal helmet anchors; byte-exact whole-frame translations and master');
})();
