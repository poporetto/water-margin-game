> **Not installed.** On 5 December 2026 the user chose to keep this character at their deliberate taller height. The installed sheet is the previous motion version, restored from git, and the battle pose was repacked to match it (see `art/field-sprite-repack-v1/battle-restored-tall.json`). This folder is kept as a record of the 227 px repack.

# taozongwang walking scale correction

Repacked all twelve frames from native walking sources in `art/taozongwang-classic-motion-v2`. One multiplier, 227/244 = 0.930327869, applies to every source scale. Nearest-neighbour sampling preserves native detail; feet remain on the prior baseline and horizontal placement follows the prior body centre. `packing.json` records every crop and scale.
