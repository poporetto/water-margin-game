# Wu Song and Chai Jin

[Sprite and portrait comparison](compare.html) · [Both Wu Song outfits in game](../luda-classic-motion-v1/in-game.html?character=wusongOutfits)

The user selected the first-pass traveler and pilgrim designs for Wu Song and the first-pass sprite and portrait correction for Chai Jin. The runtime selects both the sprite and the portrait from the same story flag. It switches them before Wu Song leaves the Cross Slope Inn in Chapter 7. Later chapters also select the pilgrim outfit when entered through chapter selection.

- Wu Song the traveler has a quilted brown jacket, tied hair and six new portrait expressions. The pilgrim keeps the existing portrait and the four established neutral frames, with the first-pass walking strides.
- Chai Jin keeps the purple court outfit and curled moustache. Only the shock cell of his portrait master uses the edited artwork. The other five cells match the previous source pixels.

The native ImageGen sources and exact prompts are in [sources](sources/). [Batch configuration](batch.json) identifies the selected sprite sources and [packing metadata](packing.json) records scaling and placement. The other initial character explorations in the sources folder were set aside after the user's feedback. The portrait-based updates live in [Portrait standard sprites](../portrait-standard-sprites-v1/).
