# Integrar o atlas ao guia

## Ambiente de origem

O diretório de trabalho fornecido estava sem um checkout do guia. Este pacote contém uma aplicação Nuxt 4 independente e a rota /map/leonida. A página pública do LS LIFE serviu de referência para os tokens de cor e tipografia. A versão do Nuxt, os componentes privados e o gerenciador de pacotes do guia de destino continuam a depender da inspeção desse repositório.

## Integração na aplicação existente

1. Abra package.json e package-lock.json deste pacote e compare as versões de Vue, Vue Router, Nuxt, Three.js e @tresjs/core com o lockfile do guia. Use o gerenciador e a política de dependências do guia. Para testar a versão entregue isoladamente, use npm ci.
2. Copie public/maps/leonida para a pasta public do guia. Preserve a hierarquia. A interface usa URLs a partir da raiz do domínio. Em deploy sob um subdiretório, prefixe essas URLs com o baseURL do guia.
3. Leve a página app/pages/map/leonida.vue, os componentes do atlas, os composables e app/atlas.css para os diretórios equivalentes no guia. Nuxt 4 usa app/ por padrão. Preserve os nomes dos componentes para o autoimport funcionar. A folha de estilo deve estar disponível na rota. Ao integrar em uma página com navegação própria, limite as regras globais ao contêiner do atlas e considere a altura dessa navegação.
4. Reaproveite somente as configurações necessárias de nuxt.config.ts. O redirecionamento da raiz para o mapa atende ao projeto independente. No guia, mantenha sua página inicial e adicione um link para /map/leonida.
5. Publique os arquivos estáticos no mesmo domínio do guia ou ajuste a política de CORS do host dos mapas. O catálogo e a textura de elevação precisam ser legíveis pelo navegador. Sirva WebP, JPEG, PNG, JSON e GLB sem reprocessamento automático nem recorte.
6. Execute os testes unitários, o build e o roteiro de navegador no projeto integrado. Confirme o acesso direto à rota por URL e compare a aparência em mobile com as capturas incluídas.

## Adicionar pontos

Edite public/maps/leonida/locations.json. Cada ID deve ser único e estável para preservar o histórico local de visitas. As coordenadas apontam para o centro aproximado do rótulo impresso. Para condados e rodovias, o marcador identifica a inscrição escolhida, sem delimitar o território ou o percurso. O campo verificationStatus com valor map-label registra a verificação visual no JPEG fornecido. As categorias são uma convenção editorial do guia.

Para cadastrar um ponto, localize primeiro o rótulo na fonte integral e aplique a conversão descrita em COORDENADAS.md. Mantenha o campo description nulo enquanto não houver material verificado. O catálogo entregue deixa missões, colecionáveis, propriedades e locais personalizados sem registros.

Rode python scripts/map/review_locations.py depois de editar o catálogo. O script verifica IDs, categorias e limites e gera docs/leonida/rotulos.jpg. A folha de recortes permite verificar visualmente grafia e posição.

## Referências consultadas

- [Aplicação de referência LS LIFE](https://gta-v-gold.vercel.app/)
- [Nuxt ClientOnly](https://nuxt.com/docs/4.x/api/components/client-only)
- [TresJS](https://docs.tresjs.org/)
- [Three.js OrbitControls](https://threejs.org/docs/pages/OrbitControls.html)
