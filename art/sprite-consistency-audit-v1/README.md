# Sprite consistency audit (5 December 2026)

This audit covers all 316 field walking sheets in `assets/sprites/` (576 × 1024, 3 × 4 cells of 192 × 256, density 8). It leaves out the six creature sprites and the `*-battle.png` poses.

Contact sheets, each with a red foot baseline and a blue line at the common crown height:

- Front neutrals sorted by figure height: `front-heroes-1..4.png` and `front-npcs-1..6.png`.
- Walking strips (front, left, right and back × neutral, stride A and stride B): `walk-1..4.png`.

[measurements.json](measurements.json) holds the per-cell measurements: bounds, height, head and neck estimate, luminance, saturation, colour count and outline darkness. The data comes from `measure.cjs`, and `sheets.cjs` builds the contact sheets.

## Style

The style is consistent. Every sheet uses the same painted Classic look: native 192 × 256 detail with no 8-pixel grid, dark stepped contours (98–100 % of edge pixels are dark), and similar colour counts and saturation. No sheet looks like it comes from a different art style.

The 15 Righteous Expedition NPCs (`npc-exp_*`) are slightly grittier and less saturated than the rest. Four of them, `exp_wanghuan`, `exp_suding`, `exp_shanshiqi` and `exp_convoy`, have softer, lighter contours (only 80–87 % dark edge pixels). This is minor.

## Size and proportion

| Group | Median figure height (px of 256) |
|---|---|
| Heroes | 227 |
| Story and generic NPCs | 215 |
| Song Jiang (the style anchor) | 216 |

### 1. A tall cluster at 240–250

The cluster comes from packing, not design. These sheets were packed to fill the frame: Zhang Heng's packing scale 0.3169 × 763 px of source gives about 242. Their heads and bodies are drawn bigger at the same 192 × 256 cell, so they read as a larger scale next to the 227 heroes.

- **Repack**, no story reason to be big: baoxu 242, caifu 244, caozheng 242, dengfei 242, duxing 242, huyanzhuo 242, jiaoting 243, lingzhen 242, liutang 250, sunli 244, suochao 243, tanglong 244, taozongwang 244, yangzhi 250, yanshun 243, zhangheng 240.
- **Canonically tall, keep or confirm:** guansheng 240, lujunyi 239, zhutong 239, likui 236, luzhishen 234, songwan 243 ("Cloud Giant"), duqian 243 ("Touching the Sky").
- **Canonically a giant but drawn at normal height:** yubaosi 228. Yu Baosi is described as about one *zhang* tall.
- **Intentionally short:** shiqian, wangying, songjiang, wudalang and the children.

### 2. NPCs about 5 % shorter than heroes

Most NPCs, villains included (Gao Qiu, Tong Guan, Fang La, the Zhu brothers, Shi Wengong), stand at 214–216. Most heroes stand at about 227. The guards, soldiers, executioner and Expedition NPCs (`exp_*`) stand at 224–231, so the NPC set is split in two.

### 3. Head-to-body ratio

The head-to-body ratio is consistent within noise. The low and high readings come from hats, plumes and topknots, not from different proportions.

## Walking sheets

Walking quality is high overall. The strides are distinct and the figures stay on the baseline (253–254). Horizontal drift comes from ribbons, capes and weapons.

**Regenerate:**

- `zhuwu`: the right-facing row is drawn smaller (220 vs 228 elsewhere). The figure shrinks when he turns right.
- `npc-lisi`: the right-facing row has a different palette: grey hair and pale green clothes. It reads as a different person.

**Tone-only correction (right-facing row lighter or shifted):**

- npc-gaoyanei (its right stride also changes the headwear)
- npc-zhangsan
- npc-zhaoyuanwai
- npc-liutaigong

The existing `classic-batch-next20-refinement-v2/correct_assigned_tones.py` material-quantile pass is the right tool.

**Watch:**

- wusong: the row heights are 223/219/226/221. Small, but worth a look at game scale.
- kongliang: the right row is about 6 px shorter than the front row.

**Standing-only:** 51 NPCs have identical columns, so they turn but never step. This is by design, per `assets/sprites/README.md`. Walking cycles for them would be new art, not a fix.

## Outcome (5 December 2026)

The user set the standard: heroes 227 px and NPCs 215 px.

Codex repacked 16 heroes to 227 and fixed the walking rows listed above. The user then restored the deliberate taller heights for Liu Tang and Yang Zhi (250) and for Tao Zongwang and Cao Zheng (244). Twelve heroes stay at 227: baoxu, caifu, dengfei, duxing, huyanzhuo, jiaoting, lingzhen, sunli, suochao, tanglong, yanshun and zhangheng. The after-fix contact sheets are in `after/`.
