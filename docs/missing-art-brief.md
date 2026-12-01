# Missing art: list and brief

Audit of 26 Nov 2026: every hero, NPC and enemy defined in `js/data` was checked against `assets/manifest.js` and the files in `assets/`.
All 113 heroes have walking sprites, all 136 enemies have battle art, and every file the manifest lists exists. Still missing:

- **33 portrait sheets**: Qiongying, 17 named NPCs, 15 Righteous Expedition commanders
- **15 walking sprites**: the 15 expedition commanders (and optionally the Herd-Boy)

## Formats (match the existing art)

| Asset | File | Layout | Wire-up in `assets/manifest.js` |
|---|---|---|---|
| Portrait sheet | `assets/portraits/<id>-expressions.png` (~1422×1106, like `hongxin-expressions.png`) | 3 columns × 2 rows, read left to right then top to bottom: **normal, angry, sad, smile, shock, concerned** | add `<id>` to a `portraitGroups` list (for example a new `chapter20`–`chapter24` or `expeditions` group) |
| Walking sprite | `assets/sprites/npc-<id>.png`, 576×1024 | 3 columns (stand, step, step) × 4 rows (down, left, right, up), 192×256 cells | add `'npc:<id>'` to `sprites` and `'npc:<id>': 8` to `spriteScales` |

Each NPC already has a painted walking sprite (`assets/sprites/npc-<id>.png`) except the expedition commanders. Paint each portrait to match that sprite so the face and the figure agree.

Colour notes below come from each character's `look` in the code (what the placeholder art draws today).

---

## A. Portraits for characters who already have a sprite (18)

### Hero / guest

| id | Who | Chapter | Look |
|---|---|---|---|
| `qiongying` | **Qiongying**, "Feathered Arrow Maiden" | 22 Hedong | Young woman, fair skin, slim, narrow face, sharp eyes. Sky-blue dress with pale lavender trim, lilac hairpin. Throws stones like Zhang Qing. A girl of Tian Hu's court who avenges her parents on him and marries Zhang Qing. One sheet covers both her hero and NPC entries. |

### Named story NPCs

| id | Who | Chapter | Look |
|---|---|---|---|
| `caijing` | **Cai Jing**, Grand Tutor | 17 | Elderly high minister, pale skin, long face, narrow eyes, angled brows, long grey-white beard. Court *futou* hat, deep purple robe with gold trim. Cold and scheming. |
| `hanbolong` | **Han Bolong** | 17 | Burly man, topknot, short beard, round face, narrow eyes. Brown jacket with tan trim. A rough would-be Liangshan recruit. |
| `tongguan` | **Tong Guan**, Privy Councillor | 20 Amnesty | Eunuch general: very pale, beardless round face, narrow eyes. Gold helmet with red tassel, crimson armour with gold trim. Pompous. |
| `chenzongshan` | **Chen Zongshan**, the Emperor's envoy | 20 | Official, fair skin, long face, long dark beard. *Futou* hat, navy robe with gold trim. Dignified and well meaning. |
| `renyuan` | **Ren Yuan**, the wrestler | 20 | Huge tanned man, topknot, square face, narrow eyes, chest bare. Rust-red jacket with gold trim. Arrogant champion, beaten by Yan Qing. |
| `ouyang` | **Ouyang**, envoy of Liao | 21 Liao | Courtier, long face, narrow eyes, short beard. *Futou* hat, teal-blue robe with cream trim. Smooth and persuasive. |
| `wuyanguang` | **Wuyan Guang**, Liao commander-in-chief | 21 | Massive warrior, square face, sharp eyes, full beard. Gold helmet with white tassel, gold armour with dark-brown trim, halberd. |
| `liaosoldier` | **Liao Rider** (generic) | 21 | Khitan cavalryman: grey helmet with blue tassel, steel-blue coat with cream trim, spear. |
| `tianhu` | **Tian Hu**, rebel king of Hedong | 22 | Big, tanned, square face, narrow eyes, full beard. Gold helmet with red tassel, dark-crimson armour with gold trim. A usurping warlord. |
| `qiaodaoqing` | **Qiao Daoqing**, Tian Hu's sorcerer | 22 | Daoist, long face, sharp eyes, long black beard. Daoist crown, dark purple robe with red trim, sword. Gongsun Sheng's rival. |
| `fangla` | **Fang La**, self-made emperor of the south | 23 | Square face, narrow eyes, full beard. *Futou* hat, imperial yellow robe with red trim. |
| `fangmao` | **Fang Mao**, Fang La's kinsman and general | 23 | Round face, beardless. Gold helmet with red tassel, maroon armour with gold trim, spear. |
| `shibao` | **Shi Bao**, Fang La's great general | 23 | Big, tanned, square face, sharp eyes, short beard. Black helmet with red tassel, dark-brown armour, saber. A deadly foe who kills several Stars. |

### Generic NPCs (used in many chapters)

| id | Who | Look |
|---|---|---|
| `daoist` | Daoist | Daoist crown (olive gold), slate-blue robe, white trim, short beard. Used in ch0, 2, 7, 9, 13, 17, 19, 22. |
| `talismaster` | Incense Daoist (talisman shop) | Black Daoist crown, indigo robe, white trim, long white beard. Kindly elder. |
| `officer` | Officer | *Futou* hat, navy robe, gold trim, short beard. A minor magistrate type (ch1, ch9). |

---

## B. Righteous Expedition commanders: portrait and walking sprite (15)

From `js/data/campaigns.js`. Each one leads the enemy army in one expedition and speaks in its intro, so the portrait matters most. Paint the walking sprite to the same design.

| id | Who | Expedition | Look and character |
|---|---|---|---|
| `exp_falsechief` | **The False Song Jiang** | The False Banner | A robber dressed up as Song Jiang: dark skin, round face, narrow eyes, black scarf, moustache, maroon robe with gold trim, sword. Should read as a cheap imitation of Song Jiang, smug and showy. |
| `exp_taxofficer` | **Tax Commissioner Bi** | The Grain Tax of Jizhou | Official's hat, long face, narrow eyes, goatee, dark-green robe with gold trim. Greedy. |
| `exp_pirate` | **Mudfish Pan** | Pirates of the Reeds | Weathered marsh pirate: dark skin, teal headband, stubble, slate jacket open at the chest, saber. |
| `exp_steward` | **Steward of the Zhu Manor** | Ghosts of the Zhu Manor | Topknot, square face, full beard, brown coat with dark trim, *dao* blade. A bitter survivor. |
| `exp_murongaide` | **Colonel of Qingzhou** | Remnants of the Qingzhou Army | Bronze helmet with red tassel, short beard, red-brown armour with gold trim, saber. A deserter turned petty tyrant. |
| `exp_slaver` | **Salt-Tooth Meng** | The Salt Coast Slavers | Huge brute, wild hair, square face, full beard, grey-black clothes with iron-grey trim, twin axes. |
| `exp_convoy` | **Captain of the Gift Convoy** | Another Year's Birthday Gifts | Steel helmet with gold tassel, goatee, purple armour with gold trim, spear. A wary professional soldier. |
| `exp_rockagent` | **Agent of the Flower-and-Rock** | The Flower-and-Rock Boats | Plump court agent: official's hat, round face, narrow eyes, moustache, indigo robe with cream-gold trim. |
| `exp_divine` | **Captain of the Divine Troops** | The Flying Divine Troops | Gao Lian's sorcerer-soldier: pallid skin, wild dark-plum hair, sharp eyes, black robe with gold trim, sword. Eerie. |
| `exp_suding` | **Su Ding** | The Last Iron Rings | Zengtou's old drill master: grey helmet with white tassel, full beard, dark-green armour, spear. |
| `exp_wanghuan` | **Wang Huan** of Henan | The Ten Commanders | Elderly general: gold helmet with white tassel, long grey beard, maroon armour with cream trim, spear. |
| `exp_hancunbao` | **Han Cunbao** of Shangdang | The Ten Commanders | Steel helmet with red tassel, long dark beard, brown armour with gold trim, halberd. |
| `exp_liaocaptain` | **Liao Border Captain** | Raiders over the Juma River | Khitan raider: brown fur hat, full beard, steel-blue coat, bow. |
| `exp_shanshiqi` | **Shan Shiqi** | The Hold-outs of Hu Pass | Big, tanned, brown helmet with amber tassel, short beard, ochre armour, iron staff. Loyal and honourable, "better than the lord he serves." |
| `exp_liumin` | **Liu Min**, "little Zhuge Liang" of Huaixi | The Fires of Wancheng | Strategist: red scarf, long face, narrow eyes, goatee, rust-orange robe with gold trim, sword. Cunning. |

---

## C. Optional

| id | Who | Note |
|---|---|---|
| `oxboy_boy` | Herd-Boy (Prologue) | Has a portrait. In the field he rides the ox, which already has art, so a walking sprite is needed only if he ever stands on his own. An unused candidate exists in `art/npc-oxboy_boy-classic-v1/`. |
