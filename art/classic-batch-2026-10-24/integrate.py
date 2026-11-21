"""Publish completed review batches into the shared local preview, never production."""
from pathlib import Path
import argparse,json,re
art=Path(__file__).resolve().parents[1]
motion=dict(daizong='Dai Zong',yanqing='Yan Qing',wangjin='Wang Jin',hongxin='Hong Xin',liutang='Liu Tang',ruanxiaoer='Ruan Xiao’er',ruanxiaowu='Ruan Xiaowu',ruanxiaoqi='Ruan Xiaoqi',baisheng='Bai Sheng',zhutong='Zhu Tong')
standing=dict(leiheng='Lei Heng',chaijin='Chai Jin',zhangshun='Zhang Shun',lijun='Li Jun',shixiu='Shi Xiu',yangxiong='Yang Xiong',shiqian='Shi Qian',husanniang='Hu Sanniang',qinming='Qin Ming',guansheng='Guan Sheng')
parser=argparse.ArgumentParser();parser.add_argument('stage',choices=['standing','motion']);args=parser.parse_args()
characters=standing if args.stage=='standing' else motion
suffix='classic-v1' if args.stage=='standing' else 'classic-motion-v1'
for cid in characters:
 d=art/f'{cid}-{suffix}'
 for file in [f'{cid}-review-sheet.png' if args.stage=='standing' else f'{cid}-walking.png','compare.html','asset-checks.json' if args.stage=='standing' else 'validation.json']:assert(d/file).is_file(),str(d/file)
 readiness=json.loads((d/('generation.json' if args.stage=='standing' else 'progress.json')).read_text())
 assert readiness.get('status')=='review-ready',cid+' still requires visual review'
p=art/'luda-classic-motion-v1/in-game.js';s=p.read_text()
for cid,name in characters.items():
 entry="{id:'%s',name:'%s · %s review',detail:'%s-%s',%sfile:'art/%s-%s/%s-%s.png'}"%(cid,name,'Standing' if args.stage=='standing' else 'Walking',cid,suffix,'standing:true,' if args.stage=='standing' else '',cid,suffix,cid,'review-sheet' if args.stage=='standing' else 'walking')
 pattern=r"\{id:'"+cid+r"',[^\n]+?\}"
 if re.search(pattern,s):s=re.sub(pattern,lambda _:entry,s,count=1)
 else:s=s.replace('\n  ];',',\n   '+entry+'\n  ];',1)
if args.stage=='standing' and "'newtenbatch'" not in s:
 s=s.replace("new Option('All characters together','all')","new Option('Next ten · New standing designs','newtenbatch'),new Option('All characters together','all')")
 s=s.replace("const groups={","const groups={newtenbatch:"+json.dumps(list(standing))+",")
 s=s.replace("['all','tenbatch']","['all','tenbatch','newtenbatch']")
if args.stage=='motion':s=s.replace("'Dai Zong batch · Mixed review','tenbatch'","'Ten approved characters · Walking reviews','tenbatch'").replace("'Next ten · Standing designs','tenbatch'","'Ten approved characters · Walking reviews','tenbatch'")
s=s.replace("selection==='all'?8:5","selection==='all'?(entries.length>24?10:8):5")
s=s.replace("?'Left to right, top row first: '+entries.map(c=>c.name).join(' · ')","?(selection==='all'?entries.length+' characters. Select an individual for a closer comparison.':'Left to right, top row first: '+entries.map(c=>c.name).join(' · '))")
p.write_text(s)
template=(art/'luda-classic-motion-v1/in-game.html').read_text()
def page(cid,title):
 t=re.sub(r'<title>.*?</title>',f'<title>{title}</title>',template)
 return re.sub(r'<body[^>]*>',f'<body data-character="{cid}">',t)
for cid,name in characters.items():(art/f'{cid}-{suffix}/in-game.html').write_text(page(cid,name+' · Classic '+args.stage+' review'))
(Path(__file__).parent/(args.stage+'.html')).write_text(page('newtenbatch' if args.stage=='standing' else 'tenbatch','Classic character batch · '+args.stage))
print('Integrated '+args.stage+' review batch: '+', '.join(characters))
