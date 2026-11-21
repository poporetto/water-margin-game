"""Independent audit of the three locally owned motion-v2 review sets."""
from __future__ import annotations
import hashlib
import importlib.util
import json
from pathlib import Path
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("tones", ART / "classic-batch-next20-refinement-v2" / "correct_assigned_tones.py")
tones = importlib.util.module_from_spec(spec); spec.loader.exec_module(tones)
tones.RED_IDS.add("muhong")
DIRS = ("front", "left", "right", "back")

def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def read(p): return np.array(Image.open(p).convert("RGBA"))

for cid in ("zhuwu", "muhong", "xiaorang"):
    folder = ART / f"{cid}-classic-motion-v2"
    standing = ART / f"{cid}-classic-v1"
    record = json.loads((folder / "colour-correction.json").read_text())
    frames = json.loads((folder / "frames.json").read_text())
    atlas = read(folder / f"{cid}-walking.png")
    assert atlas.shape == (1024, 576, 4)
    audited = []
    for ri, direction in enumerate(DIRS):
        row = next(r for r in frames["reports"] if r["facing"] == direction)
        strip = read(folder / f"{direction}-strip.png")
        for col in range(3):
            name = f"{direction}-{col}.png"
            p = folder / name
            output = read(p)
            assert output.shape == (256, 192, 4)
            assert np.array_equal(output, atlas[ri*256:(ri+1)*256, col*192:(col+1)*192])
            assert np.array_equal(output, strip[:, col*192:(col+1)*192])
            if col == 0 and direction != "right":
                assert sha(p) == sha(standing / f"{cid}-{direction}.png"), name
                audited.append({"file": name, "exactApprovedNeutral": True})
                continue
            correction = next((r for r in record["frames"] if r["file"] == name), None)
            before = read(folder / correction["before"]) if correction else output
            if correction:
                assert sha(folder / correction["before"]) == correction["beforeSha256"]
                assert sha(p) == correction["afterSha256"]
                assert np.array_equal(before[:,:,3], output[:,:,3])
                assert np.array_equal(before[:,:,:3][before[:,:,3]==0], output[:,:,:3][before[:,:,3]==0])
                labels, labv, opaque, hue = tones.categories(before, cid)
                changed = np.any(before != output, axis=2).reshape(-1)
                assert not np.any(changed[hue == "protected_skin"]), name + " skin"
                assert not np.any(changed[labv[:,0] <= 8]), name + " outline"
            item = row.get("frameSources", row.get("placements"))[col]
            source = item.get("file", item.get("source"))
            assert source == (correction["beforeSource"] if correction else source)
            native = read(folder / source).reshape(-1,4)
            native_set = {tuple(pixel) for pixel in native[native[:,3] > 0]}
            assert all(tuple(pixel) in native_set for pixel in before.reshape(-1,4) if pixel[3] > 0), name + " native source"
            audited.append({"file": name, "source": source, "nativeTuplesExactBeforeColour": True,
                            "colourOnly": bool(correction), "exactAlphaAndTransparentRGB": True})
    v = json.loads((folder / "validation.json").read_text())
    v["v2IndependentAudit"] = {"passed": True, "auditedFrames": audited,
        "exclusiveSkinAndDarkProtection": True, "nativeTupleProvenance": True,
        "atlasCellsExact": True, "exactApprovedFrontLeftBackNeutrals": True}
    (folder / "validation.json").write_text(json.dumps(v, indent=2) + "\n")
    print(cid, "PASS", len(audited), "frames")
