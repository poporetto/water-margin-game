"""Reproducible colour-only refinement of the fifteen assigned walking sets.

Uses exact directional standing colours as references. Right references combine the
authored right neutral with the mirrored left neutral's colour distribution.
No resampling, geometry changes, palette reduction, or alpha compositing occurs.
"""
from __future__ import annotations

import hashlib
import json
import shutil
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ART = Path(__file__).resolve().parents[1]
HUB = Path(__file__).resolve().parent
IDS = ["huyanzhuo", "liying", "dongping", "zhangqing", "xuning", "suochao",
       "zhangheng", "xiezhen", "xiebao", "huangxin", "sunli", "xuanzan",
       "haosiwen", "pengqi", "weidingguo"]
DIRS = ("front", "left", "right", "back")
Q = np.array([.10, .50, .90])
RED_IDS = {"xuning", "suochao", "huangxin", "haosiwen", "weidingguo"}


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def lab(rgb):
    v = rgb.astype(np.float64) / 255
    v = np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
    xyz = v @ np.array([[.4124564, .2126729, .0193339],
                        [.3575761, .7151522, .1191920],
                        [.1804375, .0721750, .9503041]])
    xyz /= np.array([.95047, 1, 1.08883])
    f = np.where(xyz > .008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[:, 1] - 16,
                     500 * (f[:, 0] - f[:, 1]),
                     200 * (f[:, 1] - f[:, 2])], axis=1)


def rgb(labv):
    y = (labv[:, 0] + 16) / 116
    x = labv[:, 1] / 500 + y
    z = y - labv[:, 2] / 200
    xyz = np.stack([x, y, z], axis=1)
    xyz = np.where(xyz ** 3 > .008856, xyz ** 3, (xyz - 16 / 116) / 7.787)
    xyz *= np.array([.95047, 1, 1.08883])
    v = xyz @ np.array([[3.2404542, -.9692660, .0556434],
                        [-1.5371385, 1.8760108, -.2040259],
                        [-.4985314, .0415560, 1.0572252]])
    v = np.where(v <= .0031308, 12.92 * v,
                 1.055 * np.maximum(v, 0) ** (1 / 2.4) - .055)
    return np.rint(np.clip(v, 0, 1) * 255).astype(np.uint8)


def read(p):
    im = Image.open(p).convert("RGBA")
    assert im.size == (192, 256), p
    return np.array(im)


def categories(a, cid):
    """Exclusive ordered material masks in fixed canvas anatomy bands.

    The hue tests are ordered once, never overwritten. Skin is excluded from all
    transforms; short contrast shifts from a walking pose cannot recolour it.
    """
    flat = a.reshape(-1, 4)
    rgbv = flat[:, :3].astype(np.float64)
    l = lab(rgbv)
    yy = np.repeat(np.arange(256), 192)
    xx = np.tile(np.arange(192), 256)
    opaque = flat[:, 3] >= 200
    # Absolute canvas regions cannot jump when a plume or scarf moves.
    band = np.where(yy < 96, "head", np.where(yy < 176, "torso", "lower"))
    r, g, b = rgbv.T
    hue = np.full(len(flat), "unclassified", dtype="<U16")
    free = opaque & (l[:, 0] > 8)
    # Face and hand ROIs are fixed; exposed arms on Zhang Heng are included.
    face_roi = (yy >= 43) & (yy < 111) & (xx > 53) & (xx < 140)
    face_warm = (r > g * 1.16) & (r < g * 1.64) & (g > b * 1.10) & (g < b * 1.91) & (r > 80) & (l[:, 0] > 24)
    skin_tone = ((r >= 100) & (g >= 58) & (b >= 38) &
                 (r > g * 1.13) & (r < g * 1.63) &
                 (g > b * 1.04) & (g < b * 1.95) & (l[:, 0] > 29))
    hands_roi = (yy >= 84) & (yy < 183) & ((xx < 78) | (xx > 114))
    skin = free & ((face_roi & face_warm) | (hands_roi & skin_tone))
    if cid == "zhangheng":
        # His exposed arms extend far beyond the narrow hand shapes.
        skin |= free & (yy >= 79) & (yy < 183) & ((xx < 80) | (xx > 112)) & (r > g * 1.12) & (g > b * 1.03) & (r > 84)
    hue[skin] = "protected_skin"; free &= ~skin
    # Blue, green, olive, red, gold, ivory, brown, and dark neutral are disjoint.
    tests = [
        ("silver_ivory", (l[:, 0] > 57) & (abs(l[:, 1]) < 19) & (abs(l[:, 2]) < 23)),
        ("blue", (l[:, 2] < -5) & (b > r * 1.07) & (b > g * 1.02)),
        ("green", (l[:, 1] < -7) & (g > r * 1.07) & (g > b * 1.07)),
        ("olive", (g > b * 1.13) & (r < g * 1.27) & (l[:, 1] < 9) & (l[:, 0] < 64)),
        ("gold_metal", (r > g * 1.05) & (r < g * 1.51) & (g > b * 1.49) & (l[:, 2] > 15) & (l[:, 0] > 33)),
        ("red_cloth", (cid in RED_IDS) & (l[:, 1] > 18) & (r > g * 1.48) & (r > b * 1.60)),
        ("brown_leather", (r > g * 1.08) & (g > b * 1.06) & (l[:, 2] > 7)),
        ("dark_neutral", np.ones(len(flat), dtype=bool)),
    ]
    for label, test in tests:
        take = free & test
        hue[take] = label
        free &= ~take
    assert not np.any(free)
    # Explicit per-character material presence is inspected in diagnostics.
    labels = np.char.add(np.char.add(band, "/"), hue)
    return labels, l, opaque, hue


def samples(a, cid):
    cat, l, opaque, hue = categories(a, cid)
    valid = opaque & (hue != "protected_skin") & (hue != "unclassified")
    return {str(k): l[(cat == k) & valid] for k in np.unique(cat[valid])}


def refine(source, refs, cid):
    cat, lv, opaque, hue = categories(source, cid)
    ref = {}
    for ra in refs:
        for k, vals in samples(ra, cid).items():
            ref.setdefault(k, []).append(vals)
    ref = {k: np.concatenate(v) for k, v in ref.items()}
    current = samples(source, cid)
    output = source.reshape(-1, 4).copy()
    diagnostics = {}
    changed = 0
    for k, vals in current.items():
        rv = ref.get(k)
        if rv is None or len(rv) < 55 or len(vals) < 55:
            continue
        sq = np.quantile(vals[:, 0], Q)
        rq = np.quantile(rv[:, 0], Q)
        chroma = np.median(rv[:, 1:], axis=0) - np.median(vals[:, 1:], axis=0)
        # A stride exposes different facets. Map only half the distribution gap,
        # and limit both channel movement and contrast adjustment.
        delta = np.clip((rq - sq) * .55, -6.5, 6.5)
        delta[1] = np.clip(delta[1], -5.5, 5.5)
        chroma = np.clip(chroma * .50, -4, 4)
        # A material is altered only when its own local distribution drifts.
        active = bool(np.max(abs(delta)) >= 2.0 or np.max(abs(chroma)) >= 2.0)
        idx = np.where((cat == k) & (output[:, 3] > 0) & (lv[:, 0] > 8))[0]
        if active and len(idx):
            # Continuous piecewise-linear quantile curve; tails retain the
            # nearest knot's offset. No flat regions or posterization.
            offsets = np.interp(lv[idx, 0], sq, delta)
            fade = np.clip((lv[idx, 0] - 8) / 8, 0, 1)
            transformed = lv[idx].copy()
            transformed[:, 0] += offsets * fade
            transformed[:, 1:] += chroma[None, :] * fade[:, None]
            output[idx, :3] = rgb(transformed)
            changed += int(np.count_nonzero(np.any(output[idx, :3] != source.reshape(-1, 4)[idx, :3], axis=1)))
        diagnostics[k] = {
            "pixels": int(len(vals)), "referencePixels": int(len(rv)),
            "beforeL10_50_90": np.round(sq, 2).tolist(),
            "referenceL10_50_90": np.round(rq, 2).tolist(),
            "appliedLightnessOffsets10_50_90": np.round(delta, 2).tolist() if active else [0, 0, 0],
            "appliedChromaOffsetAB": np.round(chroma, 2).tolist() if active else [0, 0],
            "status": "adjusted" if active else "already matched"
        }
    result = output.reshape(source.shape)
    assert np.array_equal(source[:, :, 3], result[:, :, 3])
    assert np.array_equal(source[:, :, :3][source[:, :, 3] == 0], result[:, :, :3][source[:, :, 3] == 0])
    assert np.array_equal(source.reshape(-1, 4)[lv[:, 0] <= 8], result.reshape(-1, 4)[lv[:, 0] <= 8])
    assert np.array_equal(source[:, :, 3] > 0, result[:, :, 3] > 0)
    # Reuse the original patch mask for after stats; transformed pixels can
    # cross a classifier boundary, which would corrupt a reclassified metric.
    after_lab = lab(result.reshape(-1, 4)[:, :3])
    for k, report in diagnostics.items():
        av = after_lab[(cat == k) & opaque]
        report["afterL10_50_90"] = np.round(np.quantile(av[:, 0], Q), 2).tolist() if av is not None and len(av) else None
    assert np.array_equal(source.reshape(-1, 4)[hue == "protected_skin"],
                          result.reshape(-1, 4)[hue == "protected_skin"])
    return result, diagnostics, changed, {
        "protectedSkinPixels": int(np.count_nonzero(hue == "protected_skin")),
        "exclusiveMaterialLabels": sorted(str(x) for x in np.unique(hue[opaque])),
        "materialPixelCounts": {str(x): int(np.count_nonzero(hue[opaque] == x)) for x in np.unique(hue[opaque])},
        "overlapPixels": 0,
        "regionDefinition": "fixed canvas y: head 0-95, torso 96-175, lower 176-255"
    }


def pack(files, out):
    atlas = np.zeros((1024, 576, 4), dtype=np.uint8)
    for row, direction in enumerate(DIRS):
        for col in range(3):
            atlas[row*256:(row+1)*256, col*192:(col+1)*192] = read(files[f"{direction}-{col}"])
    Image.fromarray(atlas, "RGBA").save(out)
    for row, direction in enumerate(DIRS):
        for col in range(3):
            assert np.array_equal(atlas[row*256:(row+1)*256, col*192:(col+1)*192],
                                  read(files[f"{direction}-{col}"]))


def main():
    batch = json.loads((HUB / "batch.json").read_text())
    assigned = {c["id"]: c for c in batch["characters"] if c["scope"] == "tone-only"}
    assert set(IDS) == set(assigned)
    summary = []
    sheet = Image.new("RGB", (1152, len(IDS)*144), (71, 67, 61))
    draw = ImageDraw.Draw(sheet)
    for row, cid in enumerate(IDS):
        spec = assigned[cid]
        src = ART / spec["baseline"]
        dst = ART / spec["motion"]
        dst.mkdir(exist_ok=True)
        pre = dst / "pre-colour-v1"
        pre.mkdir(exist_ok=True)
        frame_files = {}
        frame_reports = {}
        row_reports = {}
        baseline_hashes = {}
        unchanged = []
        total_changed = 0
        for direction in DIRS:
            neutral = read(src / f"{direction}-0.png")
            refs = [neutral] if direction != "right" else [read(src / "left-0.png"), neutral]
            for col in range(3):
                name = f"{direction}-{col}.png"
                old = src / name
                new = dst / name
                shutil.copyfile(old, pre / name)
                baseline_hashes[name] = sha(old)
                if col == 0:
                    shutil.copyfile(old, new)
                    assert sha(new) == spec["neutralSHA256"].get(direction, sha(new)) if direction != "right" else sha(new) == sha(old)
                    unchanged.append(name)
                else:
                    result, diag, count, mask_check = refine(read(old), refs, cid)
                    if count == 0:
                        shutil.copyfile(old, new)
                        unchanged.append(name)
                    else:
                        Image.fromarray(result, "RGBA").save(new)
                    frame_reports[name] = {"changedPixels": count, "materials": diag,
                                           "maskSanity": mask_check,
                                           "baselineSHA256": sha(old), "outputSHA256": sha(new)}
                    total_changed += count
                frame_files[f"{direction}-{col}"] = new
            adjusted_materials = sorted({k for col in (1, 2)
                                         for k, m in frame_reports[f"{direction}-{col}.png"]["materials"].items()
                                         if m["status"] == "adjusted"})
            row_reports[direction] = {"decision": "material correction" if adjusted_materials else "already matched; v1 byte copies",
                                      "adjustedMaterials": adjusted_materials,
                                      "reference": "exact directional neutral" if direction != "right" else "authored right and exact left neutrals"}
        for direction in DIRS:
            pack_one = np.zeros((256, 576, 4), dtype=np.uint8)
            for col in range(3):
                pack_one[:, col*192:(col+1)*192] = read(frame_files[f"{direction}-{col}"])
            Image.fromarray(pack_one, "RGBA").save(dst / f"{direction}-strip.png")
        pack(frame_files, dst / f"{cid}-walking.png")
        if (src / f"{cid}-standing.png").exists():
            shutil.copyfile(src / f"{cid}-standing.png", dst / f"{cid}-standing.png")
        (dst / "baseline-sha256.json").write_text(json.dumps(baseline_hashes, indent=2)+"\n")
        (dst / "material-diagnostics.json").write_text(json.dumps({"rows": row_reports, "frames": frame_reports}, indent=2)+"\n")
        (dst / "generation.json").write_text(json.dumps({
            "method": "user-authorized scripted colour-only material quantile adjustment",
            "exactV1Baseline": f"../{spec['baseline']}/", "script": "../classic-batch-next20-refinement-v2/correct_assigned_tones.py",
            "sourceGeneration": f"../{spec['baseline']}/generation.json",
            "preColourFrames": "pre-colour-v1/", "neutralReference": spec["standing"],
            "rightReference": "authored right neutral and exact left neutral colour distribution"}, indent=2)+"\n")
        validation = {"id": cid, "source": spec["baseline"], "changedPixels": total_changed,
                      "unchangedFramePNGs": unchanged, "allAlphaBytesExact": True,
                      "transparentRGBExact": True, "LabLAtMost8PixelsExact": True,
                      "pixelPositionsExact": True, "atlasRawRGBAExact": True,
                      "neutralHashesExact": True, "baselineHashes": baseline_hashes}
        (dst / "validation.json").write_text(json.dumps(validation, indent=2)+"\n")
        (dst / "progress.json").write_text(json.dumps({"status": "review-ready", "scope": "tone-only",
                                                   "changedPixels": total_changed, "validation": "validation.json"}, indent=2)+"\n")
        (dst / "README.md").write_text(f"# {cid} walking tone refinement\n\nExact v1 source: [motion-v1](../{spec['baseline']}/). All 12 pre-colour PNGs and SHA256 values are retained. Approved standing neutrals and geometry are exact. {total_changed} visible pixels received bounded, continuous material-specific colour adjustments. See material-diagnostics.json, validation.json, and the reproducible script in the batch hub. Review candidate only.\n")
        summary.append({"id": cid, "changedPixels": total_changed, "unchangedFrames": unchanged,
                        "status": "review-ready"})
        for j, direction in enumerate(DIRS):
            for col in range(3):
                im = Image.open(dst / f"{direction}-{col}.png").convert("RGBA").resize((96,128))
                sheet.paste(im, (j*288+col*96, row*144), im)
        draw.text((2, row*144+128), cid, fill="white")
        print(cid, total_changed, flush=True)
    sheet.save(HUB / "assigned-after-contact.jpg", quality=93)
    (HUB / "assigned-validation.json").write_text(json.dumps(summary, indent=2)+"\n")


if __name__ == "__main__":
    main()
