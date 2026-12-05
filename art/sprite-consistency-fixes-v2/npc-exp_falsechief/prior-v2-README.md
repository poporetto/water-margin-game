# npc-exp_falsechief review candidate

Tasks: B, D. Status: done.

## Changes and method

The full twelve-cell sheet was redrawn with darker stepped outlines, stronger original costume hues and Classic face rendering. The character’s role and costume concept are retained. The enlarged head and squat body were corrected in this single candidate for Tasks B and D. Built-in image generation edited the full installed walking sheet with Song Jiang as the style reference. The generated transparent 3×4 turnaround was cropped per cell, uniformly scaled from its front neutral to 215 px, centred and anchored at y=253. Out-of-range stride head areas were gently normalized against each row’s neutral with a smooth upper-figure warp; `packed-before-head.png` preserves the prior pack. A second built-in edit restored the character’s original skin tone; `pre-tone-revision.png` preserves the first candidate. 

## Sources

- Installed edit target: `assets/sprites/npc-exp_falsechief.png`
- Approved style anchor: `assets/sprites/songjiang.png`
- Original Expedition walk and prompt: `art/generated-missing-characters-v1/raw/walks/npc-exp_falsechief.png`, `art/generated-missing-characters-v1/prompts.md`

## Generation prompt

> Edit the installed 12-cell walking sheet of The False Song Jiang, a dark-skinned robber impersonator with black scarf, moustache and beard, maroon gold-trimmed robe and sword. using Song Jiang only as the bold Classic style reference. Preserve the character identity, costume concept, original colour hues, four directions and alternating neutral/stride A/stride B gait. Draw warm readable faces where appropriate, larger dark eyes, dark stepped outlines and saturated fabric/armour. Maintain a transparent 3-column by 4-row atlas with separate native-detail figures inside every cell and no text or borders. Do not enlarge heads. Correct the oversized head and squat body to the original Classic human template.  Preserve dark-brown skin.

Tone revision prompt: match the installed original skin complexion in all twelve cells while preserving the newly bold outline, costume, proportions, grid and gait.

## Measurements and follow-up

Front neutral: 215 px (installed: 228 px). Median stride/neutral head area: 0.9946; range 0.9753–1.0363. Feet: 253 px. Per-cell bounds, area ratios and alpha checks are in `validation.json`.

Battle pose: follow-up after candidate review. This redraw changes the standing design, so an updated left-facing static combat pose should be made for the selected version before installation.
