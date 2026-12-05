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

## Head and body proportions (5 December 2026)

This pass checks head-to-body proportion and face style on all 314 front neutrals. Everything is in [proportion/](proportion/):

- `norm-01..09.png`: every figure scaled to the same height with feet aligned. The red line is Song Jiang's chin (26 % down from the crown), blue is his belt (45 %) and grey is his robe hem (73 %).
- `heads-01..09.png`: close-ups of the upper half at the same normalised scale, with Song Jiang as the first cell on every page for reference.
- `lineup-heavy-builds.png` and `lineup-softer-faces.png`: the candidates below at actual game scale next to Song Jiang.

Song Jiang, the style anchor, is about 3.8 heads tall: crown at 40, chin at 97, belt at 137 and feet at 255 in his cell.

**Method note.** Automatic face detection (`prop.cjs`, `landmarks.json`) is not reliable on these sprites. Helmets, cheek guards, beards and warm-coloured clothing throw off both skin-colour and seeded flood-fill detection. Its outlier list (Guo Sheng, Huyan Zhuo, Tong Guan, Zhang Dujian and others) was checked by eye, and every case was a detection error. The findings below come from the visual sheets.

### Result

The proportions are consistent. Heroes and NPCs, men and women, armoured and robed, all share the same original Classic template: chin within a few pixels of Song Jiang's line, belt at the same level, legs about a quarter of the height. No hero reads as out of proportion. The deliberate variations hold up and should stay:

- Big builds: Lu Zhishen, Lu Da, Li Kui, Lei Heng, Qin Ming, Guan Sheng.
- Short characters: Shi Qian, Wang Ying, Wu Dalang and the children (`npc-child`, `npc-cangzhouboy`, `npc-yunge`).
- Women: slimmer shoulders and a slightly smaller head.

### Worth a look

1. **Three squat, big-headed NPCs** (`lineup-heavy-builds.png`):
   - `npc-exp_rockagent` and `npc-exp_falsechief` have heads about 20 % wider than Song Jiang's and very wide, short bodies. Next to everyone else they read as a more chibi template.
   - `npc-hanbolong` is similar, and at 238 px he is also taller than most heroes.

   The butcher `npc-zhengtu`, `npc-cuidaocheng` and `npc-renyuan` are heavy too, but their heads stay in scale. They look like big men rather than a different template.
2. **A softer face style** (`lineup-softer-faces.png`): Sun Xin, Hou Jian, Du Xing, Meng Kang, Xue Yong, Zheng Tianshou, Yang Chun, Zou Run and An Daoquan have paler, more realistic faces. Their eyes are smaller, the features finer, the hands and limbs a little thinner, and the costume colours more muted (mean saturation 0.37 against 0.47 for the other heroes). Their proportions are correct. The difference is in face rendering: the bold orange skin and large dark eyes of the Song Jiang template are toned down. Most come from the Tong Wei and Tang Long batches.
3. **The Righteous Expedition NPCs** (`npc-exp_*`) remain the grittiest group, as the style section above notes. Their proportions match the rest.

### Walk-cycle head consistency

The sheets above show only the front neutral. This check compares each stride cell with its own row's neutral, so hats and helmets cancel out. It measures the opaque area of the head region (top 20 % of the figure, above the shoulders), using `walkheads.cjs`, which writes `walk-head-pulse.json`.

**This is the main proportion problem.** In many sheets the head is drawn larger in the stride frames than in the approved standing neutral. Because the engine plays 0 → 1 → 0 → 2, the head swells on every step. It is also the problem flagged in October for the front walks of Dai Zong, Wang Jin and the others. Song Jiang is the control: his stride heads match his neutral exactly.

- Of the 244 sheets that walk, 17 have stride heads at least 10 % larger by area (about 5–8 % wider), 65 at least 6 %, and none smaller. The 70 standing-only NPCs don't step, so they can't pulse.
- Worst (median stride ÷ neutral): `npc-villager2` 1.16, `npc-linren` 1.16, `likui` 1.15, `npc-gambler` 1.15, `qinming` 1.14, `npc-executioner` 1.13, `npc-hudao` 1.13, `npc-cangzhouboy` 1.13, `baisheng` 1.12, `lufang` 1.12, `npc-peiruhai` 1.12, `npc-hetao` 1.12, `npc-laoduguan` 1.12, `npc-innkeep` 1.11, `gudasao` 1.11, `zhugui` 1.10, `npc-guard` 1.10.
- `walk-head-pulse-1.png` and `-2.png` show them by eye: down and left rows, neutral then both strides, with Song Jiang first. Some stride faces also change tone (Gambler, Pei Ruhai, Lao Duguan).
- The fix is to rescale or redraw the stride heads to match each neutral, the same treatment as `classic-front-head-consistency-v1`.

### Open item from the height standard

The 227/215 standard was applied only to the heroes. Several NPCs are still off the 215 NPC height: `npc-hanbolong` at 238, plus the guards, soldiers, executioner and `exp_*` NPCs at 224–231.

### Softer faces: a question, not a defect

The softer-face group above (Sun Xin, Hou Jian, Du Xing, Meng Kang, Xue Yong, Zheng Tianshou, Yang Chun, Zou Run, An Daoquan) comes from the Tong Wei and Tang Long batches, which the user reviewed character by character in November. Whether to bring them toward the bold template is a style choice, not a fix.
