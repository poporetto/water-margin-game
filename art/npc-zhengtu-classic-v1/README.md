# Zheng the Butcher Classic v1 standing review

[Compare with installed Song Jiang and actual interior](compare.html). Front, true screen-left and direct back standing views are complete at 192 × 256 with 24 × 32 logical size and artScale 8. Native artwork and all existing exported PNGs are unchanged. Original Classic adult proportions and portrait identity are retained.

The earlier dark-rectangle suspicion was hidden RGB in transparent pixels: alpha-aware composites on the actual game interior and pale green show clean empty space, without haze. No native redraw, recolouring or alpha stripping was needed. Saved alpha-game-review.png and alpha-flat-review.png show those checks.

check-assets.cjs passes dimensions, no clipping, transparency, repeated standing atlas rows and blank right row. alpha-review.json records native RGBA tuple membership and visual checks; continuation-review.json retains frozen prior hashes. generation.json and saved prompts preserve provenance. Old Jin’s earlier native and unused correction prompts remain history where present.

Worker review passed; independent parent review pending. Standing review candidate only: no new approval, right view, walking, battle or production installation.
