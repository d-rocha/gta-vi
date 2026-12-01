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

O mapa tem dois estilos no mesmo grid (Web Mercator, blocos XYZ, Leaflet):

- **Mapa do jogo** (padrão): a imagem do mapa do jogo, sem nomes impressos, nítida até o nível de rua (`public/tiles/jogo/`, níveis 8 a 15, cerca de 49 MB, sem os blocos de mar). Vem do arquivo `day.pmtiles` do [GTAVIMap](https://jeanropke.github.io/GTAVIMap/); a imagem é da Rockstar Games. Os nomes dos lugares aparecem como etiquetas de tamanho fixo.
- **Atlas ilustrado**: o mapa de `map/public/maps/leonida/original.jpg` (com nomes), alinhado ao do jogo pelas linhas de costa (SIFT + RANSAC + refino por correlação) e reprojetado nos mesmos blocos (`public/tiles/atlas/`, níveis 8 a 13).

`public/data/geo.json` guarda a conversão entre u/v do atlas (0–1, usado em todos os pontos) e o pixel do mapa do jogo.

```bash
pip install pmtiles opencv-python-headless numpy scipy
python3 scripts/map_jogo.py          # baixa o day.pmtiles, extrai os blocos, alinha o atlas e grava geo.json
python3 scripts/import_gtavimap.py   # baixa os pontos, calibra pelas ruas e grava public/data/world.json
npm run tiles                        # (opcional) recria a imagem de visão geral do atlas
```

Os pontos do guia vêm de `app/data/locations.json` (30 locais conferidos pelos rótulos do atlas, ver `map/docs/leonida/COORDENADAS.md`). Missões e extras são posicionados no local citado e agrupados por cidade.

Os locais do mundo (cerca de 4.900 pontos: colecionáveis, cartas, flamingos, dobrões, saltos, assaltos, cofres, encontros aleatórios, lojas, etc.) ficam em `public/data/world.json` e são carregados quando o mapa abre. Eles vêm do GTAVIMap, que autoriza o reuso dos dados coletados; não foram usados o código, os ícones nem as imagens do site. A posição é calibrada para que os ~9.700 pontos que ficam em ruas caiam sobre as ruas do mapa do jogo (erro médio abaixo de 3 px no nível 12).

Quando o mapa está afastado, esses pontos são desenhados como bolinhas num canvas. De perto, viram ícones, e só os que estão na tela são renderizados.

A pasta `map/` mantém o atlas original (com o modo 3D em Three.js/TresJS), os scripts de geração e a documentação.

## Veículos

A aba **Veículos** lista os 482 veículos do GTA VI (carros, motos, barcos, aviões, helicópteros, bicicletas, reboques e trens), com busca por nome ou fabricante, filtro por tipo e classe, "só com local no mapa" e ordenação pelos mais comuns nas ruas. Cada veículo mostra até três lugares onde aparece, que abrem no mapa.

- Dados dos modelos e pontos no mapa: GTAVIMap (arquivos do jogo).
- Lista, tipo e fotos (310 veículos): GTA Wiki. Só entram imagens que mostram o próprio veículo (arquivos FrontQuarter, AnExtendedLook e Collection do GTA VI), nunca arquivos de vazamento. Páginas que a wiki marca como vazadas são usadas apenas para veículos presentes nos arquivos do jogo lançado. As pinturas especiais usam a foto do modelo base. Os demais mostram uma ilustração própria.

```bash
python3 scripts/vehicles.py   # gera public/data/vehicles.json e baixa as fotos para public/veiculos/
```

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
