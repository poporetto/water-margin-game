# mengkang review candidate

Tasks: C. Status: done.

## Changes and method

Faces have warmer skin, larger dark readable eyes and bolder dark contours; costume colours are more saturated at the same hue. Proportions and four-way gait are retained. Built-in image generation edited the full installed walking sheet with Song Jiang as the style reference. The generated transparent 3×4 turnaround was cropped per cell, uniformly scaled from its front neutral to 227 px, centred and anchored at y=253. Out-of-range stride head areas were gently normalized against each row’s neutral with a smooth upper-figure warp; `packed-before-head.png` preserves the prior pack.  

## Sources

- Installed edit target: `assets/sprites/mengkang.png`
- Approved style anchor: `assets/sprites/songjiang.png`
- Earlier standing and motion art: `art/mengkang-classic-v*/`, `art/mengkang-classic-motion-v*/`

## Generation prompt

> Edit the installed 12-cell walking sheet of Meng Kang, youthful clean-shaven man with long black hair, indigo robe, cream cuffs and brown shoulder straps. using Song Jiang only as the bold Classic style reference. Preserve the character identity, costume concept, original colour hues, four directions and alternating neutral/stride A/stride B gait. Draw warm readable faces where appropriate, larger dark eyes, dark stepped outlines and saturated fabric/armour. Maintain a transparent 3-column by 4-row atlas with separate native-detail figures inside every cell and no text or borders. Do not enlarge heads.   

## Measurements and follow-up

Front neutral: 227 px (installed: 226 px). Median stride/neutral head area: 1.005; range 0.9777–1.0158. Feet: 253 px. Per-cell bounds, area ratios and alpha checks are in `validation.json`.

Battle pose: follow-up after candidate review. This redraw changes the standing design, so an updated left-facing static combat pose should be made for the selected version before installation.
