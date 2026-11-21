# NPC walking review

[In-game preview](in-game.html) · [Review progress](progress.json) · [Movement evidence](../classic-batch-remaining-npcs-v1/movement-inventory.json)

The queue covers the latest NPCs with scripted movement, walking exits, following, or map wandering. The movement evidence links each role to its game code. The game engine also confirmed visible entrance paths for the [Jade Maidens, Li Da, and Zhongli](verified-entrances.json).

Each walking candidate has an independent right-facing row and uses the exact standing front, left, and back neutrals. The original images and prompts from built-in imagegen live in `candidates/`. The packer reuses the earlier walking pipeline for 192 × 256 RGBA frames, nearest-neighbour source samples, atlas validation, and a contact sheet on the Liangshan background. Each row has two opposing strides.

After checking the four directions visually, add passing candidates to the shared preview with `python3 publish.py ID…`.
