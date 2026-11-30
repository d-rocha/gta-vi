"""Check the curated POI catalogue and render labelled extracts for manual review."""
import json
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / "public/maps/leonida"
NAMES = {"city", "county", "airport", "highway", "island", "nature", "landmark",
         "mission", "collectible", "property", "custom"}

def main():
    places = json.loads((ASSETS / "locations.json").read_text(encoding="utf-8"))
    ids = [point["id"] for point in places]
    if len(set(ids)) != len(ids):
        raise ValueError("IDs duplicados")
    with Image.open(ASSETS / "texture.webp") as image:
        cols, width, height = 4, 290, 109
        sheet = Image.new("RGB", (cols * width, ((len(places)+cols-1)//cols) * height), "#13282c")
        draw = ImageDraw.Draw(sheet)
        for index, place in enumerate(places):
            u, v = (place["coordinates"][axis] for axis in ("u", "v"))
            if not (0 <= u <= 1 and 0 <= v <= 1 and place["category"] in NAMES):
                raise ValueError(place["id"])
            x, y = round(u*(image.width-1)), round(v*(image.height-1))
            span = 340 if place["category"] == "county" else 198
            radius = round(span * 83 / width)
            crop = image.crop((x-span, y-radius, x+span, y+radius))
            left, top = (index%cols)*width, (index//cols)*height
            sheet.paste(crop.resize((width, 83), Image.Resampling.LANCZOS), (left, top))
            draw.text((left+6, top+87), place["name"], fill="white")
        sheet.save(ROOT / "docs/leonida/rotulos.jpg", quality=94)
    print(f"{len(ids)} identificadores únicos e coordenadas válidas")

if __name__ == "__main__":
    main()
