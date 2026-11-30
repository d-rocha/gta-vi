# Reproduzir a validação

Use o Node indicado em `package.json` e dois terminais na raiz do projeto extraído. O subdiretório de testes tem seu próprio lockfile. O guia e o bundle de produção dispensam Playwright.

No primeiro terminal, instale o projeto, execute os testes unitários e inicie o build Nitro.

```sh
npm ci
npm test
npm run build
node .output/server/index.mjs
```

No segundo terminal, instale as dependências de QA e o navegador uma vez.

```sh
cd tests/e2e
npm ci
npx playwright install chromium
npm run check:map
npm run check:glb
```

O primeiro teste abre a rota `/map/leonida` em `http://127.0.0.1:3000`. A variável opcional `MAP_URL` aceita a URL completa da rota. O segundo teste usa o GLTFLoader da instalação de Three.js na raiz para abrir o GLB local em um visualizador de teste. Ambos gravam em `docs/qa` e encerram o navegador no final. Para testar uma instalação específica do Chrome, indique o executável em `CHROME_PATH`. Em ambientes gráficos sem GPU, o teste do mapa aceita `SOFTWARE_GL=1` para usar SwiftShader.

A imagem de comparação e as métricas de fidelidade podem ser regeneradas a partir da raiz com as dependências Python indicadas em `scripts/map/requirements.txt`.

```sh
python -m pip install -r scripts/map/requirements.txt
python tests/e2e/verify-texture.py
python scripts/map/validate_assets.py
```

O script compara o JPEG integral e os WebP com a mesma extensão da imagem, reamostrados por Lanczos para 1467 × 2048. O erro médio é a diferença absoluta dos canais RGB na escala 0–255. Entre rodadas, o script substitui os relatórios com os resultados da execução mais recente.
