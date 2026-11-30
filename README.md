# Leonida — guia de campo de GTA VI (Nuxt + PWA)

Webapp não oficial de GTA VI: história com 109 missões em 5 capítulos (golpes, preparações e pontos sem volta), mapa interativo de Leonida com zoom até as ruas, 55 troféus ligados ao progresso, checklist de 100% com os pesos de cada item, colecionáveis, estranhos & extras, atividades, 118 segredos, 61 códigos e curiosidades.

Sem banco de dados: o conteúdo fica em `app/data/` e o progresso fica salvo no aparelho (localStorage), com backup em JSON. Funciona offline (PWA).

## Rodar

```bash
npm install
npm run dev        # http://localhost:3000
npm run generate   # site estático em .output/public
```

Publique `.output/public` em hospedagem estática com HTTPS. Rotas desconhecidas devem abrir `200.html` (o `vercel.json` já faz isso na Vercel).

## Mapa

O mapa usa a imagem oficial de Leonida (11738 × 16384 px) que está em `map/public/maps/leonida/original.jpg`, cortada em blocos de 256 px (`public/tiles/leonida/`, 993 blocos, cerca de 5 MB) e exibida com Leaflet. Os blocos entram no cache conforme você navega.

```bash
npm run tiles      # recria os blocos a partir do JPEG original (Python 3 + Pillow)
```

Os pontos vêm de `app/data/locations.json` (30 locais conferidos pelos rótulos do mapa, em coordenadas normalizadas u/v, ver `map/docs/leonida/COORDENADAS.md`). Missões e extras são posicionados no local citado e agrupados por cidade.

Os locais do mundo (cerca de 4.900 pontos: colecionáveis, cartas, flamingos, dobrões, saltos, assaltos, cofres, encontros aleatórios, lojas, etc.) ficam em `public/data/world.json` e são carregados quando o mapa abre. Eles vêm do [GTAVIMap](https://jeanropke.github.io/GTAVIMap/), que autoriza o reuso dos dados coletados. Só os dados são usados, sem código, ícones nem imagens do site. As coordenadas do jogo são convertidas para u/v por uma transformação afim, calibrada com os nomes de lugares que aparecem nos dois mapas.

```bash
python3 scripts/import_gtavimap.py   # baixa e converte de novo (Python 3 + numpy)
```

A partir do zoom 4, o mapa troca para uma versão sem os nomes impressos (`public/tiles/leonida-limpo/`, níveis 3 a 5) e mostra os nomes dos lugares em etiquetas de tamanho fixo. Para isso, os nomes foram detectados por OCR e apagados com preenchimento (inpainting). Embaixo dos rótulos grandes fica uma área suavizada, porque a imagem original não tem o que está coberto pelas letras. Isso pode ser desligado no painel de categorias.

```bash
pip install opencv-python-headless rapidocr-onnxruntime
python3 scripts/remove_labels.py map/public/maps/leonida/original.jpg /tmp/limpo.png
python3 scripts/make_tiles.py /tmp/limpo.png public/tiles/leonida-limpo 3
```

Quando o mapa está afastado, esses pontos são desenhados como bolinhas num canvas. De perto, viram ícones, e só os que estão na tela são renderizados.

A pasta `map/` mantém o atlas original (com o modo 3D em Three.js/TresJS), os scripts de geração e a documentação.

## Estrutura

- `app/pages/` — início, guia, missão, mapa, troféus, mais, colecionáveis, estranhos, atividades, segredos, códigos, mundo, progresso
- `app/components/` — faixa de progresso, botões de marcar, busca, painéis
- `app/composables/` — progresso salvo (`useStore`), interface (`useUi`), tema (`useTheme`)
- `app/utils/game.ts` — regras de progresso, 100%, troféus automáticos e pontos do mapa
- `app/data/` — história, troféus, checklist, mundo, códigos, segredos, locais
- `public/` — blocos do mapa, ícones, imagem de compartilhamento e (opcional) `personagens/jason.webp` e `lucia.webp` (600 × 700)

## Fontes

Dados reunidos de gtabase.com, GTAVIMap (locais do mapa), gta6-life.com, leonidaverse.com e ldshop.gg. Os resumos dos capítulos 4 e 5 vêm de fonte menos detalhada; há divergências pontuais entre fontes, anotadas nos dados. Guia de fãs, sem afiliação com a Rockstar Games ou a Take-Two Interactive.

Créditos e direitos de cada fonte: [CREDITOS.md](CREDITOS.md) (também na página `/creditos` do app).
