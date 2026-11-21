"""Read-only checkpoint summary for the walking batch."""
from pathlib import Path
import json
hub = Path(__file__).resolve().parent
batch = json.loads((hub/'batch.json').read_text())
published = set(json.loads((hub/'progress.json').read_text())['published'])
for c in batch['characters']:
    d = hub.parent/c['motion']
    p = d/'progress.json'
    state = json.loads(p.read_text()).get('status', 'unknown') if p.exists() else 'not-started'
    raw = sum((d/(direction+'-raw.png')).exists() for direction in ['front','left','right','back'])
    print(c['id'], 'PUBLISHED' if c['id'] in published else state, str(raw)+'/4 native directions')
