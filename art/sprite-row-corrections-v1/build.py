"""Correct six audited right rows while preserving the other nine cells exactly."""
from __future__ import annotations

import hashlib
import importlib.util
import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / "art"
spec = importlib.util.spec_from_file_location("tones", ART / "classic-batch-next20-refinement-v2/correct_assigned_tones.py")
tones = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tones)
tones.RED_IDS.update({"npc-gaoyanei", "npc-zhaoyuanwai"})


def sha(a):
    return hashlib.sha256(a.tobytes()).hexdigest()


def run(cid, mode):
    baseline_version = 2 if cid == "zhuwu" else 1
    baseline_path = ART / f"{cid}-classic-motion-v{baseline_version}" / f"{cid}-walking.png"
    original = np.array(Image.open(baseline_path).convert("RGBA"))
    result = original.copy()
    reports = []
    for col in range(3):
        left = original[256:512, col*192:(col+1)*192]
        old = original[512:768, col*192:(col+1)*192]
        reference = np.flip(left, axis=1).copy()
        if mode == "mirror":
            new = reference
            diagnostics = {"method": "approved left frame mirrored cell by cell"}
        else:
            new = old.copy()
            passes = []
            for _ in range(3):
                new, materials, count, mask = tones.refine(new, [reference], cid)
                passes.append(count)
            diagnostics = {"method": "material-quantile colour correction", "changedPixels": int(np.count_nonzero(np.any(new[:,:,:3] != old[:,:,:3],axis=2))),
                           "pixelsChangedByPass": passes,
                           "materials": materials, "maskSanity": mask}
            assert np.array_equal(new[:, :, 3], old[:, :, 3])
        result[512:768, col*192:(col+1)*192] = new
        reports.append({"column": col, "oldSHA256": sha(old), "newSHA256": sha(new), **diagnostics})
    assert np.array_equal(result[:512], original[:512])
    assert np.array_equal(result[768:], original[768:])
    version = baseline_version + 1
    out = ART / f"{cid}-classic-motion-v{version}"
    out.mkdir(exist_ok=True)
    path = out / f"{cid}-walking.png"
    Image.fromarray(result).save(path)
    for col in range(3):
        Image.fromarray(result[512:768, col*192:(col+1)*192]).save(out / f"right-{col}.png")
    (out / "packing.json").write_text(json.dumps({"character":cid,"method":mode,
      "sourceSheet":str(baseline_path.relative_to(ROOT)), "changedRow":"right", "frames":reports},indent=2)+"\n")
    (out / "validation.json").write_text(json.dumps({"otherRowsPixelExact":True,
      "rightAlphaExact": mode == "tone", "sheetSize":[576,1024],
      "rightHeights":[int(np.where(result[512:768, c*192:(c+1)*192,3]>=128)[0].max()-
                           np.where(result[512:768, c*192:(c+1)*192,3]>=128)[0].min()+1) for c in range(3)]},indent=2)+"\n")
    (out / "README.md").write_text(f"# {cid} right-row correction\n\nThe right-facing row uses {mode} correction based on the approved left-facing row. The down, left and up rows are pixel-identical to the installed baseline. See `packing.json` and `validation.json`.\n")
    for base in ("assets/sprites", "docs/assets/sprites"):
        (ROOT / base / f"{cid}.png").write_bytes(path.read_bytes())
    print(cid, mode, [(x.get("changedPixels", "mirror")) for x in reports])


if __name__ == "__main__":
    for cid in ("zhuwu", "npc-lisi", "npc-gaoyanei"):
        run(cid, "mirror")
    for cid in ("npc-zhangsan", "npc-zhaoyuanwai", "npc-liutaigong"):
        run(cid, "tone")
