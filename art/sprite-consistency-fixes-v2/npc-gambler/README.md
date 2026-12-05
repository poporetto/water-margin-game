# npc-gambler: walk head correction

Source: `assets/sprites/npc-gambler.png`. No generated imagery.

Each row's neutral (column 0) is pixel exact. The stride heads were resampled around their own centre and smoothly returned to the original torso by 36% of the figure height. The lower body, legs, gait, and baseline are pixel exact. Factor was selected per cell against that row's neutral using the audit's top-20%-opaque-area metric. No rectangular cut or pasted collar was used.

Median stride/neutral head area: 1.0053. See `validation.json` for every cell.

Prompt: none (deterministic resampling). Review at 2× for eyes, headwear, hair, ribbons, collar and outline continuity before install.

Skin-tone matching: stride face pixels in the front and side rows received a small continuous RGB correction toward that row’s neutral skin medians. Alpha and position remain unchanged. The back row was untouched.

Removed 1 tiny isolated resampling speck(s) absent from the installed source.

Removed 1 tiny isolated resampling speck(s) absent from the installed source.
