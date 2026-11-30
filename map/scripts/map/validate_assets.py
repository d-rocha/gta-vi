"""Check the archived JPEG, derived raster layers and glTF payload locally."""
import argparse
import hashlib
import json
import struct
from pathlib import Path

import numpy as np
from PIL import Image


def verify(out):
    meta = json.loads((out/"metadata.json").read_text(encoding="utf-8"))
    with (out/"original.jpg").open("rb") as stream:
        assert hashlib.file_digest(stream, "sha256").hexdigest() == meta["sha256"]
    ratio = meta["width"] / meta["height"]
    for name in ("texture.webp", "texture-mobile.webp"):
        with Image.open(out/name) as im:
            assert abs(im.width - im.height*ratio) <= .51, name
    def layer(name):
        with Image.open(out/name) as im:
            assert list(im.size) == meta["maskSize"], name
            return np.asarray(im)

    land = layer("land-mask.png") > 0
    water = layer("water-mask.png") > 0
    graphics = layer("graphics-mask.png") > 0
    inland = layer("inland-mask.png") > 0
    ocean = layer("ocean-mask.png") > 0
    assert np.array_equal(~land, water)
    assert np.array_equal(inland | ocean, water)
    assert not np.any(inland & ocean)
    assert not np.any(land & graphics)
    urban = layer("urban-mask.png") > 0
    # Field labels and shields on the rural northern mainland must never
    # become urban footprints. Coordinates are measured on the printed map.
    for name, left, top, right, bottom in (
        ("Lummox County", 1104, 655, 1568, 734),
        ("MacAlister Gold Mine", 1216, 549, 1302, 587),
        ("Route 628 west", 1064, 753, 1134, 812),
        ("Route 628 north", 1551, 537, 1632, 592),
        ("Tallaloko Lakeside Resort", 1578, 603, 1705, 649),
    ):
        ys = slice(round(top/3751*(urban.shape[0]-1)),round(bottom/3751*(urban.shape[0]-1))+1)
        xs = slice(round(left/2688*(urban.shape[1]-1)),round(right/2688*(urban.shape[1]-1))+1)
        assert not np.any(urban[ys,xs]), name
    height = layer("heightmap.png")
    assert height.dtype == np.uint16 and height.max() > 16384
    assert not np.any(height[water | graphics])
    preview = layer("heightmap-preview.png").astype(float)
    assert np.max(np.abs(preview-height.astype(float)/257)) <= .51
    model = (out/"leonida-terrain.glb").read_bytes()
    assert struct.unpack_from("<4sII",model) == (b"glTF", 2, len(model))
    length, kind = struct.unpack_from("<I4s", model,12)
    assert kind == b"JSON"
    doc = json.loads(model[20:20+length])
    primitive = doc["meshes"][0]["primitives"][0]
    assert {"TEXCOORD_0","NORMAL","POSITION"} == set(primitive["attributes"])
    assert doc["images"][0]["mimeType"] == "image/jpeg"
    print("OK: SHA-256, raster alignment, masks, height precision and GLB structure.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--out",type=Path,default=Path(__file__).resolve().parents[2]/"public/maps/leonida")
    verify(parser.parse_args().out)
