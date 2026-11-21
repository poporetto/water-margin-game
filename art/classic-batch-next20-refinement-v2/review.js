'use strict';
(async()=>{
 const status=document.getElementById('preview-status');
 try{
  const catalog=[{"id": "huyanzhuo", "name": "Huyan Zhuo", "detail": "huyanzhuo-classic-motion-v2", "file": "art/huyanzhuo-classic-motion-v2/huyanzhuo-walking.png", "baseline": "art/huyanzhuo-classic-motion-v1/huyanzhuo-walking.png"}, {"id": "liying", "name": "Li Ying", "detail": "liying-classic-motion-v2", "file": "art/liying-classic-motion-v2/liying-walking.png", "baseline": "art/liying-classic-motion-v1/liying-walking.png"}, {"id": "dongping", "name": "Dong Ping", "detail": "dongping-classic-motion-v2", "file": "art/dongping-classic-motion-v2/dongping-walking.png", "baseline": "art/dongping-classic-motion-v1/dongping-walking.png"}, {"id": "zhangqing", "name": "Zhang Qing", "detail": "zhangqing-classic-motion-v2", "file": "art/zhangqing-classic-motion-v2/zhangqing-walking.png", "baseline": "art/zhangqing-classic-motion-v1/zhangqing-walking.png"}, {"id": "xuning", "name": "Xu Ning", "detail": "xuning-classic-motion-v2", "file": "art/xuning-classic-motion-v2/xuning-walking.png", "baseline": "art/xuning-classic-motion-v1/xuning-walking.png"}, {"id": "suochao", "name": "Suo Chao", "detail": "suochao-classic-motion-v2", "file": "art/suochao-classic-motion-v2/suochao-walking.png", "baseline": "art/suochao-classic-motion-v1/suochao-walking.png"}, {"id": "muhong", "name": "Mu Hong", "detail": "muhong-classic-motion-v2", "file": "art/muhong-classic-motion-v2/muhong-walking.png", "baseline": "art/muhong-classic-motion-v1/muhong-walking.png"}, {"id": "zhangheng", "name": "Zhang Heng", "detail": "zhangheng-classic-motion-v2", "file": "art/zhangheng-classic-motion-v2/zhangheng-walking.png", "baseline": "art/zhangheng-classic-motion-v1/zhangheng-walking.png"}, {"id": "xiezhen", "name": "Xie Zhen", "detail": "xiezhen-classic-motion-v2", "file": "art/xiezhen-classic-motion-v2/xiezhen-walking.png", "baseline": "art/xiezhen-classic-motion-v1/xiezhen-walking.png"}, {"id": "xiebao", "name": "Xie Bao", "detail": "xiebao-classic-motion-v2", "file": "art/xiebao-classic-motion-v2/xiebao-walking.png", "baseline": "art/xiebao-classic-motion-v1/xiebao-walking.png"}, {"id": "zhuwu", "name": "Zhu Wu", "detail": "zhuwu-classic-motion-v2", "file": "art/zhuwu-classic-motion-v2/zhuwu-walking.png", "baseline": "art/zhuwu-classic-motion-v1/zhuwu-walking.png"}, {"id": "huangxin", "name": "Huang Xin", "detail": "huangxin-classic-motion-v2", "file": "art/huangxin-classic-motion-v2/huangxin-walking.png", "baseline": "art/huangxin-classic-motion-v1/huangxin-walking.png"}, {"id": "sunli", "name": "Sun Li", "detail": "sunli-classic-motion-v2", "file": "art/sunli-classic-motion-v2/sunli-walking.png", "baseline": "art/sunli-classic-motion-v1/sunli-walking.png"}, {"id": "xuanzan", "name": "Xuan Zan", "detail": "xuanzan-classic-motion-v2", "file": "art/xuanzan-classic-motion-v2/xuanzan-walking.png", "baseline": "art/xuanzan-classic-motion-v1/xuanzan-walking.png"}, {"id": "haosiwen", "name": "Hao Siwen", "detail": "haosiwen-classic-motion-v2", "file": "art/haosiwen-classic-motion-v2/haosiwen-walking.png", "baseline": "art/haosiwen-classic-motion-v1/haosiwen-walking.png"}, {"id": "hantao", "name": "Han Tao", "detail": "hantao-classic-motion-v2", "file": "art/hantao-classic-motion-v2/hantao-walking.png", "baseline": "art/hantao-classic-motion-v1/hantao-walking.png"}, {"id": "pengqi", "name": "Peng Qi", "detail": "pengqi-classic-motion-v2", "file": "art/pengqi-classic-motion-v2/pengqi-walking.png", "baseline": "art/pengqi-classic-motion-v1/pengqi-walking.png"}, {"id": "shantinggui", "name": "Shan Tinggui", "detail": "shantinggui-classic-motion-v2", "file": "art/shantinggui-classic-motion-v2/shantinggui-walking.png", "baseline": "art/shantinggui-classic-motion-v1/shantinggui-walking.png"}, {"id": "weidingguo", "name": "Wei Dingguo", "detail": "weidingguo-classic-motion-v2", "file": "art/weidingguo-classic-motion-v2/weidingguo-walking.png", "baseline": "art/weidingguo-classic-motion-v1/weidingguo-walking.png"}, {"id": "xiaorang", "name": "Xiao Rang", "detail": "xiaorang-classic-motion-v2", "file": "art/xiaorang-classic-motion-v2/xiaorang-walking.png", "baseline": "art/xiaorang-classic-motion-v1/xiaorang-walking.png"}];
  const selector=document.getElementById('preview-character');
  selector.replaceChildren(...catalog.map(c=>new Option(c.name,c.id)),new Option('All 20 revised characters','nexttwenty'));
  const groups={nexttwenty:["huyanzhuo", "liying", "dongping", "zhangqing", "xuning", "suochao", "muhong", "zhangheng", "xiezhen", "xiebao", "zhuwu", "huangxin", "sunli", "xuanzan", "haosiwen", "hantao", "pengqi", "shantinggui", "weidingguo", "xiaorang"]};
  const grouped=()=>selection==='all'||!!groups[selection];
  const selectedEntries=()=>selection==='all'?catalog:groups[selection]?groups[selection].map(id=>catalog.find(c=>c.id===id)):catalog.filter(c=>c.id===selection);
  const isStanding=()=>selectedEntries().every(c=>c.standing);
  const lacksRight=()=>selectedEntries().some(c=>c.standing);
  const sheets=new Map(await Promise.all(catalog.map(async entry=>{
   const img=new Image();img.src=entry.file||'assets/sprites/'+entry.id+'.png';await img.decode();
   const cv=WM.util.makeCanvas(img.width,img.height);cv.getContext('2d').drawImage(img,0,0);
   Object.assign(cv,{artScale:8,isOverride:true,cw:24,ch:32,spriteId:entry.id});return [entry.id,cv];
  })));
  const baselineSheets=new Map(await Promise.all(catalog.map(async entry=>{
   const img=new Image();img.src=entry.baseline;await img.decode();
   const cv=WM.util.makeCanvas(img.width,img.height);cv.getContext('2d').drawImage(img,0,0);
   Object.assign(cv,{artScale:8,isOverride:true,cw:24,ch:32,spriteId:entry.id});return [entry.id,cv];
  })));
  WM.boot();WM.S.newGame();WM.S.initChar('luda',20);WM.state.party=['luda'];WM.state.leader='luda';WM.state.opts.music=0;WM.state.opts.sfx=0;
  let selection=document.body.dataset.character||'luda',mapId='liangshan',facing='down',paused=false,elapsed=0,phase=0,reference,origin,walkers=[],offset={x:0,y:0};
  document.getElementById('preview-character').value=selection;
  const keys=new Set(),places={zhugui:[9,17],liangshan:[25,32],zhugui_in:[7,6]};
  function update(dt=0){
   if(!paused){
    elapsed+=Math.min(dt,.1);phase=Math.floor(elapsed*5)%4;
    const dx=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')),dy=Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'));
    if(dx||dy){const length=Math.hypot(dx,dy),step=22*Math.min(dt,.1),limit=grouped()?8:18;
     offset.x=Math.max(-limit,Math.min(limit,offset.x+dx/length*step));offset.y=Math.max(-12,Math.min(12,offset.y+dy/length*step));
     const nextFacing=dx?(dx>0?'right':'left'):(dy>0?'down':'up');if(!(lacksRight()&&nextFacing==='right'))facing=nextFacing;
    }
   }
   walkers.forEach(({actor,x,y,standing})=>{actor.x=x+offset.x;actor.y=y+offset.y;actor.dir=facing;actor.anim=standing?0:phase;});
   if(reference){reference.dir=facing;reference.anim=0;}
   const name=selection==='all'?'All characters':groups[selection]?selectedEntries().length+' characters':selectedEntries()[0].name;
   status.textContent=name+' · '+facing+(isStanding()?' · standing views':(' · '+(paused?'paused':'walking')+' · frame '+([0,1,0,2][phase]+1)));
   window.spritePreviewState={selection,characters:walkers.map(w=>w.id),facing,paused,phase,column:[0,1,0,2][phase]};
  }
  function location(id){
   const hasStanding=lacksRight();
   if(hasStanding&&facing==='right')facing='left';
   document.querySelector('[data-facing="right"]').disabled=hasStanding;
   mapId=id;offset={x:0,y:0};keys.clear();WM.field.musicLocked=true;WM.field.loadMap(id,...places[id],facing,true);WM.field.pendingAuto=false;WM.field.nameBanner=null;
   const p=WM.field.player;origin={x:p.x,y:p.y};reference=null;walkers=[];WM.field.actors=[];
   const entries=selectedEntries(),center=Math.floor(entries.length/2);
   entries.forEach((entry,i)=>{
    const actor=i===center?p:Object.create(p);actor.isPlayer=actor===p;actor.sheet=()=>sheets.get(entry.id);actor.sheetId=entry.id;
    const columns=Math.min(selection==='all'?(entries.length>40?12:entries.length>24?10:8):5,entries.length),row=Math.floor(i/columns),rowCount=Math.ceil(entries.length/columns),inRow=Math.min(columns,entries.length-row*columns);
    const x=origin.x+(grouped()?-8+(i%columns-(inRow-1)/2)*(selection==='all'&&entries.length>40?24:29):40),y=origin.y+(grouped()?(row-(rowCount-1)/2)*(selection==='all'&&entries.length>40?32:36):0);walkers.push({actor,id:entry.id,x,y,standing:!!entry.standing});
    if(actor!==p)WM.field.actors.push(actor);
   });
   if(!grouped()){
    reference=Object.create(p);reference.isPlayer=false;reference.x=origin.x-40;reference.y=origin.y;reference.sheet=()=>baselineSheets.get(selection);WM.field.actors.push(reference);
    const previous=Object.create(p);previous.isPlayer=false;previous.sheet=()=>baselineSheets.get(selection);WM.field.actors.push(previous);walkers.push({actor:previous,id:selection+'-previous',x:origin.x,y:origin.y,standing:false});
   }
   const detail=document.getElementById('detail-link');detail.hidden=grouped();
   if(!grouped())detail.href='art/'+entries[0].detail+'/compare.html';
   document.getElementById('preview-help').textContent=grouped()
    ?(selection==='all'?entries.length+' characters. Select an individual for a closer comparison.':'Left to right, top row first: '+entries.map(c=>c.name.split(' · ')[0]).join(' · '))+(entries.some(c=>c.standing)?' — Standing entries have front, left and back views only.':' — All characters walk in four directions. Arrow keys move the group.')
    :isStanding()?'Left: Song Jiang Classic reference · Right: standing candidate. Front, left and back only; walking follows design approval.':'Left: approved standing · Centre: previous walking · Right: revised walking. All shown at the same world scale.';
   WM.setScene({draw:()=>WM.field.draw(),update},null,true);update();
  }
  document.getElementById('preview-map').value=mapId;
  location(mapId);
  document.getElementById('preview-character').onchange=e=>{selection=e.target.value;if(['all','tenbatch','newtenbatch','nexttwenty'].includes(selection)&&mapId==='zhugui_in'){mapId='liangshan';document.getElementById('preview-map').value=mapId;}location(mapId);};
  document.querySelectorAll('[data-facing]').forEach(b=>b.onclick=()=>{facing=b.dataset.facing;update();});
  document.getElementById('preview-map').onchange=e=>location(e.target.value);
  document.getElementById('pause').onclick=e=>{paused=!paused;e.target.textContent=paused?'Play':'Pause';update();};
  document.getElementById('step').onclick=()=>{paused=true;phase=(phase+1)%4;elapsed=phase/5;document.getElementById('pause').textContent='Play';update();};
  window.addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')&&!['SELECT','INPUT'].includes(e.target.tagName)){keys.add(e.key);e.preventDefault();}});
  window.addEventListener('keyup',e=>keys.delete(e.key));window.addEventListener('blur',()=>keys.clear());
  window.spritePreviewReady=true;
 }catch(e){status.textContent=e.message;console.error(e);}
})();
