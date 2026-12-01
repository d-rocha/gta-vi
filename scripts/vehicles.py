"""Gera o catálogo de veículos do GTA VI (public/data/vehicles.json + fotos em public/veiculos/).

Fontes:
- GTAVIMap (jeanropke.github.io/GTAVIMap, autoriza o reuso dos dados): modelos de veículo dos arquivos
  do jogo, com nome (pt/en), categoria e os pontos onde aparecem no mapa.
- GTA Wiki (gta.wiki, categoria "Vehicles in GTA VI"): lista de veículos, tipo (pelas categorias) e a
  imagem do GTA VI de cada página. Páginas marcadas como conteúdo vazado ("leaked") ficam de fora.

    python3 scripts/vehicles.py
Requer: pip install pillow numpy; curl
"""
import io
import json
import os
import re
import subprocess
import time
import urllib.parse
import urllib.request

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GV = 'https://jeanropke.github.io/GTAVIMap/'
WIKI = 'https://gta.wiki/api.php'
OUT_DIR = os.path.join(ROOT, 'public', 'veiculos')

VEH_FILES = ['native-vehicle-spawns', 'native-additional-vehicle-spawns', 'native-excavator-spawns',
             'native-vehicle-variants', 'native-vehicle-scene-models', 'native-safes-vehicles',
             'native-vehicle-locations', 'native-contact-vehicles', 'native-story-standout-vehicles']
# grupo do GTAVIMap -> (tipo, classe)
GROUP = {
    'cars_sedan': ('carros', 'Sedãs'), 'cars_pickup': ('carros', 'Picapes'), 'cars_suv': ('carros', 'SUVs'),
    'cars_muscle': ('carros', 'Muscle'), 'cars_coupe': ('carros', 'Cupês'), 'cars_sport': ('carros', 'Esportivos'),
    'cars_off_road': ('carros', 'Off-road'), 'cars_classic': ('carros', 'Clássicos'), 'cars_sport_classic': ('carros', 'Esportivos clássicos'),
    'cars_super': ('carros', 'Superesportivos'), 'cars_hyper': ('carros', 'Hiperesportivos'), 'cars_convertible': ('carros', 'Conversíveis'),
    'cars_luxury': ('carros', 'Luxo'), 'cars_electric': ('carros', 'Elétricos'), 'cars_custom': ('carros', 'Customizados'),
    'cars_compact': ('carros', 'Compactos'), 'vans': ('carros', 'Vans'), 'trucks': ('carros', 'Caminhões'),
    'utility': ('carros', 'Utilitários'), 'industrial': ('carros', 'Industriais'), 'bus': ('carros', 'Ônibus'),
    'law': ('carros', 'Polícia & emergência'), 'motorbikes': ('motos', 'Motos'), 'quadbikes': ('motos', 'Quadriciclos'),
    'bicycles': ('bicicletas', 'Bicicletas'), 'boats': ('barcos', 'Barcos'), 'planes': ('avioes', 'Aviões'),
    'helicopters': ('helicopteros', 'Helicópteros'), 'trailers': ('outros', 'Reboques'), 'drones': ('outros', 'Drones'),
}
# categoria da wiki -> (tipo, classe), na ordem de prioridade
WIKI_CAT = [
    (('Helicopters', 'helicopters'), ('helicopteros', 'Helicópteros')),
    (('planes', 'Monoplanes', 'Biplanes', 'Seaplanes'), ('avioes', 'Aviões')),
    (('boats', 'Motorboats', 'Speedboats', 'Airboats', 'Jet skis'), ('barcos', 'Barcos')),
    (('Bicycles',), ('bicicletas', 'Bicicletas')),
    (('motorcycles', 'bikes'), ('motos', 'Motos')),
    (('trailers', 'Trailers', 'Railroad cars'), ('outros', 'Reboques')),
    (('Supercars',), ('carros', 'Superesportivos')), (('Sports cars', 'Sport compact cars'), ('carros', 'Esportivos')),
    (('Muscle cars',), ('carros', 'Muscle')), (('Coupes',), ('carros', 'Cupês')), (('SUVs',), ('carros', 'SUVs')),
    (('Pickup trucks',), ('carros', 'Picapes')), (('Sedans', 'Full-size cars', 'Mid-size cars'), ('carros', 'Sedãs')),
    (('Compact cars',), ('carros', 'Compactos')), (('Law enforcement vehicles',), ('carros', 'Polícia & emergência')),
    (('Military vehicles',), ('carros', 'Militares')), (('buses',), ('carros', 'Ônibus')),
    (('trucks', 'Tractors', 'Tractor units'), ('carros', 'Caminhões')), (('vans',), ('carros', 'Vans')),
]


def get_json(url, headers=None):
    with urllib.request.urlopen(urllib.request.Request(url, headers=headers or {}), timeout=60) as r:
        return json.loads(r.read().decode('utf-8'))


def curl(url):
    # a wiki recusa clientes HTTP genéricos de scripts; o curl é aceito
    return subprocess.run(['curl', '-sSf', '-m', '60', url], check=True, capture_output=True).stdout


def wiki(params):
    time.sleep(0.4)  # educado com a wiki
    return json.loads(curl(WIKI + '?' + urllib.parse.urlencode({**params, 'format': 'json'})))


norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())


def gtavimap_models():
    pt, en = get_json(GV + 'locales/pt.json'), get_json(GV + 'locales/en.json')
    geo = json.load(open(os.path.join(ROOT, 'public', 'data', 'geo.json')))
    M = np.array(geo['toUV'] + [[0, 0, 1]]) @ np.array(geo['gvToPx'] + [[0, 0, 1]])
    models = {}
    for f in VEH_FILES:
        for g in get_json(GV + f'data/gtavi/{f}.json'):
            for m in g['markers']:
                k = m.get('i18nKey') or ''
                if not k.startswith('native_vehicle_model') and g['key'].startswith('native_vehicle_model'):
                    k = g['key']
                if not k.startswith('native_vehicle_model') or not pt.get(f'base.{k}.name'):
                    continue
                d = models.setdefault(k, {'pt': pt[f'base.{k}.name'], 'en': en.get(f'base.{k}.name') or pt[f'base.{k}.name'],
                                          'group': g['group'].replace('native_vehicle_', ''), 'spawns': []})
                if m.get('mapRegion', 'main') == 'main':
                    u, v = (M @ [m['x'], m['y'], 1])[:2]
                    if 0 <= u <= 1 and 0 <= v <= 1:
                        d['spawns'].append((round(float(u), 5), round(float(v), 5)))
    return models


def wiki_vehicles():
    titles, cont = [], {}
    while True:
        r = wiki({'action': 'query', 'list': 'categorymembers', 'cmtitle': 'Category:Vehicles in GTA VI', 'cmlimit': 500, 'cmtype': 'page', **cont})
        titles += [x['title'] for x in r['query']['categorymembers']]
        if 'continue' not in r:
            break
        cont = {'cmcontinue': r['continue']['cmcontinue']}
    pages = {}
    for i in range(0, len(titles), 50):
        r = wiki({'action': 'query', 'titles': '|'.join(titles[i:i + 50]), 'prop': 'pageimages|categories|images',
                  'piprop': 'original', 'cllimit': 'max', 'clshow': '!hidden', 'imlimit': 'max', 'redirects': 1})
        for p in r['query']['pages'].values():
            pages[p['title']] = p
    return pages


# só imagens que mostram o próprio veículo: 3/4 frontal, "an extended look" e fotos de coleção.
# Capturas de trailers, cartões-postais e telas oficiais muitas vezes mostram outra coisa.
GOOD = ('-GTAVI-FrontQuarter', '-GTAVI-AnExtendedLook', '-GTAVI-Collection')
good = lambda name: any(g in name for g in GOOD) and 'leak' not in name.lower()


def gta6_image(p):
    """URL de uma imagem do GTA VI da página (a principal, ou uma 'FrontQuarter' do GTA VI)."""
    src = (p.get('original') or {}).get('source', '')
    if good(src):
        return src
    key = norm(p['title'].split(' (')[0])
    files = [i['title'] for i in p.get('images', []) if good(i['title'])]
    # prefere arquivos com o nome do próprio veículo (a página pode mostrar variantes ou outros modelos)
    files.sort(key=lambda t: (0 if norm(t[5:].split('-GTAVI-')[0]) == key else 1, 0 if 'FrontQuarter' in t else 1, len(t)))
    if not files:
        return None
    r = wiki({'action': 'query', 'titles': files[0], 'prop': 'imageinfo', 'iiprop': 'url'})
    for x in r['query']['pages'].values():
        return (x.get('imageinfo') or [{}])[0].get('url')


# para os 'únicos' sem página na wiki: tipo pelo nome em inglês
NAME_TYPE = [
    (r'airboat|boat|yacht|jet ?ski|seashark|dinghy|ferry|sub\b', ('barcos', 'Barcos')),
    (r'heli|buzzard|maverick|volito|frogger', ('helicopteros', 'Helicópteros')),
    (r'plane|duster|jet\b|cuban|mallard|dodo|volatus', ('avioes', 'Aviões')),
    (r'bmx|bicycle|cruiser bike|scorcher|tri-?cycle', ('bicicletas', 'Bicicletas')),
    (r'trailer', ('outros', 'Reboques')), (r'train|locomotive|railroad', ('outros', 'Trens')),
    (r'caddy|golf', ('carros', 'Carrinhos de golfe')),
    (r'excavator|bulldozer|dozer|forklift|tractor|spreader|harvester|crane|mixer|dump', ('carros', 'Industriais')),
    (r'bus\b|coach|shuttle', ('carros', 'Ônibus')), (r'ambulance|police|sheriff|fire ?truck|riot', ('carros', 'Polícia & emergência')),
    (r'bike|chopper|bobber|sanchez|motorcycle|quad|atv', ('motos', 'Motos')),
    (r'van|boxville|biff|hauler|truck|mule|benson', ('carros', 'Caminhões')),
]


def name_type(en):
    for rx, tc in NAME_TYPE:
        if re.search(rx, en, re.I):
            return tc
    return ('carros', 'Edições especiais')


def search_image(core):
    """Busca na wiki uma imagem do GTA VI cujo arquivo contenha o nome do veículo (para os sem página na categoria)."""
    key = norm(core)
    if len(key) < 3:
        return None
    r = wiki({'action': 'query', 'list': 'search', 'srsearch': core, 'srlimit': 4, 'srnamespace': 0})
    titles = [x['title'] for x in r['query']['search']]
    if not titles:
        return None
    r = wiki({'action': 'query', 'titles': '|'.join(titles), 'prop': 'images', 'imlimit': 'max'})
    files = [i['title'] for p in r['query']['pages'].values() for i in p.get('images', [])
             if good(i['title']) and norm(i['title'][5:].split('-GTAVI-')[0]) == key]
    files.sort(key=lambda t: (0 if 'FrontQuarter' in t else 1, len(t)))
    if not files:
        return None
    r = wiki({'action': 'query', 'titles': files[0], 'prop': 'imageinfo', 'iiprop': 'url'})
    for x in r['query']['pages'].values():
        return (x.get('imageinfo') or [{}])[0].get('url')


GENERIC = {'bus', 'trailer', 'boats', 'car', 'box', 'tanker', 'small', 'tip', 'fuel', 'food', 'advert'}


def prefix_image(core):
    """Arquivos do GTA VI no acervo da wiki com o nome do modelo (ou, numa pintura especial, do modelo base)."""
    words = core.split()
    for cand in [core] + ([words[-1]] if len(words) > 1 else []):
        if cand.lower().strip('()') in GENERIC or cand.startswith('('):
            continue
        pre = re.sub(r'[^A-Za-z0-9]', '', cand)
        if len(pre) < 3:
            continue
        r = wiki({'action': 'query', 'list': 'allimages', 'aiprefix': pre + '-GTAVI', 'ailimit': 20})
        imgs = [i for i in r['query']['allimages'] if good(i['name']) and norm(i['name'].split('-GTAVI-')[0]) == norm(pre)]
        if imgs:
            imgs.sort(key=lambda i: (0 if 'FrontQuarter' in i['name'] else 1, len(i['name'])))
            return imgs[0]['url']
    return None


def wiki_type(p):
    cats = [c['title'][9:] for c in p.get('categories', [])]
    for keys, tc in WIKI_CAT:
        if any(any(k in c for k in keys) for c in cats):
            return tc
    return ('carros', 'Outros carros')


def manufacturer(p):
    for c in p.get('categories', []):
        m = re.match(r'Category:Vehicles manufactured by (.+)', c['title'])
        if m:
            return m.group(1)
    return ''


def main():
    models = gtavimap_models()
    pages = wiki_vehicles()
    leaked = {t for t, p in pages.items() if any('leaked' in c['title'].lower() for c in p.get('categories', []))}
    # os veículos do GTAVIMap estão nos arquivos do jogo lançado: para eles valem também as páginas que a
    # wiki marca como vazadas (as imagens usadas são capturas do GTA VI, nunca arquivos de vazamento)
    wiki_by = {norm(t): t for t in pages}
    out, used = [], set()
    wiki_keys = sorted(wiki_by, key=len, reverse=True)
    makers = {manufacturer(p) for p in pages.values()} - {''}  # fabricantes reconhecidos pela wiki
    makers |= {'Airgator', 'Del Perro', 'Hauners', 'Jack Sheepe', 'Cartright', 'Dundreary', 'Emperor', 'Mer-Can', 'Lapwing', 'Hulls', 'Fathom'}
    for k, d in models.items():
        en = d['en']
        year = (re.search(r'\((\d{4})\)', en) or [None, None])[1]
        yy = re.match(r"^'(\d\d)\s+", en)  # "'59 Albany Devanity" -> 1959
        if yy and not year:
            year = ('19' if int(yy.group(1)) > 30 else '20') + yy.group(1)
        base = re.sub(r"^'\d\d\s+", '', re.sub(r'\s*\(\d{4}\)', '', en)).strip()
        # casa com a wiki: nome inteiro, sem o fabricante, ou o maior nome da wiki contido no nome
        title = None
        words = base.split()
        for cand in [base, ' '.join(words[1:]), ' '.join(words[2:])]:
            if cand and norm(cand) in wiki_by:
                title = wiki_by[norm(cand)]
                break
        if not title:
            # sem o fabricante ("Emperor Sultan" é um Sultan da Emperor), o maior nome da wiki contido no nome
            mk = next((m for m in sorted(makers, key=len, reverse=True) if base.startswith(m + ' ')), '')
            nb = norm(base[len(mk):] if mk else base)
            hit = next((w for w in wiki_keys if len(w) >= 4 and w in nb), None)
            title = wiki_by[hit] if hit else None
        p = pages.get(title) if title else None
        if title:
            used.add(title)
        t, c = GROUP.get(d['group']) or (wiki_type(p) if p else name_type(base))
        mf = (manufacturer(p) if p else '') or next((m for m in makers if base.startswith(m + ' ')), '')
        sp = d['spawns']
        pick = sp[:: max(1, len(sp) // 3)][:3]  # até 3 lugares espalhados
        npt = re.sub(r"^'\d\d\s+", '', re.sub(r'\s*\(\d{4}\)', '', d['pt'])).strip()
        core = base[len(mf) + 1:] if mf and base.startswith(mf + ' ') else base
        out.append({'id': k.replace('native_vehicle_model_', 'v'), 'n': npt,
                    'en': base if base != npt else None, 'f': mf, 'y': year,
                    't': t, 'c': c, 'sp': len(sp), 'loc': pick, 'wiki': title, '_p': p, '_core': core})
    for title, p in pages.items():  # veículos da wiki que não aparecem nos arquivos do mapa
        if title in leaked or title in used or title.startswith('Unnamed'):
            continue
        t, c = wiki_type(p)
        out.append({'id': 'w' + norm(title)[:24], 'n': title, 'en': None, 'f': manufacturer(p), 'y': None, 't': t, 'c': c,
                    'sp': 0, 'loc': [], 'wiki': title, '_p': p, '_core': re.sub(r'\s*\(.*?\)', '', title)})
    # fotos
    os.makedirs(OUT_DIR, exist_ok=True)
    have = []
    for v in out:
        p = v.pop('_p')
        core = v.pop('_core', None)
        dst = os.path.join(OUT_DIR, v['id'] + '.webp')
        if not os.path.exists(dst) and (p or core):
            url = (gta6_image(p) if p else None) or (search_image(core) if core else None) or (prefix_image(core) if core else None)
            if url:
                try:
                    time.sleep(0.3)
                    im = Image.open(io.BytesIO(curl(url))).convert('RGBA')
                    bb = im.getbbox()
                    if bb:
                        im = im.crop(bb)
                    im.thumbnail((480, 270), Image.LANCZOS)
                    im.save(dst, 'WEBP', quality=80, method=4)
                except Exception as e:  # imagem indisponível: fica a ilustração
                    print('sem imagem:', v['n'], e)
        if os.path.exists(dst):
            have.append(v['id'])
    out.sort(key=lambda x: x['n'].lower())
    json.dump(out, open(os.path.join(ROOT, 'public', 'data', 'vehicles.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    json.dump(sorted(have), open(os.path.join(OUT_DIR, 'index.json'), 'w'))
    print(len(out), 'veículos ·', len(used), 'casados com a wiki ·', len(leaked), 'páginas vazadas ignoradas ·', len(have), 'com foto')


if __name__ == '__main__':
    main()
