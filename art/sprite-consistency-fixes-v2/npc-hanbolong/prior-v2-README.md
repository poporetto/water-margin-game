# npc-hanbolong review candidate

Tasks: B. Status: done.

## Changes and method

The full twelve-cell sheet was redrawn to reduce the oversized head and squat body while keeping a substantial build and original identity. Built-in image generation edited the full installed walking sheet with Song Jiang as the style reference. The generated transparent 3×4 turnaround was cropped per cell, uniformly scaled from its front neutral to 215 px, centred and anchored at y=253. Out-of-range stride head areas were gently normalized against each row’s neutral with a smooth upper-figure warp; `packed-before-head.png` preserves the prior pack.  

## Sources

- Installed edit target: `assets/sprites/npc-hanbolong.png`
- Approved style anchor: `assets/sprites/songjiang.png`
- Standing source: `art/npc-hanbolong-classic-v1/hanbolong-original.png`

## Generation prompt

> Edit the installed 12-cell walking sheet of Han Bolong, heavy-set bearded man with black topknot, brown robe with gold trim, black sash and brown boots. using Song Jiang only as the bold Classic style reference. Preserve the character identity, costume concept, original colour hues, four directions and alternating neutral/stride A/stride B gait. Draw warm readable faces where appropriate, larger dark eyes, dark stepped outlines and saturated fabric/armour. Maintain a transparent 3-column by 4-row atlas with separate native-detail figures inside every cell and no text or borders. Do not enlarge heads. Correct the oversized head and squat body to the original Classic human template.  

## Measurements and follow-up

Front neutral: 215 px (installed: 238 px). Median stride/neutral head area: 1.0048; range 0.9968–1.0132. Feet: 253 px. Per-cell bounds, area ratios and alpha checks are in `validation.json`.

Battle pose: follow-up after candidate review. This redraw changes the standing design, so an updated left-facing static combat pose should be made for the selected version before installation.
