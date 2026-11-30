# Atlas de Leonida

Explore o mapa fornecido em vista superior ou incline o terreno para ver o relevo estimado. O catálogo contém 30 pontos conferidos pelos rótulos da imagem. O JPEG original de 11738 × 16384 pixels acompanha a distribuição. A autoria oficial da cartografia não foi verificada.

## Abrir a versão pronta

Extraia a pasta inteira. Com Node.js instalado, abra o terminal nessa pasta e execute:

    node iniciar.mjs

Abra http://127.0.0.1:4310/map/leonida no navegador. Essa versão usa os arquivos locais e dispensa a instalação dos pacotes de desenvolvimento. Encerre com Ctrl+C. Para editar e recompilar, use o projeto Nuxt abaixo.

## Desenvolver

Use uma versão do Node compatível com o campo engines do package.json e npm com suporte a lockfile v3. Na raiz extraída:

    npm ci
    npm run dev

Abra /map/leonida na URL informada pelo Nuxt. Para validar e executar o build de produção:

    npm run typecheck
    npm test
    npm run build
    npm run preview

## Conteúdo

| Caminho | Conteúdo |
| --- | --- |
| app/ | Página Nuxt, interface Vue, terreno, câmera, filtros e projeção dos pontos |
| public/maps/leonida/ | JPEG original, WebP, catálogo, metadados, máscaras, relevo e modelo GLB |
| scripts/map/ | Geração local dos assets e validação dos dados |
| tests/ | Testes unitários e roteiro de navegador |
| docs/leonida/ | Integração, orientação dos eixos, validação glTF e recortes dos 30 rótulos |
| docs/qa/ | Capturas de tela, comparação de fidelidade e medições |
| preview/ | Cliente Nuxt compilado para abrir com iniciar.mjs |

## Trabalhar com os assets

Use Python 3.11 ou superior em ambiente virtual compatível com as versões fixadas de NumPy, SciPy e Pillow.

    python -m pip install -r scripts/map/requirements.txt
    python scripts/map/validate_assets.py
    python scripts/map/review_locations.py

Para recalcular texturas, máscaras, normais, heightmap e modelo a partir do JPEG arquivado:

    python scripts/map/generate_assets.py public/maps/leonida/original.jpg

A geração mantém o original e recusa substituí-lo por uma imagem diferente. O SHA-256 esperado é f299b854c50cf6285d5407fbe3f02bc2532b28825f7dc0bb2bde8fcc7b2eeff5.

## Usar no guia ou em um editor 3D

Siga [a integração no Nuxt](docs/leonida/INTEGRACAO.md) e [as convenções de coordenadas](docs/leonida/COORDENADAS.md). Para trabalhar apenas com a geometria, importe public/maps/leonida/leonida-terrain.glb em um visualizador glTF 2.0. O modelo traz sua própria textura JPEG. A aplicação Nuxt gera sua própria malha para permitir ajustar a elevação em tempo real.

## Limites da cartografia

A classificação usa cores, conectividade e distância da margem. Canais ligados ao oceano, ilhotas e pontes estreitas podem ficar imprecisos na grade auxiliar. O relevo concentra a elevação no norte e suaviza cidades, aeroportos e litoral. A fonte não fornece altitudes medidas. Para ler inscrições muito pequenas em zoom elevado, use o JPEG integral.

A folha [de conferência das localidades](docs/leonida/rotulos.jpg) mostra o que cada ponto identifica. O marcador de um condado corresponde ao seu rótulo. Informações de missões e colecionáveis dependem de evidência adicional antes de entrar no catálogo.

## Atualizar a prévia após uma alteração

    npm run build
    node scripts/prepare-preview.mjs

Consulte também [o relatório de entrega](docs/leonida/ENTREGA.md) e [a arquitetura do atlas](docs/leonida/ARQUITETURA.md).

