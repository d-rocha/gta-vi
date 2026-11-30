"""Gera uma versão do mapa de Leonida sem os nomes impressos (para o zoom aproximado).

1. Detecta o texto com OCR (RapidOCR) em duas escalas.
2. Em cada caixa, marca só os pixels do texto: branco, contorno escuro ou cor que foge do fundo.
3. Preenche esses pixels (inpainting do OpenCV), em escala reduzida nas letras grandes.

Ficam a legenda, o selo, o título e os escudos das rodovias (números).
Requer: pip install opencv-python-headless rapidocr-onnxruntime

    python3 scripts/remove_labels.py [origem] [destino.png]
"""
import json
import os
import re
import sys

import cv2
import numpy as np

SRC = sys.argv[1] if len(sys.argv) > 1 else 'map/public/maps/leonida/original.jpg'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/leonida-sem-rotulos.png'
BASE_H = 8192  # mesma altura do nível mais detalhado dos blocos
CACHE = os.path.splitext(OUT)[0] + '-caixas.json'


def detect(img):
    from rapidocr_onnxruntime import RapidOCR
    ocr = RapidOCR()
    boxes = []
    for s, win in [(0.25, 1600), (0.6, 1600)]:
        sm = cv2.resize(img, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
        h, w = sm.shape[:2]
        step = win - 200
        for y in range(0, h, step):
            for x in range(0, w, step):
                res, _ = ocr(sm[y:y + win, x:x + win], use_cls=False)
                for pts, txt, sc in res or []:
                    boxes.append({'pts': ((np.array(pts) + [x, y]) / s).tolist(), 'txt': txt, 'sc': float(sc)})
    return boxes


def keep_box(b, W, H):
    t = b['txt'].strip()
    if re.fullmatch(r'[\d\sA-Z]{0,1}\d+[A-Z]?', t):  # escudos de rodovias (35, 404, 1A)
        return False
    x, y = np.array(b['pts']).mean(0)
    if x < 0.21 * W and y < 0.17 * H:  # legenda
        return False
    if x > 0.70 * W and y > 0.78 * H:  # selo e título
        return False
    return b['sc'] >= 0.5


def main():
    full = cv2.imread(SRC)
    H0, W0 = full.shape[:2]
    boxes = json.load(open(CACHE)) if os.path.exists(CACHE) else detect(full)
    json.dump(boxes, open(CACHE, 'w'))
    s = BASE_H / H0
    img = cv2.resize(full, (round(W0 * s), BASE_H), interpolation=cv2.INTER_AREA)
    del full
    H, W = img.shape[:2]
    mask = np.zeros((H, W), np.uint8)
    area = np.zeros((H, W), np.uint8)  # caixas dos rótulos (limite da 2ª passada)
    shields = [np.array(b['pts']) for b in boxes if re.fullmatch(r'[\d\sA-Z]{0,1}\d+[A-Z]?', b['txt'].strip())]
    def near_shield(b):  # "INTERSTATE", "COUNTY" etc. dentro dos escudos
        c = np.array(b['pts']).mean(0)
        return any(np.linalg.norm(c - q.mean(0)) < 1.6 * max(np.ptp(q[:, 0]), np.ptp(q[:, 1]), 60) for q in shields)
    used = [b for b in boxes if keep_box(b, W0, H0) and not near_shield(b)]
    for b in used:
        p = np.array(b['pts']) * s
        c = p.mean(0)
        th = max(np.linalg.norm(p[3] - p[0]), np.linalg.norm(p[2] - p[1]))  # altura do texto
        p = c + (p - c) * [1.04, 1.2] + np.sign(p - c) * (3 + th * 0.12)  # folga em volta das letras
        x0, y0 = np.floor(p.min(0)).astype(int)
        x1, y1 = np.ceil(p.max(0)).astype(int)
        x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
        if x1 - x0 < 4 or y1 - y0 < 4:
            continue
        patch = img[y0:y1, x0:x1]
        poly = np.zeros(patch.shape[:2], np.uint8)
        cv2.fillPoly(poly, [np.round(p - [x0, y0]).astype(np.int32)], 255)
        hsv = cv2.cvtColor(patch, cv2.COLOR_BGR2HSV)
        hv, sv = hsv[..., 2].astype(int), hsv[..., 1].astype(int)
        # preenchimento claro (branco ou creme) e contorno escuro das letras
        fill = (hv > 232) & (sv < 90)
        edge = (hv < 120) & (sv < 120)
        # textos coloridos sobre a água (azul-escuro/roxo) fogem muito da cor do fundo
        bgc = np.median(patch[poly == 0] if (poly == 0).any() else patch.reshape(-1, 3), axis=0)
        far = np.abs(patch.astype(int) - bgc).max(2) > 70
        m = ((fill | edge | far).astype(np.uint8) * 255) & poly
        d = max(1, int(round(th * 0.045)))
        m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * d + 1, 2 * d + 1)))
        mask[y0:y1, x0:x1] |= m & poly
        area[y0:y1, x0:x1] |= poly
    def fill(src, m):
        # Telea em 1/2 para o miolo das letras grandes e em resolução cheia para as bordas
        half = cv2.inpaint(cv2.resize(src, (W // 2, H // 2), interpolation=cv2.INTER_AREA),
                           (cv2.resize(m, (W // 2, H // 2)) > 0).astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA)
        half = cv2.resize(half, (W, H), interpolation=cv2.INTER_CUBIC)
        thick = cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
        pre = src.copy()
        pre[thick > 0] = half[thick > 0]
        return cv2.inpaint(pre, cv2.bitwise_and(m, cv2.bitwise_not(thick)), 4, cv2.INPAINT_TELEA)

    # 2ª passada: o que ainda difere do fundo estimado (sombras e halos das letras) também sai
    bg = fill(img, mask)
    lum = lambda x: cv2.GaussianBlur(cv2.cvtColor(x, cv2.COLOR_BGR2GRAY).astype(np.int16), (0, 0), 1.5)
    halo = (np.abs(lum(img) - lum(bg)) > 14).astype(np.uint8) * 255
    halo &= area
    halo = cv2.morphologyEx(halo, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    mask = cv2.dilate(mask | halo, np.ones((3, 3), np.uint8)) & area
    cv2.imwrite(os.path.splitext(OUT)[0] + '-mascara.png', mask)
    filled = fill(img, mask)
    soft = cv2.GaussianBlur(mask, (0, 0), 1.2).astype(np.float32)[..., None] / 255
    out = (filled * soft + img * (1 - soft)).astype(np.uint8)
    cv2.imwrite(OUT, out)
    print(len(used), 'rótulos removidos ->', OUT)


if __name__ == '__main__':
    main()
