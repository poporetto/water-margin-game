"""Pack native imagegen standing designs without modifying artwork."""
from pathlib import Path
import json,os,subprocess
root=Path(__file__).resolve().parents[1]
ids='huyanzhuo liying dongping zhangqing xuning suochao muhong zhangheng xiezhen xiebao zhuwu huangxin sunli xuanzan haosiwen hantao pengqi shantinggui weidingguo xiaorang'.split()
names='Huyan Zhuo|Li Ying|Dong Ping|Zhang Qing|Xu Ning|Suo Chao|Mu Hong|Zhang Heng|Xie Zhen|Xie Bao|Zhu Wu|Huang Xin|Sun Li|Xuan Zan|Hao Siwen|Han Tao|Peng Qi|Shan Tinggui|Wei Dingguo|Xiao Rang'.split('|')
env=os.environ.copy()
env['NODE_PATH']='/Users/andriastaniwan/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'
batch=[]
for id,name in zip(ids,names):
 d=root/(id+'-classic-v1')
 if not (d/(id+'-original.png')).exists():continue
 for f in ['pack.cjs','check-assets.cjs','compare.html','in-game.html']:
  txt=((root/'classic-batch-next20-v1'/'pack-template.cjs') if f=='pack.cjs' else (root/'chaijin-classic-v1'/f)).read_text().replace('chaijin',id).replace('Chai Jin',name)
  if id in ['huyanzhuo','suochao','zhangheng','sunli']:txt=txt.replace('228/', '244/').replace('height: 228','height: 244')
  (d/f).write_text(txt)
 subprocess.run(['node',str(d/'pack.cjs')],env=env,check=True,stdout=subprocess.DEVNULL)
 subprocess.run(['node',str(d/'check-assets.cjs')],env=env,check=True,stdout=subprocess.DEVNULL)
 (d/'README.md').write_text(f'# {name} Classic standing review\n\nFront/left/back only. Built-in imagegen used own portrait and original Song Jiang Classic style. Native PNG and exact prompt retained. One shared nearest-neighbour source reduction; original colors and alpha, no quantization. Right view, walking and battle pending. Not installed in production.\n')
 g=json.loads((d/'generation.json').read_text());g.update(name=name,nativeSource=id+'-original.png',selectedPrompt=json.loads((d/'correction-selected.json').read_text())['selectedPrompt'] if (d/'correction-selected.json').exists() else 'prompt-v1.txt',portrait=f'assets/portraits/{id}-expressions.png',style='art/songjiang-style-variations-v8/variant-a-original.png',status='packed-review-ready')
 (d/'generation.json').write_text(json.dumps(g,indent=2))
 batch.append(dict(id=id,name=name,folder=id+'-classic-v1',status='correction-pending' if id in ['huangxin','xuanzan'] and not (d/'correction-selected.json').exists() else 'packed-review-ready'))
(root/'classic-batch-next20-v1'/'batch.json').write_text(json.dumps(batch,indent=2))
(root/'classic-batch-next20-v1'/'progress.json').write_text(json.dumps(dict(status='in-progress' if len(batch)<20 else 'packed-review-ready',packed=[x['id'] for x in batch],remaining=[id for id in ids if id not in [x['id'] for x in batch]]),indent=2))
print('Packed',len(batch),'of 20')
