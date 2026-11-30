"""Corta o mapa oficial de Leonida (map/public/maps/leonida/original.jpg) em blocos para o mapa interativo.

Pirâmide no estilo XYZ para Leaflet (CRS.Simple), blocos de 256 px em WebP.
O nível máximo nativo (MAX_Z) corresponde à imagem reduzida para 8192 px de altura;
acima dele o Leaflet amplia o último nível. Uso:

    python3 scripts/make_tiles.py [origem] [destino]
"""
import json
import math
import os
import sys

from PIL import Image

Image.MAX_IMAGE_PIXELS = None

SRC = sys.argv[1] if len(sys.argv) > 1 else 'map/public/maps/leonida/original.jpg'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'public/tiles/leonida'
TILE = 256
MAX_Z = 5  # 2^5 * 256 = 8192 px de altura no nível mais detalhado
QUALITY = 74
MIN_Z = int(sys.argv[3]) if len(sys.argv) > 3 else 0  # níveis abaixo deste não são gerados

src = Image.open(SRC).convert('RGB')
W0, H0 = src.size
base_h = TILE * (2 ** MAX_Z)
scale = base_h / H0
base = src.resize((round(W0 * scale), base_h), Image.LANCZOS)
del src
BW, BH = base.size
print('base', BW, BH)

total = 0
size = 0
level = base
for z in range(MAX_Z, MIN_Z - 1, -1):
    w, h = level.size
    cols, rows = math.ceil(w / TILE), math.ceil(h / TILE)
    for x in range(cols):
        d = os.path.join(OUT, str(z), str(x))
        os.makedirs(d, exist_ok=True)
        for y in range(rows):
            box = (x * TILE, y * TILE, min(w, (x + 1) * TILE), min(h, (y + 1) * TILE))
            tile = level.crop(box)
            if tile.size != (TILE, TILE):  # completa a borda com a cor do mar
                pad = Image.new('RGB', (TILE, TILE), (24, 151, 178))
                pad.paste(tile, (0, 0))
                tile = pad
            p = os.path.join(d, f'{y}.webp')
            tile.save(p, 'WEBP', quality=QUALITY, method=5)
            total += 1
            size += os.path.getsize(p)
    print(f'z{z}: {cols}x{rows}')
    if z:
        level = level.resize((max(1, w // 2), max(1, h // 2)), Image.LANCZOS)

# visão geral leve (usada como fundo enquanto os blocos carregam e no hero)
ov = base.resize((round(BW * 1024 / BH), 1024), Image.LANCZOS)
ov.save(os.path.join(OUT, 'overview.webp'), 'WEBP', quality=70, method=6)
json.dump({'width': BW, 'height': BH, 'tileSize': TILE, 'maxNativeZoom': MAX_Z, 'sourceWidth': W0, 'sourceHeight': H0},
          open(os.path.join(OUT, 'meta.json'), 'w'), indent=2)
print(f'{total} blocos, {size / 1e6:.1f} MB')
