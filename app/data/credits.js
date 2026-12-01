// Créditos e direitos de cada fonte usada no guia. Também gera o CREDITOS.md da raiz.
export const CREDITS_NOTE = 'Leonida é um guia de fãs, gratuito e não oficial, sem afiliação, patrocínio ou aprovação da Rockstar Games ou da Take-Two Interactive. Dos sites de referência foram usados apenas fatos (nomes, locais, requisitos); os textos do guia foram escritos no próprio projeto. A única base de dados reutilizada como dados é a do GTAVIMap, que autoriza o reuso. Se você é titular de algum conteúdo e quer ajuste ou remoção, abra uma issue no repositório.'

export const CREDITS = [
  {
    group: 'Jogo e marcas',
    items: [
      { name: 'Grand Theft Auto VI', by: 'Rockstar Games / Take-Two Interactive', url: 'https://www.rockstargames.com/VI', use: 'Universo, personagens, missões, locais e nomes citados no guia.', rights: '© Rockstar Games, Inc. Rockstar Games, Grand Theft Auto, GTA VI e os logotipos relacionados são marcas comerciais e/ou registradas da Take-Two Interactive Software, Inc. Todos os direitos reservados aos titulares.' }
    ]
  },
  {
    group: 'Mapa',
    items: [
      { name: 'Mapa de Leonida ("The Great State of Leonida")', by: 'imagem fornecida pelo autor do repositório (pasta map/)', url: '', use: 'Estilo "Mapa ilustrado": imagem de 11738 × 16384 px alinhada ao mapa do jogo e cortada em blocos.', rights: 'Autoria da cartografia não verificada. A geografia, os nomes e a arte de Leonida pertencem à Rockstar Games.' },
      { name: 'Mapa do jogo (imagem)', by: 'Rockstar Games, extraída pelo GTAVIMap', url: 'https://jeanropke.github.io/GTAVIMap/', use: 'Estilo padrão do mapa (public/tiles/jogo), níveis 8 a 15 do arquivo day.pmtiles do GTAVIMap, hospedados no próprio app.', rights: 'Imagem do mapa © Rockstar Games (o próprio GTAVIMap credita "Map imagery: Rockstar Games"). Reutilizada no mesmo regime dos dados do GTAVIMap, respeitando os direitos dos titulares do jogo.' },
      { name: 'GTAVIMap', by: 'jeanropke', url: 'https://jeanropke.github.io/GTAVIMap/', use: 'Cerca de 4.900 locais do mundo (public/data/world.json): posições, nomes e dicas. Não foram usados o código, os ícones nem as imagens do site.', rights: 'O site autoriza: "Você pode reutilizar os dados coletados pelo GTAVIMap, respeitando os direitos dos titulares do jogo. Reutilizar ou redistribuir o código-fonte original do site exige autorização do autor."' },
      { name: 'Veículos do GTA VI (dados)', by: 'GTAVIMap (jeanropke)', url: 'https://jeanropke.github.io/GTAVIMap/', use: 'Modelos de veículos dos arquivos do jogo: nome, categoria e os pontos onde aparecem no mapa (public/data/vehicles.json).', rights: 'Reuso autorizado pelo site: "Você pode reutilizar os dados coletados pelo GTAVIMap, respeitando os direitos dos titulares do jogo."' },
      { name: 'Veículos do GTA VI (lista, tipo e fotos)', by: 'GTA Wiki (gta.wiki) e colaboradores', url: 'https://gta.wiki/', use: 'Lista da categoria "Vehicles in GTA VI", tipo de cada veículo e imagens do GTA VI que mostram o veículo (3/4 frontal, "an extended look" e coleção), em public/veiculos (480 px, WebP). Arquivos de vazamento nunca são usados; páginas marcadas como vazadas só valem para veículos presentes no jogo lançado.', rights: 'Imagens do jogo (© Rockstar Games) enviadas à wiki; usadas neste guia de fãs, sem fins comerciais, com crédito; removo a pedido do titular.' },
      { name: 'Leaflet', by: 'Volodymyr Agafonkin e colaboradores', url: 'https://leafletjs.com', use: 'Motor do mapa interativo.', rights: 'Licença BSD 2-Clause.' }
    ]
  },
  {
    group: 'Referências de conteúdo',
    items: [
      { name: 'GTA 6 Life', by: 'gta6-life.com', url: 'https://gta6-life.com/', use: 'Guia de missões, troféus, colecionáveis e checklist de 100%.', rights: 'Conteúdo © gta6-life.com, direitos reservados ao site. Usado só como referência de fatos.' },
      { name: 'GTABase', by: 'gtabase.com', url: 'https://www.gtabase.com/', use: 'Conquistas, atividades, personagens e mundo.', rights: '© 2014-2026 GTABase.com. Todos os direitos reservados. Usado só como referência de fatos.' },
      { name: 'Leonidaverse', by: 'leonidaverse.com', url: 'https://leonidaverse.com/', use: 'Regiões, personagens e curiosidades.', rights: 'Conteúdo © leonidaverse.com, direitos reservados ao site. Usado só como referência de fatos.' },
      { name: 'LDShop', by: 'ldshop.gg', url: 'https://ldshop.gg/', use: 'Conferência de dados de missões e mundo.', rights: 'Conteúdo © ldshop.gg, direitos reservados ao site. Usado só como referência de fatos.' },
      { name: 'IGN', by: 'ign.com', url: 'https://www.ign.com/', use: 'Missões secundárias (citadas pelo gta6-life).', rights: '© IGN Entertainment, Inc. Todos os direitos reservados. Usado só como referência de fatos.' },
      { name: 'Rock Paper Shotgun', by: 'rockpapershotgun.com', url: 'https://www.rockpapershotgun.com/', use: 'Checklist de 100% (citado pelo gta6-life).', rights: 'Conteúdo © Rock Paper Shotgun / seus editores, direitos reservados. Usado só como referência de fatos.' }
    ]
  },
  {
    group: 'Imagens do app',
    items: [
      { name: 'Retratos de Jason e Lucia', by: 'gerados pelo autor do projeto', url: '', use: 'public/personagens/*.webp, tela inicial.', rights: 'Imagens criadas para este projeto. Os personagens retratados são © Rockstar Games.' },
      { name: 'Ilustrações dos veículos', by: 'feitas no projeto', url: '', use: 'Silhuetas por tipo e classe para os veículos sem foto.', rights: 'Criadas para este projeto.' },
      { name: 'Ícones, imagem de compartilhamento e interface', by: 'feitos no projeto', url: '', use: 'Ícones SVG, public/og.jpg e layout.', rights: 'Criados para este projeto.' }
    ]
  },
  {
    group: 'Software e fontes tipográficas',
    items: [
      { name: 'Nuxt', by: 'Nuxt team', url: 'https://nuxt.com', use: 'Framework do app.', rights: 'Licença MIT.' },
      { name: 'Vue e Vue Router', by: 'Evan You e colaboradores', url: 'https://vuejs.org', use: 'Interface.', rights: 'Licença MIT.' },
      { name: 'Vite PWA / Workbox', by: 'vite-pwa e Google', url: 'https://vite-pwa-org.netlify.app', use: 'Instalação e uso offline.', rights: 'Licença MIT.' },
      { name: 'Syne, Manrope e JetBrains Mono', by: 'via Google Fonts', url: 'https://fonts.google.com', use: 'Tipografia.', rights: 'SIL Open Font License 1.1.' }
    ]
  }
]
