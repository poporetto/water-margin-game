# Daoist standing source cleanup proposal

The approved front, left and back standing frames contain a visible tinted alpha rectangle. The held walking sheet uses those frames as exact neutral poses, so publishing it would carry the haze into the game.

The user approved the three clean standing views in this folder for the Daoist's walking review. They were generated separately from the original native crops and keep the Daoist's face, hair ornament, indigo robe and proportions. The original crops and held v1 walking sheet are archived in their existing folders.

Review [game-comparison.png](game-comparison.png) and [detail-comparison.png](detail-comparison.png): the top row is the unchanged approved source; the bottom row is the proposed clean cutout. Columns are front, left and back. The new views are packed as 192×256 RGBA cells with nearest source sampling and no palette reduction. The three approved source file hashes still match `classic-batch-story-npc-motion-v1/batch.json`; the proposed cells have zero alpha outside the figure area.

The first full-triptych imagegen cleanup kept the haze, so `triptych-raw.png` is retained as a rejected attempt. `*-cutout-prompt.txt` and `*-cutout-raw.png` preserve the three successful single-view generations. `proposal.json` records the exact source and output paths.

The shared selector uses [Daoist walking v2](../npc-daoistA-classic-motion-v2/npc-daoistA-walking.png). The front, left and back neutral PNGs are exact copies of the approved cutouts. The right and back rows use newly authored second strides to show opposing phases. The v2 folder contains the exact prompts, raw sources, lossless packing report and game background comparison.
