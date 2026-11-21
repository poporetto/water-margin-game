# Qin Ming Classic walking v2

Corrects the lateral jump caused by centering on the swinging plume. Front/back retain v1 artwork and use whole-frame horizontal translations registered on stable helmet/face details. Natural vertical bob remains. All three approved left PNGs and front/back/right neutral PNGs are byte-exact v1 copies.

Built-in imagegen tightens only the two right stride capes so the original shared body scale can fit at a stable horizontal anchor. No scripted colour correction, head splice or body warp is used. Raw directional sources, the original right strip, exact cape prompt, generation output path/hash and source-scale master are retained.

`alignment.json` records stable landmark regions, translations, residuals and preserved-frame hashes. `validate.cjs` checks standard atlas packing plus byte-exact translation of every RGBA byte, source master translation, unchanged left frames/neutrals and zero residual horizontal registration error.

[Animated comparison](compare.html): pause, step, speed and normal/detail controls. The parent owns the game-background wrapper and shared integration. Review candidate; production assets unchanged.
