"""Integrate completed review exports without changing shipped sprite assets."""
from pathlib import Path
import json
root=Path(__file__).resolve().parents[2]
art=root/'art'
animated=dict(lujunyi='Lu Junyi',gongsunsheng='Gongsun Sheng',huarong='Hua Rong',shijin='Shi Jin')
standing=dict(daizong='Dai Zong',yanqing='Yan Qing',wangjin='Wang Jin',hongxin='Hong Xin',liutang='Liu Tang',ruanxiaoer="Ruan Xiao’er",ruanxiaowu='Ruan Xiaowu',ruanxiaoqi='Ruan Xiaoqi',baisheng='Bai Sheng',zhutong='Zhu Tong')
for id in animated: assert (art/f'{id}-classic-motion-v1/{id}-walking.png').is_file(), id
for id in standing: assert (art/f'{id}-classic-v1/{id}-review-sheet.png').is_file(), id
p=art/'luda-classic-motion-v1/in-game.js';s=p.read_text()
for id,name in animated.items():
 old="{id:'%s',name:'%s · Standing review',detail:'%s-classic-v1',standing:true,file:'art/%s-classic-v1/%s-review-sheet.png'}"%(id,name,id,id,id)
 new="{id:'%s',name:'%s · Walking review',detail:'%s-classic-motion-v1',file:'art/%s-classic-motion-v1/%s-walking.png'}"%(id,name,id,id,id)
 s=s.replace(old,new)
if "id:'daizong'" not in s:
 entries=["   {id:'%s',name:'%s · Standing review',detail:'%s-classic-v1',standing:true,file:'art/%s-classic-v1/%s-review-sheet.png'}"%(id,name,id,id,id) for id,name in standing.items()]
 s=s.replace("\n  ];",",\n"+',\n'.join(entries)+"\n  ];",1)
 s=s.replace("new Option('All characters together','all')","new Option('Next ten · Standing designs','tenbatch'),new Option('All characters together','all')")
 s=s.replace("nextbatch:['lujunyi','gongsunsheng','huarong','shijin']}","nextbatch:['lujunyi','gongsunsheng','huarong','shijin'],tenbatch:"+json.dumps(list(standing))+"}")
 s=s.replace("const columns=Math.min(5,entries.length)","const columns=Math.min(selection==='all'?8:5,entries.length)")
 s=s.replace("mapId='zhugui_in',facing=", "mapId=['all','tenbatch'].includes(selection)?'liangshan':'zhugui_in',facing=")
 s=s.replace("  location(mapId);", "  document.getElementById('preview-map').value=mapId;\n  location(mapId);",1)
 s=s.replace("if(selection==='all'&&mapId==='zhugui_in')", "if(['all','tenbatch'].includes(selection)&&mapId==='zhugui_in')")
p.write_text(s)
template=(art/'luda-classic-motion-v1/in-game.html').read_text()
def page(id,title):
 import re
 t=re.sub(r'<title>.*?</title>',f'<title>{title}</title>',template)
 t=re.sub(r'<body[^>]*>',f'<body data-character="{id}">',t)
 return t
for id,name in animated.items():(art/f'{id}-classic-motion-v1/in-game.html').write_text(page(id,name+' · Classic walking review'))
for id,name in standing.items():(art/f'{id}-classic-v1/in-game.html').write_text(page(id,name+' · Classic standing review'))
(art/'classic-batch-2026-10-23/animation.html').write_text(page('nextbatch','Four approved characters · Walking review'))
(art/'classic-batch-2026-10-23/standing.html').write_text(page('tenbatch','Next ten characters · Standing review'))
