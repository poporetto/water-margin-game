# Next twenty Classic standing designs

Twenty front/left/back standing candidates, completed 26 October 2026 with built-in imagegen. All native PNGs, exact prompts and generation provenance are retained in each character folder. Each design uses its own portrait identity and costume, with Song Jiang Classic variant A original head/body proportions as the pixel-style anchor.

Review: [game background and selector](in-game.html) · [all standing designs](standing.html) · [contact sheet](contact.png) · [manifest](batch.json) · [progress](progress.json).

| Character | Detail review |
|---|---|
| Huyan Zhuo | [huyanzhuo-classic-v1](../huyanzhuo-classic-v1/compare.html) |
| Li Ying | [liying-classic-v1](../liying-classic-v1/compare.html) |
| Dong Ping | [dongping-classic-v1](../dongping-classic-v1/compare.html) |
| Zhang Qing | [zhangqing-classic-v1](../zhangqing-classic-v1/compare.html) |
| Xu Ning | [xuning-classic-v1](../xuning-classic-v1/compare.html) |
| Suo Chao | [suochao-classic-v1](../suochao-classic-v1/compare.html) |
| Mu Hong | [muhong-classic-v1](../muhong-classic-v1/compare.html) |
| Zhang Heng | [zhangheng-classic-v1](../zhangheng-classic-v1/compare.html) |
| Xie Zhen | [xiezhen-classic-v1](../xiezhen-classic-v1/compare.html) |
| Xie Bao | [xiebao-classic-v1](../xiebao-classic-v1/compare.html) |
| Zhu Wu | [zhuwu-classic-v1](../zhuwu-classic-v1/compare.html) |
| Huang Xin | [huangxin-classic-v1](../huangxin-classic-v1/compare.html) |
| Sun Li | [sunli-classic-v1](../sunli-classic-v1/compare.html) |
| Xuan Zan | [xuanzan-classic-v1](../xuanzan-classic-v1/compare.html) |
| Hao Siwen | [haosiwen-classic-v1](../haosiwen-classic-v1/compare.html) |
| Han Tao | [hantao-classic-v1](../hantao-classic-v1/compare.html) |
| Peng Qi | [pengqi-classic-v1](../pengqi-classic-v1/compare.html) |
| Shan Tinggui | [shantinggui-classic-v1](../shantinggui-classic-v1/compare.html) |
| Wei Dingguo | [weidingguo-classic-v1](../weidingguo-classic-v1/compare.html) |
| Xiao Rang | [xiaorang-classic-v1](../xiaorang-classic-v1/compare.html) |

## Deliverables and preparation

Each character folder contains the native selected `<id>-original.png`, exact prompt, generation record, front/left/back PNGs, 576 × 256 turnaround, 576 × 1024 standing review sheet, comparison and game preview pages, packing script/metadata and asset validator/report. Frames are 192 × 256 at artScale 8, retaining 24 × 32 logical world size. The right row is blank, while the standing review rows repeat the standing views; this is deliberately not a walking animation.

One shared uniform scale and foot baseline are used across each native three-view source. Target native figure height is 228px for medium/slim characters and 244px for Huyan Zhuo, Suo Chao, Zhang Heng and Sun Li; wide silhouettes may constrain scale.

Nearest-neighbour sampling resizes an opaque coordinate index using the same geometry/kernel, then copies each selected original RGBA tuple verbatim. This prevents Sharp's semi-transparent edge premultiplication from changing source colours. Atlas packing copies bytes without alpha compositing, colour quantization or artwork repainting.

## Checks and refinements

All twenty native and packed turnarounds were visually inspected for straight front faces, head/body proportions, costume identity, colour consistency, clean alpha and direction. All twenty asset validators pass, including blank right rows, exact repeated standing rows, frame/sheet sizes and non-clipping. [Packing audit](packing-audit.json) verifies that every visible exported RGBA tuple exists in its selected native source and records source/prompt/frame SHA256 hashes.

Huang Xin's back helmet was corrected to face directly away. Xuan Zan's anatomical-right cheek scar remains on viewer-left in front and is correctly hidden in the screen-left profile. Both initial native turnarounds and correction sources/prompts remain available. Mu Hong's single ornate shoulder piece stays on anatomical left across the turnaround.

Parent independently reviewed every packed turnaround, published the twenty into the shared selector and checked front/left/back and all 54 roster entries against actual game backgrounds. See [parent visual review](parent-review.json) and [browser checks](browser-checks.json).

These are standing review candidates. Right-facing artwork, walking animation and battle artwork remain pending design review. No production assets or manifests were installed by this batch.
