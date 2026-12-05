# zhangheng walking scale correction

Repacked all twelve frames from native walking sources in `art/zhangheng-classic-motion-v1`. One multiplier, 227/240 = 0.945833333, applies to every source scale. Nearest-neighbour sampling preserves native detail; feet remain on the prior baseline and horizontal placement follows the prior body centre. `packing.json` records every crop and scale.
