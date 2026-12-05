# Interior tile ImageGen prompts

Generated with the built-in ImageGen tool. Every prop prompt attached `assets/tiles/32/objects/table.png`, `counter.png`, and `shelves-jars.png` as style references. `plain-chair` also attached `round-wooden-stool.png`. Transparent output was enabled for props. Originals are in `raw/`.

The four wall prompts each attached five 32×64 layout reference strips cropped from `assets/tiles/32/part2-objects.png`: the left 32 pixels of top-row 64×64 cells 0 through 4, from x=0, 64, 128, 192, and 256. Wall output was opaque. `pack.py` downscales the originals with nearest-neighbour sampling, aligns each wall's upper/lower split to y=32, makes repeat edge pixels identical, and assembles the 160×256 atlas and 3× preview.

## clothes-chest

Create ONE original isolated environment sprite for Outlaws of the Marsh, a Song dynasty China browser pixel RPG. The attached table, counter, and shelves-jars are style references only: match their near-frontal camera with a slightly visible top plane, upper-left lighting, warm aged wood, restrained earth colours, dark pixel outlines, and hard chunky pixel clusters. Native target box 64×40 physical pixels, so render as integer-upscaled low-resolution pixel art at this 8:5 aspect. A low Song dynasty lacquered camphor-wood clothes chest, lid closed, dark reddish-brown, with simple brass corner plates and a centered front lock plate. A single cohesive object, centered and bottom-aligned with a small transparent margin. True alpha cutout. No antialias blur, text, floor, people, setting, tile grid, frame, or cast shadow outside silhouette.

## Shared prop prompt

Each of the following descriptions was appended to this prompt:

> Create ONE original isolated environment sprite for Outlaws of the Marsh, a Song dynasty China browser pixel RPG. The attached table, counter, and shelves-jars are style references only. Match their near-frontal camera with a slightly visible top plane, light from upper left, warm aged wood and restrained earth colours, dark pixel outlines, hard chunky pixel clusters, no antialias blur. Render as integer-upscaled low-resolution pixel art. A single cohesive object centered and bottom-aligned with a small transparent margin. True alpha cutout. No text, floor, people, setting, tile grid, frame, or cast shadow outside its silhouette.

### wardrobe

Native target box 32×68 physical pixels, tall narrow aspect. A tall narrow Song household two-door top-chest cabinet (顶箱柜 style), dark elm, brass round hinge plates and modest pulls, standing on short feet. Front view as an object placed against a wall.

### washbasin

Native target box 32×44 physical pixels. A simple Song household wooden basin stand, shallow warm brass or copper basin on top, one pale cloth towel hanging from a crossbar. Keep basin and stand joined in a compact one-tile silhouette.

### grain-sacks

Native target box 64×38 physical pixels. A compact pile of three or four tied hemp grain sacks, one slumped, pale straw-brown, beside a small round woven basket of rice. Rounded irregular readable silhouettes and one flat baseline.

### plain-chair

Native target box 32×44 physical pixels. A simple Song dynasty yoke-back wooden armchair viewed from the front, dark elm, curved yoke rail and modest slim arms, no cushion. It sits beside a table in the game, but do not depict a table. The attached fourth stool image is an additional wood and scale reference.

### official-placard

Native target box 32×76 physical pixels, narrow upright silhouette. One tall yamen procession placard: a vertical muted red lacquered board with a gold border on a dark wooden pole set in a small grey stone base. Faint dark ink marks on the board may suggest characters but must NOT form legible text.

### stocks

Native target box 64×48 physical pixels. One prison wooden stocks frame, two heavy upright timber posts and a hinged horizontal plank board with three round neck or hand holes, iron bands, dark weathered wood. Readable front elevation with slight top surface, thick structure, compact two-tile width.

### temple-bell

Native target box 64×80 physical pixels. A large bronze Buddhist temple bell hanging from a sturdy two-post timber frame with a small roof beam, dark green-bronze patina with raised studs, and a wooden striker beam slung beside it. Full bell and both frame feet visible, compact upright two-tile width.

## Shared wall prompt

Each wall description below was appended to this prompt, with the five cropped wall strips attached in order:

> Create ONE original five-piece wall STRIP for Outlaws of the Marsh, a Song dynasty China 2D pixel RPG. The five attached 32×64 strips are the exact layout references in order, from left end through right end. Treat the result as one continuous opaque wall measuring native 160×64 physical pixels, aspect 5:2, divided into five equal 32×64 vertical cells. Preserve their ordered roles: cell 0 left end with an outer post, cells 1 and 2 plain repeatable panels, cell 3 decorated panel, cell 4 right end with an outer post. Keep the same horizontal height bands across ALL cells: upper wall occupies the top 32 pixels, lower wall occupies the bottom 32 pixels, with skirting/baseboard at the very bottom. Adjacent cell edges must tile seamlessly, including 1 to 2, 2 to 1, and 3 to 1 when repeated. Full-bleed opaque wall surface to every edge, no transparency. Match the attached game's near-frontal slightly elevated camera, upper-left lighting, dark pixel outlines, restrained earth palette, and hard chunky readable pixel clusters; render as integer-upscaled low-resolution art with no antialias blur. NO cell dividers, labels, UI, perspective room, floor, cutaway, gaps, legible text, or extra objects. Wall theme:

### wall-plank

Rough vertical timber board wall of a commoner's house, tavern or workshop. Weathered brown planks and a darker horizontal rail. Plain timber posts at the two outer ends. In decorated cell 3 ONLY, a straw rain cape and farm hat hanging together on one peg.

### wall-stone

Jail or guardhouse wall of grey-brown dressed stone blocks with dark mortar. End cells have thicker stone pilasters. Decorated cell 3 ONLY has a small high barred window slit. The slit is inset in solid stone; no alpha or sky beyond.

### wall-temple

Temple hall wall with ochre-yellow plaster panels between red lacquered columns, and a restrained painted cloud frieze band along the very top. End cells have red columns at the outside edge. Decorated cell 3 ONLY has a hanging yellow sutra banner, with abstract marks but no legible characters.

### wall-official

Government yamen hall wall: warm white plaster panels framed by dark red-brown timber, with a lattice window band at the top. End cells have dark red timber posts at their outside edges. Decorated cell 3 ONLY has a framed horizontal plaque, a gold-bordered dark board, completely blank or with abstract dark patina and NO legible text.
