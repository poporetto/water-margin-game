# Character sprite overrides

`songjiang.png` is the approved Classic walking sheet from `art/songjiang-classic-motion-v3/songjiang-walking.png`, installed without resampling or palette changes.

- Sheet: 576 × 1024; cells: 192 × 256.
- Rows: down, left, right, up.
- Columns: neutral, stride A, stride B; the engine plays 0 → 1 → 0 → 2.
- Manifest density: 8; logical character size: 24 × 32.
- Left/right rows preserve the approved v2 artwork. Front/back use the approved v3 trim, eye and brightness refinements with a subtle bob.

The viewport preserves the highest registered sprite density. Map caches and procedural assets retain their own density. Keep the matching file and manifest in `docs/` synchronized for the playable distribution.

Run `tools/test-songjiang-sprite.js` with the development server on port 8765 to check both entry points, actual keyboard movement, idle reset and native-density frame sampling. Playwright is required; `PLAYWRIGHT_CHROMIUM_EXECUTABLE` can select a local browser.

Approved Classic walking sheets installed on 23 October 2026, all 576 × 1024 at density 8 (same layout as above):

- `wusong.png` from `art/wusong-classic-motion-v2/wusong-walking.png` (the stride scale correction), with the left row replaced by the right row mirrored cell by cell, at the user's request, so both side walks match.
- `chaogai.png`, `likui.png`, `yangzhi.png`, `wuyong.png` from `art/<id>-classic-motion-v1/<id>-walking.png`.

Installed on 24 October 2026, same layout and density, from `art/<id>-classic-motion-<v>/<id>-walking.png`:

- motion-v1: `lujunyi`, `gongsunsheng`, `huarong`, `shijin`, `hongxin` (the dark-red minister outfit).
- motion-v2 (front-walk head-consistency revisions): `daizong`, `yanqing`, `wangjin`, `liutang`, `ruanxiaoer`, `ruanxiaowu`, `ruanxiaoqi`, `baisheng`, `zhutong`.

Updated on 25 October 2026 to the later tone refinements: `chaogai.png` from motion-v3, `likui.png` from motion-v3, `yangzhi.png` from motion-v2, `wuyong.png` from motion-v2.

Installed on 25 October 2026 from the Lei Heng batch (the review-ready ones): `leiheng` (motion-v2, smaller head), `chaijin`, `zhangshun`, `lijun`, `qinming` (motion-v1, from his smaller-head standing v2).

Installed later on 25 October 2026, completing the Lei Heng batch (motion-v1): `shixiu`, `yangxiong`, `shiqian` (deliberately short), `husanniang`, `guansheng`.

Installed on 26 October 2026: `huyanzhuo` and `zhuwu` (motion-v1, the first two of the next-20 batch). Updated to the motion-v2 tone corrections: `guansheng`, `husanniang`, `lijun`, `qinming`, `shiqian`, `shixiu`, `yangxiong`, `zhangshun`.

Installed on 31 October 2026, same layout and density, from `art/<id>-classic-motion-<v>/<id>-walking.png`:

- motion-v2 (the next-20 tone and proportion revisions): `dongping`, `hantao`, `haosiwen`, `huangxin`, `liying`, `muhong`, `pengqi`, `shantinggui`, `sunli`, `suochao`, `weidingguo`, `xiaorang`, `xiebao`, `xiezhen`, `xuanzan`, `xuning`, `zhangheng`, `zhangqing`.
- motion-v1 (the Pei Xuan batch): `andaoquan`, `baoxu`, `dengfei`, `fanrui`, `guosheng`, `huangfuduan`, `jiangjing`, `jindajian`, `kongliang`, `kongming`, `ligun`, `lingzhen`, `lufang`, `malin`, `oupeng`, `peixuan`, `wangying`, `xiangchong`, `yanglin`, `yanshun`.
- Updated to motion-v2: `huyanzhuo`, `zhuwu`. `wusong.png` stays on its mirrored-left install.

Installed 17 November 2026, same layout and density (8): the Tong Wei batch `tongwei`, `tongmeng`, `mengkang`, `houjian`, `chenda`, `yangchun`, `zhengtianshou`, `taozongwang`, `songqing`, `yuehe`, `gongwang`, `dingdesun`, `muchun`, `caozheng`, `songwan`, `duqian`, `xueyong`, `shien`, `lizhong`, `zhoutong` (latest motion version of each; the eleven refined ones use motion-v2), and the 16 published story-NPC walkers `npc-abbot`, `npc-workman`, `npc-gaoqiu`, `npc-wangmother`, `npc-shitaigong`, `npc-wangsi`, `npc-liji`, `npc-dutyA`, `npc-oldjin`, `npc-cuilian`, `npc-innwaiter`, `npc-zhizhen`, `npc-wutaimonk`, `npc-peddler`, `npc-liutaigong`, `npc-cuidaocheng` (manifest ids are `npc:<name>`). Held back: Daoist, Gao officer, Zhao Yuanwai (held candidates) and the nine NPC walkers not yet generated.

Installed 20 November 2026, same layout and density (8): 116 more walking sheets - the Tang Long party (`tanglong`, `duxing`, `caifu`, `caiqing`, `duanjingzhu`, `gudasao`, `jiaoting`, `lili`, `liyun`, `qiongying`, `shiyong`, `sunerniang`, `sunxin`, `wangdingliu`, `yubaosi`, `zhangqing2`, `zhufu`, `zhugui`, `zourun`, `zouyuan`) and every published named/generic NPC walker (`npc-*`, manifest ids `npc:<name>`), from the final-field-sprites and remaining-npc-motion batches plus the last story NPCs.

Standing-only NPCs, 20 November 2026: 70 named NPCs without walking art (`npc-*`, manifest ids `npc:<name>`) are installed as 576 × 1024 sheets at density 8 built from their approved Classic front, left and back standing PNGs: row down = front, left = left, right = left mirrored, up = back, all three columns identical (so they face any way but do not step). `npc:qiongying` reuses the hero `qiongying` walking sheet.

Installed 25 November 2026, same layout and density: Wu Song’s traveler and pilgrim looks and Chai Jin from [Character proportions](../../art/character-proportions-v1/compare.html), and Wang Jin, Dai Zong, Ruan Xiaowu, and Ruan Xiaoqi from [Portrait-based revisions](../../art/portrait-standard-sprites-v1/compare.html).

Updated 5 December 2026 after the [sprite consistency audit](../../art/sprite-consistency-audit-v1/README.md): `baoxu`, `caifu`, `caozheng`, `dengfei`, `duxing`, `huyanzhuo`, `jiaoting`, `lingzhen`, `liutang`, `sunli`, `suochao`, `tanglong`, `taozongwang`, `yangzhi`, `yanshun`, and `zhangheng` were repacked from their native walking sources to the 227 px hero standard with one scale multiplier per character. Each has a new `art/<id>-classic-motion-v<next>/` folder with `packing.json` and `validation.json`; `art/field-sprite-repack-v1/pack.cjs` reproduces them. Their battle poses were repacked from the native battle sources, and all foot anchors remain at 248. Zhu Wu, Li Si, and Gao Yanei use cell-by-cell mirrored approved left rows for the right-facing walk; Gao Yanei's mirror also resolves the headwear difference. The right rows for Zhang San, Zhao Yuanwai, and Liu Taigong received material-quantile colour corrections without moving pixels or changing alpha. See `art/sprite-row-corrections-v1/build.py` and the new motion folders for row checks.

On the same day the user restored the deliberate taller heights for `liutang` and `yangzhi` (250, requested in October) and `taozongwang` and `caozheng` (the broader 244 build). Their walking sheets went back to the previous installed versions. Their battle poses were repacked from that standing height, and the foot anchors stay at 248 (`art/field-sprite-repack-v1/battle-restored-tall.json`). The 227 px repack folders remain as uninstalled records. The canonically tall heroes Guan Sheng, Lu Junyi, Zhu Tong, Li Kui, Lu Zhishen, Song Wan and Du Qian were never resized.

Installed later on 5 December 2026 from [sprite consistency fixes v2](../../art/sprite-consistency-fixes-v2/README.md) (`<id>/<id>.png`, same layout and density). See [preview.html](../../art/sprite-consistency-fixes-v2/preview.html) for a comparison of the old and new sheets:

- Walk-cycle head consistency: `npc-villager2`, `npc-linren`, `likui`, `npc-gambler`, `qinming`, `npc-executioner`, `npc-hudao`, `npc-cangzhouboy`, `baisheng`, `lufang`, `npc-peiruhai`, `npc-hetao`, `npc-laoduguan`, `npc-innkeep`, `gudasao`, `zhugui`, and `npc-guard`. Only the stride frames changed, so heads no longer swell mid-step. The neutral frames are unchanged.
- Bolder faces and colours to match the Song Jiang style: `sunxin`, `houjian`, `duxing`, `mengkang`, `xueyong`, `zhengtianshou`, `yangchun`, `zourun`, and `andaoquan`. They keep the 227 px height. Their battle poses (`<id>-battle.png`) were not changed and keep the earlier, softer look.
- Rejected by the user: the 15 `npc-exp_*` Righteous Expedition redraws and `npc-hanbolong`. Those sheets stay as they were.
