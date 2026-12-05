# Gift Convoy captain — proportion and style review

Tasks: D. Status: done. Candidate only; nothing installed.

## What changed

The head and torso were adjusted separately toward Song Jiang’s 3.8-head template. Chin and belt positions stay near 26% and 45% of figure height; the robe hem was moved toward 73% while the boots and feet remain anchored. The correction is continuous through the neck, shoulders, robe and legs, with no rectangular splice. All twelve cells retain their four directions and opposing stride phases. 
The brightest gold highlights were reduced slightly after the shape correction; `pre-gold-tone.png` preserves the brighter version.


Front neutral ratios (widest head row at 8–22% and body row at 30–60%, each divided by figure height): head 0.298 → 0.293, body 0.456 → 0.437. Front height: 215 px.

Head/body exception: Helmet with a tall gold plume. The head may reach 0.32 because of the hat or helmet. 

## Method, sources and prompts

The first v2 review candidate `prior-v2.png` supplies the approved bold colours, outlines and twelve poses. Song Jiang (`assets/sprites/songjiang.png`) is the proportion and style reference. For False Chief and Divine Captain, the installed art was used to restore their exact original identity and then received a continuous colour boost; Han Bolong's bold v2 art was retained and widened. The deterministic revision used smooth vertical and horizontal resampling with lossless RGBA packing. It used no image-generation prompt; the earlier image-generation prompt and source history remain in `prior-v2-README.md` and `generated-turnaround.png`.

Revision specification: “Match Song Jiang’s head/body proportions, move the robe hem toward 73% of figure height, keep the original character identity, bold colours, outlines, four-direction gait and feet on the baseline. Head ≤0.32; body ≤0.46.”

## Validation and follow-up

`validation.json` lists all twelve cell bboxes, heights, head-region area ratios, baselines and edge checks. `prior-v2.png` is the parent-rejected candidate for direct comparison. Battle pose: follow-up after selection of the field sprite.
