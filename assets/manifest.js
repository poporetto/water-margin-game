// Portrait palette: muted yellow paper for the 108 Stars (including Lu Da), blue for others.
// List character ids here when you drop in replacement art:
//   assets/portraits/<id>.png  - any size, shown in a 144x168 frame (bottom-aligned)
//   assets/sprites/<id>.png    - 3 columns (stand, step, step) x 4 rows (down, left, right, up)
// Example: WM.ASSETS = { portraits: ['linchong', 'songjiang'], sprites: ['linchong'] };
WM.ASSETS = { portraits: ['songjiang', 'linchong', 'luzhishen', 'wusong', 'wuyong', 'huarong'], sprites: ['songjiang', 'linchong-official', 'linchong-exile', 'luzhishen', 'luda', 'wusong', 'wusong-traveler', 'chaogai', 'likui', 'yangzhi', 'wuyong', 'lujunyi', 'gongsunsheng', 'huarong', 'shijin', 'hongxin', 'daizong', 'yanqing', 'wangjin', 'liutang', 'ruanxiaoer', 'ruanxiaowu', 'ruanxiaoqi', 'baisheng', 'zhutong', 'leiheng', 'chaijin', 'zhangshun', 'lijun', 'qinming', 'shixiu', 'yangxiong', 'shiqian', 'husanniang', 'guansheng', 'huyanzhuo', 'zhuwu', 'andaoquan', 'baoxu', 'dengfei', 'dongping', 'fanrui', 'guosheng', 'hantao', 'haosiwen', 'huangfuduan', 'huangxin', 'jiangjing', 'jindajian', 'kongliang', 'kongming', 'ligun', 'lingzhen', 'liying', 'lufang', 'malin', 'muhong', 'oupeng', 'peixuan', 'pengqi', 'shantinggui', 'sunli', 'suochao', 'wangying', 'weidingguo', 'xiangchong', 'xiaorang', 'xiebao', 'xiezhen', 'xuanzan', 'xuning', 'yanglin', 'yanshun', 'zhangheng', 'zhangqing', 'tongwei', 'tongmeng', 'mengkang', 'houjian', 'chenda', 'yangchun', 'zhengtianshou', 'taozongwang', 'songqing', 'yuehe', 'gongwang', 'dingdesun', 'muchun', 'caozheng', 'songwan', 'duqian', 'xueyong', 'shien', 'lizhong', 'zhoutong', 'npc:abbot', 'npc:workman', 'npc:gaoqiu', 'npc:wangmother', 'npc:shitaigong', 'npc:wangsi', 'npc:liji', 'npc:dutyA', 'npc:oldjin', 'npc:cuilian', 'npc:innwaiter', 'npc:zhizhen', 'npc:wutaimonk', 'npc:peddler', 'npc:liutaigong', 'npc:cuidaocheng', 'npc:qiuxiaoyi', 'npc:zhangsan', 'npc:linwife', 'caifu', 'caiqing', 'duanjingzhu', 'duxing', 'gudasao', 'jiaoting', 'lili', 'liyun', 'npc:baixiuying', 'npc:bandit', 'npc:boatman', 'npc:cangzhouboy', 'npc:child', 'npc:constable', 'npc:daoist', 'npc:daoistA', 'npc:drunk', 'npc:escortzhang', 'npc:executioner', 'npc:fahuamonk', 'npc:fangla', 'npc:farmer', 'npc:gambler', 'npc:gaolian', 'npc:gaoofficer', 'npc:gaoofficer2', 'npc:gaoyanei', 'npc:guard', 'npc:hanbolong', 'npc:hejiu', 'npc:heprefect', 'npc:hetao', 'npc:hexuantong', 'npc:hongjiaotou', 'npc:huangan', 'npc:huangwenbing', 'npc:hudao', 'npc:huizong', 'npc:hunter', 'npc:innkeep', 'npc:jademaiden', 'npc:jiangmenshen', 'npc:laoduguan', 'npc:leimother', 'npc:liangzhongshu', 'npc:lida', 'npc:ligu', 'npc:ligui', 'npc:likuimother', 'npc:linren', 'npc:lisi', 'npc:liugao', 'npc:liuwife', 'npc:lixiaoer', 'npc:luantingyu', 'npc:luqian', 'npc:maid', 'npc:maotaigong', 'npc:maozhong', 'npc:merchant', 'npc:monk', 'npc:niuer', 'npc:officer', 'npc:official', 'npc:oldman', 'npc:oldwoman', 'npc:outlaw', 'npc:ouyang', 'npc:panjinlian', 'npc:peiruhai', 'npc:qiaodaoqing', 'npc:servant', 'npc:shiwengong', 'npc:soldier', 'npc:squirecao', 'npc:squirezhu', 'npc:suyuanjing', 'npc:tangniuer', 'npc:tigerhunter', 'npc:villager', 'npc:villager2', 'npc:waiter', 'npc:wanglun', 'npc:wangpo', 'npc:wangqing', 'npc:woman', 'npc:woman2', 'npc:wudalang', 'npc:ximenqing', 'npc:xueba', 'npc:yangjian', 'npc:yanpo', 'npc:yanpoxi', 'npc:yintianxi', 'npc:yunge', 'npc:zengkui', 'npc:zhangbao', 'npc:zhangjiaotou', 'npc:zhangwang', 'npc:zhaoneng', 'npc:zhaoyuanwai', 'npc:zhongli', 'npc:zhoujin', 'npc:zhubiao', 'qiongying', 'shiyong', 'sunerniang', 'sunxin', 'tanglong', 'wangdingliu', 'yubaosi', 'zhangqing2', 'zhufu', 'zhugui', 'zourun', 'zouyuan', 'npc:baiyuqiao', 'npc:baoji', 'npc:caijing', 'npc:caijiu', 'npc:chaihuangcheng', 'npc:chaoservant', 'npc:chengprefect', 'npc:chenzongshan', 'npc:daoistwang', 'npc:denglong', 'npc:dongchao', 'npc:erlongguard', 'npc:fangmao', 'npc:fuan', 'npc:gongsunmother', 'npc:hucheng', 'npc:jiashi', 'npc:jiner', 'npc:kfinnkeep', 'npc:kongbin', 'npc:liaosoldier', 'npc:liqiaonu', 'npc:liruilan', 'npc:lishishi', 'npc:lixiaoerwife', 'npc:luozhenren', 'npc:murong', 'npc:mutaigong', 'npc:oldmonk', 'npc:oldsoldier', 'npc:oldwang', 'npc:outlawW', 'npc:overseer', 'npc:pangong', 'npc:qiaoyun', 'npc:qingzhouprefect', 'npc:rationclerk', 'npc:recorder', 'npc:renyuan', 'npc:scholar', 'npc:shibao', 'npc:shienfather', 'npc:shopkeep', 'npc:smith', 'npc:songtaigong', 'npc:swordseller', 'npc:talismaster', 'npc:tavernkeep', 'npc:tianhu', 'npc:tongguan', 'npc:wangfather', 'npc:warden', 'npc:wuyanguang', 'npc:xuannu', 'npc:xuwife', 'npc:yangguofficial', 'npc:yinger', 'npc:yulan', 'npc:zengnong', 'npc:zengtu', 'npc:zhangdujian', 'npc:zhangganban', 'npc:zhangtuanlian', 'npc:zhengtu', 'npc:zhiqing', 'npc:zhuhu', 'npc:zhulong', 'npc:daoistElder', 'npc:hongguard', 'npc:zhangservant', 'npc:qiongying'] };
// Approved Classic walk: 192x256 physical cells at the existing 24x32 world size.
WM.ASSETS.spriteScales = { songjiang: 8, 'linchong-official': 8, 'linchong-exile': 8, luzhishen: 8, luda: 8, wusong: 8, 'wusong-traveler': 8, chaogai: 8, likui: 8, yangzhi: 8, wuyong: 8, lujunyi: 8, gongsunsheng: 8, huarong: 8, shijin: 8, hongxin: 8, daizong: 8, yanqing: 8, wangjin: 8, liutang: 8, ruanxiaoer: 8, ruanxiaowu: 8, ruanxiaoqi: 8, baisheng: 8, zhutong: 8, leiheng: 8, chaijin: 8, zhangshun: 8, lijun: 8, qinming: 8, shixiu: 8, yangxiong: 8, shiqian: 8, husanniang: 8, guansheng: 8, huyanzhuo: 8, zhuwu: 8, andaoquan: 8, baoxu: 8, dengfei: 8, dongping: 8, fanrui: 8, guosheng: 8, hantao: 8, haosiwen: 8, huangfuduan: 8, huangxin: 8, jiangjing: 8, jindajian: 8, kongliang: 8, kongming: 8, ligun: 8, lingzhen: 8, liying: 8, lufang: 8, malin: 8, muhong: 8, oupeng: 8, peixuan: 8, pengqi: 8, shantinggui: 8, sunli: 8, suochao: 8, wangying: 8, weidingguo: 8, xiangchong: 8, xiaorang: 8, xiebao: 8, xiezhen: 8, xuanzan: 8, xuning: 8, yanglin: 8, yanshun: 8, zhangheng: 8, zhangqing: 8, tongwei: 8, tongmeng: 8, mengkang: 8, houjian: 8, chenda: 8, yangchun: 8, zhengtianshou: 8, taozongwang: 8, songqing: 8, yuehe: 8, gongwang: 8, dingdesun: 8, muchun: 8, caozheng: 8, songwan: 8, duqian: 8, xueyong: 8, shien: 8, lizhong: 8, zhoutong: 8, 'npc:abbot': 8, 'npc:workman': 8, 'npc:gaoqiu': 8, 'npc:wangmother': 8, 'npc:shitaigong': 8, 'npc:wangsi': 8, 'npc:liji': 8, 'npc:dutyA': 8, 'npc:oldjin': 8, 'npc:cuilian': 8, 'npc:innwaiter': 8, 'npc:zhizhen': 8, 'npc:wutaimonk': 8, 'npc:peddler': 8, 'npc:liutaigong': 8, 'npc:cuidaocheng': 8, 'npc:qiuxiaoyi': 8, 'npc:zhangsan': 8, 'npc:linwife': 8, caifu: 8, caiqing: 8, duanjingzhu: 8, duxing: 8, gudasao: 8, jiaoting: 8, lili: 8, liyun: 8, 'npc:baixiuying': 8, 'npc:bandit': 8, 'npc:boatman': 8, 'npc:cangzhouboy': 8, 'npc:child': 8, 'npc:constable': 8, 'npc:daoist': 8, 'npc:daoistA': 8, 'npc:drunk': 8, 'npc:escortzhang': 8, 'npc:executioner': 8, 'npc:fahuamonk': 8, 'npc:fangla': 8, 'npc:farmer': 8, 'npc:gambler': 8, 'npc:gaolian': 8, 'npc:gaoofficer': 8, 'npc:gaoofficer2': 8, 'npc:gaoyanei': 8, 'npc:guard': 8, 'npc:hanbolong': 8, 'npc:hejiu': 8, 'npc:heprefect': 8, 'npc:hetao': 8, 'npc:hexuantong': 8, 'npc:hongjiaotou': 8, 'npc:huangan': 8, 'npc:huangwenbing': 8, 'npc:hudao': 8, 'npc:huizong': 8, 'npc:hunter': 8, 'npc:innkeep': 8, 'npc:jademaiden': 8, 'npc:jiangmenshen': 8, 'npc:laoduguan': 8, 'npc:leimother': 8, 'npc:liangzhongshu': 8, 'npc:lida': 8, 'npc:ligu': 8, 'npc:ligui': 8, 'npc:likuimother': 8, 'npc:linren': 8, 'npc:lisi': 8, 'npc:liugao': 8, 'npc:liuwife': 8, 'npc:lixiaoer': 8, 'npc:luantingyu': 8, 'npc:luqian': 8, 'npc:maid': 8, 'npc:maotaigong': 8, 'npc:maozhong': 8, 'npc:merchant': 8, 'npc:monk': 8, 'npc:niuer': 8, 'npc:officer': 8, 'npc:official': 8, 'npc:oldman': 8, 'npc:oldwoman': 8, 'npc:outlaw': 8, 'npc:ouyang': 8, 'npc:panjinlian': 8, 'npc:peiruhai': 8, 'npc:qiaodaoqing': 8, 'npc:servant': 8, 'npc:shiwengong': 8, 'npc:soldier': 8, 'npc:squirecao': 8, 'npc:squirezhu': 8, 'npc:suyuanjing': 8, 'npc:tangniuer': 8, 'npc:tigerhunter': 8, 'npc:villager': 8, 'npc:villager2': 8, 'npc:waiter': 8, 'npc:wanglun': 8, 'npc:wangpo': 8, 'npc:wangqing': 8, 'npc:woman': 8, 'npc:woman2': 8, 'npc:wudalang': 8, 'npc:ximenqing': 8, 'npc:xueba': 8, 'npc:yangjian': 8, 'npc:yanpo': 8, 'npc:yanpoxi': 8, 'npc:yintianxi': 8, 'npc:yunge': 8, 'npc:zengkui': 8, 'npc:zhangbao': 8, 'npc:zhangjiaotou': 8, 'npc:zhangwang': 8, 'npc:zhaoneng': 8, 'npc:zhaoyuanwai': 8, 'npc:zhongli': 8, 'npc:zhoujin': 8, 'npc:zhubiao': 8, qiongying: 8, shiyong: 8, sunerniang: 8, sunxin: 8, tanglong: 8, wangdingliu: 8, yubaosi: 8, zhangqing2: 8, zhufu: 8, zhugui: 8, zourun: 8, zouyuan: 8, 'npc:baiyuqiao': 8, 'npc:baoji': 8, 'npc:caijing': 8, 'npc:caijiu': 8, 'npc:chaihuangcheng': 8, 'npc:chaoservant': 8, 'npc:chengprefect': 8, 'npc:chenzongshan': 8, 'npc:daoistwang': 8, 'npc:denglong': 8, 'npc:dongchao': 8, 'npc:erlongguard': 8, 'npc:fangmao': 8, 'npc:fuan': 8, 'npc:gongsunmother': 8, 'npc:hucheng': 8, 'npc:jiashi': 8, 'npc:jiner': 8, 'npc:kfinnkeep': 8, 'npc:kongbin': 8, 'npc:liaosoldier': 8, 'npc:liqiaonu': 8, 'npc:liruilan': 8, 'npc:lishishi': 8, 'npc:lixiaoerwife': 8, 'npc:luozhenren': 8, 'npc:murong': 8, 'npc:mutaigong': 8, 'npc:oldmonk': 8, 'npc:oldsoldier': 8, 'npc:oldwang': 8, 'npc:outlawW': 8, 'npc:overseer': 8, 'npc:pangong': 8, 'npc:qiaoyun': 8, 'npc:qingzhouprefect': 8, 'npc:rationclerk': 8, 'npc:recorder': 8, 'npc:renyuan': 8, 'npc:scholar': 8, 'npc:shibao': 8, 'npc:shienfather': 8, 'npc:shopkeep': 8, 'npc:smith': 8, 'npc:songtaigong': 8, 'npc:swordseller': 8, 'npc:talismaster': 8, 'npc:tavernkeep': 8, 'npc:tianhu': 8, 'npc:tongguan': 8, 'npc:wangfather': 8, 'npc:warden': 8, 'npc:wuyanguang': 8, 'npc:xuannu': 8, 'npc:xuwife': 8, 'npc:yangguofficial': 8, 'npc:yinger': 8, 'npc:yulan': 8, 'npc:zengnong': 8, 'npc:zengtu': 8, 'npc:zhangdujian': 8, 'npc:zhangganban': 8, 'npc:zhangtuanlian': 8, 'npc:zhengtu': 8, 'npc:zhiqing': 8, 'npc:zhuhu': 8, 'npc:zhulong': 8, 'npc:daoistElder': 8, 'npc:hongguard': 8, 'npc:zhangservant': 8, 'npc:qiongying': 8 };
// Cells are read left-to-right, then top-to-bottom.
WM.ASSETS.portraitSheets = {};
WM.ASSETS.portraitGroups = {
  generic: ['shopkeep', 'oldwoman', 'constable', 'villager2', 'farmer', 'woman2', 'child', 'merchant', 'official', 'bandit', 'boatman', 'gambler', 'workman'],
  courtAndTownsfolk: ['huizong', 'lishishi', 'yangjian', 'zhangganban', 'hexuantong', 'wangqing', 'rationclerk', 'villager2', 'farmer', 'woman2', 'child', 'merchant', 'official', 'bandit', 'boatman', 'gambler', 'workman'],
  prologue: ['hongxin', 'abbot', 'oxboy_boy', 'daoistA'],
  chapter1: ['shijin', 'wangjin', 'gaoqiu', 'wangmother', 'shitaigong', 'zhuwu',
    'chenda', 'yangchun', 'wangsi', 'liji', 'luda', 'lizhong', 'dutyA',
    'gaoofficer', 'waiter', 'recorder'],
  chapter2: ['luda', 'luzhishen', 'shijin', 'lizhong', 'waiter', 'oldjin', 'cuilian',
    'zhengtu', 'innwaiter', 'zhaoyuanwai', 'zhizhen', 'wutaimonk', 'peddler',
    'liutaigong', 'zhoutong', 'oldmonk', 'cuidaocheng', 'qiuxiaoyi', 'zhiqing',
    'zhangsan', 'lisi', 'linchong', 'jiner', 'smith', 'monk', 'scholar', 'oldwoman', 'shopkeep'],
  chapter3: ['linchong', 'luzhishen', 'gaoqiu', 'gaoofficer', 'zhangsan', 'jiner', 'waiter',
    'gaoyanei', 'linwife', 'zhangjiaotou', 'luqian', 'fuan', 'swordseller',
    'dongchao', 'xueba', 'hongjiaotou', 'warden', 'lixiaoer', 'lixiaoerwife',
    'overseer', 'oldsoldier', 'wanglun', 'gaoofficer2', 'chaijin', 'yangzhi',
    'songwan', 'duqian', 'zhugui', 'servant', 'outlaw'],
  chapter4: ['innkeep', 'yangzhi', 'gaoqiu', 'niuer', 'zhoujin', 'liangzhongshu', 'kfinnkeep', 'suochao', 'villager'],
  chapter5: ['chaogai', 'liutang', 'leiheng', 'gongsunsheng', 'ruanxiaoer', 'ruanxiaowu', 'ruanxiaoqi', 'baisheng', 'caozheng', 'hetao', 'laoduguan', 'denglong', 'huangan', 'chaoservant', 'soldier', 'erlongguard', 'songjiang', 'wuyong', 'yangzhi', 'luzhishen', 'linchong', 'wanglun', 'duqian', 'songwan', 'zhugui'],
  chapter6: ['yanpo', 'yanpoxi', 'tangniuer', 'songtaigong', 'oldwang', 'songqing', 'zhutong', 'wusong', 'songjiang', 'liutang', 'chaijin', 'servant'],
  chapter7: ['wusong', 'songjiang', 'tavernkeep', 'tigerhunter', 'wudalang', 'panjinlian', 'wangpo', 'ximenqing', 'yunge', 'hejiu', 'yangguofficial', 'sunerniang', 'zhangqing2', 'shien', 'shienfather', 'jiangmenshen', 'zhangdujian', 'zhangtuanlian', 'yulan', 'daoistwang', 'woman', 'kongming', 'kongliang'],
  chapter8: ['guard', 'songjiang', 'huarong', 'yanshun', 'wangying', 'zhengtianshou', 'qinming', 'huangxin', 'lufang', 'guosheng', 'shiyong', 'liugao', 'liuwife', 'qingzhouprefect', 'zhaoneng', 'songtaigong', 'songqing'],
  chapter9: ['songjiang', 'chaogai', 'wuyong', 'huarong', 'liutang', 'yanshun', 'ruanxiaoqi', 'lufang', 'zhugui', 'villager', 'woman', 'soldier', 'daizong', 'likui', 'zhangshun', 'zhangheng', 'lijun', 'tongwei', 'tongmeng', 'muhong', 'muchun', 'xueyong', 'lili', 'xiaorang', 'jindajian', 'houjian', 'oupeng', 'jiangjing', 'malin', 'taozongwang', 'escortzhang', 'mutaigong', 'caijiu', 'huangwenbing', 'executioner'],
  chapter10: ['songjiang', 'likui', 'zhaoneng', 'gongsunsheng', 'chaogai', 'zhugui', 'songqing', 'songtaigong', 'woman', 'jademaiden', 'xuannu', 'likuimother', 'lida', 'ligui', 'squirecao', 'zhufu', 'liyun', 'constable'],
  chapter11: ['songjiang', 'daizong', 'wuyong', 'chaogai', 'yanglin', 'dengfei', 'mengkang', 'peixuan', 'yangxiong', 'shixiu', 'shiqian', 'duxing', 'liying', 'zhangbao', 'pangong', 'qiaoyun', 'yinger', 'peiruhai', 'hudao', 'zhubiao', 'innkeep'],
  chapter12: ['yuehe', 'sunli', 'shixiu', 'songjiang', 'yanglin', 'zhongli', 'likui', 'huarong', 'duxing', 'wuyong', 'xiebao', 'xiezhen', 'maotaigong', 'maozhong', 'gudasao', 'sunxin', 'zouyuan', 'baoji', 'hucheng', 'luantingyu', 'squirezhu', 'zhubiao', 'xiaorang', 'liying', 'husanniang', 'wangying', 'zhulong', 'zhuhu', 'linchong', 'qinming', 'oupeng', 'dengfei', 'lufang', 'muhong', 'yangxiong', 'zourun', 'malin', 'guosheng', 'muchun'],
  chapter13: ["baixiuying", "baiyuqiao", "leimother", "yintianxi", "chaihuangcheng", "gaolian", "luozhenren", "gongsunmother", "linren", "cangzhouboy", "songjiang", "gongsunsheng", "leiheng", "zhutong", "wuyong", "likui", "chaijin", "oldman", "daizong", "tanglong", "linchong", "qinming", "huarong", "lufang", "guosheng", "yanglin", "baisheng"],
  chapter14: ["murong", "kongbin", "xuwife", "wuyong", "songjiang", "lingzhen", "tanglong", "shiqian", "xuning", "linchong", "luzhishen", "kongliang", "wusong", "yangzhi", "huyanzhuo", "qinming", "huarong", "lufang", "guosheng", "sunli", "sunxin", "ruanxiaoer", "ruanxiaowu", "ruanxiaoqi", "hantao", "leiheng", "zhutong", "husanniang", "pengqi"],
  chapter15: ["wusong","guard","heprefect","suyuanjing","fanrui","zhuwu","luzhishen","wuyong","songjiang","shijin","gongsunsheng","xiangchong","ligun","huarong","xuning","chenda","yangchun","leiheng","zhutong"],
  chapter16: ["zengkui","zengtu","shiwengong","fahuamonk","duanjingzhu","chaogai","songjiang","wuyong","linchong","liutang","ruanxiaoer","huyanzhuo","baisheng"],
  chapter17: ["ligu","jiashi","zhangwang","liqiaonu","wangfather","lujunyi","likui","luzhishen","wusong","linchong","guansheng","songjiang","jiaoting","shantinggui","wuyong","qinming","hantao","huarong","husanniang","sunerniang","gudasao","lingzhen","suochao","xuanzan","haosiwen","leiheng","fanrui","shiqian","xiezhen","xiebao","andaoquan","wangdingliu","yanqing","caifu","caiqing","weidingguo","baoxu","zhugui","guard","gongsunsheng","lijun","constable","dongchao","xueba","shixiu","chaogai","zhangshun","chaijin","yuehe","zouyuan","zourun","duanjingzhu"],
  chapter18: ["shiqian","liruilan","chengprefect","zengnong","lujunyi","shiwengong","xuning","dongping","songjiang","wuyong","gongsunsheng","fanrui","yanqing","huarong","lufang","guosheng","zhutong","leiheng","xiezhen","xiebao","zengtu","linchong","ruanxiaoer","ruanxiaowu","ruanxiaoqi","zhangshun","zhangheng","zhangqing","guansheng","yubaosi","gongwang","dingdesun","huangfuduan","zhugui","likui","shijin","husanniang","gudasao","luzhishen","wusong"]
};
WM.ASSETS.portraitGroups.lateStory = ["qiongying","caijing","hanbolong","tongguan","chenzongshan","renyuan","ouyang","wuyanguang","liaosoldier","tianhu","qiaodaoqing","fangla","fangmao","shibao"];
WM.ASSETS.portraitGroups.additionalTownPortraits = ["daoist","talismaster","officer"];
WM.ASSETS.portraitGroups.expeditions = ["exp_falsechief","exp_taxofficer","exp_pirate","exp_steward","exp_murongaide","exp_slaver","exp_convoy","exp_rockagent","exp_divine","exp_suding","exp_wanghuan","exp_hancunbao","exp_liaocaptain","exp_shanshiqi","exp_liumin"];
WM.ASSETS.portraitGroups.expeditions.forEach(function (id) {
  var spriteId = 'npc:' + id;
  WM.ASSETS.sprites.push(spriteId);
  WM.ASSETS.spriteScales[spriteId] = 8;
});
Object.keys(WM.ASSETS.portraitGroups).reduce(function (ids, group) {
  return ids.concat(WM.ASSETS.portraitGroups[group]);
}, []).forEach(function (id) {
  WM.ASSETS.portraitSheets[id] = {
    columns: 3, rows: 2,
    expressions: ['normal', 'angry', 'sad', 'smile', 'shock', 'concerned']
  };
});
// Revised Chapter 16 sheets have a different physical expression order.
['duanjingzhu', 'fahuamonk'].forEach(function (id) {
  WM.ASSETS.portraitSheets[id].expressions = ['angry', 'sad', 'smile', 'shock', 'concerned', 'normal'];
});
// people who share a painted sheet: the innkeeper of every town is the one painted for Chapter 4's Kaifeng inn
WM.ASSETS.portraitSheets.innkeep = Object.assign({}, WM.ASSETS.portraitSheets.kfinnkeep, { file: 'kfinnkeep' });

// Lin Chong changes costume at the sentencing scene; separate caches prevent stale expressions.
WM.ASSETS.portraitSheets.linchong.file = "linchong-official";
WM.ASSETS.portraitVariants = {
  linchong_official: Object.assign({}, WM.ASSETS.portraitSheets.linchong),
  linchong_exile: Object.assign({}, WM.ASSETS.portraitSheets.linchong, { file: "linchong-exile" }),
  'wusong-traveler': Object.assign({}, WM.ASSETS.portraitSheets.wusong, { file: 'wusong-traveler' })
};

WM.ASSETS.portraitGroups.linchongOutfits = ["linchong_official", "linchong_exile"];

// Static battle art for enemies: enemy id -> assets/sprites/<file>.png (one pose facing screen-left, 256px tall; mirrored in battle to face the party)
WM.ASSETS.foes = {"aliqi_foe": "en-aliqi_foe-battle", "archer": "en-archer-battle", "archer2": "en-archer-battle", "archer3": "en-archer-battle", "archer4": "en-archer-battle", "bandit": "en-bandit-battle", "bandit2": "en-bandit2-battle", "banditArcher": "en-banditArcher-battle", "baoji_foe": "en-baoji_foe-battle", "bat": "en-bat-battle", "bear": "en-bear-battle", "boar": "en-boar-battle", "boar2": "en-boar-battle", "chenda_archer": "en-banditArcher-battle", "chenda_bandit": "en-bandit-battle", "constable": "en-constable-battle", "county_archer": "en-archer-battle", "county_runner": "en-constable-battle", "crocodile": "en-crocodile-battle", "cui_boss": "en-cui_boss-battle", "cui_strong": "en-cui_boss-battle", "daoist_boss": "en-daoist_boss-battle", "daoist_boy": "en-daoist_boy-battle", "denglong_boss": "en-denglong_boss-battle", "dingdesun_foe": "en-dingdesun_foe-battle", "dm_guard": "en-soldier-battle", "dm_jailer": "en-constable-battle", "donghai_foe": "en-bandit2-battle", "duty_boss": "en-duty_boss-battle", "dz_guard": "en-constable-battle", "dz_tiger": "en-tiger-battle", "eagle": "en-eagle-battle", "erlong_monk": "en-wutai_monk2-battle", "escort_guard": "en-constable-battle", "escort_killer": "en-bandit-battle", "escort_soldier": "en-soldier-battle", "fangmao_foe": "en-fangmao_foe-battle", "fuan_foe": "en-fuan_foe-battle", "gaofleet": "en-soldier-battle", "ghostfire": "en-ghostfire-battle", "gongwang_foe": "en-gongwang_foe-battle", "gunner": "en-soldier-battle", "huang_boss": "en-huang_boss-battle", "huang_guard": "en-constable-battle", "huangxin_boss": "en-huangxin_boss-battle", "hz_guard": "en-soldier-battle", "hz_jailer": "en-constable-battle", "jiang_boss": "en-jiang_boss-battle", "jiang_boss2": "en-jiang_boss-battle", "jiang_man": "en-thug-battle", "jy_tiger": "en-tiger-battle", "jy_tough": "en-thug-battle", "jz_archer": "en-archer-battle", "jz_guard": "en-soldier-battle", "jz_officer": "en-officer2-battle", "jz_tough": "en-thug-battle", "kf_guard": "en-soldier-battle", "liao_archer": "en-liao_archer-battle", "liao_rider": "en-liao_rider-battle", "ligui_foe": "en-ligui_foe-battle", "ligun_foe": "en-ligun_foe-battle", "liji_boss": "en-liji_boss-battle", "lingzhen_foe": "en-lingzhen_foe-battle", "liugao_boss": "en-liugao_boss-battle", "liugao_guard": "en-constable-battle", "lu_liutang": "en-lu_liutang-battle", "lu_liying": "en-lu_liying-battle", "lu_muhong": "en-lu_muhong-battle", "luqian_foe": "en-luqian_foe-battle", "lz_fire": "en-lz_fire-battle", "lz_soldier": "en-soldier-battle", "monkey": "en-monkey-battle", "n_archer": "en-banditArcher-battle", "n_bandit": "en-bandit-battle", "n_bear": "en-bear-battle", "n_wolf": "en-n_wolf-battle", "niutou_bandit": "en-bandit2-battle", "officer2": "en-officer2-battle", "officer3": "en-officer2-battle", "officer4": "en-officer2-battle", "overseer_foe": "en-overseer_foe-battle", "pangwanchun_foe": "en-pangwanchun_foe-battle", "paper_soldier": "en-paper_soldier-battle", "peach_bandit": "en-bandit-battle", "qiao_foe": "en-qiao_foe-battle", "qiu_boss": "en-qiu_boss-battle", "qiu_strong": "en-qiu_boss-battle", "qz_archer": "en-archer-battle", "qz_archer2": "en-archer-battle", "qz_guard": "en-soldier-battle", "qz_soldier": "en-soldier-battle", "rascal": "en-thug-battle", "roadarcher": "en-banditArcher-battle", "roadbandit": "en-bandit-battle", "roadbrute": "en-bandit2-battle", "snake": "en-snake-battle", "snake2": "en-snake2-battle", "soldier": "en-soldier-battle", "soldier2": "en-soldier-battle", "soldier3": "en-soldier-battle", "soldier4": "en-soldier-battle", "south_archer": "en-south_archer-battle", "south_spear": "en-south_spear-battle", "sunwu_foe": "en-thug-battle", "thug": "en-thug-battle", "tiger": "en-tiger-battle", "tiger_cub": "en-tiger_cub-battle", "toad": "en-toad-battle", "wangjiang_foe": "en-bandit-battle", "well_bat": "en-bat-battle", "wolf": "en-wolf-battle", "wolf2": "en-wolf2-battle", "wutai_monk": "en-wutai_monk-battle", "wutai_monk2": "en-wutai_monk2-battle", "xiang_foe": "en-xiang_foe-battle", "ximen_boss": "en-ximen_boss-battle", "ximen_guard": "en-thug-battle", "yi_tiger": "en-yi_tiger-battle", "yin_boss": "en-yin_boss-battle", "yin_thug": "en-thug-battle", "zhangbao_foe": "en-zhangbao_foe-battle", "zhangdu_boss": "en-zhangdu_boss-battle", "zhangqing_foe": "en-zhangqing_foe-battle", "zhangtuan_boss": "en-zhangtuan_boss-battle", "zhangwang_foe": "en-zhangwang_foe-battle", "zhao_constable": "en-constable-battle", "zhoutong_boss": "en-zhoutong_boss-battle", "zhu_hook": "en-soldier-battle", "zhu_rider": "en-soldier-battle", "zhu_waiter": "en-thug-battle", "zj_ambush": "en-soldier-battle", "zj_archer": "en-archer-battle", "zj_guard": "en-soldier-battle", "zt_archer": "en-archer-battle", "zt_guard": "en-soldier-battle", "zt_spear": "en-soldier-battle"};

// Static art for creatures walking in the field: art key (or 'art:bodycolour') -> file; mirror:true when the file faces screen-left (the battle art)
WM.ASSETS.beasts = { oxboy: { file: 'oxboy' }, demonqi: { file: 'demonqi' }, golem: { file: 'golem' }, horse: { file: 'horse' }, 'wolf:c8a050': { file: 'dog' }, 'snake:e8e8e0': { file: 'white_snake' }, tiger: { file: 'en-tiger-battle', mirror: true }, wolf: { file: 'en-wolf-battle', mirror: true }, snake: { file: 'en-snake-battle', mirror: true } };

// Static party battle poses. Values are foot anchors in the 8x native PNGs.
WM.ASSETS.battlePoses = {
  "songjiang": 246,
  "lujunyi": 248,
  "wuyong": 248,
  "gongsunsheng": 248,
  "guansheng": 248,
  "linchong-official": 248,
  "linchong-exile": 248,
  "qinming": 248,
  "huyanzhuo": 248,
  "huarong": 264,
  "chaijin": 248,
  "liying": 296,
  "zhutong": 248,
  "luzhishen": 248,
  "wusong-traveler": 248,
  "wusong": 248,
  "dongping": 248,
  "zhangqing": 248,
  "yangzhi": 248,
  "xuning": 248,
  "suochao": 248,
  "daizong": 248,
  "liutang": 248,
  "likui": 248,
  "shijin": 248,
  "muhong": 248,
  "leiheng": 248,
  "lijun": 248,
  "ruanxiaoer": 248,
  "zhangheng": 248,
  "ruanxiaowu": 248,
  "zhangshun": 248,
  "ruanxiaoqi": 248,
  "yangxiong": 248,
  "shixiu": 248,
  "xiezhen": 248,
  "xiebao": 272,
  "yanqing": 248,
  "zhuwu": 248,
  "huangxin": 248,
  "sunli": 248,
  "xuanzan": 248,
  "haosiwen": 248,
  "hantao": 248,
  "pengqi": 248,
  "shantinggui": 248,
  "weidingguo": 248,
  "xiaorang": 248,
  "peixuan": 248,
  "oupeng": 248,
  "dengfei": 248,
  "yanshun": 248,
  "yanglin": 248,
  "lingzhen": 248,
  "jiangjing": 248,
  "lufang": 272,
  "guosheng": 288,
  "andaoquan": 248,
  "huangfuduan": 248,
  "wangying": 248,
  "husanniang": 248,
  "baoxu": 248,
  "fanrui": 248,
  "kongming": 248,
  "kongliang": 248,
  "xiangchong": 248,
  "ligun": 248,
  "jindajian": 248,
  "malin": 248,
  "tongwei": 248,
  "tongmeng": 248,
  "mengkang": 248,
  "houjian": 248,
  "chenda": 248,
  "yangchun": 248,
  "zhengtianshou": 248,
  "taozongwang": 248,
  "songqing": 248,
  "yuehe": 248,
  "gongwang": 248,
  "dingdesun": 248,
  "muchun": 248,
  "caozheng": 248,
  "songwan": 248,
  "duqian": 248,
  "xueyong": 248,
  "shien": 248,
  "lizhong": 248,
  "zhoutong": 248,
  "tanglong": 248,
  "duxing": 248,
  "zouyuan": 248,
  "zourun": 248,
  "zhugui": 248,
  "zhufu": 264,
  "caifu": 248,
  "caiqing": 248,
  "lili": 248,
  "liyun": 248,
  "jiaoting": 248,
  "shiyong": 248,
  "sunxin": 248,
  "gudasao": 248,
  "zhangqing2": 248,
  "sunerniang": 248,
  "wangdingliu": 248,
  "yubaosi": 272,
  "baisheng": 248,
  "shiqian": 248,
  "duanjingzhu": 248,
  "hongxin": 248,
  "wangjin": 248,
  "luda": 248,
  "chaogai": 248,
  "qiongying": 248
};
