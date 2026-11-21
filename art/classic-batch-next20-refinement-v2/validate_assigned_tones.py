"""Independent raw RGBA validation for the assigned tone-only walking sets."""
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from correct_assigned_tones import ART, HUB, IDS, DIRS, categories, lab, read, sha


def main():
    batch = {x["id"]: x for x in json.loads((HUB / "batch.json").read_text())["characters"]}
    results = []
    comparison = Image.new("RGB", (1152, len(IDS)*288), (72, 66, 59))
    draw = ImageDraw.Draw(comparison)
    for row, cid in enumerate(IDS):
        spec = batch[cid]
        src, dst = ART / spec["baseline"], ART / spec["motion"]
        report = json.loads((dst / "material-diagnostics.json").read_text())
        atlas = np.array(Image.open(dst / f"{cid}-walking.png").convert("RGBA"))
        assert atlas.shape == (1024, 576, 4)
        changed = 0
        unchanged = []
        for di, direction in enumerate(DIRS):
            for col in range(3):
                name = f"{direction}-{col}.png"
                old = read(src / name)
                new = read(dst / name)
                pre = read(dst / "pre-colour-v1" / name)
                assert np.array_equal(pre, old)
                assert sha(src / name) == sha(dst / "pre-colour-v1" / name)
                assert np.array_equal(new[:, :, 3], old[:, :, 3])
                assert np.array_equal(new[:, :, :3][old[:, :, 3] == 0], old[:, :, :3][old[:, :, 3] == 0])
                dark = lab(old.reshape(-1, 4)[:, :3])[:, 0] <= 8
                assert np.array_equal(new.reshape(-1, 4)[dark], old.reshape(-1, 4)[dark])
                labels, _, opaque, hue = categories(old, cid)
                assert np.array_equal(new.reshape(-1, 4)[hue == "protected_skin"],
                                      old.reshape(-1, 4)[hue == "protected_skin"])
                assert not np.any((hue == "unclassified") & opaque & ~dark)
                assert np.array_equal(atlas[di*256:(di+1)*256, col*192:(col+1)*192], new)
                if col == 0:
                    assert (sha(dst / name) == spec["neutralSHA256"][direction]) if direction != "right" else sha(dst / name) == sha(src / name)
                if col == 0 or report["rows"][direction]["decision"].startswith("already matched"):
                    assert sha(dst / name) == sha(src / name)
                    unchanged.append(name)
                changed += int(np.count_nonzero(np.any(old[:, :, :3] != new[:, :, :3], axis=2)))
                for stage, frame in enumerate([old, new]):
                    im = Image.fromarray(frame, "RGBA").resize((96, 128))
                    comparison.paste(im, (di*288+col*96, row*288+stage*144), im)
            strip = np.array(Image.open(dst / f"{direction}-strip.png").convert("RGBA"))
            assert np.array_equal(strip, atlas[di*256:(di+1)*256])
        draw.text((2, row*288+128), f"{cid}  before", fill="white")
        draw.text((2, row*288+272), f"{cid}  after", fill="white")
        assert changed == json.loads((dst / "validation.json").read_text())["changedPixels"]
        result = {"id": cid, "baseline": spec["baseline"], "changedPixels": changed,
                  "byteIdenticalFrames": unchanged, "allAlphaBytesExact": True,
                  "transparentRGBExact": True, "LabLAtMost8PixelsExact": True,
                  "protectedSkinExact": True, "exclusiveMaterialMasks": True,
                  "pixelPositionsExact": True, "neutralHashesExact": True,
                  "preColourFramesExact": True, "atlasAndStripsRawRGBAExact": True}
        (dst / "validation.json").write_text(json.dumps(result, indent=2)+"\n")
        results.append(result)
        print(cid, changed, len(unchanged), flush=True)
    comparison.save(HUB / "assigned-before-after.jpg", quality=92)
    (HUB / "assigned-validation.json").write_text(json.dumps(results, indent=2)+"\n")


if __name__ == "__main__":
    main()
