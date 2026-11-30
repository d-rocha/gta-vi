# Arquitetura e processamento

## Caminho de renderização

A página Nuxt carrega o visualizador no cliente. Ao entrar na rota, a vista superior exibe a imagem com escala uniforme, zoom e deslocamento em CSS. É uma projeção ortográfica plana com norte no alto. Esse mesmo componente atende navegadores sem WebGL. A cena em TresCanvas só é importada quando solicitada.

O componente de terreno cria uma PlaneGeometry orientada em XZ, com Y para cima. Amostra o heightmap de 8 bits e conserva a altura normalizada de cada vértice. O controle de relevo multiplica esses valores, atualiza a geometria existente e recalcula as normais. A mudança de qualidade troca as subdivisões. O heightmap de 16 bits fica disponível para ferramentas externas. O modelo GLB exportado contém geometria estática e textura incorporada.

O código usa OrbitControls diretamente do pacote Three.js instalado. Essa escolha permite controlar a câmera ativa e a invalidação do renderizador ao alternar projeções. TresJS fornece o renderer e a cena. O MVP dispensa Cientos, Pinia e um backend. Preferências e visitas ficam no armazenamento do navegador.

Os pontos são projetados na tela a partir das mesmas coordenadas do mapa. Em 3D, o componente interpola a altura do triângulo que contém cada ponto. O agrupamento usa distância em pixels da tela para separar os marcadores à medida que o usuário se aproxima. A textura continua com seus textos, estradas e símbolos originais.

## Pipeline offline

1. Verifique a cópia do JPEG por SHA-256. A fonte é RGB, JFIF, sem perfil ICC embutido.
2. Decodifique a imagem em resolução de trabalho e gere derivados WebP completos com filtro Lanczos.
3. Classifique pixels por diferenças entre canais RGB, agrupamento local e amostras cromáticas próximas. Uma máscara manual exclui as áreas de legenda, rosa dos ventos e selo. A classificação e as máscaras afetam somente as camadas auxiliares.
4. Identifique regiões conectadas de água e terra. Separe a maior massa terrestre das ilhas. Estime o litoral por distância à água e as regiões urbanas pela predominância local de tons neutros.
5. Gere o relevo com superfícies suaves concentradas ao norte. Reduza a amplitude junto às margens e nas áreas urbanas. Gere normais por diferenças espaciais. Os valores normalizados não têm conversão para metros.
6. Exporte a grade indexada para GLB 2.0, com normais, UV e JPEG incorporado. O exportador usa a razão exata da fonte.

## Escolhas e limites

A textura desktop de 4096 pixels de altura reduz o custo de transferência e o uso de memória gráfica. Uma textura RGBA8 nessa dimensão ocupa cerca de 45,8 MiB antes dos mipmaps. A versão mobile de 2048 ocupa cerca de 11,5 MiB. O tamanho do WebP em disco mede uma despesa diferente da alocação na GPU.

A visualização 3D usa a representação de água já impressa na textura. Isso preserva a leitura de pontes e ilhas sem sobrepor um segundo plano translúcido. O modo Cinema acrescenta movimento de câmera. A iluminação e o relevo estimado mudam a aparência do mapa nesse modo. A vista 2D permanece disponível para conferência.

O trabalho pesado de segmentação e exportação acontece em Python. A renderização no cliente usa níveis de qualidade e desenha sob demanda no modo de exploração. A malha é recomposta ao trocar a qualidade. Se a evolução do guia exigir leitura de rótulos menores no próprio mapa ou se medições em aparelhos físicos identificarem falta de memória, priorize texturas em mosaicos e seleção por nível de zoom.
