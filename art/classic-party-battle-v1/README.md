# Party battle poses

[Battlefield preview](index.html) · [Weapon references](weapons.json) · [Roster](roster.json) · [Packing checks](validation.json)

The roster includes the 108 Stars, five playable guests, and the two additional outfits for Lin Chong and Wu Song. Each candidate is one transparent, left-facing battle pose based on the corresponding in-game standing sprite. The gallery compares the pose against a right-facing enemy or against the character's standing sprite, using the game's battle backgrounds and sprite scales.

Weapon references point to the 120-chapter edition of *Water Margin*. A direct reference describes the character using or carrying the equipment. A shared reference describes what a named group carries. A role reference uses a prop based on the character's work or actions where the passage leaves their weapon unspecified. The nine support characters are included because this is a roster-wide art review.

The `sources/` folder retains the original generated PNGs and prompts. The `poses.json` file records the torso center, crown, and planted-foot coordinates used to pack each pose. The packer uses a uniform scale derived from the standing reference and samples RGBA directly from the original PNG. It adds width for long weapons, preserves the body center, and skips faint pixels detached from the silhouette. Reviewed exports are installed in the game and GitHub Pages build for battles and duels. Both builds register the packed foot anchors in the asset manifest.
