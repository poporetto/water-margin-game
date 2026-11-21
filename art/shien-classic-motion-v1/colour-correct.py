"""Shi En material-only continuous tone matching from native packed frames."""
from pathlib import Path
import hashlib, json, shutil
import numpy as np
from PIL import Image

p = Path(__file__).resolve().parent
pre = p / 'pre-colour'
pre.mkdir(exist_ok=True)
dirs = ('front', 'left', 'right', 'back')

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def read(path):
    return np.array(Image.open(path).convert('RGBA'))

def masks(a):
    rgb = a[:, :, :3].astype(np.float32)
    r, g, b = rgb.transpose(2, 0, 1)
    yy = np.arange(256)[:, None]
    xx = np.arange(192)[None, :]
    opaque = a[:, :, 3] >= 200
    region = (yy >= 60) & (yy < 190)
    srgb = rgb / 255.0
    linear = np.where(srgb <= .04045, srgb / 12.92, ((srgb + .055) / 1.055) ** 2.4)
    luminance = .2126 * linear[:, :, 0] + .7152 * linear[:, :, 1] + .0722 * linear[:, :, 2]
    lightness = np.where(luminance > 216 / 24389, 116 * np.cbrt(luminance) - 16, 24389 / 27 * luminance)
    dark = lightness <= 8
    skin = (r > g * 1.22) & (g > b * 1.14) & (r > 90) & (((xx < 72) | (xx > 120)) | (yy < 85))
    blue = opaque & region & ~dark & ~skin & (b > r * 1.10) & (g > r * 1.08) & (b < 160)
    gold = opaque & region & ~dark & ~skin & ~blue & (r > g * 1.07) & (g > b * 1.28) & (g > 65) & (r > 110)
    cream = opaque & region & ~dark & ~skin & ~blue & ~gold & (r > 125) & (g > 115) & (b > 100) & (r / np.maximum(g, 1) < 1.32) & (g / np.maximum(b, 1) < 1.32)
    assert not np.any(blue & gold) and not np.any(blue & cream) and not np.any(gold & cream)
    return {'blue_robe': blue, 'gold_brocade': gold, 'cream_trim': cream}, skin, dark

def adjust(a, ref):
    out = a.copy()
    source_masks, skin, dark = masks(a)
    ref_masks, _, _ = masks(ref)
    reports = {}
    for name, mask in source_masks.items():
        vals = a[:, :, :3][mask].astype(np.float32)
        refvals = ref[:, :, :3][ref_masks[name]].astype(np.float32)
        if len(vals) < 50 or len(refvals) < 50:
            reports[name] = {'status': 'insufficient pixels', 'pixels': int(len(vals)), 'referencePixels': int(len(refvals))}
            continue
        sq = np.quantile(vals, [.1, .5, .9], axis=0)
        rq = np.quantile(refvals, [.1, .5, .9], axis=0)
        delta = np.clip((rq - sq) * .86, -25, 25)
        active = bool(np.max(np.abs(delta)) >= 3)
        if active:
            moved = vals.copy()
            for ch in range(3):
                moved[:, ch] += np.interp(vals[:, ch], sq[:, ch], delta[:, ch])
            out[:, :, :3][mask] = np.rint(np.clip(moved, 0, 255)).astype(np.uint8)
        reports[name] = {
            'pixels': int(len(vals)), 'referencePixels': int(len(refvals)),
            'beforeRGB10_50_90': np.rint(sq).astype(int).tolist(),
            'referenceRGB10_50_90': np.rint(rq).astype(int).tolist(),
            'appliedOffset10_50_90': np.round(delta, 1).tolist() if active else [[0,0,0]] * 3,
            'afterRGB10_50_90': np.rint(np.quantile(out[:, :, :3][mask], [.1, .5, .9], axis=0)).astype(int).tolist(),
            'status': 'adjusted' if active else 'already matched'
        }
    assert np.array_equal(a[:, :, 3], out[:, :, 3])
    assert np.array_equal(a[:, :, :3][a[:, :, 3] == 0], out[:, :, :3][a[:, :, 3] == 0])
    assert np.array_equal(a[dark], out[dark])
    assert np.array_equal(a[skin], out[skin])
    assert np.array_equal(a[:, :, 3] > 0, out[:, :, 3] > 0)
    return out, reports, int(np.count_nonzero(np.any(a != out, axis=2)))

frames = json.loads((p / 'frames.json').read_text())
records = []
for d in dirs:
    ref = read(p / ('left-0.png' if d == 'right' else f'{d}-0.png'))
    row = next(x for x in frames['reports'] if x['facing'] == d)
    for c in ([0, 1, 2] if d == 'right' else [1, 2]):
        name = f'{d}-{c}.png'
        dst, before = p / name, pre / name
        if not before.exists():
            shutil.copy2(dst, before)
        a = read(before)
        out, reports, count = adjust(a, ref)
        if count:
            Image.fromarray(out, 'RGBA').save(dst)
        else:
            shutil.copy2(before, dst)
        item = row.get('frameSources', row.get('placements'))[c]
        records.append({
            'file': name, 'before': str(before.relative_to(p)),
            'beforeSha256': sha(before), 'afterSha256': sha(dst),
            'beforeSource': item.get('file', item.get('source')),
            'changedPixels': count, 'materials': reports,
            'alphaPreserved': True, 'transparentRGBPreserved': True,
            'darkOutlinesPreserved': True, 'protectedSkinPreserved': True,
            'geometryUnchanged': True
        })
for d in dirs:
    strip = Image.new('RGBA', (576, 256))
    for c in range(3):
        strip.paste(Image.open(p / f'{d}-{c}.png').convert('RGBA'), (c * 192, 0))
    strip.save(p / f'{d}-strip.png')
atlas = Image.new('RGBA', (576, 1024))
for row, d in enumerate(dirs):
    for c in range(3):
        atlas.paste(Image.open(p / f'{d}-{c}.png').convert('RGBA'), (c * 192, row * 256))
atlas.save(p / 'shien-walking.png')
atlas.resize((2304, 4096), Image.Resampling.NEAREST).save(p / 'shien-walking-master.png')
(p / 'colour-correction.json').write_text(json.dumps({
    'authorization': 'User authorized continuous scripted colour-only tone matching for the full Tong Wei walking batch',
    'method': 'Exclusive blue-robe, gold-brocade and cream-trim masks in anatomical bands; continuous bounded RGB quantile offsets from exact same-direction neutrals (left neutral for authored right); exact skin/alpha/transparent RGB/near-dark outlines/geometry',
    'script': 'colour-correct.py', 'preColourSource': 'native packed motion-v1 frames',
    'frames': records
}, indent=2) + '\n')
print('shien changed', sum(x['changedPixels'] for x in records), 'pixels')
