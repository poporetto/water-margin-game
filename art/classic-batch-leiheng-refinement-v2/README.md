# Classic walking tone and movement corrections

User feedback, 25 October 2026: Zhang Shun, Li Jun, Shi Xiu, Yang Xiong, Shi Qian, Hu Sanniang and Guan Sheng have inconsistent front/back walking tones. Qin Ming has unwanted front/back sideways movement and a faulty right animation; preserve his approved left row.

## Colour-only revisions

The user explicitly authorized scripted colour-only correction for the seven characters. Their `*-classic-motion-v2/` folders revise four stride PNGs each (front/back A/B) from motion-v1. All eight other PNG frames, including the four standing frames and both side rows, are exact copies. Every alpha byte, fully transparent RGB pixel and near-black outline (Lab L ≤ 8) is preserved. There is no pose change, resizing or palette quantization. Original native sources and masters remain in the v1 folders.

`correct-colours.cjs` reproduces the correction using continuous material-specific Lab lightness transfer and bounded chroma offsets to each direction's standing reference. Approximate material groups account for skin, hair, cloth, trim and leather. These are tone diagnostics, not a claim that differently posed surfaces have identical lighting. `colour-report.json` in each revised character folder records the transform; `tone-metrics.json` summarizes reduced lightness differences. `validate.cjs` runs the asset checks and checks improvement against those references.

[Before/after animated comparison](compare.html) · [Game-background preview](in-game.html)

Front/back before-after sheets place the old strip at left and corrected strip at right. Rows: Zhang Shun, Li Jun, Shi Xiu, Yang Xiong, Shi Qian, Hu Sanniang, Guan Sheng. Both image sheets have been visually checked. Browser controls and all seven comparison pairs pass with no JavaScript errors in `comparison-browser-checks.json`.

Qin Ming motion-v2 is complete and integrated. Stable helmet/face landmarks replace plume-based anchors: front B moves +16px horizontally, back A +1px and back B −26px. Right stride capes were tightened with built-in imagegen, then aligned −3px at the same body scale. All left frames and standing PNGs remain exact. Translation checks preserve RGBA artwork and vertical bob with no clipping. Four-direction game-preview tests and eight before/after comparisons pass with no browser errors. Review candidates only; no production installation.
