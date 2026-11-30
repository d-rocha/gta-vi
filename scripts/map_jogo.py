"""Mapa de Leonida em dois estilos no mesmo sistema de coordenadas (Web Mercator, blocos XYZ):

- jogo: imagem do mapa do jogo (sem nomes), do arquivo day.pmtiles do GTAVIMap. A imagem é da
  Rockstar Games; o GTAVIMap faz a extração. Só os níveis 8 a 15 são guardados, sem os blocos de mar.
- atlas: o mapa ilustrado de map/ (com nomes), alinhado ao do jogo pelas linhas de costa (SIFT + RANSAC)
  e reprojetado nos mesmos blocos (níveis 8 a 13).

Também grava public/data/geo.json com a conversão u/v do atlas <-> pixel global do nível 12, usada pelo app
e pelo import_gtavimap.py. Requer: pip install pmtiles opencv-python-headless numpy

    python3 scripts/map_jogo.py [caminho/para/day.pmtiles]
"""
import collections
import hashlib
import json
import os
import sys
import urllib.request

import cv2
import numpy as np
from pmtiles.reader import MmapSource, Reader, all_tiles

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PMT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/gtavimap-day.pmtiles'
URL = 'https://map-tiles.b-cdn.net/assets/gtavi/day.pmtiles'
ATLAS = os.path.join(ROOT, 'map', 'public', 'maps', 'leonida', 'original.jpg')
OUT_GAME = os.path.join(ROOT, 'public', 'tiles', 'jogo')
OUT_ATLAS = os.path.join(ROOT, 'public', 'tiles', 'atlas')
GEO = os.path.join(ROOT, 'public', 'data', 'geo.json')
GAME_Z = (8, 15)
ATLAS_Z = (8, 13)
REF_Z = 12          # nível de referência da conversão
X8, Y8 = 127, 127   # bloco do nível 8 que contém a ilha inteira
AQ = 4              # o alinhamento usa o atlas reduzido 4x


def write(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'wb') as f:
        f.write(data)


def extract_game(rd_src):
    # o bloco mais repetido de cada nível é mar liso: fica de fora (o app pinta o fundo com a cor do mar)
    by_z = collections.defaultdict(list)
    for (z, x, y), data in all_tiles(rd_src):
        if GAME_Z[0] <= z <= GAME_Z[1]:
            by_z[z].append((x, y, data))
    total = size = 0
    for z, tiles in sorted(by_z.items()):
        sea = collections.Counter(hashlib.md5(d).digest() for _, _, d in tiles).most_common(1)[0][0]
        for x, y, d in tiles:
            if hashlib.md5(d).digest() == sea:
                continue
            write(os.path.join(OUT_GAME, str(z), str(x), f'{y}.jpg'), d)
            total += 1
            size += len(d)
    print('jogo:', total, 'blocos,', round(size / 1e6, 1), 'MB')


def mosaic(rd, z):
    n = 2 ** (z - 8)
    m = np.zeros((256 * n, 256 * n, 3), np.uint8)
    m[:] = (180, 156, 84)  # mar (BGR)
    for i in range(n):
        for j in range(n):
            d = rd.get(z, X8 * n + i, Y8 * n + j)
            if d:
                m[j * 256:(j + 1) * 256, i * 256:(i + 1) * 256] = cv2.imdecode(np.frombuffer(d, np.uint8), 1)
    return m


def water(img):
    h = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    return (((h[..., 0] > 80) & (h[..., 0] < 110) & (h[..., 1] > 70)) * 255).astype(np.uint8)


def align(game, atlas):
    """Afim: pixel do mosaico do jogo (nível REF_Z) -> pixel do atlas reduzido AQ vezes."""
    H, W = atlas.shape[:2]
    aw = water(atlas)
    aw[:int(.17 * H), :int(.21 * W)] = 255  # legenda
    aw[int(.78 * H):, int(.70 * W):] = 255  # selo e título
    gs = 0.24
    g = cv2.resize(game, None, fx=gs, fy=gs, interpolation=cv2.INTER_AREA)
    gw = water(g)
    sift = cv2.SIFT_create(8000)
    ka, da = sift.detectAndCompute(cv2.GaussianBlur(aw, (0, 0), 1.5), None)
    kg, dg = sift.detectAndCompute(cv2.GaussianBlur(gw, (0, 0), 1.5), None)
    good = [a for a, b in cv2.BFMatcher().knnMatch(dg, da, k=2) if a.distance < 0.8 * b.distance]
    src = np.float32([kg[m.queryIdx].pt for m in good])
    dst = np.float32([ka[m.trainIdx].pt for m in good])
    A, inl = cv2.estimateAffine2D(src, dst, ransacReprojThreshold=4, maxIters=20000, confidence=0.999)
    print('alinhamento:', len(good), 'pares,', int(inl.sum()), 'consistentes')
    A = np.vstack([A, [0, 0, 1]]) @ np.diag([gs, gs, 1])
    # refino fino por correlação das máscaras de água, partindo do resultado acima
    gw_full = cv2.GaussianBlur(water(game).astype(np.float32) / 255, (0, 0), 2)
    aw_f = cv2.GaussianBlur(aw.astype(np.float32) / 255, (0, 0), 2)
    try:
        crit = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 100, 1e-6)
        cc, w = cv2.findTransformECC(gw_full, aw_f, A[:2].astype(np.float32), cv2.MOTION_AFFINE, crit, None, 5)
        print('refino: correlação', round(float(cc), 3))
        if cc > 0.8:
            A = np.vstack([w, [0, 0, 1]])
    except cv2.error as e:
        print('refino ignorado:', e)
    return A


def atlas_tiles(atlas_full, P2A):
    """Reprojeta o atlas no grid do jogo. P2A: pixel do mosaico REF_Z -> pixel do atlas original."""
    total = 0
    zmax = ATLAS_Z[1]
    n = 2 ** (zmax - 8)
    f = 2 ** (zmax - REF_Z)
    M = P2A @ np.diag([1 / f, 1 / f, 1])  # pixel do mosaico zmax -> atlas
    big = cv2.warpAffine(atlas_full, M[:2], (256 * n, 256 * n), flags=cv2.WARP_INVERSE_MAP | cv2.INTER_AREA,
                         borderMode=cv2.BORDER_CONSTANT, borderValue=(178, 151, 24))
    level = big
    for z in range(zmax, ATLAS_Z[0] - 1, -1):
        n = 2 ** (z - 8)
        for i in range(n):
            for j in range(n):
                t = level[j * 256:(j + 1) * 256, i * 256:(i + 1) * 256]
                ok, buf = cv2.imencode('.webp', t, [cv2.IMWRITE_WEBP_QUALITY, 74])
                write(os.path.join(OUT_ATLAS, str(z), str(X8 * n + i), f'{Y8 * n + j}.webp'), buf.tobytes())
                total += 1
        level = cv2.resize(level, (level.shape[1] // 2, level.shape[0] // 2), interpolation=cv2.INTER_AREA)
    print('atlas:', total, 'blocos')


def main():
    if not os.path.exists(PMT):
        print('baixando', URL)
        urllib.request.urlretrieve(URL, PMT)
    f = open(PMT, 'rb')
    src = MmapSource(f)
    rd = Reader(src)
    extract_game(src)
    game = mosaic(rd, REF_Z)
    atlas_full = cv2.imread(ATLAS)
    AH, AW = atlas_full.shape[:2]
    atlas_q = cv2.resize(atlas_full, (round(AW / AQ), round(AH / AQ)), interpolation=cv2.INTER_AREA)
    A = align(game, atlas_q)
    # u/v do atlas <-> pixel global no nível REF_Z (o que o Leaflet usa em project/unproject)
    n = 2 ** (REF_Z - 8)
    T = np.array([[1, 0, -X8 * n * 256], [0, 1, -Y8 * n * 256], [0, 0, 1]])  # global -> mosaico
    toUV = np.diag([1 / atlas_q.shape[1], 1 / atlas_q.shape[0], 1]) @ A @ T
    fromUV = np.linalg.inv(toUV)
    json.dump({'z': REF_Z, 'toUV': toUV[:2].round(10).tolist(), 'fromUV': fromUV[:2].round(6).tolist(),
               'game': {'minZoom': GAME_Z[0], 'maxNativeZoom': GAME_Z[1], 'sea': '#549cb4'},
               'atlas': {'minZoom': ATLAS_Z[0], 'maxNativeZoom': ATLAS_Z[1], 'sea': '#1897b2'}},
              open(GEO, 'w'), indent=1)
    print('geo.json gravado')
    P2A = np.diag([AQ, AQ, 1]) @ A
    atlas_tiles(atlas_full, P2A)


if __name__ == '__main__':
    main()
