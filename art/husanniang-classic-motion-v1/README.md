# husanniang Classic four-direction walking review

Built-in image_gen native directional strips; exact prompts and provenance retained. Approved front/left/back neutral PNGs are copied byte-exact. Right is separately authored. 192 × 256 cells, artScale 8, logical 24 × 32, engine cycle 0,1,0,2. One uniform scale per direction, direct nearest sampling from native source; raw RGBA packing preserves colors and alpha. Full source-scale master retained. No palette reduction or head splices.

[Comparison](compare.html). Review candidate; production unchanged. Check progress.json for actual completion status.

Selected targeted corrections use entire imagegen full-body frames. Each native correction and exact prompt is retained with its own `*-single-generation.json`. One uniform nearest-neighbour resolution calibration maps the entire generated figure back to the original native frame height; whole-frame RGBA copies preserve the other slots byte-exact. `generation.json` records each selected source, calibration, and prior strip. No head/body rectangles are spliced.
