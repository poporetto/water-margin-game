"""Audit native RGBA preservation when the Sharp runtime is unavailable."""

from pathlib import Path
import hashlib
import json
import subprocess
import sys


hub = Path(__file__).resolve().parent
art = hub.parent
batch = json.loads((hub / "batch.json").read_text())
selected = set(sys.argv[1:])


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def rgba(path):
    dims = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=width,height", "-of", "json", str(path),
    ]))["streams"][0]
    data = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(path), "-f", "rawvideo",
        "-pix_fmt", "rgba", "-",
    ])
    assert len(data) == dims["width"] * dims["height"] * 4, path
    return data


records = []
for character in batch:
    cid = character["id"]
    if cid not in selected:
        continue
    folder = art / character["folder"]
    generation = json.loads((folder / "generation.json").read_text())
    native = folder / generation.get("nativeSource", f"{cid}-original.png")
    prefix = cid if (folder / f"{cid}-front.png").exists() else cid.removeprefix("npc-")
    frames = []
    for direction in ("front", "left", "back"):
        source = (folder / generation.get("directionSources", {}).get(
            direction, native.name)).resolve()
        colors = set()
        source_bytes = rgba(source)
        for offset in range(0, len(source_bytes), 4):
            colors.add(source_bytes[offset:offset + 4])
        frame = folder / f"{prefix}-{direction}.png"
        frame_bytes = rgba(frame)
        changed = sum(
            frame_bytes[offset:offset + 4] not in colors
            for offset in range(0, len(frame_bytes), 4)
            if frame_bytes[offset + 3] != 0
        )
        assert changed == 0, f"{cid} {direction}: {changed} non-native visible RGBA pixels"
        frames.append({
            "direction": direction,
            "sha256": sha(frame),
            "nativeSource": str(source.relative_to(folder)),
            "nativeSHA256": sha(source),
            "allVisibleRGBAFromNative": True,
        })
    records.append({
        "id": cid,
        "sourceSha256": sha(native),
        "prompt": generation.get("selectedPrompt", generation.get("promptFile")),
        "promptSha256": sha(folder / generation.get("selectedPrompt", generation.get("promptFile"))),
        "frames": frames,
    })

assert len(records) == len(selected), "One or more requested IDs were not found"
report = {
    "method": "FFmpeg RGBA decoding; visible frame tuples checked against directional native source",
    "records": records,
}
output = hub / ("packing-audit-" + "-".join(sys.argv[1:]) + ".json")
output.write_text(json.dumps(report, indent=2) + "\n")
print(f"Verified exact native visible RGBA in {len(records)} sets")
