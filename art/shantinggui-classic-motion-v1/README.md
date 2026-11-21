# shantinggui Classic walking review

Four separately generated native directional strips, exact approved front/left/back neutral PNGs, separately authored right neutral, and whole-frame targeted source corrections when required. Source paths, exact prompts and hashes are retained in generation.json and individual correction records.

192 × 256 cells, 576 × 1024 sheet, logical 24 × 32, artScale 8, engine phase mapping 0,1,0,2. Sampling copies original native RGBA tuples directly once with nearest coordinates; it does not use premultiplied resize/compositing, recolouring or palette reduction. Whole-frame source calibration changes density uniformly, never body geometry. One shared directional scale, stable face/torso registration, no plume/cape anchor, width shrink or placement clamp. A native source-scale master is retained.

[Normal/detail animated comparison](compare.html), with pause, step and speed. Validator checks exact frozen neutrals, distinct phases, no clipping, lossless atlas and visible RGBA tuple membership in the original selected source. See progress.json for actual review status. Production unchanged.

The user explicitly authorized colour-only correction for this new20 batch on26October2026: “Yes—use colour-only correction for this batch.” Use continuous material-aware matching only when needed, preserving every alpha byte, transparent RGB, pixel position, near-black outline, skin/ivory protection and detail; no palette reduction. When applied, `colour-correction.json` records pre-colour source frames, factors and before/after metrics. Native tuple audits then apply to those pre-colour frames; final colour-only invariants are separately validated. Native originals/source-scale master remain unchanged.
