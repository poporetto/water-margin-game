# Classic character review batch — 23 October 2026

The user approved Lu Junyi, Gongsun Sheng, Hua Rong and Shi Jin's Classic v1 standing designs and requested two Sol agents at medium reasoning: one for their walking animation and one for the next ten standing designs. Both use built-in image generation, the original Song Jiang Classic style anchor, and the saved detail-preserving preparation workflow.

Complete review candidates; not installed in production. Both Sol agents reached their usage limit after saving generated sources. Parent completed preparation, visual review, technical checks and the outstanding Shi Jin right-phase correction. `status.json` records the assignments. `integrate.py` adds only completed review exports to the shared preview; it does not change shipped game assets. `check-preview.cjs` checks all preview selections, movement phases, map backgrounds, direction controls and detail links.

## Animation assignment

Lu Junyi, Gongsun Sheng, Hua Rong and Shi Jin. Exact approved front/left/back neutral exports are retained. Right is authored separately. Walking uses three columns and four direction rows with the engine's 0–1–0–2 cycle.

## Standing assignment

Dai Zong, Yan Qing, Wang Jin, Hong Xin, Liu Tang, Ruan Xiao’er, Ruan Xiaowu, Ruan Xiaoqi, Bai Sheng and Zhu Tong. Each design uses its own portrait for identity and costume. Front/left/back only; these are design candidates awaiting review.

Each character folder retains native PNGs, exact prompts, generation provenance, packing metadata and validation results. Walking cells are 192 × 256 with a 24 × 32 logical size and density 8. No palette reduction or scripted colour correction is applied.

## Review pages

- [Four walking animations](animation.html)
- [Ten standing designs](standing.html)
- [Li Kui back-walk tone correction](../likui-classic-motion-v2/in-game.html)
- [Browser checks: all 24 selections](browser-checks.json)
- [Detail and tone preview checks](refinement-checks.json)

## Saved artwork and prompts

| Character | Sources, exact prompts and validation |
|---|---|
| Lu Junyi | [Review record](../lujunyi-classic-motion-v1/README.md) |
| Gongsun Sheng | [Review record](../gongsunsheng-classic-motion-v1/README.md) |
| Hua Rong | [Review record](../huarong-classic-motion-v1/README.md) |
| Shi Jin | [Review record](../shijin-classic-motion-v1/README.md) |
| Dai Zong | [Review record](../daizong-classic-v1/README.md) |
| Yan Qing | [Review record](../yanqing-classic-v1/README.md) |
| Wang Jin | [Review record](../wangjin-classic-v1/README.md) |
| Hong Xin | [Review record](../hongxin-classic-v1/README.md) |
| Liu Tang | [Review record](../liutang-classic-v1/README.md) |
| Ruan Xiao’er | [Review record](../ruanxiaoer-classic-v1/README.md) |
| Ruan Xiaowu | [Review record](../ruanxiaowu-classic-v1/README.md) |
| Ruan Xiaoqi | [Review record](../ruanxiaoqi-classic-v1/README.md) |
| Bai Sheng | [Review record](../baisheng-classic-v1/README.md) |
| Zhu Tong | [Review record](../zhutong-classic-v1/README.md) |

Li Kui tone correction: [prompt and provenance](../likui-classic-motion-v2/README.md). Both back strides now use muted skin and cloth tones closer to the approved standing back. All ten other frame PNGs remain byte-exact. No scripted recolouring.
