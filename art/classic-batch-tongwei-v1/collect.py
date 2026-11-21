from pathlib import Path
import json
h=Path(__file__).resolve().parent;b=json.loads((h/'batch.json').read_text())
for c in b:
 d=h.parent/c['folder'];p=d/'asset-checks.json'
 if p.exists() and (d/'generation.json').exists() and all(json.loads(p.read_text())['checks'].values()):c['status']='packed-review-ready'
(h/'batch.json').write_text(json.dumps(b,indent=2)+'\n')
print('Packed candidates:',', '.join(c['id'] for c in b if c['status']=='packed-review-ready'))
