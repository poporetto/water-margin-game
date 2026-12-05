# npc-exp_shanshiqi review candidate

Tasks: D. Status: needs-attention — Helmet plume and armour shifted toward bright orange; confirm costume tone..

## Changes and method

The full twelve-cell sheet was redrawn with darker stepped outlines, stronger original costume hues and Classic face rendering. The character’s role and costume concept are retained. Built-in image generation edited the full installed walking sheet with Song Jiang as the style reference. The generated transparent 3×4 turnaround was cropped per cell, uniformly scaled from its front neutral to 215 px, centred and anchored at y=253. No head normalization was needed.  A continuous full-sheet saturation adjustment brought the front mean from 0.7785 to 0.64 without changing geometry or alpha; `pre-saturation.png` preserves the brighter pack. 

## Sources

- Installed edit target: `assets/sprites/npc-exp_shanshiqi.png`
- Approved style anchor: `assets/sprites/songjiang.png`
- Original Expedition walk and prompt: `art/generated-missing-characters-v1/raw/walks/npc-exp_shanshiqi.png`, `art/generated-missing-characters-v1/prompts.md`

## Generation prompt

> Edit the installed 12-cell walking sheet of Shan Shiqi, sturdy commander with gold-plumed helmet, brown-ochre armour and dark beard. using Song Jiang only as the bold Classic style reference. Preserve the character identity, costume concept, original colour hues, four directions and alternating neutral/stride A/stride B gait. Draw warm readable faces where appropriate, larger dark eyes, dark stepped outlines and saturated fabric/armour. Maintain a transparent 3-column by 4-row atlas with separate native-detail figures inside every cell and no text or borders. Do not enlarge heads.   

## Measurements and follow-up

Front neutral: 215 px (installed: 227 px). Median stride/neutral head area: 0.9922; range 0.9774–1.0333. Feet: 253 px. Per-cell bounds, area ratios and alpha checks are in `validation.json`.

Battle pose: follow-up after candidate review. This redraw changes the standing design, so an updated left-facing static combat pose should be made for the selected version before installation.
