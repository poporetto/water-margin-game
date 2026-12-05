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
   {id:'wusong-traveler',name:'Wu Song · Before the disguise',detail:'character-proportions-v1'},
   {id:'wusong',name:'Wu Song · Pilgrim',detail:'character-proportions-v1'},
   {id:'likui',name:'Li Kui · Walking review',detail:'likui-classic-motion-v3',file:'art/likui-classic-motion-v3/likui-walking.png'},
   {id:'chaogai',name:'Chao Gai · Walking review',detail:'chaogai-classic-motion-v3',file:'art/chaogai-classic-motion-v3/chaogai-walking.png'},
   {id:'yangzhi',name:'Yang Zhi · Walking review',detail:'yangzhi-classic-motion-v2',file:'art/yangzhi-classic-motion-v2/yangzhi-walking.png'},
   {id:'wuyong',name:'Wu Yong · Walking review',detail:'wuyong-classic-motion-v2',file:'art/wuyong-classic-motion-v2/wuyong-walking.png'},
   {id:'lujunyi',name:'Lu Junyi · Walking review',detail:'lujunyi-classic-motion-v1',file:'art/lujunyi-classic-motion-v1/lujunyi-walking.png'},
   {id:'gongsunsheng',name:'Gongsun Sheng · Walking review',detail:'gongsunsheng-classic-motion-v1',file:'art/gongsunsheng-classic-motion-v1/gongsunsheng-walking.png'},
   {id:'huarong',name:'Hua Rong · Walking review',detail:'huarong-classic-motion-v1',file:'art/huarong-classic-motion-v1/huarong-walking.png'},
   {id:'shijin',name:'Shi Jin · Walking review',detail:'shijin-classic-motion-v1',file:'art/shijin-classic-motion-v1/shijin-walking.png'},
   {id:'daizong',name:'Dai Zong',detail:'daizong-classic-motion-v4',passing:true},
   {id:'yanqing',name:'Yan Qing · Walking review',detail:'yanqing-classic-motion-v2',file:'art/yanqing-classic-motion-v2/yanqing-walking.png'},
   {id:'wangjin',name:'Wang Jin',detail:'wangjin-classic-motion-v3',passing:true},
   {id:'hongxin',name:'Hong Xin · Walking review',detail:'hongxin-classic-motion-v1',file:'art/hongxin-classic-motion-v1/hongxin-walking.png'},
   {id:'liutang',name:'Liu Tang · Walking review',detail:'liutang-classic-motion-v2',file:'art/liutang-classic-motion-v2/liutang-walking.png'},
   {id:'ruanxiaoer',name:'Ruan Xiao’er',detail:'ruanxiaoer-classic-motion-v2'},
   {id:'ruanxiaowu',name:'Ruan Xiaowu',detail:'ruanxiaowu-classic-motion-v2'},
   {id:'ruanxiaoqi',name:'Ruan Xiaoqi',detail:'ruanxiaoqi-classic-motion-v2'},
   {id:'baisheng',name:'Bai Sheng · Walking review',detail:'baisheng-classic-motion-v2',file:'art/baisheng-classic-motion-v2/baisheng-walking.png'},
   {id:'zhutong',name:'Zhu Tong · Walking review',detail:'zhutong-classic-motion-v2',file:'art/zhutong-classic-motion-v2/zhutong-walking.png'},
   {id:'leiheng',name:'Lei Heng · Walking review',detail:'leiheng-classic-motion-v2',file:'art/leiheng-classic-motion-v2/leiheng-walking.png'},
   {id:'chaijin',name:'Chai Jin',detail:'character-proportions-v1'},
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
   {id:'xiangchong',name:'Xiang Chong · Walking review',detail:'xiangchong-classic-motion-v1',file:'art/classic-walking-tone-refinement-v1/xiangchong-walking.png',compare:'art/classic-walking-tone-refinement-v1/compare.html#xiangchong'}
,
   {id:'ligun',name:'Li Gun · Walking review',detail:'ligun-classic-motion-v1',file:'art/ligun-classic-motion-v1/ligun-walking.png'}
,
   {id:'jindajian',name:'Jin Dajian · Walking review',detail:'jindajian-classic-motion-v1',file:'art/jindajian-classic-motion-v1/jindajian-walking.png'}
,
   {id:'malin',name:'Ma Lin · Walking review',detail:'malin-classic-motion-v1',file:'art/malin-classic-motion-v1/malin-walking.png'}
,
   {id:'tongmeng',name:'Tong Meng · Consistency revision',detail:'tongmeng-classic-motion-v2',file:'art/classic-walking-tone-refinement-v1/tongmeng-walking.png',compare:'art/classic-walking-tone-refinement-v1/compare.html#tongmeng'}
,
   {id:'mengkang',name:'Meng Kang · Walking review',detail:'mengkang-classic-motion-v1',file:'art/mengkang-classic-motion-v1/mengkang-walking.png'}
,
   {id:'taozongwang',name:'Tao Zongwang · Consistency revision',detail:'taozongwang-classic-motion-v2',file:'art/classic-walking-tone-refinement-v1/taozongwang-walking.png',compare:'art/classic-walking-tone-refinement-v1/compare.html#taozongwang'}
,
   {id:'songqing',name:'Song Qing · Consistency revision',detail:'songqing-classic-motion-v2',file:'art/songqing-classic-motion-v2/songqing-walking.png'}
,
   {id:'yuehe',name:'Yue He · Walking review',detail:'yuehe-classic-motion-v1',file:'art/yuehe-classic-motion-v1/yuehe-walking.png'}
,
   {id:'gongwang',name:'Gong Wang · Consistency revision',detail:'gongwang-classic-motion-v2',file:'art/gongwang-classic-motion-v2/gongwang-walking.png'}
,
   {id:'dingdesun',name:'Ding Desun · Walking review',detail:'dingdesun-classic-motion-v1',file:'art/dingdesun-classic-motion-v1/dingdesun-walking.png'}
,
   {id:'muchun',name:'Mu Chun · Walking review',detail:'muchun-classic-motion-v1',file:'art/classic-walking-tone-refinement-v1/muchun-walking.png',compare:'art/classic-walking-tone-refinement-v1/compare.html#muchun'}
,
   {id:'caozheng',name:'Cao Zheng · Walking review',detail:'caozheng-classic-motion-v1',file:'art/caozheng-classic-motion-v1/caozheng-walking.png'}
,
   {id:'songwan',name:'Song Wan · Consistency revision',detail:'songwan-classic-motion-v2',file:'art/songwan-classic-motion-v2/songwan-walking.png'}
,
   {id:'duqian',name:'Du Qian · Consistency revision',detail:'duqian-classic-motion-v2',file:'art/duqian-classic-motion-v2/duqian-walking.png'}
,
   {id:'houjian',name:'Hou Jian · Consistency revision',detail:'houjian-classic-motion-v2',file:'art/houjian-classic-motion-v2/houjian-walking.png'}
,
   {id:'chenda',name:'Chen Da · Consistency revision',detail:'chenda-classic-motion-v2',file:'art/chenda-classic-motion-v2/chenda-walking.png'}
,
   {id:'tongwei',name:'Tong Wei · Consistency revision',detail:'tongwei-classic-motion-v2',file:'art/tongwei-classic-motion-v2/tongwei-walking.png'}
,
   {id:'yangchun',name:'Yang Chun · Consistency revision',detail:'yangchun-classic-motion-v2',file:'art/yangchun-classic-motion-v2/yangchun-walking.png'}
,
   {id:'zhengtianshou',name:'Zheng Tianshou · Walking review',detail:'zhengtianshou-classic-motion-v1',file:'art/zhengtianshou-classic-motion-v1/zhengtianshou-walking.png'}
,
   {id:'xueyong',name:'Xue Yong · Consistency revision',detail:'xueyong-classic-motion-v2',file:'art/xueyong-classic-motion-v2/xueyong-walking.png'}
,
   {id:'shien',name:'Shi En · Walking review',detail:'shien-classic-motion-v1',file:'art/shien-classic-motion-v1/shien-walking.png'}
,
   {id:'lizhong',name:'Li Zhong · Walking review',detail:'lizhong-classic-motion-v1',file:'art/lizhong-classic-motion-v1/lizhong-walking.png'}
,
   {id:'zhoutong',name:'Zhou Tong · Walking review',detail:'zhoutong-classic-motion-v1',file:'art/zhoutong-classic-motion-v1/zhoutong-walking.png'}
,
   {id:"tanglong",name:"Tang Long \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/tanglong",file:"art/classic-final-field-sprites-v1/candidates/tanglong/tanglong-walking.png"}
,
   {id:"duxing",name:"Du Xing \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/duxing",file:"art/classic-final-field-sprites-v1/candidates/duxing/duxing-walking.png"}
,
   {id:"zouyuan",name:"Zou Yuan \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/zouyuan",file:"art/classic-final-field-sprites-v1/candidates/zouyuan/zouyuan-walking.png"}
,
   {id:"jiaoting",name:"Jiao Ting \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/jiaoting",file:"art/classic-final-field-sprites-v1/candidates/jiaoting/jiaoting-walking.png"}
,
   {id:"shiyong",name:"Shi Yong \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/shiyong",file:"art/classic-final-field-sprites-v1/candidates/shiyong/shiyong-walking.png"}
,
   {id:"sunxin",name:"Sun Xin \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/sunxin",file:"art/classic-final-field-sprites-v1/candidates/sunxin/sunxin-walking.png"}
,
   {id:"gudasao",name:"Gu Dasao \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/gudasao",file:"art/classic-final-field-sprites-v1/candidates/gudasao/gudasao-walking.png"}
,
   {id:"zhangqing2",name:"Zhang Qing \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/zhangqing2",file:"art/classic-final-field-sprites-v1/candidates/zhangqing2/zhangqing2-walking.png"}
,
   {id:"sunerniang",name:"Sun Erniang \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/sunerniang",file:"art/classic-final-field-sprites-v1/candidates/sunerniang/sunerniang-walking.png"}
,
   {id:"wangdingliu",name:"Wang Dingliu \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/wangdingliu",file:"art/classic-final-field-sprites-v1/candidates/wangdingliu/wangdingliu-walking.png"}
,
   {id:"yubaosi",name:"Yu Baosi \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/yubaosi",file:"art/classic-final-field-sprites-v1/candidates/yubaosi/yubaosi-walking.png"}
,
   {id:"duanjingzhu",name:"Duan Jingzhu \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/duanjingzhu",file:"art/classic-final-field-sprites-v1/candidates/duanjingzhu/duanjingzhu-walking.png"}
,
   {id:"qiongying",name:"Qiongying \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/qiongying",file:"art/classic-final-field-sprites-v1/candidates/qiongying/qiongying-walking.png"}
,
   {id:"zourun",name:"Zou Run \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/zourun",file:"art/classic-final-field-sprites-v1/candidates/zourun/zourun-walking.png"}
,
   {id:"zhugui",name:"Zhu Gui \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/zhugui",file:"art/classic-final-field-sprites-v1/candidates/zhugui/zhugui-walking.png"}
,
   {id:"zhufu",name:"Zhu Fu \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/zhufu",file:"art/classic-final-field-sprites-v1/candidates/zhufu/zhufu-walking.png"}
,
   {id:"caifu",name:"Cai Fu \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/caifu",file:"art/classic-final-field-sprites-v1/candidates/caifu/caifu-walking.png"}
,
   {id:"liyun",name:"Li Yun \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/liyun",file:"art/classic-final-field-sprites-v1/candidates/liyun/liyun-walking.png"}
,
   {id:"caiqing",name:"Cai Qing \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/caiqing",file:"art/classic-final-field-sprites-v1/candidates/caiqing/caiqing-walking.png"}
,
   {id:"lili",name:"Li Li \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/lili",file:"art/classic-final-field-sprites-v1/candidates/lili/lili-walking.png"}
,
   {id:"npc-abbot",name:"Abbot of Shangqing · Walking review",detail:"npc-abbot-classic-motion-v1",file:"art/npc-abbot-classic-motion-v1/npc-abbot-walking.png"}
,
   {id:"npc-wangmother",name:"Wang Jin's Mother · Walking review",detail:"npc-wangmother-classic-motion-v1",file:"art/npc-wangmother-classic-motion-v1/npc-wangmother-walking.png"}
,
   {id:"npc-shitaigong",name:"Shi Taigong · Walking review",detail:"npc-shitaigong-classic-motion-v1",file:"art/npc-shitaigong-classic-motion-v1/npc-shitaigong-walking.png"}
,
   {id:"npc-wangsi",name:"Wang Si · Walking review",detail:"npc-wangsi-classic-motion-v1",file:"art/npc-wangsi-classic-motion-v1/npc-wangsi-walking.png"}
,
   {id:"npc-daoistA",name:"Daoist · Walking review",detail:"npc-daoistA-classic-motion-v2",file:"art/npc-daoistA-classic-motion-v2/npc-daoistA-walking.png"}
,
   {id:"npc-liji",name:"Li Ji the Hunter · Walking review",detail:"npc-liji-classic-motion-v1",file:"art/npc-liji-classic-motion-v1/npc-liji-walking.png"}
,
   {id:"npc-oldjin",name:"Old Jin · Walking review",detail:"npc-oldjin-classic-motion-v1",file:"art/npc-oldjin-classic-motion-v1/npc-oldjin-walking.png"}
,
   {id:"npc-cuilian",name:"Jin Cuilian · Walking review",detail:"npc-cuilian-classic-motion-v1",file:"art/npc-cuilian-classic-motion-v1/npc-cuilian-walking.png"}
,
   {id:"npc-zhengtu",name:"Zheng the Butcher · Standing review",detail:"npc-zhengtu-classic-v1",file:"art/npc-zhengtu-classic-v1/zhengtu-review-sheet.png",standing:true}
,
   {id:"npc-workman",name:"Workman · Walking review",detail:"npc-workman-classic-motion-v1",file:"art/npc-workman-classic-motion-v1/npc-workman-walking.png"}
,
   {id:"npc-hongguard",name:"Escort · Standing review",detail:"npc-hongguard-classic-v1",file:"art/npc-hongguard-classic-v1/npc-hongguard-review-sheet.png",standing:true}
,
   {id:"npc-daoistElder",name:"Elder Daoist · Standing review",detail:"npc-daoistElder-classic-v1",file:"art/npc-daoistElder-classic-v1/npc-daoistElder-review-sheet.png",standing:true}
,
   {id:"npc-oxboy_boy",name:"Herd-Boy · Standing review",detail:"npc-oxboy_boy-classic-v1",file:"art/npc-oxboy_boy-classic-v1/npc-oxboy_boy-review-sheet.png",standing:true}
,
   {id:"npc-gaoqiu",name:"Gao Qiu · Walking review",detail:"npc-gaoqiu-classic-motion-v1",file:"art/npc-gaoqiu-classic-motion-v1/npc-gaoqiu-walking.png"}
,
   {id:"npc-dutyA",name:"Duty Officer · Walking review",detail:"npc-dutyA-classic-motion-v1",file:"art/npc-dutyA-classic-motion-v1/npc-dutyA-walking.png"}
,
   {id:"npc-gaoofficer",name:"Guard Officer · Walking review",detail:"npc-gaoofficer-classic-motion-v1",file:"art/npc-gaoofficer-classic-motion-v1/npc-gaoofficer-walking.png"}
,
   {id:"npc-zhangservant",name:"Servant Zhang · Standing review",detail:"npc-zhangservant-classic-v1",file:"art/npc-zhangservant-classic-v1/npc-zhangservant-review-sheet.png",standing:true}
,
   {id:"npc-innwaiter",name:"Inn Boy · Walking review",detail:"npc-innwaiter-classic-motion-v1",file:"art/npc-innwaiter-classic-motion-v1/npc-innwaiter-walking.png"}
,
   {id:"npc-zhaoyuanwai",name:"Squire Zhao · Walking review",detail:"npc-zhaoyuanwai-classic-motion-v1",file:"art/npc-zhaoyuanwai-classic-motion-v1/npc-zhaoyuanwai-walking.png"}
,
   {id:"npc-zhizhen",name:"Abbot Zhizhen · Walking review",detail:"npc-zhizhen-classic-motion-v1",file:"art/npc-zhizhen-classic-motion-v1/npc-zhizhen-walking.png"}
,
   {id:"npc-wutaimonk",name:"Monk of Wutai · Walking review",detail:"npc-wutaimonk-classic-motion-v1",file:"art/npc-wutaimonk-classic-motion-v1/npc-wutaimonk-walking.png"}
,
   {id:"npc-peddler",name:"Wine Peddler · Walking review",detail:"npc-peddler-classic-motion-v1",file:"art/npc-peddler-classic-motion-v1/npc-peddler-walking.png"}
,
   {id:"npc-liutaigong",name:"Liu Taigong · Walking review",detail:"npc-liutaigong-classic-motion-v1",file:"art/classic-walking-tone-refinement-v1/npc-liutaigong-walking.png",compare:'art/classic-walking-tone-refinement-v1/compare.html#npc-liutaigong'}
,
   {id:"npc-oldmonk",name:"Old Monk · Standing review",detail:"npc-oldmonk-classic-v1",file:"art/npc-oldmonk-classic-v1/oldmonk-review-sheet.png",standing:true}
,
   {id:"npc-cuidaocheng",name:"Cui Daocheng · Walking review",detail:"npc-cuidaocheng-classic-motion-v1",file:"art/npc-cuidaocheng-classic-motion-v1/npc-cuidaocheng-walking.png"}
,
   {id:"npc-qiuxiaoyi",name:"Qiu Xiaoyi · Walking review",detail:"npc-qiuxiaoyi-classic-motion-v1",file:"art/classic-walking-tone-refinement-v1/npc-qiuxiaoyi-walking.png",compare:'art/classic-walking-tone-refinement-v1/compare.html#npc-qiuxiaoyi'}
,
   {id:"npc-zhiqing",name:"Abbot Zhiqing · Standing review",detail:"npc-zhiqing-classic-v1",file:"art/npc-zhiqing-classic-v1/zhiqing-review-sheet.png",standing:true}
,
   {id:"npc-zhangsan",name:"Zhang San · Walking review",detail:"npc-zhangsan-classic-motion-v1",file:"art/npc-zhangsan-classic-motion-v1/npc-zhangsan-walking.png"}
,
   {id:"npc-lisi",name:"Li Si · Walking review",detail:"npc-lisi-classic-motion-v1",file:"art/npc-lisi-classic-motion-v1/npc-lisi-walking.png"}
,
   {id:"npc-jiner",name:"Jin'er · Standing review",detail:"npc-jiner-classic-v1",file:"art/npc-jiner-classic-v1/jiner-review-sheet.png",standing:true}
,
   {id:"npc-gaoyanei",name:"Gao Yanei · Walking review",detail:"npc-gaoyanei-classic-motion-v1",file:"art/npc-gaoyanei-classic-motion-v1/npc-gaoyanei-walking.png"}
,
   {id:"npc-linwife",name:"Lady Zhang · Walking review",detail:"npc-linwife-classic-motion-v1",file:"art/npc-linwife-classic-motion-v1/npc-linwife-walking.png"}
,
   {id:"npc-zhangjiaotou",name:"Instructor Zhang · Walking review",detail:"npc-zhangjiaotou-classic-motion-v1",file:"art/classic-walking-tone-refinement-v1/npc-zhangjiaotou-walking.png",compare:'art/classic-walking-tone-refinement-v1/compare.html#npc-zhangjiaotou'}
,
   {id:"npc-luqian",name:"Lu Qian · Walking review",detail:"npc-luqian-classic-motion-v1",file:"art/classic-walking-tone-refinement-v1/npc-luqian-walking.png",compare:'art/classic-walking-tone-refinement-v1/compare.html#npc-luqian'}
,
   {id:"npc-fuan",name:"Fu An · Standing review",detail:"npc-fuan-classic-v1",file:"art/npc-fuan-classic-v1/fuan-review-sheet.png",standing:true}
,
   {id:"npc-swordseller",name:"Sword Seller · Standing review",detail:"npc-swordseller-classic-v1",file:"art/npc-swordseller-classic-v1/swordseller-review-sheet.png",standing:true}
,
   {id:"npc-dongchao",name:"Dong Chao · Standing review",detail:"npc-dongchao-classic-v1",file:"art/npc-dongchao-classic-v1/dongchao-review-sheet.png",standing:true}
,
   {id:"npc-xueba",name:"Xue Ba · Walking review",detail:"npc-xueba-classic-motion-v1",file:"art/npc-xueba-classic-motion-v1/npc-xueba-walking.png"}
,
   {id:"npc-hongjiaotou",name:"Instructor Hong · Walking review",detail:"npc-hongjiaotou-classic-motion-v1",file:"art/npc-hongjiaotou-classic-motion-v1/npc-hongjiaotou-walking.png"}
,
   {id:"npc-warden",name:"Camp Warden · Standing review",detail:"npc-warden-classic-v1",file:"art/npc-warden-classic-v1/warden-review-sheet.png",standing:true}
   ,
   {id:"npc-lixiaoer",name:"Li Xiaoer \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-lixiaoer",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-lixiaoer/npc-lixiaoer-walking.png"}
   ,
   {id:"npc-lixiaoerwife",name:"Li Xiaoer's Wife · Standing review",detail:"npc-lixiaoerwife-classic-v1",file:"art/npc-lixiaoerwife-classic-v1/lixiaoerwife-review-sheet.png",standing:true}
   ,
   {id:"npc-overseer",name:"Overseer of the Depot · Standing review",detail:"npc-overseer-classic-v1",file:"art/npc-overseer-classic-v1/overseer-review-sheet.png",standing:true}
   ,
   {id:"npc-oldsoldier",name:"Old Soldier · Standing review",detail:"npc-oldsoldier-classic-v1",file:"art/npc-oldsoldier-classic-v1/oldsoldier-review-sheet.png",standing:true}
   ,
   {id:"npc-wanglun",name:"Wang Lun \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-wanglun",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-wanglun/npc-wanglun-walking.png"}
   ,
   {id:"npc-gaoofficer2",name:"Officer of the Residence \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-gaoofficer2",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-gaoofficer2/npc-gaoofficer2-walking.png"}
   ,
   {id:"npc-niuer",name:"Niu Er \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-niuer",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-niuer/npc-niuer-walking.png"}
   ,
   {id:"npc-zhoujin",name:"Zhou Jin \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-zhoujin",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-zhoujin/npc-zhoujin-walking.png"}
   ,
   {id:"npc-liangzhongshu",name:"Liang Zhongshu \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-liangzhongshu",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-liangzhongshu/npc-liangzhongshu-walking.png"}
   ,
   {id:"npc-kfinnkeep",name:"Innkeeper · Standing review",detail:"npc-kfinnkeep-classic-v1",file:"art/npc-kfinnkeep-classic-v1/kfinnkeep-review-sheet.png",standing:true}
   ,
   {id:"npc-hetao",name:"He Tao \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-hetao",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-hetao/npc-hetao-walking.png"}
   ,
   {id:"npc-laoduguan",name:"Old Steward \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-laoduguan",file:"art/classic-walking-tone-refinement-v1/npc-laoduguan-walking.png",compare:'art/classic-walking-tone-refinement-v1/compare.html#npc-laoduguan'}
   ,
   {id:"npc-denglong",name:"Deng Long · Standing review",detail:"npc-denglong-classic-v1",file:"art/npc-denglong-classic-v1/denglong-review-sheet.png",standing:true}
   ,
   {id:"npc-huangan",name:"Huang An \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-huangan",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-huangan/npc-huangan-walking.png"}
   ,
   {id:"npc-erlongguard",name:"Gate Guard · Standing review",detail:"npc-erlongguard-classic-v1",file:"art/npc-erlongguard-classic-v1/erlongguard-review-sheet.png",standing:true}
   ,
   {id:"npc-yanpoxi",name:"Yan Poxi \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-yanpoxi",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-yanpoxi/npc-yanpoxi-walking.png"}
   ,
   {id:"npc-chaoservant",name:"Chao Gai's Servant · Standing review",detail:"npc-chaoservant-classic-v1",file:"art/npc-chaoservant-classic-v1/chaoservant-review-sheet.png",standing:true}
   ,
   {id:"npc-yanpo",name:"Old Mother Yan \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-yanpo",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-yanpo/npc-yanpo-walking.png"}
   ,
   {id:"npc-tangniuer",name:"Tang Niu'er \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-tangniuer",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-tangniuer/npc-tangniuer-walking.png"}
   ,
   {id:"npc-songtaigong",name:"Song Taigong · Standing review",detail:"npc-songtaigong-classic-v1",file:"art/npc-songtaigong-classic-v1/songtaigong-review-sheet.png",standing:true}
   ,
   {id:"npc-oldwang",name:"Old Wang the Soup-Seller · Standing review",detail:"npc-oldwang-classic-v1",file:"art/npc-oldwang-classic-v1/oldwang-review-sheet.png",standing:true}
   ,
   {id:"npc-wudalang",name:"Wu Dalang \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-wudalang",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-wudalang/npc-wudalang-walking.png"}
   ,
   {id:"npc-panjinlian",name:"Pan Jinlian \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-panjinlian",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-panjinlian/npc-panjinlian-walking.png"}
   ,
   {id:"npc-wangpo",name:"Granny Wang \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-wangpo",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-wangpo/npc-wangpo-walking.png"}
   ,
   {id:"npc-ximenqing",name:"Ximen Qing \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-ximenqing",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-ximenqing/npc-ximenqing-walking.png"}
   ,
   {id:"npc-yunge",name:"Yun Ge \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-yunge",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-yunge/npc-yunge-walking.png"}
   ,
   {id:"npc-hejiu",name:"He Jiu \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-hejiu",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-hejiu/npc-hejiu-walking.png"}
   ,
   {id:"npc-yangguofficial",name:"Magistrate of Yanggu · Standing review",detail:"npc-yangguofficial-classic-v1",file:"art/npc-yangguofficial-classic-v1/yangguofficial-review-sheet.png",standing:true}
   ,
   {id:"npc-shienfather",name:"Old Warden Shi · Standing review",detail:"npc-shienfather-classic-v1",file:"art/npc-shienfather-classic-v1/shienfather-review-sheet.png",standing:true}
   ,
   {id:"npc-tigerhunter",name:"Hunter in a Tiger Skin \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-tigerhunter",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-tigerhunter/npc-tigerhunter-walking.png"}
   ,
   {id:"npc-jiangmenshen",name:"Jiang the Door God \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-jiangmenshen",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-jiangmenshen/npc-jiangmenshen-walking.png"}
   ,
   {id:"npc-zhangdujian",name:"Commander Zhang · Standing review",detail:"npc-zhangdujian-classic-v1",file:"art/npc-zhangdujian-classic-v1/zhangdujian-review-sheet.png",standing:true}
   ,
   {id:"npc-zhangtuanlian",name:"Militia Captain Zhang · Standing review",detail:"npc-zhangtuanlian-classic-v1",file:"art/npc-zhangtuanlian-classic-v1/zhangtuanlian-review-sheet.png",standing:true}
   ,
   {id:"npc-daoistwang",name:"The Daoist of Centipede Ridge · Standing review",detail:"npc-daoistwang-classic-v1",file:"art/npc-daoistwang-classic-v1/daoistwang-review-sheet.png",standing:true}
   ,
   {id:"npc-yulan",name:"Yulan · Standing review",detail:"npc-yulan-classic-v1",file:"art/npc-yulan-classic-v1/yulan-review-sheet.png",standing:true}
   ,
   {id:"npc-tavernkeep",name:"Tavern Keeper · Standing review",detail:"npc-tavernkeep-classic-v1",file:"art/npc-tavernkeep-classic-v1/tavernkeep-review-sheet.png",standing:true}
   ,
   {id:"npc-liugao",name:"Liu Gao \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-liugao",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-liugao/npc-liugao-walking.png"}
   ,
   {id:"npc-liuwife",name:"Lady Liu \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-liuwife",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-liuwife/npc-liuwife-walking.png"}
   ,
   {id:"npc-qingzhouprefect",name:"Prefect Murong · Standing review",detail:"npc-qingzhouprefect-classic-v1",file:"art/npc-qingzhouprefect-classic-v1/qingzhouprefect-review-sheet.png",standing:true}
   ,
   {id:"npc-zhaoneng",name:"Constable Zhao \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-zhaoneng",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-zhaoneng/npc-zhaoneng-walking.png"}
   ,
   {id:"npc-escortzhang",name:"Escort Zhang Qian \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-escortzhang",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-escortzhang/npc-escortzhang-walking.png"}
   ,
   {id:"npc-mutaigong",name:"Mu Taigong · Standing review",detail:"npc-mutaigong-classic-v1",file:"art/npc-mutaigong-classic-v1/mutaigong-review-sheet.png",standing:true}
   ,
   {id:"npc-caijiu",name:"Prefect Cai Jiu · Standing review",detail:"npc-caijiu-classic-v1",file:"art/npc-caijiu-classic-v1/caijiu-review-sheet.png",standing:true}
   ,
   {id:"npc-huangwenbing",name:"Huang Wenbing \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-huangwenbing",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-huangwenbing/npc-huangwenbing-walking.png"}
   ,
   {id:"npc-jademaiden",name:"Maiden in Blue \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-jademaiden",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-jademaiden/npc-jademaiden-walking.png"}
   ,
   {id:"npc-executioner",name:"Executioner \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-executioner",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-executioner/npc-executioner-walking.png"}
   ,
   {id:"npc-xuannu",name:"Mysterious Lady of the Ninth Heaven · Standing review",detail:"npc-xuannu-classic-v1",file:"art/npc-xuannu-classic-v1/xuannu-review-sheet.png",standing:true}
   ,
   {id:"npc-likuimother",name:"Li Kui's Mother \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-likuimother",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-likuimother/npc-likuimother-walking.png"}
   ,
   {id:"npc-lida",name:"Li Da \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-lida",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-lida/npc-lida-walking.png"}
   ,
   {id:"npc-ligui",name:"Li Gui \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-ligui",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-ligui/npc-ligui-walking.png"}
   ,
   {id:"npc-squirecao",name:"Squire Cao \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-squirecao",file:"art/classic-walking-tone-refinement-v1/npc-squirecao-walking.png",compare:'art/classic-walking-tone-refinement-v1/compare.html#npc-squirecao'}
   ,
   {id:"npc-zhangbao",name:"Zhang Bao \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-zhangbao",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-zhangbao/npc-zhangbao-walking.png"}
   ,
   {id:"npc-pangong",name:"Old Pan · Standing review",detail:"npc-pangong-classic-v1",file:"art/npc-pangong-classic-v1/pangong-review-sheet.png",standing:true}
   ,
   {id:"npc-qiaoyun",name:"Pan Qiaoyun · Standing review",detail:"npc-qiaoyun-classic-v1",file:"art/npc-qiaoyun-classic-v1/qiaoyun-review-sheet.png",standing:true}
   ,
   {id:"npc-yinger",name:"Ying'er · Standing review",detail:"npc-yinger-classic-v1",file:"art/npc-yinger-classic-v1/yinger-review-sheet.png",standing:true}
   ,
   {id:"npc-peiruhai",name:"Pei Ruhai \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-peiruhai",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-peiruhai/npc-peiruhai-walking.png"}
   ,
   {id:"npc-zhongli",name:"Old Zhongli \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-zhongli",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-zhongli/npc-zhongli-walking.png"}
   ,
   {id:"npc-hudao",name:"Hu Dao \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-hudao",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-hudao/npc-hudao-walking.png"}
   ,
   {id:"npc-zhubiao",name:"Zhu Biao \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-zhubiao",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-zhubiao/npc-zhubiao-walking.png"}
   ,
   {id:"npc-luantingyu",name:"Luan Tingyu \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-luantingyu",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-luantingyu/npc-luantingyu-walking.png"}
   ,
   {id:"npc-squirezhu",name:"Squire Zhu \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-squirezhu",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-squirezhu/npc-squirezhu-walking.png"}
   ,
   {id:"npc-zhulong",name:"Zhu Long · Standing review",detail:"npc-zhulong-classic-v1",file:"art/npc-zhulong-classic-v1/zhulong-review-sheet.png",standing:true}
   ,
   {id:"npc-zhuhu",name:"Zhu Hu · Standing review",detail:"npc-zhuhu-classic-v1",file:"art/npc-zhuhu-classic-v1/zhuhu-review-sheet.png",standing:true}
   ,
   {id:"npc-hucheng",name:"Hu Cheng · Standing review",detail:"npc-hucheng-classic-v1",file:"art/npc-hucheng-classic-v1/hucheng-review-sheet.png",standing:true}
   ,
   {id:"npc-maotaigong",name:"Squire Mao \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-maotaigong",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-maotaigong/npc-maotaigong-walking.png"}
   ,
   {id:"npc-maozhong",name:"Mao Zhong \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-maozhong",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-maozhong/npc-maozhong-walking.png"}
   ,
   {id:"npc-baoji",name:"Bao Ji · Standing review",detail:"npc-baoji-classic-v1",file:"art/npc-baoji-classic-v1/baoji-review-sheet.png",standing:true}
   ,
   {id:"npc-baixiuying",name:"Bai Xiuying \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-baixiuying",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-baixiuying/npc-baixiuying-walking.png"}
   ,
   {id:"npc-baiyuqiao",name:"Bai Yuqiao · Standing review",detail:"npc-baiyuqiao-classic-v1",file:"art/npc-baiyuqiao-classic-v1/baiyuqiao-review-sheet.png",standing:true}
   ,
   {id:"npc-leimother",name:"Lei Heng's Mother \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-leimother",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-leimother/npc-leimother-walking.png"}
   ,
   {id:"npc-yintianxi",name:"Yin Tianxi \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-yintianxi",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-yintianxi/npc-yintianxi-walking.png"}
   ,
   {id:"npc-chaihuangcheng",name:"Chai Huangcheng · Standing review",detail:"npc-chaihuangcheng-classic-v1",file:"art/npc-chaihuangcheng-classic-v1/chaihuangcheng-review-sheet.png",standing:true}
   ,
   {id:"npc-luozhenren",name:"Luo Zhenren · Standing review",detail:"npc-luozhenren-classic-v1",file:"art/npc-luozhenren-classic-v1/luozhenren-review-sheet.png",standing:true}
   ,
   {id:"npc-gongsunmother",name:"Mother Gongsun · Standing review",detail:"npc-gongsunmother-classic-v1",file:"art/npc-gongsunmother-classic-v1/gongsunmother-review-sheet.png",standing:true}
   ,
   {id:"npc-linren",name:"Lin Ren \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-linren",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-linren/npc-linren-walking.png"}
   ,
   {id:"npc-cangzhouboy",name:"The Little Master \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-cangzhouboy",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-cangzhouboy/npc-cangzhouboy-walking.png"}
   ,
   {id:"npc-kongbin",name:"Kong Bin · Standing review",detail:"npc-kongbin-classic-v1",file:"art/npc-kongbin-classic-v1/kongbin-review-sheet.png",standing:true}
   ,
   {id:"npc-gaolian",name:"Gao Lian \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-gaolian",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-gaolian/npc-gaolian-walking.png"}
   ,
   {id:"npc-murong",name:"Prefect Murong · Standing review",detail:"npc-murong-classic-v1",file:"art/npc-murong-classic-v1/murong-review-sheet.png",standing:true}
   ,
   {id:"npc-xuwife",name:"Xu Ning's Wife · Standing review",detail:"npc-xuwife-classic-v1",file:"art/npc-xuwife-classic-v1/xuwife-review-sheet.png",standing:true}
   ,
   {id:"npc-heprefect",name:"Prefect He \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-heprefect",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-heprefect/npc-heprefect-walking.png"}
   ,
   {id:"npc-suyuanjing",name:"Marshal Su Yuanjing \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-suyuanjing",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-suyuanjing/npc-suyuanjing-walking.png"}
   ,
   {id:"npc-zengkui",name:"Zeng Kui \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-zengkui",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-zengkui/npc-zengkui-walking.png"}
   ,
   {id:"npc-zengtu",name:"Zeng Tu · Standing review",detail:"npc-zengtu-classic-v1",file:"art/npc-zengtu-classic-v1/zengtu-review-sheet.png",standing:true}
   ,
   {id:"npc-shiwengong",name:"Shi Wengong \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-shiwengong",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-shiwengong/npc-shiwengong-walking.png"}
   ,
   {id:"npc-fahuamonk",name:"Monk of the Fahua Temple \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-fahuamonk",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-fahuamonk/npc-fahuamonk-walking.png"}
   ,
   {id:"npc-ligu",name:"Li Gu \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-ligu",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-ligu/npc-ligu-walking.png"}
   ,
   {id:"npc-jiashi",name:"Lady Jia · Standing review",detail:"npc-jiashi-classic-v1",file:"art/npc-jiashi-classic-v1/jiashi-review-sheet.png",standing:true}
   ,
   {id:"npc-zhangwang",name:"Zhang Wang \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-zhangwang",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-zhangwang/npc-zhangwang-walking.png"}
   ,
   {id:"npc-liqiaonu",name:"Li Qiaonu · Standing review",detail:"npc-liqiaonu-classic-v1",file:"art/npc-liqiaonu-classic-v1/liqiaonu-review-sheet.png",standing:true}
   ,
   {id:"npc-wangfather",name:"Old Wang · Standing review",detail:"npc-wangfather-classic-v1",file:"art/npc-wangfather-classic-v1/wangfather-review-sheet.png",standing:true}
   ,
   {id:"npc-liruilan",name:"Li Ruilan · Standing review",detail:"npc-liruilan-classic-v1",file:"art/npc-liruilan-classic-v1/liruilan-review-sheet.png",standing:true}
   ,
   {id:"npc-chengprefect",name:"Prefect Cheng · Standing review",detail:"npc-chengprefect-classic-v1",file:"art/npc-chengprefect-classic-v1/chengprefect-review-sheet.png",standing:true}
   ,
   {id:"npc-zengnong",name:"Zeng Nong · Standing review",detail:"npc-zengnong-classic-v1",file:"art/npc-zengnong-classic-v1/zengnong-review-sheet.png",standing:true}
   ,
   {id:"npc-hexuantong",name:"He Xuantong \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-hexuantong",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-hexuantong/npc-hexuantong-walking.png"}
   ,
   {id:"npc-lishishi",name:"Li Shishi · Standing review",detail:"npc-lishishi-classic-v1",file:"art/npc-lishishi-classic-v1/lishishi-review-sheet.png",standing:true}
   ,
   {id:"npc-huizong",name:"The Emperor \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-huizong",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-huizong/npc-huizong-walking.png"}
   ,
   {id:"npc-yangjian",name:"Marshal Yang \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-yangjian",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-yangjian/npc-yangjian-walking.png"}
   ,
   {id:"npc-renyuan",name:"Ren Yuan · Standing review",detail:"npc-renyuan-classic-v1",file:"art/npc-renyuan-classic-v1/renyuan-review-sheet.png",standing:true}
   ,
   {id:"npc-villager",name:"Villager \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-villager",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-villager/npc-villager-walking.png"}
   ,
   {id:"npc-woman",name:"Village Woman \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-woman",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-woman/npc-woman-walking.png"}
   ,
   {id:"npc-chenzongshan",name:"Chen Zongshan · Standing review",detail:"npc-chenzongshan-classic-v1",file:"art/npc-chenzongshan-classic-v1/chenzongshan-review-sheet.png",standing:true}
   ,
   {id:"npc-villager2",name:"Villager \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-villager2",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-villager2/npc-villager2-walking.png"}
   ,
   {id:"npc-scholar",name:"Scholar · Standing review",detail:"npc-scholar-classic-v1",file:"art/npc-scholar-classic-v1/scholar-review-sheet.png",standing:true}
   ,
   {id:"npc-guard",name:"Guard \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-guard",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-guard/npc-guard-walking.png"}
   ,
   {id:"npc-wuyanguang",name:"Wuyan Guang · Standing review",detail:"npc-wuyanguang-classic-v1",file:"art/npc-wuyanguang-classic-v1/wuyanguang-review-sheet.png",standing:true}
   ,
   {id:"npc-farmer",name:"Farmer \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-farmer",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-farmer/npc-farmer-walking.png"}
   ,
   {id:"npc-woman2",name:"Townswoman \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-woman2",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-woman2/npc-woman2-walking.png"}
   ,
   {id:"npc-soldier",name:"Soldier \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-soldier",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-soldier/npc-soldier-walking.png"}
   ,
   {id:"npc-zhangganban",name:"Secretary Zhang · Standing review",detail:"npc-zhangganban-classic-v1",file:"art/npc-zhangganban-classic-v1/zhangganban-review-sheet.png",standing:true}
   ,
   {id:"npc-tongguan",name:"Tong Guan · Standing review",detail:"npc-tongguan-classic-v1",file:"art/npc-tongguan-classic-v1/tongguan-review-sheet.png",standing:true}
   ,
   {id:"npc-oldman",name:"Old Man \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-oldman",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-oldman/npc-oldman-walking.png"}
   ,
   {id:"npc-officer",name:"Officer \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-officer",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-officer/npc-officer-walking.png"}
   ,
   {id:"npc-official",name:"Official \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-official",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-official/npc-official-walking.png"}
   ,
   {id:"npc-liaosoldier",name:"Liao Rider · Standing review",detail:"npc-liaosoldier-classic-v1",file:"art/npc-liaosoldier-classic-v1/liaosoldier-review-sheet.png",standing:true}
   ,
   {id:"npc-qiaodaoqing",name:"Qiao Daoqing \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-qiaodaoqing",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-qiaodaoqing/npc-qiaodaoqing-walking.png"}
   ,
   {id:"npc-oldwoman",name:"Old Woman \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-oldwoman",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-oldwoman/npc-oldwoman-walking.png"}
   ,
   {id:"npc-child",name:"Child \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-child",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-child/npc-child-walking.png"}
   ,
   {id:"npc-bandit",name:"Bandit \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-bandit",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-bandit/npc-bandit-walking.png"}
   ,
   {id:"npc-rationclerk",name:"Ration Clerk · Standing review",detail:"npc-rationclerk-classic-v1",file:"art/npc-rationclerk-classic-v1/rationclerk-review-sheet.png",standing:true}
   ,
   {id:"npc-merchant",name:"Merchant \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-merchant",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-merchant/npc-merchant-walking.png"}
   ,
   {id:"npc-constable",name:"Constable \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-constable",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-constable/npc-constable-walking.png"}
   ,
   {id:"npc-servant",name:"Servant \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-servant",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-servant/npc-servant-walking.png"}
   ,
   {id:"npc-tianhu",name:"Tian Hu · Standing review",detail:"npc-tianhu-classic-v1",file:"art/npc-tianhu-classic-v1/tianhu-review-sheet.png",standing:true}
   ,
   {id:"npc-shopkeep",name:"Shopkeeper · Standing review",detail:"npc-shopkeep-classic-v1",file:"art/npc-shopkeep-classic-v1/shopkeep-review-sheet.png",standing:true}
   ,
   {id:"npc-fangla",name:"Fang La \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-fangla",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-fangla/npc-fangla-walking.png"}
   ,
   {id:"npc-waiter",name:"Waiter \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-waiter",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-waiter/npc-waiter-walking.png"}
   ,
   {id:"npc-maid",name:"Maid \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-maid",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-maid/npc-maid-walking.png"}
   ,
   {id:"npc-wangqing",name:"Wang Qing \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-wangqing",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-wangqing/npc-wangqing-walking.png"}
   ,
   {id:"npc-boatman",name:"Boatman \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-boatman",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-boatman/npc-boatman-walking.png"}
   ,
   {id:"npc-shibao",name:"Shi Bao · Standing review",detail:"npc-shibao-classic-v1",file:"art/npc-shibao-classic-v1/shibao-review-sheet.png",standing:true}
   ,
   {id:"npc-innkeep",name:"Innkeeper \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-innkeep",file:"art/classic-walking-tone-refinement-v1/npc-innkeep-walking.png",compare:'art/classic-walking-tone-refinement-v1/compare.html#npc-innkeep'}
   ,
   {id:"npc-smith",name:"Blacksmith · Standing review",detail:"npc-smith-classic-v1",file:"art/npc-smith-classic-v1/smith-review-sheet.png",standing:true}
   ,
   {id:"npc-drunk",name:"Drunkard \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-drunk",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-drunk/npc-drunk-walking.png"}
   ,
   {id:"npc-fangmao",name:"Fang Mao · Standing review",detail:"npc-fangmao-classic-v1",file:"art/npc-fangmao-classic-v1/fangmao-review-sheet.png",standing:true}
   ,
   {id:"npc-hunter",name:"Hunter \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-hunter",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-hunter/npc-hunter-walking.png"}
   ,
   {id:"npc-talismaster",name:"Incense Daoist · Standing review",detail:"npc-talismaster-classic-v1",file:"art/npc-talismaster-classic-v1/talismaster-review-sheet.png",standing:true}
   ,
   {id:"npc-monk",name:"Monk \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-monk",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-monk/npc-monk-walking.png"}
   ,
   {id:"npc-gambler",name:"Gambler \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-gambler",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-gambler/npc-gambler-walking.png"}
   ,
   {id:"npc-outlawW",name:"Liangshan Woman · Standing review",detail:"npc-outlawW-classic-v1",file:"art/npc-outlawW-classic-v1/outlawW-review-sheet.png",standing:true}
   ,
   {id:"npc-daoist",name:"Daoist \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-daoist",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-daoist/npc-daoist-walking.png"}
   ,
   {id:"npc-outlaw",name:"Liangshan Man \u00b7 Walking review",detail:"classic-batch-remaining-npc-motion-v1/candidates/npc-outlaw",file:"art/classic-batch-remaining-npc-motion-v1/candidates/npc-outlaw/npc-outlaw-walking.png"}
   ,
   {id:"npc-recorder",name:"Record Keeper · Standing review",detail:"npc-recorder-classic-v1",file:"art/npc-recorder-classic-v1/recorder-review-sheet.png",standing:true}
   ,
   {id:"npc-caijing",name:"Cai Jing \u00b7 Standing review",detail:"npc-caijing-classic-v1",file:"art/npc-caijing-classic-v1/caijing-review-sheet.png",standing:true}
   ,
   {id:"npc-hanbolong",name:"Han Bolong \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/npc-hanbolong",file:"art/classic-final-field-sprites-v1/candidates/npc-hanbolong/npc-hanbolong-walking.png"}
   ,
   {id:"npc-ouyang",name:"Ouyang, Envoy of Liao \u00b7 Walking review",detail:"classic-final-field-sprites-v1/candidates/npc-ouyang",file:"art/classic-final-field-sprites-v1/candidates/npc-ouyang/npc-ouyang-walking.png"}
  ];
  const selector=document.getElementById('preview-character');
  const remainingNpcGroups={"remainingNpcBatch1": ["npc-lixiaoer", "npc-lixiaoerwife", "npc-overseer", "npc-oldsoldier", "npc-wanglun", "npc-gaoofficer2", "npc-niuer", "npc-zhoujin", "npc-liangzhongshu", "npc-kfinnkeep", "npc-hetao", "npc-laoduguan", "npc-denglong", "npc-huangan", "npc-chaoservant", "npc-erlongguard", "npc-yanpo", "npc-yanpoxi", "npc-tangniuer", "npc-songtaigong"], "remainingNpcBatch2": ["npc-oldwang", "npc-wudalang", "npc-panjinlian", "npc-wangpo", "npc-ximenqing", "npc-yunge", "npc-hejiu", "npc-yangguofficial", "npc-tigerhunter", "npc-shienfather", "npc-jiangmenshen", "npc-zhangdujian", "npc-zhangtuanlian", "npc-yulan", "npc-daoistwang", "npc-tavernkeep", "npc-liugao", "npc-liuwife", "npc-qingzhouprefect", "npc-zhaoneng"], "remainingNpcBatch3": ["npc-escortzhang", "npc-mutaigong", "npc-caijiu", "npc-huangwenbing", "npc-executioner", "npc-jademaiden", "npc-xuannu", "npc-likuimother", "npc-lida", "npc-ligui", "npc-squirecao", "npc-zhangbao", "npc-pangong", "npc-qiaoyun", "npc-yinger", "npc-peiruhai", "npc-hudao", "npc-zhubiao", "npc-zhongli", "npc-luantingyu"], "remainingNpcBatch4": ["npc-zhulong", "npc-zhuhu", "npc-squirezhu", "npc-hucheng", "npc-maotaigong", "npc-maozhong", "npc-baoji", "npc-baixiuying", "npc-baiyuqiao", "npc-leimother", "npc-yintianxi", "npc-chaihuangcheng", "npc-gaolian", "npc-luozhenren", "npc-gongsunmother", "npc-linren", "npc-cangzhouboy", "npc-murong", "npc-kongbin", "npc-xuwife"], "remainingNpcBatch5": ["npc-heprefect", "npc-suyuanjing", "npc-zengkui", "npc-zengtu", "npc-shiwengong", "npc-fahuamonk", "npc-ligu", "npc-jiashi", "npc-zhangwang", "npc-liqiaonu", "npc-wangfather", "npc-liruilan", "npc-chengprefect", "npc-zengnong", "npc-hexuantong", "npc-lishishi", "npc-huizong", "npc-yangjian", "npc-renyuan", "npc-chenzongshan"], "remainingNpcBatch6": ["npc-zhangganban", "npc-tongguan", "npc-wuyanguang", "npc-liaosoldier", "npc-rationclerk", "npc-qiaodaoqing", "npc-tianhu", "npc-wangqing", "npc-fangla", "npc-shibao", "npc-fangmao", "npc-villager", "npc-villager2", "npc-farmer", "npc-woman", "npc-woman2", "npc-oldman", "npc-oldwoman", "npc-child", "npc-merchant"], "remainingNpcBatch7": ["npc-shopkeep", "npc-waiter", "npc-innkeep", "npc-smith", "npc-talismaster", "npc-monk", "npc-daoist", "npc-scholar", "npc-soldier", "npc-guard", "npc-officer", "npc-official", "npc-constable", "npc-bandit", "npc-servant", "npc-maid", "npc-boatman", "npc-hunter", "npc-drunk", "npc-gambler"], "remainingNpcBatch8": ["npc-outlaw", "npc-outlawW", "npc-recorder"]};
  const recentNpcWalks={"recentNpcWalk1": ["npc-lixiaoer", "npc-wanglun", "npc-gaoofficer2", "npc-niuer", "npc-zhoujin", "npc-liangzhongshu", "npc-hetao", "npc-laoduguan", "npc-huangan", "npc-yanpo", "npc-yanpoxi", "npc-tangniuer", "npc-wudalang", "npc-panjinlian", "npc-wangpo", "npc-ximenqing", "npc-yunge", "npc-hejiu", "npc-tigerhunter", "npc-jiangmenshen"], "recentNpcWalk2": ["npc-liugao", "npc-liuwife", "npc-zhaoneng", "npc-escortzhang", "npc-huangwenbing", "npc-executioner", "npc-jademaiden", "npc-likuimother", "npc-lida", "npc-ligui", "npc-squirecao", "npc-zhangbao", "npc-peiruhai", "npc-hudao", "npc-zhubiao", "npc-zhongli", "npc-luantingyu", "npc-squirezhu", "npc-maotaigong", "npc-maozhong"], "recentNpcWalk3": ["npc-baixiuying", "npc-leimother", "npc-yintianxi", "npc-gaolian", "npc-linren", "npc-cangzhouboy", "npc-heprefect", "npc-suyuanjing", "npc-zengkui", "npc-shiwengong", "npc-fahuamonk", "npc-ligu", "npc-zhangwang", "npc-hexuantong", "npc-huizong", "npc-yangjian", "npc-qiaodaoqing", "npc-wangqing", "npc-fangla", "npc-villager"], "recentNpcWalk4": ["npc-villager2", "npc-farmer", "npc-woman", "npc-woman2", "npc-oldman", "npc-oldwoman", "npc-child", "npc-merchant", "npc-waiter", "npc-innkeep", "npc-monk", "npc-daoist", "npc-soldier", "npc-guard", "npc-officer", "npc-official", "npc-constable", "npc-bandit", "npc-servant", "npc-maid"], "recentNpcWalk5": ["npc-boatman", "npc-hunter", "npc-drunk", "npc-gambler", "npc-outlaw"]};
  const finalStoryNpcs=["npc-caijing", "npc-hanbolong", "npc-ouyang"];
  selector.replaceChildren(...catalog.map(c=>new Option(c.name,c.id)),new Option('Animation batch · Chao Gai / Li Kui / Yang Zhi / Wu Yong','batch'),new Option('Next four · Lu Junyi / Gongsun Sheng / Hua Rong / Shi Jin','nextbatch'),new Option('Ten approved characters · Walking reviews','tenbatch'),new Option('Lei Heng batch · Walking reviews','newtenbatch'),new Option('Next 20 · Revised tones and proportions','nexttwenty'),new Option('Pei Xuan batch · Walking reviews','peixuantwenty'),new Option('Tong Wei batch · Revised tones and proportions','tongweitwenty'),new Option('Tang Long batch · 20/20 walking reviews','tanglongtwenty'),new Option('Early-story batch · 20/20 standing designs','storytwenty'),new Option('Next story NPCs · 20/20 standing designs','storynexttwenty'),...Object.entries(remainingNpcGroups).map(([key,ids],i)=>new Option('Remaining NPCs · Group '+(i+1)+' ('+ids.length+')',key)),...Object.entries(recentNpcWalks).map(([key,ids],i)=>new Option('Recent NPC walks · Group '+(i+1)+' ('+ids.length+')',key)),new Option('Cai Jing, Han Bolong and Ouyang','finalStoryNpcs'),new Option('All characters together','all'));
  const groups={finalStoryNpcs,...remainingNpcGroups,...recentNpcWalks,storynexttwenty:["npc-wutaimonk", "npc-peddler", "npc-liutaigong", "npc-oldmonk", "npc-cuidaocheng", "npc-qiuxiaoyi", "npc-zhiqing", "npc-zhangsan", "npc-lisi", "npc-jiner", "npc-gaoyanei", "npc-linwife", "npc-zhangjiaotou", "npc-luqian", "npc-fuan", "npc-swordseller", "npc-dongchao", "npc-xueba", "npc-hongjiaotou", "npc-warden"],storytwenty:["npc-abbot", "npc-daoistA", "npc-workman", "npc-hongguard", "npc-daoistElder", "npc-oxboy_boy", "npc-gaoqiu", "npc-wangmother", "npc-shitaigong", "npc-wangsi", "npc-liji", "npc-dutyA", "npc-gaoofficer", "npc-zhangservant", "npc-oldjin", "npc-cuilian", "npc-zhengtu", "npc-innwaiter", "npc-zhaoyuanwai", "npc-zhizhen"],tanglongtwenty:["tanglong", "duxing", "zouyuan", "zourun", "zhugui", "zhufu", "caifu", "caiqing", "lili", "liyun", "jiaoting", "shiyong", "sunxin", "gudasao", "zhangqing2", "sunerniang", "wangdingliu", "yubaosi", "duanjingzhu", "qiongying"],tongweitwenty:["tongwei", "tongmeng", "mengkang", "houjian", "chenda", "yangchun", "zhengtianshou", "taozongwang", "songqing", "yuehe", "gongwang", "dingdesun", "muchun", "caozheng", "songwan", "duqian", "xueyong", "shien", "lizhong", "zhoutong"],peixuantwenty:["peixuan", "oupeng", "dengfei", "yanshun", "yanglin", "lingzhen", "jiangjing", "lufang", "guosheng", "andaoquan", "huangfuduan", "wangying", "baoxu", "fanrui", "kongming", "kongliang", "xiangchong", "ligun", "jindajian", "malin"],nexttwenty:["huyanzhuo", "liying", "dongping", "zhangqing", "xuning", "suochao", "muhong", "zhangheng", "xiezhen", "xiebao", "zhuwu", "huangxin", "sunli", "xuanzan", "haosiwen", "hantao", "pengqi", "shantinggui", "weidingguo", "xiaorang"],newtenbatch:["leiheng", "chaijin", "zhangshun", "lijun", "shixiu", "yangxiong", "shiqian", "husanniang", "qinming", "guansheng"],batch:['chaogai','likui','yangzhi','wuyong'],nextbatch:['lujunyi','gongsunsheng','huarong','shijin'],tenbatch:["daizong", "yanqing", "wangjin", "hongxin", "liutang", "ruanxiaoer", "ruanxiaowu", "ruanxiaoqi", "baisheng", "zhutong"]};
  groups.wusongOutfits=['wusong-traveler','wusong'];
  groups.portraitStandard=['wangjin','daizong','ruanxiaowu','ruanxiaoqi'];
  for(const id of groups.portraitStandard){
   const entry=catalog.find(character=>character.id===id);
   entry.compare='art/portrait-standard-sprites-v1/compare.html?character='+id;
  }
  selector.prepend(selector.querySelector('option[value="all"]'),new Option('Wu Song · Both outfits','wusongOutfits'),new Option('Portrait-based sprite revisions','portraitStandard'));
  const grouped=()=>selection==='all'||!!groups[selection];
  const entriesFor=value=>value==='all'?catalog:Object.hasOwn(groups,value)?groups[value].map(id=>catalog.find(c=>c.id===id)):catalog.filter(c=>c.id===value);
  const selectedEntries=()=>entriesFor(selection);
  const isStanding=()=>selectedEntries().every(c=>c.standing);
  const lacksRight=()=>selectedEntries().some(c=>c.standing);
  const spritePath=entry=>entry.file||'assets/sprites/'+entry.id+'.png';
  const characterName=entry=>entry.name.replace(/ · (?:Standing review|Walking review|Consistency revision)$/,'');
  const walkColumns=[0,1,0,2],directionRows={down:0,left:1,right:2,up:3};
  function makeRoster(){
   const section=document.createElement('section');
   section.id='preview-roster';section.setAttribute('aria-label','Character roster');
   // The game's document-level touch handler prevents native scrolling.
   section.addEventListener('touchmove',e=>e.stopPropagation(),{passive:true});
   const grid=document.createElement('div');
   grid.className='preview-roster-grid';
   for(const entry of catalog){
    const name=characterName(entry);
    const card=document.createElement('button');
    card.type='button';card.className='preview-roster-card';
    card.dataset.characterId=entry.id;card.toggleAttribute('data-standing',!!entry.standing);
    card.toggleAttribute('data-passing',!!entry.passing);
    card.setAttribute('aria-label',name);
    card.onclick=()=>selectCharacter(entry.id,true);
    const frame=document.createElement('span');
    frame.className='preview-roster-frame';frame.setAttribute('aria-hidden','true');
    const image=new Image();
    image.alt='';image.loading='lazy';image.decoding='async';image.src=spritePath(entry);
    frame.append(image);
    const label=document.createElement('span');
    label.className='preview-roster-name';label.setAttribute('aria-hidden','true');
    label.textContent=name;
    card.append(frame,label);grid.append(card);
   }
   section.append(grid);document.body.append(section);
   return section;
  }
  let sheets=new Map(),rosterStyles;
  async function loadSelection(value){
   if(value==='all'){
    rosterStyles??=new Promise((resolve,reject)=>{
     const style=document.createElement('link');
     style.rel='stylesheet';style.href='art/luda-classic-motion-v1/roster.css';
     style.onload=resolve;
     style.onerror=()=>{rosterStyles=null;style.remove();reject(Error('Could not load the roster stylesheet'));};
     document.head.append(style);
    });
    await rosterStyles;
    return new Map();
   }
   const entries=entriesFor(value);
   if(!entries.length)throw Error('Unknown preview selection');
   const needed=new Map(entries.map(entry=>[entry.id,entry]));
   if(!groups[value]&&entries[0].standing)needed.set('songjiang',catalog[0]);
   return new Map(await Promise.all([...needed.values()].map(async entry=>{
    if(sheets.has(entry.id))return [entry.id,sheets.get(entry.id)];
    const img=new Image();img.src=spritePath(entry);await img.decode();
    const cv=WM.util.makeCanvas(img.width,img.height);cv.getContext('2d').drawImage(img,0,0);
    Object.assign(cv,{artScale:8,isOverride:true,cw:24,ch:32,spriteId:entry.id,hasPassingFrame:img.width===768&&img.height===1024});return [entry.id,cv];
   })));
  }
  WM.boot();WM.S.newGame();WM.S.initChar('luda',20);WM.state.party=['luda'];WM.state.leader='luda';WM.state.opts.music=0;WM.state.opts.sfx=0;
  const requested=new URLSearchParams(window.location.search).get('character');
  let selection=requested&&entriesFor(requested).length?requested:document.body.dataset.character||'luda',mapId=['all','wusongOutfits','portraitStandard','tenbatch','newtenbatch','nexttwenty','peixuantwenty','tongweitwenty','tanglongtwenty','storytwenty','storynexttwenty','finalStoryNpcs',...Object.keys(recentNpcWalks),...Object.keys(remainingNpcGroups)].includes(selection)?'liangshan':'zhugui_in',facing='down',paused=false,elapsed=0,phase=0,reference,walkers=[],offset={x:0,y:0};
  let roster,characterIds=[];
  selector.value=selection;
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
   walkers.forEach(({actor,x,y,standing})=>{actor.x=x+offset.x;actor.y=y+offset.y;actor.dir=facing;actor.anim=standing?0:phase;actor.moving=!standing;});
   if(reference){reference.dir=facing;reference.anim=0;reference.moving=false;}
   const column=walkColumns[phase];
   if(selection==='all'){
    const row=directionRows[facing];
    if(roster.dataset.column!==String(column))roster.dataset.column=column;
    if(roster.dataset.row!==String(row))roster.dataset.row=row;
   }
   const name=selection==='all'?'All '+characterIds.length+' characters':groups[selection]?characterIds.length+' characters':selectedEntries()[0].name;
   const shownColumn=column===0&&sheets.get(selection)?.hasPassingFrame?3:column;
   const message=name+' · '+facing+(isStanding()?' · standing views':(' · '+(paused?'paused':'walking')+' · frame '+(shownColumn+1)));
   if(status.textContent!==message)status.textContent=message;
   window.spritePreviewState={selection,characters:characterIds,facing,paused,phase,column};
  }
  function location(id){
   const hasStanding=lacksRight();
   if(hasStanding&&facing==='right')facing='left';
   document.querySelector('[data-facing="right"]').disabled=hasStanding;
   mapId=id;offset={x:0,y:0};keys.clear();WM.field.musicLocked=true;WM.field.loadMap(id,...places[id],facing,true);WM.field.pendingAuto=false;WM.field.nameBanner=null;
   const p=WM.field.player,origin={x:p.x,y:p.y};reference=null;walkers=[];WM.field.actors=[];
   const entries=selectedEntries(),all=selection==='all';
   characterIds=entries.map(entry=>entry.id);
   if(all){
    roster??=makeRoster();
    p.visible=false;
   }else{
    const center=Math.floor(entries.length/2),columns=Math.min(5,entries.length),rowCount=Math.ceil(entries.length/columns);
    entries.forEach((entry,i)=>{
     const actor=i===center?p:Object.create(p);actor.isPlayer=actor===p;actor.sheet=()=>sheets.get(entry.id);actor.sheetId=entry.id;
     const row=Math.floor(i/columns),inRow=Math.min(columns,entries.length-row*columns);
     const x=origin.x+(grouped()?-8+(i%columns-(inRow-1)/2)*29:20);
     const y=origin.y+(grouped()?(row-(rowCount-1)/2)*36:0);
     walkers.push({actor,x,y,standing:!!entry.standing});
     if(actor!==p)WM.field.actors.push(actor);
    });
   }
   if(roster)roster.hidden=!all;
   document.body.classList.toggle('preview-roster-active',all);
   document.getElementById('game').inert=all;
   if(!grouped()){reference=Object.create(p);reference.isPlayer=false;reference.x=origin.x-20;reference.y=origin.y;reference.sheet=()=>sheets.get(isStanding()?'songjiang':selection);WM.field.actors.push(reference);}
   const detail=document.getElementById('detail-link');detail.hidden=grouped();
   if(!grouped())detail.href=entries[0].compare||'art/'+entries[0].detail+'/compare.html';
   document.getElementById('preview-help').textContent=all
    ?'Hover or focus a sprite to see its name. Select it for a closer view.'
    :grouped()
    ?('Left to right, top row first: '+entries.map(characterName).join(' / '))+(entries.some(c=>c.standing)?' — Standing entries have front, left and back views only.':' — All characters walk in four directions. Arrow keys move the group.')
    :isStanding()?'Left: Song Jiang Classic reference · Right: standing candidate. Front, left and back only; walking follows design approval.':'Left: standing reference · Right: walking · Arrow keys move the walking sprite.';
   WM.setScene({draw:()=>WM.field.draw(),update},null,true);update();
  }
  document.getElementById('preview-map').value=mapId;
  sheets=await loadSelection(selection);
  location(mapId);
  let selectionRequest=0;
  async function selectCharacter(next,fromRoster=false){
   const request=++selectionRequest;
   try{
    const nextSheets=await loadSelection(next);
    if(request!==selectionRequest)return;
    selection=next;sheets=nextSheets;selector.value=next;
    if(grouped()&&mapId==='zhugui_in'){mapId='liangshan';document.getElementById('preview-map').value=mapId;}
    location(mapId);
    if(fromRoster)selector.focus();
   }catch(error){
    if(request!==selectionRequest)return;
    selector.value=selection;
    status.textContent='Could not load the selected sprite art.';
    console.error(error);
   }
  }
  selector.onchange=()=>selectCharacter(selector.value);
  document.querySelectorAll('[data-facing]').forEach(b=>b.onclick=()=>{facing=b.dataset.facing;update();});
  document.getElementById('preview-map').onchange=e=>location(e.target.value);
  document.getElementById('pause').onclick=e=>{paused=!paused;e.target.textContent=paused?'Play':'Pause';update();};
  document.getElementById('step').onclick=()=>{paused=true;phase=(phase+1)%4;elapsed=phase/5;document.getElementById('pause').textContent='Play';update();};
  // Let the browser handle native controls and roster scrolling before the game input listener.
  for(const event of ['keydown','keyup']){
   window.addEventListener(event,e=>{
    if(selection==='all'||e.target.closest?.('#preview-controls')){
     if(event==='keyup')keys.delete(e.key);
     e.stopImmediatePropagation();
    }
   },true);
  }
  window.addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')){keys.add(e.key);e.preventDefault();}});
  window.addEventListener('keyup',e=>keys.delete(e.key));window.addEventListener('blur',()=>keys.clear());
  window.spritePreviewReady=true;
 }catch(e){status.textContent=e.message;console.error(e);}
})();
