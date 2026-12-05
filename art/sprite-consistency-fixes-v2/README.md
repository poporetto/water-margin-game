# Sprite consistency fixes v2 — review candidates

These 42 candidates remain uninstalled. Task A (17 sheets) and Task C (9 sheets) passed parent review; their candidate folders are unchanged. Task B/D (16 unique sheets: all 15 Expedition NPCs and Han Bolong) were revised inside this folder. The two B/D overlaps are each a single sheet.

The B/D revision restores the installed faces and skin of False Chief and Divine Captain, rebuilds Han Bolong as a heavy man, narrows oversized heads and torsos, and moves robe hems toward the Song Jiang template. Bold colour and outlines are retained. Convoy’s brightest gold was moderated.

All revised B/D sheets are 576×1024, with 12 cells, 215 px front neutral height, stride/neutral head-area ratios 0.97–1.04, feet at y=253, and no cell-edge clipping. The front head width is ≤0.29 of height, with documented hat/helmet exceptions ≤0.32. Body width is ≤0.46, with deliberately heavy exceptions ≤0.50. See each `validation.json`.

## Front-neutral head and body ratios (prior v2 → revised)

| ID | Head / height | Body / height |
| --- | ---: | ---: |
| `npc-exp_convoy` | 0.298 → 0.293 | 0.456 → 0.437 |
| `npc-exp_divine` | 0.358 → 0.279 | 0.465 → 0.428 |
| `npc-exp_falsechief` | 0.377 → 0.279 | 0.512 → 0.451 |
| `npc-exp_hancunbao` | 0.330 → 0.298 | 0.474 → 0.447 |
| `npc-exp_liaocaptain` | 0.367 → 0.302 | 0.465 → 0.437 |
| `npc-exp_liumin` | 0.377 → 0.298 | 0.456 → 0.437 |
| `npc-exp_murongaide` | 0.326 → 0.298 | 0.493 → 0.447 |
| `npc-exp_pirate` | 0.279 → 0.279 | 0.502 → 0.437 |
| `npc-exp_rockagent` | 0.381 → 0.307 | 0.465 → 0.484 |
| `npc-exp_shanshiqi` | 0.326 → 0.298 | 0.488 → 0.451 |
| `npc-exp_slaver` | 0.437 → 0.284 | 0.516 → 0.488 |
| `npc-exp_steward` | 0.307 → 0.279 | 0.451 → 0.442 |
| `npc-exp_suding` | 0.321 → 0.298 | 0.488 → 0.442 |
| `npc-exp_taxofficer` | 0.437 → 0.307 | 0.451 → 0.433 |
| `npc-exp_wanghuan` | 0.293 → 0.288 | 0.456 → 0.437 |
| `npc-hanbolong` | 0.181 → 0.265 | 0.447 → 0.493 |

Each revised character folder retains `prior-v2.png`, `prior-v2-README.md`, and `prior-v2-validation.json` for comparison. `results.json` lists status, measurements and output paths for all 42 IDs. Battle poses remain a follow-up after the field candidates are selected.

## Review outcome (5 December 2026)

The 17 Task A sheets and 9 Task C sheets were accepted and installed in `assets/sprites/` and `docs/assets/sprites/`. The user rejected the Task B and D sheets (the 15 `npc-exp_*` and `npc-hanbolong`), so those folders remain as uninstalled records. `preview.html` animates the old and new versions side by side. `walkgif.cjs` renders the GIFs in `../sprite-consistency-audit-v1/fixes-review/`.
