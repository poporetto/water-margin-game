# Pei Xuan batch — completed walking review

All twenty approved standing designs now have four-direction walking animations in [the game-background preview](in-game.html). The shared selector also includes all 74 created character sets, with right-facing walking available for the full roster. These are completed review assets; this task does not install them into production.

## Method and validation

Sol agents at medium reasoning used built-in imagegen for native directional strips and targeted pose/detail revisions. Exact prompts and generated source references are retained in each character’s generation.json and prompt files below. Original Classic proportions and each character’s approved identity/costume remain the reference. Slight natural bob is allowed; no rectangular head or shoulder splices are used.

Frames are 192 × 256 at 8× density, rendered at 24 × 32 logical size. Four rows (front, left, right, back), three columns (neutral, stride A, stride B), cycle 0–1–0–2. Native RGBA nearest sampling and byte-copy atlas assembly preserve detail without palette quantization. Source-scale masters and native outputs are retained.

All 60 approved front/left/back neutral PNGs remain byte-exact. The independent export audit validates 180 generated or authorized pre-colour frames and 240 lossless atlas cells. Every set passed packed and game-scale visual checks for proportions, facing, costume asymmetry, limb phases and material tones. The user-authorized colour-only corrections preserve pixel positions, every alpha byte, invisible RGB and near-black outlines; correction scripts and pre-colour frames are retained where used.

Final evidence: [progress](progress.json), [visual review and hashes](parent-visual-review.json), [source/colour/atlas audit](export-audit.json), [browser checks](progress-browser-checks.json), [frozen standing references and ownership](batch.json). The full batch and 74-character lineup were checked in the browser without JavaScript errors.

## Native sources, exact prompts and individual review pages

- Pei Xuan: [preview](../peixuan-classic-motion-v1/in-game.html), [native generation and prompt records](../peixuan-classic-motion-v1/generation.json).
- Ou Peng: [preview](../oupeng-classic-motion-v1/in-game.html), [native generation and prompt records](../oupeng-classic-motion-v1/generation.json).
- Deng Fei: [preview](../dengfei-classic-motion-v1/in-game.html), [native generation and prompt records](../dengfei-classic-motion-v1/generation.json).
- Yan Shun: [preview](../yanshun-classic-motion-v1/in-game.html), [native generation and prompt records](../yanshun-classic-motion-v1/generation.json).
- Yang Lin: [preview](../yanglin-classic-motion-v1/in-game.html), [native generation and prompt records](../yanglin-classic-motion-v1/generation.json).
- Ling Zhen: [preview](../lingzhen-classic-motion-v1/in-game.html), [native generation and prompt records](../lingzhen-classic-motion-v1/generation.json).
- Jiang Jing: [preview](../jiangjing-classic-motion-v1/in-game.html), [native generation and prompt records](../jiangjing-classic-motion-v1/generation.json).
- Lü Fang: [preview](../lufang-classic-motion-v1/in-game.html), [native generation and prompt records](../lufang-classic-motion-v1/generation.json).
- Guo Sheng: [preview](../guosheng-classic-motion-v1/in-game.html), [native generation and prompt records](../guosheng-classic-motion-v1/generation.json).
- An Daoquan: [preview](../andaoquan-classic-motion-v1/in-game.html), [native generation and prompt records](../andaoquan-classic-motion-v1/generation.json).
- Huangfu Duan: [preview](../huangfuduan-classic-motion-v1/in-game.html), [native generation and prompt records](../huangfuduan-classic-motion-v1/generation.json).
- Wang Ying: [preview](../wangying-classic-motion-v1/in-game.html), [native generation and prompt records](../wangying-classic-motion-v1/generation.json).
- Bao Xu: [preview](../baoxu-classic-motion-v1/in-game.html), [native generation and prompt records](../baoxu-classic-motion-v1/generation.json).
- Fan Rui: [preview](../fanrui-classic-motion-v1/in-game.html), [native generation and prompt records](../fanrui-classic-motion-v1/generation.json).
- Kong Ming: [preview](../kongming-classic-motion-v1/in-game.html), [native generation and prompt records](../kongming-classic-motion-v1/generation.json).
- Kong Liang: [preview](../kongliang-classic-motion-v1/in-game.html), [native generation and prompt records](../kongliang-classic-motion-v1/generation.json).
- Xiang Chong: [preview](../xiangchong-classic-motion-v1/in-game.html), [native generation and prompt records](../xiangchong-classic-motion-v1/generation.json).
- Li Gun: [preview](../ligun-classic-motion-v1/in-game.html), [native generation and prompt records](../ligun-classic-motion-v1/generation.json).
- Jin Dajian: [preview](../jindajian-classic-motion-v1/in-game.html), [native generation and prompt records](../jindajian-classic-motion-v1/generation.json).
- Ma Lin: [preview](../malin-classic-motion-v1/in-game.html), [native generation and prompt records](../malin-classic-motion-v1/generation.json).
