"""Importa os pontos do GTAVIMap (https://jeanropke.github.io/GTAVIMap/) para o mapa de Leonida.

O GTAVIMap autoriza o reuso dos dados coletados ("Você pode reutilizar os dados coletados pelo
GTAVIMap, respeitando os direitos dos titulares do jogo"). Só os dados são usados: nada do código,
ícones ou imagens do site.

As coordenadas do GTAVIMap viram pixel do mapa do jogo (afim calibrada pelas ruas, ver calibrate) e daí
u/v do atlas pela conversão de public/data/geo.json (scripts/map_jogo.py alinha o atlas ao mapa do jogo).

Uso: python3 scripts/import_gtavimap.py  ->  public/data/world.json
"""
import json
import os
import re
import urllib.request

import numpy as np

BASE = 'https://jeanropke.github.io/GTAVIMap/'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'data', 'world.json')

# arquivos inteiros que ficam de fora (spawns genéricos de veículos e objetos repetidos)
SKIP_FILES = {
    'native-vehicle-spawns', 'native-additional-vehicle-spawns', 'native-excavator-spawns',
    'native-vehicle-variants', 'native-vehicle-scene-models', 'native-transport-world-objects',
}
# grupo do GTAVIMap -> categoria daqui
GROUP_CAT = {
    'exploration': 'exploration', 'easter_eggs': 'secrets', 'collectible_cards': 'cards',
    'waink_locations': 'waink', 'food_drink': 'food', 'points_of_interest': 'poi', 'locations': 'poi',
    'illegal_operations': 'illegal', 'random_encounters': 'encounters', 'robberies': 'robberies',
    'vehicles': 'vehicles', 'style': 'style', 'sports': 'sports', 'activities': 'activities',
    'stunts': 'stunts', 'racing': 'racing',
}
# tipos que têm categoria própria aqui
KEY_CAT = {'native_doubloons': 'treasures', 'native_1010_murals': 'streetart'}
# textos que só descrevem a extração dos dados, sem ajudar o jogador
NOISE = re.compile(r'extraíd|alinhamento|dados nativos|build|configuração extraída|reinício', re.I)


def get(path):
    with urllib.request.urlopen(BASE + path, timeout=60) as r:
        return json.loads(r.read().decode('utf-8'))


def calibrate(_regions):
    """Coordenadas do GTAVIMap -> pixel global do nível 12 do mapa do jogo -> u/v do atlas.

    A afim coordenada->pixel é ajustada para que ~9.700 pontos que ficam em ruas (veículos, bombas de
    combustível, postos) caiam sobre as ruas do mapa do jogo (mínimo da distância média até a rua).
    Requer public/tiles/jogo (scripts/map_jogo.py) e scipy."""
    import cv2
    from scipy.optimize import minimize
    geo_path = os.path.join(ROOT, 'public', 'data', 'geo.json')
    geo = json.load(open(geo_path))
    z, n = geo['z'], 2 ** (geo['z'] - 8)
    X0 = Y0 = 127 * n * 256
    mos = np.zeros((256 * n, 256 * n, 3), np.uint8)
    for i in range(n):
        for j in range(n):
            t = os.path.join(ROOT, 'public', 'tiles', 'jogo', str(z), str(127 * n + i), f'{127 * n + j}.jpg')
            if os.path.exists(t):
                mos[j * 256:(j + 1) * 256, i * 256:(i + 1) * 256] = cv2.imread(t)
    h = cv2.cvtColor(mos, cv2.COLOR_BGR2HSV)
    road = ((h[..., 2] > 185) & (h[..., 1] < 90)).astype(np.uint8)
    dist = cv2.distanceTransform(1 - road, cv2.DIST_L2, 3)
    pts = np.array([(m['x'], m['y']) for f in ('native-vehicle-spawns', 'native-transport-world-objects', 'native-gas-stations')
                    for g in get(f'data/gtavi/{f}.json') for m in g['markers']], float)

    def cost(p):
        q = pts @ p.reshape(2, 3)[:, :2].T + p.reshape(2, 3)[:, 2]
        xi = np.clip(q[:, 0].astype(int), 0, mos.shape[1] - 1)
        yi = np.clip(q[:, 1].astype(int), 0, mos.shape[0] - 1)
        return np.minimum(dist[yi, xi], 25).mean()
    p0 = np.array(geo.get('gvToPx0') or [0.1717, -0.0008, 2679.5, -0.0020, -0.1637, 2221.1])  # ponto de partida (rótulos)
    st = np.array([0.003, 0.003, 30, 0.003, 0.003, 30])
    r = minimize(cost, p0, method='Nelder-Mead', options={'initial_simplex': np.vstack([p0, p0 + np.diag(st)]), 'maxiter': 6000, 'xatol': 1e-7, 'fatol': 1e-5})
    A = r.x.reshape(2, 3)
    print('calibração: distância média até a rua', round(float(r.fun), 2), 'px no nível', z)
    geo['gvToPx'] = [[*A[0, :2].round(8), round(float(A[0, 2] + X0), 3)], [*A[1, :2].round(8), round(float(A[1, 2] + Y0), 3)]]
    json.dump(geo, open(geo_path, 'w'), indent=1)
    M = np.array(geo['toUV'] + [[0, 0, 1]]) @ np.array(geo['gvToPx'] + [[0, 0, 1]])
    return lambda xy1: (M @ np.asarray(xy1, float))[:2]


def main():
    t = get('locales/pt.json')
    tr = lambda k, f='name': (t.get(f'base.{k}.{f}') or '').strip()
    regions = get('data/gtavi/regions.json')
    sol = calibrate(regions)
    files = [d['path'] for d in get('data/datasets.json')['datasets']]
    types, points, seen = [], [], set()
    for path in files:
        name = os.path.basename(path)[:-5]
        if name in SKIP_FILES or not name.startswith('native-'):
            continue
        for g in get(path):
            cat = KEY_CAT.get(g['key']) or GROUP_CAT.get(g['group'])
            if not cat or not g.get('markers'):
                continue
            tdesc = tr(g['key'], 'desc') or tr(g.get('markerDescriptionI18nKey', ''), 'desc')
            ti = len(types)
            types.append({
                'k': g['key'], 'n': tr(g['key']) or tr(g.get('markerNameI18nKey', '')) or g['key'],
                'c': cat, 'col': bool(g.get('collectible')),
                **({'d': tdesc} if tdesc and not NOISE.search(tdesc) else {}),
            })
            for i, m in enumerate(g['markers'], 1):
                if m.get('mapRegion', 'main') != 'main' or m['key'] in seen:
                    continue
                u, v = sol([m['x'], m['y'], 1])
                if not (0 <= u <= 1 and 0 <= v <= 1):
                    continue
                seen.add(m['key'])
                ik = m.get('i18nKey') or g.get('markerNameI18nKey') or ''
                nm = tr(ik) or tr(m['key'])
                if not nm or nm == types[ti]['n']:
                    nm = None  # o app mostra "<tipo> nº"
                info = tr(m['key'], 'hint') or tr(ik, 'hint') or tr(m.get('descriptionI18nKey', ''), 'desc') or tr(m['key'], 'desc')
                if info and (NOISE.search(info) or info == types[ti].get('d')):
                    info = None
                points.append([ti, m['key'], nm, round(float(u), 6), round(float(v), 6), info, i])
    used = sorted({p[0] for p in points})
    remap = {o: n for n, o in enumerate(used)}
    out = {
        'source': 'GTAVIMap (jeanropke.github.io/GTAVIMap) — dados reutilizados com permissão do site',
        'types': [types[o] for o in used],
        'points': [[remap[p[0]], *p[1:]] for p in points],
        # nomes de lugares, mostrados como etiquetas quando o mapa troca para a versão sem nomes impressos
        'places': [[m['title'], *[round(float(c), 5) for c in sol([m['x'], m['y'], 1])], 1 if m.get('importance') == 'major' else 0]
                   for g in regions for m in g['markers'] if m.get('maxZoom', 99) > 9],
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    print(len(out['types']), 'tipos ·', len(out['points']), 'pontos ·', os.path.getsize(OUT) // 1024, 'KB')


if __name__ == '__main__':
    main()
