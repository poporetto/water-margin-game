# Ou Peng Classic walking review

Four directions, 192 × 256 cells at 8× density, 24 × 32 logical size. Original front/left/back standing frames are retained byte-for-byte; right-facing art is authored separately. Neutral → stride A → neutral → stride B.

Sol medium produced native imagegen strips and phase corrections, with selected prompt/output records in generation.json and per-direction generation files. Full-resolution sources and the source-scale master are retained. The source sampler preserves native RGBA and copies cells into the atlas without resampling.

The user-authorized colour-only finish softens B-frame shoulder/chest gold differences against the same-direction neutral/A. It uses bounded continuous channel transforms, preserves all alpha, invisible RGB, dark outlines and pixel positions, and leaves face/skin and other material regions protected. See colour-correct.cjs, colour-correction.json and pre-colour-v1/. Running pack.cjs restores uncorrected native exports; run colour-correct.cjs afterward to restore this finish.

Packed and game-background visual review, exact-neutral/source/pre-colour/atlas audits pass. This is an animation review, not production installation.
