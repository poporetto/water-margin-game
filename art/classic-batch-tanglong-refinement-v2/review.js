'use strict';
(async()=>{
 const status=document.getElementById('preview-status');
 try{
  const catalog=[{"id": "songjiang", "name": "Original Classic", "detail": "songjiang-classic-motion-v3"}, {"id": "gudasao", "name": "Gu Dasao", "detail": "gudasao-classic-v2", "file": "art/gudasao-classic-v2/gudasao-review-sheet.png", "standing": true, "baseline": "art/gudasao-classic-v1/gudasao-review-sheet.png"}, {"id": "zhangqing2", "name": "Zhang Qing", "detail": "zhangqing2-classic-v2", "file": "art/zhangqing2-classic-v2/zhangqing2-review-sheet.png", "standing": true, "baseline": "art/zhangqing2-classic-v1/zhangqing2-review-sheet.png"}, {"id": "sunerniang", "name": "Sun Erniang", "detail": "sunerniang-classic-v2", "file": "art/sunerniang-classic-v2/sunerniang-review-sheet.png", "standing": true, "baseline": "art/sunerniang-classic-v1/sunerniang-review-sheet.png"}, {"id": "wangdingliu", "name": "Wang Dingliu", "detail": "wangdingliu-classic-v2", "file": "art/wangdingliu-classic-v2/wangdingliu-review-sheet.png", "standing": true, "baseline": "art/wangdingliu-classic-v1/wangdingliu-review-sheet.png"}, {"id": "yubaosi", "name": "Yu Baosi", "detail": "yubaosi-classic-v2", "file": "art/yubaosi-classic-v2/yubaosi-review-sheet.png", "standing": true, "baseline": "art/yubaosi-classic-v1/yubaosi-review-sheet.png"}, {"id": "duanjingzhu", "name": "Duan Jingzhu", "detail": "duanjingzhu-classic-v2", "file": "art/duanjingzhu-classic-v2/duanjingzhu-review-sheet.png", "standing": true, "baseline": "art/duanjingzhu-classic-v1/duanjingzhu-review-sheet.png"}, {"id": "qiongying", "name": "Qiongying", "detail": "qiongying-classic-v2", "file": "art/qiongying-classic-v2/qiongying-review-sheet.png", "standing": true, "baseline": "art/qiongying-classic-v1/qiongying-review-sheet.png"}];
  const selector=document.getElementById('preview-character');
  selector.replaceChildren(...catalog.filter(c=>c.id!=='songjiang').map(c=>new Option(c.name,c.id)));
  const groups={};
  const grouped=()=>selection==='all'||!!groups[selection];
  const selectedEntries=()=>selection==='all'?catalog:groups[selection]?groups[selection].map(id=>catalog.find(c=>c.id===id)):catalog.filter(c=>c.id===selection);
  const isStanding=()=>selectedEntries().every(c=>c.standing);
  const lacksRight=()=>selectedEntries().some(c=>c.standing);
  const sheets=new Map(await Promise.all(catalog.map(async entry=>{
   const img=new Image();img.src=entry.file||'assets/sprites/'+entry.id+'.png';await img.decode();
   const cv=WM.util.makeCanvas(img.width,img.height);cv.getContext('2d').drawImage(img,0,0);
   Object.assign(cv,{artScale:8,isOverride:true,cw:24,ch:32,spriteId:entry.id});return [entry.id,cv];
  })));
  const baselineSheets=new Map(await Promise.all(catalog.filter(c=>c.baseline).map(async entry=>{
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
    const columns=Math.min(selection==='all'?(entries.length>96?18:entries.length>84?16:entries.length>64?14:entries.length>40?12:entries.length>24?10:8):5,entries.length),row=Math.floor(i/columns),rowCount=Math.ceil(entries.length/columns),inRow=Math.min(columns,entries.length-row*columns);
    const x=origin.x+(grouped()?-8+(i%columns-(inRow-1)/2)*(selection==='all'&&entries.length>96?17:selection==='all'&&entries.length>84?19:selection==='all'&&entries.length>64?22:selection==='all'&&entries.length>40?24:29):40),y=origin.y-(selection==='all'&&entries.length>96?12:0)+(grouped()?(row-(rowCount-1)/2)*(selection==='all'&&entries.length>96?26:selection==='all'&&entries.length>64?28:selection==='all'&&entries.length>40?32:36):0);walkers.push({actor,id:entry.id,x,y,standing:!!entry.standing});
    if(actor!==p)WM.field.actors.push(actor);
   });
   if(!grouped()){
    reference=Object.create(p);reference.isPlayer=false;reference.x=origin.x-40;reference.y=origin.y;reference.sheet=()=>sheets.get('songjiang');WM.field.actors.push(reference);
    const previous=Object.create(p);previous.isPlayer=false;previous.sheet=()=>baselineSheets.get(selection);WM.field.actors.push(previous);walkers.push({actor:previous,id:selection+'-previous',x:origin.x,y:origin.y,standing:true});
   }
   const detail=document.getElementById('detail-link');detail.hidden=grouped();
   if(!grouped())detail.href='art/'+entries[0].detail+'/compare.html';
   document.getElementById('preview-help').textContent=grouped()
    ?(selection==='all'?entries.length+' characters. Select an individual for a closer comparison.':'Left to right, top row first: '+entries.map(c=>c.name.split(' · ')[0]).join(' · '))+(entries.some(c=>c.standing)?' — Standing entries have front, left and back views only.':' — All characters walk in four directions. Arrow keys move the group.')
    :isStanding()?'Left: original Classic reference · Centre: previous proportions · Right: revised proportions. Front, left and back standing views.':'Left: standing reference · Right: walking · Arrow keys move the walking sprite.';
   WM.setScene({draw:()=>WM.field.draw(),update},null,true);update();
  }
  document.getElementById('preview-map').value=mapId;
  location(mapId);
  document.getElementById('preview-character').onchange=e=>{selection=e.target.value;if(['all','tenbatch','newtenbatch','nexttwenty','peixuantwenty','tongweitwenty','tanglongtwenty'].includes(selection)&&mapId==='zhugui_in'){mapId='liangshan';document.getElementById('preview-map').value=mapId;}location(mapId);};
  document.querySelectorAll('[data-facing]').forEach(b=>b.onclick=()=>{facing=b.dataset.facing;update();});
  document.getElementById('preview-map').onchange=e=>location(e.target.value);
  document.getElementById('pause').onclick=e=>{paused=!paused;e.target.textContent=paused?'Play':'Pause';update();};
  document.getElementById('step').onclick=()=>{paused=true;phase=(phase+1)%4;elapsed=phase/5;document.getElementById('pause').textContent='Play';update();};
  window.addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')&&!['SELECT','INPUT'].includes(e.target.tagName)){keys.add(e.key);e.preventDefault();}});
  window.addEventListener('keyup',e=>keys.delete(e.key));window.addEventListener('blur',()=>keys.clear());
  window.spritePreviewReady=true;
 }catch(e){status.textContent=e.message;console.error(e);}
})();
