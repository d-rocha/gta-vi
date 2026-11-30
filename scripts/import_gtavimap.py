"""Importa os pontos do GTAVIMap (https://jeanropke.github.io/GTAVIMap/) para o mapa de Leonida.

O GTAVIMap autoriza o reuso dos dados coletados ("Você pode reutilizar os dados coletados pelo
GTAVIMap, respeitando os direitos dos titulares do jogo"). Só os dados são usados: nada do código,
ícones ou imagens do site.

As coordenadas do jogo (x, y em metros) viram u/v do atlas por uma transformação afim ajustada
pelos nomes de lugares que existem nos dois mapas (regions.json do GTAVIMap x locations.json daqui).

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


def calibrate(regions):
    names = {m['title'].lower(): (m['x'], m['y']) for g in regions for m in g['markers']}
    locs = json.load(open(os.path.join(ROOT, 'app', 'data', 'locations.json')))
    # rótulos pequenos e bem definidos (condados e áreas grandes têm centro impreciso)
    keep = {'ambrosia', 'hamlet', 'capri', 'bonanza', 'grayson', 'millport', 'key lento', 'lake leonida',
            'port gellhorn', 'lummox county', 'watson bay', 'belville', 'waning sands',
            'mount kalaga national park', 'hyde island', 'vice beach', 'leonard county', 'mariana county'}
    pairs = [(names[l['name'].lower()], (l['coordinates']['u'], l['coordinates']['v']))
             for l in locs if l['name'].lower() in keep and l['name'].lower() in names]
    A = np.array([[x, y, 1] for (x, y), _ in pairs])
    U = np.array([uv for _, uv in pairs])
    return np.linalg.lstsq(A, U, rcond=None)[0]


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
                u, v = np.array([m['x'], m['y'], 1]) @ sol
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
                points.append([ti, m['key'], nm, round(float(u), 5), round(float(v), 5), info, i])
    used = sorted({p[0] for p in points})
    remap = {o: n for n, o in enumerate(used)}
    out = {
        'source': 'GTAVIMap (jeanropke.github.io/GTAVIMap) — dados reutilizados com permissão do site',
        'types': [types[o] for o in used],
        'points': [[remap[p[0]], *p[1:]] for p in points],
        # nomes de lugares, mostrados como etiquetas quando o mapa troca para a versão sem nomes impressos
        'places': [[m['title'], *[round(float(c), 5) for c in np.array([m['x'], m['y'], 1]) @ sol], 1 if m.get('importance') == 'major' else 0]
                   for g in regions for m in g['markers'] if m.get('maxZoom', 99) > 9],
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    print(len(out['types']), 'tipos ·', len(out['points']), 'pontos ·', os.path.getsize(OUT) // 1024, 'KB')


if __name__ == '__main__':
    main()
