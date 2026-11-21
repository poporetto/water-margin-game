# shantinggui Classic walking v2 review

Four separately generated native directional strips, exact approved front/left/back neutral PNGs, separately authored right neutral, and whole-frame targeted source corrections when required. Source paths, exact prompts and hashes are retained in generation.json and individual correction records.

192 × 256 cells, 576 × 1024 sheet, logical 24 × 32, artScale 8, engine phase mapping 0,1,0,2. Sampling copies original native RGBA tuples directly once with nearest coordinates; it does not use premultiplied resize/compositing or palette reduction. Selected stride materials receive the recorded colour-only correction. Whole-frame source calibration changes density uniformly, never body geometry. One shared directional scale, stable face/torso registration, no plume/cape anchor, width shrink or placement clamp. A native source-scale master is retained.

[Normal/detail animated comparison](compare.html), with pause, step and speed. Validator checks exact frozen neutrals, distinct phases, no clipping, lossless atlas and visible RGBA tuple membership in the original selected source. See progress.json for actual review status. Production unchanged.

The user explicitly authorized colour-only correction for this new20 batch on26October2026: “Yes—use colour-only correction for this batch.” Use continuous material-aware matching only when needed, preserving every alpha byte, transparent RGB, pixel position, near-black outline, Lab L* ≤ 8 outlines and detail; no palette reduction. When applied, `colour-correction.json` records pre-colour source frames, factors and before/after metrics. Native tuple audits then apply to those pre-colour frames; final colour-only invariants are separately validated. Native originals/source-scale master remain unchanged.

## Revision v2

The v1 exports remain in the sibling folder. Front geometry was regenerated against the exact approved neutral; Han Tao also uses two targeted full-body left-stride helmet edits. Other side and rear body geometry was retained after head shell, face, shoulder and torso review; plume and swung arms explain larger full-alpha spans. The approved front, left and back neutral PNGs remain byte-identical. `pre-colour-v2/` holds each native-sampled stride before continuous material-tone adjustment. `colour-correction.json` records every changed frame and factor. `compare.html` shows approved neutral, v1 and v2 at the same world size. Publication awaits parent QA.
