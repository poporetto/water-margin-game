# npc-executioner: walk head correction

Source: `assets/sprites/npc-executioner.png`. No generated imagery.

Each row's neutral (column 0) is pixel exact. The stride heads were resampled around their own centre and smoothly returned to the original torso by 36% of the figure height. The lower body, legs, gait, and baseline are pixel exact. Factor was selected per cell against that row's neutral using the audit's top-20%-opaque-area metric. No rectangular cut or pasted collar was used.

Median stride/neutral head area: 1.0051. See `validation.json` for every cell.

Prompt: none (deterministic resampling). Review at 2× for eyes, headwear, hair, ribbons, collar and outline continuity before install.

Removed 6 tiny isolated resampling speck(s) absent from the installed source.

Removed 9 tiny isolated resampling speck(s) absent from the installed source.
