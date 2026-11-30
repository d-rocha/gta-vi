"""Generate Leonida raster assets from the supplied JPEG without modifying it."""
import argparse
import hashlib
import json
import shutil
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

from export_glb import export_glb

DEFAULT_OUT = Path(__file__).resolve().parents[2] / "public/maps/leonida"
Image.MAX_IMAGE_PIXELS = 200_000_000


def sha(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def resized(image, height):
    size = round(image.width * height / image.height), height
    return image.resize(size, Image.Resampling.LANCZOS)


def annotation_samples(u, v):
    # Boxes measured on the 2688 × 3751 reference view cover ink, not
    # topographic features. Only the auxiliary class inference uses them.
    boxes = (
        (1104, 655, 1568, 734),  # Lummox County
        (1216, 549, 1302, 587),  # MacAlister Gold Mine
        (1551, 537, 1632, 592),  # northern Route 628 shield
        (1064, 753, 1134, 812),  # western Route 628 shield
        (1578, 603, 1705, 649),  # Tallaloko Lakeside Resort
        (1738, 789, 1866, 826),  # Millport
        (1766, 956, 1869, 1003), # Mount Hailes Country Club
    )
    ignored = np.zeros_like(u, dtype=bool)
    for left, top, right, bottom in boxes:
        ignored |= ((u >= left/2688) & (u <= right/2688) &
                    (v >= top/3751) & (v <= bottom/3751))
    return ignored


def classify(image):
    # Ignore pale label strokes, shields and antialiased boundaries. Infer
    # their underlying class from the closest reliable chromatic samples.
    rgb = np.asarray(image, dtype=float)
    r, g, b = rgb.transpose(2, 0, 1)
    rows, cols = r.shape
    v, u = np.mgrid[:rows, :cols] / np.array([rows-1, cols-1])[:, None, None]
    graphics = (((u < .211) & (v < .175)) |
                ((u < .193) & (v > .666) & (v < .752)) |
                ((u > .695) & (v > .792)))
    water = (b > g + 3) & (g > r + 48)
    green = (g > b + 5) & (g > r + 12)
    sand = (r > b + 22) & (g > b + 12)
    urban = (np.max(rgb, axis=2)-np.min(rgb, axis=2) < 42) & (r > 112) & (r < 184) & (b >= r-8)
    annotation = annotation_samples(u, v)
    urban &= ~annotation
    # A patch of neutral ink only qualifies if it belongs to a larger grey
    # footprint, not an isolated glyph, shield, bridge or road stroke.
    local_neutral = nd.gaussian_filter(urban.astype(float), 2)
    district_neutral = nd.gaussian_filter(urban.astype(float), 5)
    built = nd.binary_propagation(district_neutral > .43, mask=local_neutral > .36)
    classes = np.select([graphics | water, green, sand, built], [1, 2, 3, 4], 0)
    # Printed labels may themselves contain blue or beige ink. Keep strong
    # vegetation samples in the boxes so that the underlying rural areas
    # interpolate from the surrounding fields and shorelines.
    classes[annotation & ~green] = 0
    nearest = nd.distance_transform_edt(classes == 0, return_distances=False, return_indices=True)
    classes = classes[tuple(nearest)]
    land = nd.gaussian_filter((classes > 1).astype(float), 1) > .5
    land[graphics] = False
    water = ~land
    water_labels, _ = nd.label(water)
    ocean = water_labels == water_labels[0, 0]
    # Freshwater that connects to the ocean cannot be separated by flood
    # fill alone. Lake Leonida's open water is anchored to its printed extent.
    lake = ((u-.618)/.045)**2 + ((v-.303)/.042)**2 < 1
    inland = water & (~ocean | lake)
    ocean = water & ~inland
    urban = (nd.gaussian_filter((classes == 4).astype(float), 2) > .38) & land
    distance = nd.distance_transform_edt(land)
    labels, _ = nd.label(land)
    largest = np.bincount(labels[land]).argmax()
    islands = land & (labels != largest)

    def hill(x, y, sx, sy):
        return np.exp(-.5*(((u-x)/sx)**2 + ((v-y)/sy)**2))

    northern = (.68*hill(.481,.218,.063,.026) + .41*hill(.535,.20,.054,.036)
                + .27*hill(.462,.132,.043,.026) + .15*hill(.382,.251,.03,.03))
    # Smooth broad foothills; distances taper each shoreline to sea level.
    shore = 1-np.exp(-distance/10)
    urban_weight = nd.gaussian_filter(urban.astype(float), 7)
    elevation = (.035 + northern + .075*hill(.39,.425,.064,.064))*shore*(1-.93*urban_weight)
    elevation = np.minimum(1, nd.gaussian_filter(elevation, 1.6)*np.minimum(distance/3, 1))
    mountains = (northern > .19) & land & ~urban
    coast = land & (distance <= 5)
    masks = dict(land=land, water=water, ocean=ocean, inland=inland, urban=urban,
                 mountain=mountains, plain=land & ~mountains & ~urban & ~coast,
                 coastal=coast, island=islands, graphics=graphics)
    return masks, elevation


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    args = parser.parse_args()
    out = args.out
    out.mkdir(parents=True, exist_ok=True)
    original = out / "original.jpg"
    digest = sha(args.source)
    if original.exists() and sha(original) != digest:
        raise ValueError("Existing archived original differs from the supplied file.")
    if not original.exists():
        shutil.copyfile(args.source, original)
    if sha(original) != digest:
        raise ValueError("Archived original failed SHA-256 verification.")
    with Image.open(original) as source:
        width, height = source.size
        profile = source.info.get("icc_profile")
        source.draft("RGB", (width//4, height//4))
        desktop = source.convert("RGB")
    # Integer JPEG decoder reduction preserves full image area including edges.
    desktop = desktop.resize((round(width*4096/height), 4096), Image.Resampling.LANCZOS)
    options = {"icc_profile": profile} if profile else {}
    desktop.save(out/"texture.webp", quality=94, method=4, **options)
    resized(desktop, 2048).save(out/"texture-mobile.webp", quality=92, method=4, **options)
    base = resized(desktop, 1024)
    masks, elevation = classify(base)
    for name, data in masks.items():
        Image.fromarray(data.astype("uint8")*255).save(out/f"{name}-mask.png")
    Image.fromarray(np.rint(elevation*65535).astype("uint16")).save(out/"heightmap.png")
    Image.fromarray(np.rint(elevation*255).astype("uint8")).save(out/"heightmap-preview.png")
    dv, du = np.gradient(elevation*base.height*.10)
    normal = np.dstack((-du, dv, np.ones_like(du)))
    normal /= np.linalg.norm(normal, axis=2, keepdims=True)
    Image.fromarray(np.rint((normal+1)*127.5).astype("uint8")).save(out/"normal-map.png")
    shade = np.clip(.85+.18*normal[:,:,2]-.30*normal[:,:,0]+.25*normal[:,:,1], .65, 1.12)
    Image.fromarray(np.clip(np.asarray(base)*shade[:,:,None],0,255).astype("uint8")).save(out/"terrain-preview.png")
    with Image.open(out/"texture.webp") as web:
        diff = np.asarray(desktop, dtype=np.float32)-np.asarray(web, dtype=np.float32)
        rmse = float(np.sqrt(np.mean(diff**2)))
        panel = Image.new("RGB", (1000, 744), "#122526")
        for x, img, title in [(10,desktop,"Original / escala de trabalho"),(510,web,"WebP / escala de trabalho")]:
            panel.paste(resized(img, 660),(x,40))
            ImageDraw.Draw(panel).text((x,13),title,fill="white")
        panel.save(out/"fidelity-comparison.jpg", quality=94)
    metadata = dict(width=width,height=height,sha256=digest,icc="embedded" if profile else "none",
                    textureSize=desktop.size,maskSize=base.size,elevation="normalized artistic estimate",
                    psnrDb=round(20*np.log10(255/rmse),3),rgbRmse=round(rmse,4),
                    coordinateOrigin="top-left",sourceFile=args.source.name,
                    inlandWaterMethod="enclosed water and Lake Leonida; tidal and connected channels approximate")
    (out/"metadata.json").write_text(json.dumps(metadata, indent=2),encoding="utf-8")
    export_glb(out/"leonida-terrain.glb", elevation, desktop, width/height)
    print(json.dumps(metadata))


if __name__ == "__main__":
    main()
