# Assigned tone-only refinement review

Fifteen motion-v2 review folders were regenerated directly from their exact motion-v1 frame PNGs. The script uses exclusive, priority-ordered material masks and fixed canvas anatomy bands. Face/hand skin pixels remain exact. No production sprite or shared preview was changed.

## Material mask sanity

The classifier applies one label per opaque pixel. It assigns silver/ivory, blue, green, olive, gold, red, brown, or dark neutral in priority order, after protecting skin. Red is enabled only for characters with red costume material. Fixed y bands are head 0–95, torso 96–175, and lower 176–255; moving plumes do not alter the band boundary. The representative mask image shows Huyan Zhuo, Wei Dingguo, Zhang Heng, Xie Zhen, and Xie Bao at full frame size. The independent validator confirms zero overlapping mask assignments and unchanged protected skin in all frames.

## Representative local patches

CIELAB L figures are shadow / midtone / highlight quantiles (10th / 50th / 90th). The after values use the *same original patch mask* as before.

| Frame and material | Pixels | Standing L | Before L | After L | Decision |
|---|---:|---|---|---|---|
| huyanzhuo front-1.png head/silver_ivory | 1110 | 65.9/79.9/92.7 | 69.1/84.8/94.7 | 67.3/82.2/93.5 | adjusted |
| huyanzhuo front-1.png torso/blue | 1775 | 10.0/19.2/26.4 | 9.6/20.0/30.8 | 9.6/19.6/28.2 | adjusted |
| weidingguo front-1.png torso/red_cloth | 2815 | 14.1/31.7/54.1 | 15.3/31.8/53.0 | 15.3/31.8/53.0 | already matched |
| weidingguo front-1.png torso/gold_metal | 364 | 61.3/73.3/77.7 | 59.0/73.0/81.3 | 59.0/73.0/81.3 | already matched |
| zhangheng front-1.png torso/olive | 1341 | 12.7/23.0/34.5 | 16.4/27.9/44.5 | 14.4/25.2/39.1 | adjusted |
| zhangheng front-1.png torso/brown_leather | 1320 | 12.2/23.3/54.1 | 12.8/29.9/69.3 | 12.5/26.3/63.0 | adjusted |
| xiezhen front-1.png torso/brown_leather | 2626 | 14.9/28.9/46.8 | 15.9/31.6/49.8 | 15.9/31.6/49.8 | already matched |
| xiezhen front-1.png torso/silver_ivory | 508 | 62.7/74.7/85.4 | 62.8/78.6/87.4 | 62.8/76.4/86.3 | adjusted |
| xiebao front-1.png torso/brown_leather | 1805 | 12.3/30.0/56.7 | 13.2/30.0/60.0 | 13.2/30.0/60.0 | already matched |
| xiebao front-1.png torso/silver_ivory | 296 | 81.3/87.2/90.8 | 68.4/87.0/89.3 | 75.0/87.1/90.1 | adjusted |

## Batch results

| Character | Adjusted material patches | Already matched patches | L gap before → after |
|---|---:|---:|---|
| huyanzhuo | 57 | 60 | 3.34 → 1.60 |
| liying | 56 | 30 | 4.67 → 2.23 |
| dongping | 49 | 42 | 3.06 → 1.45 |
| zhangqing | 65 | 52 | 5.19 → 2.49 |
| xuning | 48 | 45 | 3.35 → 1.84 |
| suochao | 68 | 36 | 3.94 → 2.12 |
| zhangheng | 59 | 21 | 4.34 → 2.19 |
| xiezhen | 39 | 32 | 4.10 → 1.97 |
| xiebao | 41 | 42 | 3.08 → 1.49 |
| huangxin | 78 | 37 | 4.07 → 2.07 |
| sunli | 55 | 41 | 4.27 → 2.05 |
| xuanzan | 42 | 46 | 3.82 → 1.92 |
| haosiwen | 47 | 74 | 3.50 → 1.65 |
| pengqi | 42 | 48 | 4.39 → 2.22 |
| weidingguo | 61 | 43 | 3.81 → 1.87 |

Each folder contains `pre-colour-v1/`, `baseline-sha256.json`, `material-diagnostics.json`, `generation.json`, `validation.json`, `progress.json`, raw RGBA strips, and a raw RGBA atlas. `assigned-before-after.jpg` pairs v1 and v2 in all four directions; five `*-fullres-review.png` images show representative patches at full cell resolution. `representative-material-masks.png` shows the exclusive masks. Reproduce with `correct_assigned_tones.py` and independently validate with `validate_assigned_tones.py`. The validator confirms alpha, transparent RGB, Lab L≤8 outlines, protected skin, neutral hashes, v1 pre-colour copies, and raw atlas bytes.
