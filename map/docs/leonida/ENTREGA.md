# Entrega do MVP

## O que foi entregue

O atlas permite consultar a folha completa em 2D e explorá-la com inclinação, perspectiva ou projeção ortográfica em 3D. Busca, categorias, locais visitados e foco em um ponto funcionam sobre o catálogo conferido no original. Os controles incluem zoom, deslocamento, norte, câmera inicial, tela cheia, qualidade e intensidade do relevo. O mapa continua navegável em 2D quando WebGL está indisponível.

A rota e o código-fonte estão em app/. O diretório public/maps/leonida contém a fonte integral, os derivados e o catálogo. O README da raiz apresenta os comandos para abrir a distribuição, desenvolver e reproduzir os assets.

## Evidências

| Verificação | Resultado ou evidência no pacote |
| --- | --- |
| Original preservado | JPEG 11738 × 16384, 33.176.325 bytes; SHA-256 no README e em metadata.json |
| Catálogo | 30 IDs únicos, limites UV verificados e recortes inspecionados em rotulos.jpg |
| Texturas | WebP desktop 2934 × 4096 e mobile 1467 × 2048. Comparação com a fonte em grade 1467 × 2048 resultou em PSNR de 34,11 e 31,01 dB. Imagens em ../qa/comparacao.jpg e public/maps/leonida/fidelity-comparison.jpg |
| Máscaras e relevo | Grade 734 × 1024. Comparação do norte em revisao-relevo-norte.jpg. Teste de regressão em cinco regiões que contêm texto e símbolos |
| GLB 2.0 | 23.530 vértices, 46.440 triângulos, textura incorporada, zero erros e avisos no validador Khronos. O aviso informativo de dimensão fora de potência de dois está em glb-validation.json. Renderização em ../qa/glb.jpg |
| Aplicação | Build de produção, testes unitários e verificação de tipos executados. Roteiro de interação e capturas em ../qa/ |
| Performance | As medições por viewport e os intervalos de requestAnimationFrame durante a órbita estão em ../qa/browser.json. Trata-se de cadência do navegador durante a interação, sem medição isolada do tempo de GPU por quadro |

## Decisões e pendências

Foi criado um projeto independente em Nuxt 4 porque o checkout do guia não acompanhou o anexo. O projeto usa a paleta do guia público como referência e carrega Three.js apenas quando o usuário entra em uma vista 3D. O 2D usa uma imagem navegável e os testes unitários usam o runner do Node. Para a entrega portátil, os mesmos assets de public/ atendem à prévia compilada.

O navegador de desktop foi usado para as seis dimensões de tela. Validação de desempenho sustentado, memória e temperatura em iOS/Android físicos permanece pendente. A integração ao repositório do guia e o deploy também ficam para o projeto de destino. A topografia tem finalidade visual. As máscaras não constituem levantamento geográfico, e a autoridade cartográfica do JPEG não foi confirmada.
