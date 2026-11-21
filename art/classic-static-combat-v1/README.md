# Static animal and enemy art

[Review gallery](index.html) · [Progress](progress.json) · [NPC standing review](../classic-batch-remaining-npcs-v1/in-game.html)

The roster covers the 136 registered battle enemies and seven additional field creature appearances. Enemy entries with identical game art settings share one design. The roster records every alias, the referenced character art and each subject's expected facing.

Each design has one transparent PNG. Battle sprites face left and field-only creature references face right, following the game's two art conventions. The previews use the game's battle backgrounds.

`sources/` contains the native generated sheets and exact prompts. `candidates/` contains the separate 256px-high RGBA exports and packing records. Packing samples the native RGBA values directly and retains the soft edges around solid pixels. The width varies to preserve scale and leave room for weapons and tails. The gallery includes visually reviewed candidates. No production files are needed for the preview.
