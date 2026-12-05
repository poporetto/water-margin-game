> **Not installed.** On 5 December 2026 the user chose to keep this character at their deliberate taller height. The installed sheet is the previous motion version, restored from git, and the battle pose was repacked to match it (see `art/field-sprite-repack-v1/battle-restored-tall.json`). This folder is kept as a record of the 227 px repack.

# caozheng walking scale correction

Repacked all twelve frames from native walking sources in `art/caozheng-classic-motion-v1`. One multiplier, 227/242 = 0.938016529, applies to every source scale. Nearest-neighbour sampling preserves native detail; feet remain on the prior baseline and horizontal placement follows the prior body centre. `packing.json` records every crop and scale.
