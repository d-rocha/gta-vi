# Desempenho observado

Build de produção servido no loopback. O Chrome 150.0.7871.187 executou em Windows com Intel Iris Xe via ANGLE/Direct3D 11. A suíte usou DPR 1, movimento reduzido e contextos novos para cada tamanho. Os resultados representam uma execução local.

| Viewport | Primeira textura 2D visível e decodificada |
| --- | ---: |
| 1920 × 1080 | 237 ms |
| 1440 × 900 | 237 ms |
| 1280 × 720 | 235 ms |
| 768 × 1024 | 207 ms |
| 390 × 844 | 166 ms |
| 360 × 800 | 179 ms |

O cronômetro começa imediatamente antes da navegação. Inclui carregamento da rota, inicialização no cliente e espera pela textura. A conexão local e o cache de arquivos do sistema favorecem esses tempos.

## Órbita do terreno

O teste mantém o ponteiro pressionado e injeta movimento em cada callback de animação por 1,8 segundo. Instrumenta `drawElements` do contexto real e conta os intervalos com submissão de pelo menos um desenho. Executa com a intensidade de relevo em 100% e os marcadores ocultos.

| Viewport | Qualidade | Intervalos com desenho | Desenhos por segundo¹ | p95 do intervalo do navegador |
| --- | --- | ---: | ---: | ---: |
| 1440 × 900 | Média | 215 de 216 | 119,4 | 8,4 ms |
| 390 × 844 emulado | Baixa | 215 de 216 | 119,4 | 8,5 ms |

¹ Intervalos com submissão por segundo. A instrumentação mede o envio ao WebGL. A apresentação pelo monitor e a duração de execução na GPU exigem outra instrumentação. A emulação móvel usa a mesma GPU e CPU desktop. Ainda faltam medições em smartphones físicos e testes prolongados de memória para avaliar as metas de produção.
