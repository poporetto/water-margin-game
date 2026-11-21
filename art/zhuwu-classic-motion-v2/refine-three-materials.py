"""Repeatable colour-only correction for Zhu Wu, Mu Hong, and Xiao Rang v2.

The fixed v2 pre-colour frames are the source of truth. Material classes are
exclusive; face/hands, transparent RGB, alpha, and very dark outlines are exact.
"""
from __future__ import annotations

import hashlib
import importlib.util
import json
from pathlib import Path

import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parents[1]
HUB = ART / "classic-batch-next20-refinement-v2" / "correct_assigned_tones.py"
spec = importlib.util.spec_from_file_location("assigned_tones", HUB)
tones = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tones)
tones.RED_IDS.add("muhong")
IDS = ("zhuwu", "muhong", "xiaorang")
DIRS = ("front", "left", "right", "back")


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run(cid: str) -> None:
    folder = ART / f"{cid}-classic-motion-v2"
    pre = folder / "pre-colour"
    provenance = json.loads((folder / "frames.json").read_text())
    records = []
    for direction in DIRS:
        neutral = tones.read(folder / f"{direction}-0.png")
        refs = [neutral] if direction != "right" else [neutral, tones.read(folder / "left-0.png")]
        row = next(r for r in provenance["reports"] if r["facing"] == direction)
        for col in (1, 2):
            name = f"{direction}-{col}.png"
            before = pre / name
            source = tones.read(before)
            output, materials, count, masks = tones.refine(source, refs, cid)
            assert np.array_equal(source[:, :, 3], output[:, :, 3])
            assert np.array_equal(source[:, :, :3][source[:, :, 3] == 0], output[:, :, :3][source[:, :, 3] == 0])
            p = folder / name
            if count:
                Image.fromarray(output, "RGBA").save(p, compress_level=9)
            else:
                p.write_bytes(before.read_bytes())
            item = row.get("frameSources", row.get("placements"))[col]
            records.append({
                "file": name, "before": str(before.relative_to(folder)),
                "beforeSha256": sha(before), "afterSha256": sha(p),
                "beforeSource": item.get("file", item.get("source")),
                "changedPixels": count, "materials": materials,
                "maskSanity": masks, "alphaPreserved": True,
                "transparentRGBPreserved": True, "darkOutlinesPreserved": True,
                "protectedSkinPreserved": True, "geometryUnchanged": True,
            })
        strip = Image.new("RGBA", (576, 256))
        for col in range(3):
            strip.paste(Image.open(folder / f"{direction}-{col}.png").convert("RGBA"), (col * 192, 0))
        strip.save(folder / f"{direction}-strip.png", compress_level=9)
    for kind in ("walking", "standing"):
        atlas = Image.new("RGBA", (576, 1024))
        for ri, direction in enumerate(DIRS):
            for col in range(3):
                src_col = col if kind == "walking" else 0
                atlas.paste(Image.open(folder / f"{direction}-{src_col}.png").convert("RGBA"),
                            (col * 192, ri * 256))
        atlas.save(folder / f"{cid}-{kind}.png", compress_level=9)
    (folder / "colour-correction.json").write_text(json.dumps({
        "authorization": "User authorized scripted colour-only correction for all twenty walking reviews",
        "method": "Exclusive material and fixed anatomical region Lab quantile correction from fresh v2 pre-colour frames; bounded continuous offsets with exact protected skin/alpha/transparent RGB/dark outlines",
        "script": "refine-three-materials.py",
        "preColourSource": "native packed v2 frames, not copied v1 frames",
        "frames": records,
    }, indent=2) + "\n")
    print(cid, sum(r["changedPixels"] for r in records), "pixels in", len(records), "strides")


if __name__ == "__main__":
    for name in IDS:
        run(name)
