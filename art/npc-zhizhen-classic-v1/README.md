# Abbot Zhizhen Classic v1 standing review

[Compare with installed Song Jiang and actual interior](compare.html). Built-in imagegen authored the native front, true screen-left and direct back strip from the character portrait, approved Original Classic style and actual installed Song Jiang neutral. Exact prompt and native source are preserved in this folder; generation.json records hashes and generated output path.

The 192 × 256 directional frames retain 24 × 32 logical world size at artScale 8. pack.cjs uses one uniform scale across all directions, direct nearest raw RGBA tuple sampling and byte-copy atlas packing. No palette reduction or colour correction.

check-assets.cjs passes transparency, dimensions, no clipped cell edges, identical standing rows and blank right row. alpha-review.json confirms all visible frame RGBA tuples occur in the native source and records visual direction/identity checks. alpha-game-review.png and alpha-flat-review.png show clean transparency on the actual game interior and pale green.

Worker checks passed; independent parent review pending. Standing review candidate only, with no approval, right-facing, walking, battle or production installation.
