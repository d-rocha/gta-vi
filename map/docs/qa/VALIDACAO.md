# Validação funcional e visual

A suíte usa Chrome real sobre o build de produção do Nitro. Começa com um contexto limpo e abre a rota diretamente. O relatório bruto de cada execução fica em `browser.json`. Os comandos para repetir os testes estão em `REPRODUZIR.md`.

## Cobertura e evidências

| Escopo | Evidência |
| --- | --- |
| Fonte cartográfica | SHA-256 do JPEG preservado, tamanho e erros de reamostragem em `fidelidade.json`. Comparação de toda a extensão em `comparacao.jpg`. |
| Catálogo | A folha `../leonida/rotulos.jpg` mostra cada inscrição da fonte sob o ponto cadastrado. |
| Terreno | `scripts/map/validate_assets.py` verifica máscaras, elevação zero sobre a máscara aquática, precisão das camadas e estrutura do modelo. |
| Modelo intercambiável | `glb.json` e `glb.jpg` vêm do GLTFLoader do Three.js lendo o binário completo. A renderização usa 23.530 posições, UVs e normais, 46.440 triângulos e uma textura JPEG incorporada. O resultado Khronos está em `../leonida/glb-validation.json`. |
| Navegação | Seleção pelo índice e no mapa, filtros, categoria vazia, persistência de visitados, zoom e arrasto, órbita 3D, norte, recentralização, pan por teclado, tela cheia, projeção ortográfica, cinema e recuperação em 2D. |
| Marcadores | O teste seleciona Bonanza e confere a projeção do marcador no centro da câmera antes e depois de girar. Também verifica a centralização ao voltar ao modo plano. A tolerância é de 2 pixels CSS. |
| Layout | Cada resolução tem sete capturas em `capturas/` e uma asserção sobre transbordamento horizontal. O conjunto inclui a vista inicial, filtros abertos, marcador selecionado, relevo padrão no modo 3D e intensidades de 0%, 50% e 100%. |

## Fidelidade da imagem

O JPEG arquivado tem 11.738 × 16.384 pixels. A textura de desktop tem 2.934 × 4.096 e a móvel tem 1.467 × 2.048. O arredondamento de largura equivale a meio pixel e um quarto de pixel, respectivamente. Na comparação comum de 1.467 × 2.048, a versão de desktop obteve 34,11 dB de PSNR e erro absoluto médio de 2,45 por canal RGB. A versão móvel obteve 31,01 dB e erro médio de 3,57.

A inspeção lado a lado mostra a mesma posição relativa da legenda, rosa dos ventos, selo, ilhas, rodovias e grandes inscrições. A redução de resolução limita a leitura dos menores nomes, sobretudo no celular. A interface oferece acesso ao JPEG integral. O relevo representa uma interpretação artística, com maior elevação no norte. O modo 2D permite conferir a impressão sem perspectiva ou alteração de luz.

## Resultado da revisão

O build final passou nos cenários descritos e gerou 43 capturas. O navegador registrou zero erros de página, console e hidratação. A classificação dos rótulos no norte foi corrigida antes da geração final (`scripts/map/generate_assets.py`, função `classify`). A câmera passou a aplicar folga sobre a superfície amostrada e a calcular o enquadramento a partir das quinas (`app/components/MapTerrain.client.vue`, funções `project` e `reset`). Os testes foram repetidos após essas alterações. O modelo validado possui SHA-256 `c042f3c583c014d4108a5746309a15d86669ba1bc4651308235447cef64502e7`.

A revisão do fluxo cartográfico, componentes de navegação, preferências locais e fallback não encontrou bloqueador crítico ou alto pendente no MVP testado. O resultado se aplica à aplicação independente. Para a experiência no guia publicado, repita o roteiro no ambiente de destino.

## Plataformas e cenários pendentes

As dimensões de telefone e tablet foram emuladas no Chrome desktop. Consumo de bateria, limites de memória no iOS, comportamento do Safari e desempenho de GPUs móveis exigem medição em aparelhos físicos. O carregador Three.js e o Khronos Validator verificaram o GLB. A importação no Blender não foi exercitada neste ambiente. A revisão cobre a implementação independente entregue e a rota executada localmente.
