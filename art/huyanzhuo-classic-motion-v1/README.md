# huyanzhuo Classic four-direction walking review

[Compare neutral and animation](compare.html) · [Game-background preview](in-game.html).

Exact approved front/left/back standing PNGs are preserved byte for byte; the right view is separately generated. Twelve 192 × 256 cells form the 576 × 1024 walking sheet, at 24 × 32 logical size and artScale 8. The source-scale master uses 768 × 1024 cells. Native strips, edit canvases, prompts, selected whole-frame source mapping and generation provenance are retained.

Packing uses direct nearest source RGBA copies, one scale per native strip, and whole-frame translation from stable face/helmet/torso landmarks. No palette reduction, recolouring, mirrored final direction or head/body splices. Original material tones are inspected against the frozen neutrals. See frames.json, neutral-hashes.json, generation.json and validation.json.

Walking review candidate; production assets are unchanged.
