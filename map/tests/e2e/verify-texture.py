"""Compare the delivered WebP textures with the supplied JPEG in image coordinates."""
import hashlib
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / "public/maps/leonida"
OUT = ROOT / "docs/qa"
OUT.mkdir(parents=True, exist_ok=True)
# Accommodate the known 192 MP source, keeping Pillow's size guard active.
Image.MAX_IMAGE_PIXELS = 200_000_000


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def label(draw, xy, text):
    draw.text(xy, text, font=ImageFont.load_default(size=17), fill="white")


def compare():
    source = ASSETS / "original.jpg"
    stats = {"source_sha256": digest(source), "textures": {}}
    with Image.open(source) as original:
        stats["source_size"] = original.size
        # Two-pass Lanczos reduces peak memory while retaining the full field of view.
        reference = original.resize((2935, 4096), Image.Resampling.LANCZOS, reducing_gap=2)
    for filename in ["texture.webp", "texture-mobile.webp"]:
        with Image.open(ASSETS / filename) as image:
            w, h = image.size
            expected_w = stats["source_size"][0] * h / stats["source_size"][1]
            assert abs(w - expected_w) <= 1, (filename, image.size)
            size = (round(w * min(1, 2048 / h)), min(2048, h))
            a = reference.resize(size, Image.Resampling.LANCZOS)
            b = image.convert("RGB").resize(size, Image.Resampling.LANCZOS)
            diff = np.asarray(a).astype(np.float32) - np.asarray(b)
            mse = float(np.mean(diff * diff))
            stats["textures"][filename] = dict(size=[w, h], compared_at=size,
                width_rounding_pixels=round(w - expected_w, 3),
                mean_absolute_channel_error=round(float(np.abs(diff).mean()), 4),
                psnr_db=round(10 * math.log10(255 ** 2 / mse), 2) if mse else "identical")
            if filename == "texture.webp":
                height = 1050
                width = round(height * w / h)
                figure = Image.new("RGB", (2 * width + 6, height + 38), "#18232a")
                draw = ImageDraw.Draw(figure)
                label(draw, (10, 8), "JPEG original")
                label(draw, (width + 16, 8), "WebP do mapa")
                for column, frame in enumerate([a, b]):
                    figure.paste(frame.resize((width, height), Image.Resampling.LANCZOS),
                                 (column * (width + 6), 38))
                figure.save(OUT / "comparacao.jpg", quality=94)
    with (OUT / "fidelidade.json").open("w", encoding="utf-8") as stream:
        json.dump(stats, stream, ensure_ascii=False, indent=2)
    print(json.dumps(stats))


if __name__ == "__main__":
    compare()
