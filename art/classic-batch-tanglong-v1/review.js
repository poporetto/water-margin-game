'use strict';
(async()=>{
 const status=document.getElementById('preview-status');
 try{
  const catalog=[
   {id:'songjiang',name:'Song Jiang',detail:'songjiang-classic-motion-v3'},
   {id:'linchong-official',name:'Lin Chong · Imperial instructor',detail:'linchong-classic-motion-v3'},
   {id:'linchong-exile',name:'Lin Chong · Exile',detail:'linchong-classic-motion-v3'},
   {id:'luzhishen',name:'Lu Zhishen',detail:'luzhishen-classic-motion-v2'},
   {id:'luda',name:'Lu Da',detail:'luda-classic-motion-v1'},
   {id:'wusong',name:'Wu Song · Walking review',detail:'wusong-classic-motion-v2',file:'art/wusong-classic-motion-v2/wusong-walking.png'},
   {id:'likui',name:'Li Kui · Walking review',detail:'likui-classic-motion-v3',file:'art/likui-classic-motion-v3/likui-walking.png'},
   {id:'chaogai',name:'Chao Gai · Walking review',detail:'chaogai-classic-motion-v3',file:'art/chaogai-classic-motion-v3/chaogai-walking.png'},
   {id:'yangzhi',name:'Yang Zhi · Walking review',detail:'yangzhi-classic-motion-v2',file:'art/yangzhi-classic-motion-v2/yangzhi-walking.png'},
   {id:'wuyong',name:'Wu Yong · Walking review',detail:'wuyong-classic-motion-v2',file:'art/wuyong-classic-motion-v2/wuyong-walking.png'},
   {id:'lujunyi',name:'Lu Junyi · Walking review',detail:'lujunyi-classic-motion-v1',file:'art/lujunyi-classic-motion-v1/lujunyi-walking.png'},
   {id:'gongsunsheng',name:'Gongsun Sheng · Walking review',detail:'gongsunsheng-classic-motion-v1',file:'art/gongsunsheng-classic-motion-v1/gongsunsheng-walking.png'},
   {id:'huarong',name:'Hua Rong · Walking review',detail:'huarong-classic-motion-v1',file:'art/huarong-classic-motion-v1/huarong-walking.png'},
   {id:'shijin',name:'Shi Jin · Walking review',detail:'shijin-classic-motion-v1',file:'art/shijin-classic-motion-v1/shijin-walking.png'},
   {id:'daizong',name:'Dai Zong · Walking review',detail:'daizong-classic-motion-v2',file:'art/daizong-classic-motion-v2/daizong-walking.png'},
   {id:'yanqing',name:'Yan Qing · Walking review',detail:'yanqing-classic-motion-v2',file:'art/yanqing-classic-motion-v2/yanqing-walking.png'},
   {id:'wangjin',name:'Wang Jin · Walking review',detail:'wangjin-classic-motion-v2',file:'art/wangjin-classic-motion-v2/wangjin-walking.png'},
   {id:'hongxin',name:'Hong Xin · Walking review',detail:'hongxin-classic-motion-v1',file:'art/hongxin-classic-motion-v1/hongxin-walking.png'},
   {id:'liutang',name:'Liu Tang · Walking review',detail:'liutang-classic-motion-v2',file:'art/liutang-classic-motion-v2/liutang-walking.png'},
   {id:'ruanxiaoer',name:'Ruan Xiao’er · Walking review',detail:'ruanxiaoer-classic-motion-v2',file:'art/ruanxiaoer-classic-motion-v2/ruanxiaoer-walking.png'},
   {id:'ruanxiaowu',name:'Ruan Xiaowu · Walking review',detail:'ruanxiaowu-classic-motion-v2',file:'art/ruanxiaowu-classic-motion-v2/ruanxiaowu-walking.png'},
   {id:'ruanxiaoqi',name:'Ruan Xiaoqi · Walking review',detail:'ruanxiaoqi-classic-motion-v2',file:'art/ruanxiaoqi-classic-motion-v2/ruanxiaoqi-walking.png'},
   {id:'baisheng',name:'Bai Sheng · Walking review',detail:'baisheng-classic-motion-v2',file:'art/baisheng-classic-motion-v2/baisheng-walking.png'},
   {id:'zhutong',name:'Zhu Tong · Walking review',detail:'zhutong-classic-motion-v2',file:'art/zhutong-classic-motion-v2/zhutong-walking.png'},
   {id:'leiheng',name:'Lei Heng · Walking review',detail:'leiheng-classic-motion-v2',file:'art/leiheng-classic-motion-v2/leiheng-walking.png'},
   {id:'chaijin',name:'Chai Jin · Walking review',detail:'chaijin-classic-motion-v1',file:'art/chaijin-classic-motion-v1/chaijin-walking.png'},
   {id:'zhangshun',name:'Zhang Shun · Walking review',detail:'zhangshun-classic-motion-v2',file:'art/zhangshun-classic-motion-v2/zhangshun-walking.png'},
   {id:'lijun',name:'Li Jun · Walking review',detail:'lijun-classic-motion-v2',file:'art/lijun-classic-motion-v2/lijun-walking.png'},
   {id:'shixiu',name:'Shi Xiu · Walking review',detail:'shixiu-classic-motion-v2',file:'art/shixiu-classic-motion-v2/shixiu-walking.png'},
   {id:'yangxiong',name:'Yang Xiong · Walking review',detail:'yangxiong-classic-motion-v2',file:'art/yangxiong-classic-motion-v2/yangxiong-walking.png'},
   {id:'shiqian',name:'Shi Qian · Walking review',detail:'shiqian-classic-motion-v2',file:'art/shiqian-classic-motion-v2/shiqian-walking.png'},
   {id:'husanniang',name:'Hu Sanniang · Walking review',detail:'husanniang-classic-motion-v2',file:'art/husanniang-classic-motion-v2/husanniang-walking.png'},
   {id:'qinming',name:'Qin Ming · Walking review',detail:'qinming-classic-motion-v2',file:'art/qinming-classic-motion-v2/qinming-walking.png'},
   {id:'guansheng',name:'Guan Sheng · Walking review',detail:'guansheng-classic-motion-v2',file:'art/guansheng-classic-motion-v2/guansheng-walking.png'}
,
   {id:'huyanzhuo',name:'Huyan Zhuo · Consistency revision',detail:'huyanzhuo-classic-motion-v2',file:'art/huyanzhuo-classic-motion-v2/huyanzhuo-walking.png'}
,
   {id:'liying',name:'Li Ying · Consistency revision',detail:'liying-classic-motion-v2',file:'art/liying-classic-motion-v2/liying-walking.png'}
,
   {id:'dongping',name:'Dong Ping · Consistency revision',detail:'dongping-classic-motion-v2',file:'art/dongping-classic-motion-v2/dongping-walking.png'}
,
   {id:'zhangqing',name:'Zhang Qing · Consistency revision',detail:'zhangqing-classic-motion-v2',file:'art/zhangqing-classic-motion-v2/zhangqing-walking.png'}
,
   {id:'xuning',name:'Xu Ning · Consistency revision',detail:'xuning-classic-motion-v2',file:'art/xuning-classic-motion-v2/xuning-walking.png'}
,
   {id:'suochao',name:'Suo Chao · Consistency revision',detail:'suochao-classic-motion-v2',file:'art/suochao-classic-motion-v2/suochao-walking.png'}
,
   {id:'muhong',name:'Mu Hong · Consistency revision',detail:'muhong-classic-motion-v2',file:'art/muhong-classic-motion-v2/muhong-walking.png'}
,
   {id:'zhangheng',name:'Zhang Heng · Consistency revision',detail:'zhangheng-classic-motion-v2',file:'art/zhangheng-classic-motion-v2/zhangheng-walking.png'}
,
   {id:'xiezhen',name:'Xie Zhen · Consistency revision',detail:'xiezhen-classic-motion-v2',file:'art/xiezhen-classic-motion-v2/xiezhen-walking.png'}
,
   {id:'xiebao',name:'Xie Bao · Consistency revision',detail:'xiebao-classic-motion-v2',file:'art/xiebao-classic-motion-v2/xiebao-walking.png'}
,
   {id:'zhuwu',name:'Zhu Wu · Consistency revision',detail:'zhuwu-classic-motion-v2',file:'art/zhuwu-classic-motion-v2/zhuwu-walking.png'}
,
   {id:'sunli',name:'Sun Li · Consistency revision',detail:'sunli-classic-motion-v2',file:'art/sunli-classic-motion-v2/sunli-walking.png'}
,
   {id:'haosiwen',name:'Hao Siwen · Consistency revision',detail:'haosiwen-classic-motion-v2',file:'art/haosiwen-classic-motion-v2/haosiwen-walking.png'}
,
   {id:'huangxin',name:'Huang Xin · Consistency revision',detail:'huangxin-classic-motion-v2',file:'art/huangxin-classic-motion-v2/huangxin-walking.png'}
,
   {id:'xuanzan',name:'Xuan Zan · Consistency revision',detail:'xuanzan-classic-motion-v2',file:'art/xuanzan-classic-motion-v2/xuanzan-walking.png'}
,
   {id:'hantao',name:'Han Tao · Consistency revision',detail:'hantao-classic-motion-v2',file:'art/hantao-classic-motion-v2/hantao-walking.png'}
,
   {id:'pengqi',name:'Peng Qi · Consistency revision',detail:'pengqi-classic-motion-v2',file:'art/pengqi-classic-motion-v2/pengqi-walking.png'}
,
   {id:'shantinggui',name:'Shan Tinggui · Consistency revision',detail:'shantinggui-classic-motion-v2',file:'art/shantinggui-classic-motion-v2/shantinggui-walking.png'}
,
   {id:'weidingguo',name:'Wei Dingguo · Consistency revision',detail:'weidingguo-classic-motion-v2',file:'art/weidingguo-classic-motion-v2/weidingguo-walking.png'}
,
   {id:'xiaorang',name:'Xiao Rang · Consistency revision',detail:'xiaorang-classic-motion-v2',file:'art/xiaorang-classic-motion-v2/xiaorang-walking.png'}
,
   {id:'peixuan',name:'Pei Xuan · Walking review',detail:'peixuan-classic-motion-v1',file:'art/peixuan-classic-motion-v1/peixuan-walking.png'}
,
   {id:'oupeng',name:'Ou Peng · Walking review',detail:'oupeng-classic-motion-v1',file:'art/oupeng-classic-motion-v1/oupeng-walking.png'}
,
   {id:'huangfuduan',name:'Huangfu Duan · Walking review',detail:'huangfuduan-classic-motion-v1',file:'art/huangfuduan-classic-motion-v1/huangfuduan-walking.png'}
,
   {id:'wangying',name:'Wang Ying · Walking review',detail:'wangying-classic-motion-v1',file:'art/wangying-classic-motion-v1/wangying-walking.png'}
,
   {id:'baoxu',name:'Bao Xu · Walking review',detail:'baoxu-classic-motion-v1',file:'art/baoxu-classic-motion-v1/baoxu-walking.png'}
,
   {id:'fanrui',name:'Fan Rui · Walking review',detail:'fanrui-classic-motion-v1',file:'art/fanrui-classic-motion-v1/fanrui-walking.png'}
,
   {id:'kongming',name:'Kong Ming · Walking review',detail:'kongming-classic-motion-v1',file:'art/kongming-classic-motion-v1/kongming-walking.png'}
,
   {id:'kongliang',name:'Kong Liang · Walking review',detail:'kongliang-classic-motion-v1',file:'art/kongliang-classic-motion-v1/kongliang-walking.png'}
,
   {id:'dengfei',name:'Deng Fei · Walking review',detail:'dengfei-classic-motion-v1',file:'art/dengfei-classic-motion-v1/dengfei-walking.png'}
,
   {id:'yanshun',name:'Yan Shun · Walking review',detail:'yanshun-classic-motion-v1',file:'art/yanshun-classic-motion-v1/yanshun-walking.png'}
,
   {id:'yanglin',name:'Yang Lin · Walking review',detail:'yanglin-classic-motion-v1',file:'art/yanglin-classic-motion-v1/yanglin-walking.png'}
,
   {id:'lingzhen',name:'Ling Zhen · Walking review',detail:'lingzhen-classic-motion-v1',file:'art/lingzhen-classic-motion-v1/lingzhen-walking.png'}
,
   {id:'jiangjing',name:'Jiang Jing · Walking review',detail:'jiangjing-classic-motion-v1',file:'art/jiangjing-classic-motion-v1/jiangjing-walking.png'}
,
   {id:'lufang',name:'Lü Fang · Walking review',detail:'lufang-classic-motion-v1',file:'art/lufang-classic-motion-v1/lufang-walking.png'}
,
   {id:'guosheng',name:'Guo Sheng · Walking review',detail:'guosheng-classic-motion-v1',file:'art/guosheng-classic-motion-v1/guosheng-walking.png'}
,
   {id:'andaoquan',name:'An Daoquan · Walking review',detail:'andaoquan-classic-motion-v1',file:'art/andaoquan-classic-motion-v1/andaoquan-walking.png'}
,
   {id:'xiangchong',name:'Xiang Chong · Walking review',detail:'xiangchong-classic-motion-v1',file:'art/xiangchong-classic-motion-v1/xiangchong-walking.png'}
,
   {id:'ligun',name:'Li Gun · Walking review',detail:'ligun-classic-motion-v1',file:'art/ligun-classic-motion-v1/ligun-walking.png'}
,
   {id:'jindajian',name:'Jin Dajian · Walking review',detail:'jindajian-classic-motion-v1',file:'art/jindajian-classic-motion-v1/jindajian-walking.png'}
,
   {id:'malin',name:'Ma Lin · Walking review',detail:'malin-classic-motion-v1',file:'art/malin-classic-motion-v1/malin-walking.png'}
,
   {id:'tongmeng',name:'Tong Meng · Walking review',detail:'tongmeng-classic-motion-v1',file:'art/tongmeng-classic-motion-v1/tongmeng-walking.png'}
,
   {id:'mengkang',name:'Meng Kang · Walking review',detail:'mengkang-classic-motion-v1',file:'art/mengkang-classic-motion-v1/mengkang-walking.png'}
,
   {id:'taozongwang',name:'Tao Zongwang · Walking review',detail:'taozongwang-classic-motion-v1',file:'art/taozongwang-classic-motion-v1/taozongwang-walking.png'}
,
   {id:'songqing',name:'Song Qing · Walking review',detail:'songqing-classic-motion-v1',file:'art/songqing-classic-motion-v1/songqing-walking.png'}
,
   {id:'yuehe',name:'Yue He · Walking review',detail:'yuehe-classic-motion-v1',file:'art/yuehe-classic-motion-v1/yuehe-walking.png'}
,
   {id:'gongwang',name:'Gong Wang · Walking review',detail:'gongwang-classic-motion-v1',file:'art/gongwang-classic-motion-v1/gongwang-walking.png'}
,
   {id:'dingdesun',name:'Ding Desun · Walking review',detail:'dingdesun-classic-motion-v1',file:'art/dingdesun-classic-motion-v1/dingdesun-walking.png'}
,
   {id:'muchun',name:'Mu Chun · Walking review',detail:'muchun-classic-motion-v1',file:'art/muchun-classic-motion-v1/muchun-walking.png'}
,
   {id:'caozheng',name:'Cao Zheng · Walking review',detail:'caozheng-classic-motion-v1',file:'art/caozheng-classic-motion-v1/caozheng-walking.png'}
,
   {id:'songwan',name:'Song Wan · Walking review',detail:'songwan-classic-motion-v1',file:'art/songwan-classic-motion-v1/songwan-walking.png'}
,
   {id:'duqian',name:'Du Qian · Walking review',detail:'duqian-classic-motion-v1',file:'art/duqian-classic-motion-v1/duqian-walking.png'}
,
   {id:'houjian',name:'Hou Jian · Walking review',detail:'houjian-classic-motion-v1',file:'art/houjian-classic-motion-v1/houjian-walking.png'}
,
   {id:'chenda',name:'Chen Da · Walking review',detail:'chenda-classic-motion-v1',file:'art/chenda-classic-motion-v1/chenda-walking.png'}
,
   {id:'tongwei',name:'Tong Wei · Walking review',detail:'tongwei-classic-motion-v1',file:'art/tongwei-classic-motion-v1/tongwei-walking.png'}
,
   {id:'yangchun',name:'Yang Chun · Walking review',detail:'yangchun-classic-motion-v1',file:'art/yangchun-classic-motion-v1/yangchun-walking.png'}
,
   {id:'zhengtianshou',name:'Zheng Tianshou · Walking review',detail:'zhengtianshou-classic-motion-v1',file:'art/zhengtianshou-classic-motion-v1/zhengtianshou-walking.png'}
,
   {id:'xueyong',name:'Xue Yong · Walking review',detail:'xueyong-classic-motion-v1',file:'art/xueyong-classic-motion-v1/xueyong-walking.png'}
,
   {id:'shien',name:'Shi En · Walking review',detail:'shien-classic-motion-v1',file:'art/shien-classic-motion-v1/shien-walking.png'}
,
   {id:'lizhong',name:'Li Zhong · Walking review',detail:'lizhong-classic-motion-v1',file:'art/lizhong-classic-motion-v1/lizhong-walking.png'}
,
   {id:'zhoutong',name:'Zhou Tong · Walking review',detail:'zhoutong-classic-motion-v1',file:'art/zhoutong-classic-motion-v1/zhoutong-walking.png'}
,
{"id": "zhangqing2", "name": "Zhang Qing \u00b7 Standing review", "detail": "zhangqing2-classic-v1", "file": "art/zhangqing2-classic-v1/zhangqing2-review-sheet.png", "standing": true}
,
{"id": "sunerniang", "name": "Sun Erniang \u00b7 Standing review", "detail": "sunerniang-classic-v1", "file": "art/sunerniang-classic-v1/sunerniang-review-sheet.png", "standing": true}
,
{"id": "wangdingliu", "name": "Wang Dingliu \u00b7 Standing review", "detail": "wangdingliu-classic-v1", "file": "art/wangdingliu-classic-v1/wangdingliu-review-sheet.png", "standing": true}
,
{"id": "yubaosi", "name": "Yu Baosi \u00b7 Standing review", "detail": "yubaosi-classic-v1", "file": "art/yubaosi-classic-v1/yubaosi-review-sheet.png", "standing": true}
,
{"id": "duanjingzhu", "name": "Duan Jingzhu \u00b7 Standing review", "detail": "duanjingzhu-classic-v1", "file": "art/duanjingzhu-classic-v1/duanjingzhu-review-sheet.png", "standing": true}
,
{"id": "qiongying", "name": "Qiongying \u00b7 Standing review", "detail": "qiongying-classic-v1", "file": "art/qiongying-classic-v1/qiongying-review-sheet.png", "standing": true}
  ];
  const selector=document.getElementById('preview-character');
  selector.replaceChildren(...catalog.map(c=>new Option(c.name,c.id)),new Option('Animation batch · Chao Gai / Li Kui / Yang Zhi / Wu Yong','batch'),new Option('Next four · Lu Junyi / Gongsun Sheng / Hua Rong / Shi Jin','nextbatch'),new Option('Ten approved characters · Walking reviews','tenbatch'),new Option('Lei Heng batch · Walking reviews','newtenbatch'),new Option('Next 20 · Revised tones and proportions','nexttwenty'),new Option('Pei Xuan batch · Walking reviews','peixuantwenty'),new Option('Tong Wei batch · Walking, consistency revisions in progress','tongweitwenty'),new Option('Tang Long batch · 6/20 standing designs','tanglongtwenty'),new Option('All characters together','all'));
  const groups={tanglongtwenty:["zhangqing2", "sunerniang", "wangdingliu", "yubaosi", "duanjingzhu", "qiongying"],tongweitwenty:["tongwei", "tongmeng", "mengkang", "houjian", "chenda", "yangchun", "zhengtianshou", "taozongwang", "songqing", "yuehe", "gongwang", "dingdesun", "muchun", "caozheng", "songwan", "duqian", "xueyong", "shien", "lizhong", "zhoutong"],peixuantwenty:["peixuan", "oupeng", "dengfei", "yanshun", "yanglin", "lingzhen", "jiangjing", "lufang", "guosheng", "andaoquan", "huangfuduan", "wangying", "baoxu", "fanrui", "kongming", "kongliang", "xiangchong", "ligun", "jindajian", "malin"],nexttwenty:["huyanzhuo", "liying", "dongping", "zhangqing", "xuning", "suochao", "muhong", "zhangheng", "xiezhen", "xiebao", "zhuwu", "huangxin", "sunli", "xuanzan", "haosiwen", "hantao", "pengqi", "shantinggui", "weidingguo", "xiaorang"],newtenbatch:["leiheng", "chaijin", "zhangshun", "lijun", "shixiu", "yangxiong", "shiqian", "husanniang", "qinming", "guansheng"],batch:['chaogai','likui','yangzhi','wuyong'],nextbatch:['lujunyi','gongsunsheng','huarong','shijin'],tenbatch:["daizong", "yanqing", "wangjin", "hongxin", "liutang", "ruanxiaoer", "ruanxiaowu", "ruanxiaoqi", "baisheng", "zhutong"]};
  const grouped=()=>selection==='all'||!!groups[selection];
  const selectedEntries=()=>selection==='all'?catalog:groups[selection]?groups[selection].map(id=>catalog.find(c=>c.id===id)):catalog.filter(c=>c.id===selection);
  const isStanding=()=>selectedEntries().every(c=>c.standing);
  const lacksRight=()=>selectedEntries().some(c=>c.standing);
  const sheets=new Map(await Promise.all(catalog.map(async entry=>{
   const img=new Image();img.src=entry.file||'assets/sprites/'+entry.id+'.png';await img.decode();
   const cv=WM.util.makeCanvas(img.width,img.height);cv.getContext('2d').drawImage(img,0,0);
   Object.assign(cv,{artScale:8,isOverride:true,cw:24,ch:32,spriteId:entry.id});return [entry.id,cv];
  })));
  WM.boot();WM.S.newGame();WM.S.initChar('luda',20);WM.state.party=['luda'];WM.state.leader='luda';WM.state.opts.music=0;WM.state.opts.sfx=0;
  let selection=document.body.dataset.character||'luda',mapId=['all','tenbatch','newtenbatch','nexttwenty','peixuantwenty','tongweitwenty','tanglongtwenty'].includes(selection)?'liangshan':'zhugui_in',facing='down',paused=false,elapsed=0,phase=0,reference,origin,walkers=[],offset={x:0,y:0};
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
    const x=origin.x+(grouped()?-8+(i%columns-(inRow-1)/2)*(selection==='all'&&entries.length>96?17:selection==='all'&&entries.length>84?19:selection==='all'&&entries.length>64?22:selection==='all'&&entries.length>40?24:29):20),y=origin.y-(selection==='all'&&entries.length>96?12:0)+(grouped()?(row-(rowCount-1)/2)*(selection==='all'&&entries.length>96?26:selection==='all'&&entries.length>64?28:selection==='all'&&entries.length>40?32:36):0);walkers.push({actor,id:entry.id,x,y,standing:!!entry.standing});
    if(actor!==p)WM.field.actors.push(actor);
   });
   if(!grouped()){reference=Object.create(p);reference.isPlayer=false;reference.x=origin.x-20;reference.y=origin.y;reference.sheet=()=>sheets.get(isStanding()?'songjiang':selection);WM.field.actors.push(reference);}
   const detail=document.getElementById('detail-link');detail.hidden=grouped();
   if(!grouped())detail.href='art/'+entries[0].detail+'/compare.html';
   document.getElementById('preview-help').textContent=grouped()
    ?(selection==='all'?entries.length+' characters. Select an individual for a closer comparison.':'Left to right, top row first: '+entries.map(c=>c.name.split(' · ')[0]).join(' · '))+(entries.some(c=>c.standing)?' — Standing entries have front, left and back views only.':' — All characters walk in four directions. Arrow keys move the group.')
    :isStanding()?'Left: Song Jiang Classic reference · Right: standing candidate. Front, left and back only; walking follows design approval.':'Left: standing reference · Right: walking · Arrow keys move the walking sprite.';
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
