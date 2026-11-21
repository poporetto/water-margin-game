# Remaining NPC sprite reviews

[Shared game preview](../luda-classic-motion-v1/in-game.html) · [Standing progress](progress.json) · [Movement evidence](movement-inventory.json)

The roster covers the 111 named NPCs and 32 generic roles missing custom sprites after the first two NPC batches. Each candidate uses the character's portrait or game costume and the original Classic Song Jiang proportions. The exact built-in imagegen prompt, native PNG, 192×256 standing views and validation report are saved in the NPC's folder. The game preview draws every standing entry at frame zero.

The movement inventory records script and map lines for explicit movement, walking exits, followers and wandering. A staged spawn depends on scene conditions and needs review before it enters the walking queue. Standing roles receive the three still views.

Pack and validate newly generated candidates with `node pack-pending.cjs` using the same Sharp dependency as the earlier batches. Render the chosen IDs on Liangshan with `node render-contact.cjs ID…`. After looking at the three directions on the game background, use `python3 publish.py ID…` to add passing candidates to the shared preview.

The [static animal and enemy gallery](../classic-static-combat-v1/index.html) contains the individual still images that passed review.
