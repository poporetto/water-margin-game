"""Pack the original ImageGen PNGs into native RPG sprites and a wall atlas.

Uses ffmpeg only to decode PNGs; nearest-neighbour sampling and PNG writing are
done here with the Python standard library, so no downloaded packages are needed.
"""

from __future__ import annotations

import struct
import subprocess
import zlib
from pathlib import Path


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
RAW = HERE / "raw"
OBJECTS = ROOT / "assets/tiles/32/objects"
ATLAS = ROOT / "assets/tiles/32/interior-walls.png"

PROPS = [
    ("clothes-chest", 64, 40),
    ("wardrobe", 32, 68),
    ("washbasin", 32, 44),
    ("grain-sacks", 64, 38),
    ("plain-chair", 32, 44),
    ("official-placard", 32, 76),
    ("stocks", 64, 48),
    ("temple-bell", 64, 80),
]

# ImageGen originals have a small dark area above their top rail. Each crop
# starts on the rail. The second number is the wall/lower-wall split in source
# pixels, which is mapped to exactly y=32 in the native cell.
WALLS = [
    ("wall-plank", 95, 505),
    ("wall-stone", 105, 520),
    ("wall-temple", 30, 525),
    ("wall-official", 70, 540),
]


def read_png(path: Path) -> tuple[int, int, bytearray]:
    with path.open("rb") as file:
        header = file.read(24)
    if header[:8] != b"\x89PNG\r\n\x1a\n" or header[12:16] != b"IHDR":
        raise ValueError(f"Not a PNG: {path}")
    width, height = struct.unpack(">II", header[16:24])
    pixels = subprocess.check_output(
        ["ffmpeg", "-loglevel", "error", "-i", str(path), "-f", "rawvideo", "-pix_fmt", "rgba", "-vframes", "1", "-"],
    )
    if len(pixels) != width * height * 4:
        raise ValueError(f"Unexpected decoded size: {path}")
    return width, height, bytearray(pixels)


def write_png(path: Path, width: int, height: int, pixels: bytearray) -> None:
    def chunk(name: bytes, payload: bytes) -> bytes:
        return struct.pack(">I", len(payload)) + name + payload + struct.pack(">I", zlib.crc32(name + payload) & 0xFFFFFFFF)

    scanlines = bytearray()
    stride = width * 4
    for y in range(height):
        scanlines.append(0)
        scanlines.extend(pixels[y * stride : (y + 1) * stride])
    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(scanlines, 9))
    png += chunk(b"IEND", b"")
    path.write_bytes(png)


def sample(src: bytearray, width: int, x: int, y: int) -> bytes:
    at = (y * width + x) * 4
    return src[at : at + 4]


def set_pixel(dst: bytearray, width: int, x: int, y: int, colour: bytes) -> None:
    at = (y * width + x) * 4
    dst[at : at + 4] = colour


def blit(dst: bytearray, dw: int, src: bytearray, sw: int, sh: int, dx: int, dy: int, scale: int = 1) -> None:
    for y in range(sh):
        for x in range(sw):
            colour = sample(src, sw, x, y)
            if colour[3] == 0:
                continue
            for yy in range(scale):
                for xx in range(scale):
                    set_pixel(dst, dw, dx + x * scale + xx, dy + y * scale + yy, colour)


def pack_prop(name: str, width: int, height: int) -> bytearray:
    sw, sh, src = read_png(RAW / f"{name}.png")
    dst = bytearray(width * height * 4)
    for y in range(height):
        sy = min(sh - 1, (y * sh + sh // 2) // height)
        for x in range(width):
            sx = min(sw - 1, (x * sw + sw // 2) // width)
            colour = sample(src, sw, sx, sy)
            # Remove partially transparent fringe pixels from the downscale.
            set_pixel(dst, width, x, y, bytes((colour[0], colour[1], colour[2], 255 if colour[3] >= 128 else 0)))
    write_png(OBJECTS / f"{name}.png", width, height, dst)
    return dst


def pack_wall(name: str, top: int, split: int) -> bytearray:
    sw, sh, src = read_png(RAW / f"{name}.png")
    if (sw, sh) != (1983, 793):
        raise ValueError(f"Unexpected ImageGen wall dimensions: {name} {sw}x{sh}")
    width, height = 160, 64
    dst = bytearray(width * height * 4)
    for y in range(height):
        sy = top + ((y * (split - top)) // 32) if y < 32 else split + (((y - 32) * (sh - split)) // 32)
        sy = min(sh - 1, sy)
        for x in range(width):
            # Crop off the empty outer edge but retain each end post.
            sx = 16 + ((x * (sw - 32)) // width)
            colour = sample(src, sw, sx, sy)
            set_pixel(dst, width, x, y, bytes((colour[0], colour[1], colour[2], 255)))

    # Every join uses the same one-pixel material edge. This makes 1/2/1/2
    # and the decorated-to-plain join repeat without a colour break.
    for y in range(height):
        common = sample(dst, width, 32, y)
        for x in (31, 32, 63, 64, 95, 96, 127, 128):
            set_pixel(dst, width, x, y, common)
    return dst


def make_preview(props: list[tuple[str, int, int, bytearray]], rows: list[bytearray], atlas: bytearray) -> None:
    scale = 3
    width, height = 1430, 1090
    grey = bytes((114, 114, 114, 255))
    preview = bytearray(grey * (width * height))

    x = 22
    for _, w, h, pixels in props:
        blit(preview, width, pixels, w, h, x, 18 + (80 - h) * scale, scale)
        x += w * scale + 17

    # Native atlas and an actual use sequence are shown side by side.
    blit(preview, width, atlas, 160, 256, 24, 288, scale)
    sequence = (0, 1, 2, 1, 2, 3, 1, 2, 4)
    for row_index, row in enumerate(rows):
        for position, cell in enumerate(sequence):
            for y in range(64):
                for x in range(32):
                    colour = sample(row, 160, cell * 32 + x, y)
                    for yy in range(scale):
                        for xx in range(scale):
                            set_pixel(preview, width, 535 + (position * 32 + x) * scale + xx, 288 + row_index * 64 * scale + y * scale + yy, colour)
    write_png(HERE / "preview.png", width, height, preview)


def main() -> None:
    props = [(name, w, h, pack_prop(name, w, h)) for name, w, h in PROPS]
    rows = [pack_wall(*spec) for spec in WALLS]
    atlas = bytearray(160 * 256 * 4)
    for row_index, row in enumerate(rows):
        for y in range(64):
            start = ((row_index * 64 + y) * 160) * 4
            atlas[start : start + 160 * 4] = row[y * 160 * 4 : (y + 1) * 160 * 4]
    write_png(ATLAS, 160, 256, atlas)
    make_preview(props, rows, atlas)

    for row_index in range(4):
        row = rows[row_index]
        assert all(row[p + 3] == 255 for p in range(0, len(row), 4))
        for y in range(64):
            edge = sample(row, 160, 32, y)
            assert all(sample(row, 160, x, y) == edge for x in (31, 63, 64, 95, 96, 127, 128))
    print("Packed 8 props, 4 opaque wall rows, and preview; repeat edges verified.")


if __name__ == "__main__":
    main()
