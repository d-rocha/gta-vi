# Coordenadas e orientação

A projeção conserva a razão 11738 / 16384. Oeste está à esquerda e norte no alto da imagem. O catálogo usa coordenadas normalizadas no plano da imagem, com (0, 0) no primeiro pixel do canto superior esquerdo e (1, 1) no último pixel do canto inferior direito. Os marcadores representam inscrições visíveis. A precisão corresponde à identificação manual no mapa.

| Conversão | Fórmula |
| --- | --- |
| Pixels da fonte para catálogo | u = x / 11737, v = y / 16383 |
| Catálogo para pixels | x = u × 11737, y = v × 16383 |
| Catálogo para UV da PlaneGeometry de Three | (u, 1 − v) |
| Catálogo para mundo | X = (u − 0,5) × (11738 / 16384), Z = v − 0,5 |
| Mundo para catálogo | u = X / (11738 / 16384) + 0,5, v = Z + 0,5 |
| Projeção do ponto 3D na tela | Aplique as matrizes da câmera ao ponto (X, Y, Z). Na viewport local, x = (ndc.x + 1) × largura / 2, y = (1 − ndc.y) × altura / 2. |

O eixo vertical do mundo é Y. O modo plano tem elevação zero. A amostragem do mapa de elevação usa linhas de cima para baixo. O GLB segue a convenção glTF para TEXCOORD_0, com v = 0 na primeira linha da textura incorporada. Ao importar o GLB, deixe o carregador de glTF tratar essa convenção.

Os pixels inteiros dos derivados exigem arredondamento de largura. Todo derivado utiliza a mesma extensão normalizada, sem recorte. O alinhamento deve ser avaliado pelas coordenadas normalizadas e pela proporção da fonte.
