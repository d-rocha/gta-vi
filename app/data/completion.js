// Checklist de 100% (35 requisitos; pesos somam 100%). Fonte: gta6-life.com (via Rock Paper Shotgun).
// Libera depois das 91 missões principais. need = quantidade exigida; total = quantidade existente.
// id é usado como contador no progresso salvo.
export const COMPLETION = [
  { group: 'Tarefas', weight: 27, items: [
    { id: 'tasks', name: 'Tarefas opcionais', need: 100, total: 100, w: 6 },
    { id: 'gangops', name: 'Operações de gangue', need: 39, total: 39, w: 3 },
    { id: 'bankjobs', name: 'Trabalhos de banco', need: 22, total: 22, w: 2 },
    { id: 'payday', name: 'Trabalhos de empréstimo (Payday Loan)', need: 7, total: 7, w: 2 },
    { id: 'smash', name: "Smash 'N' Grabs", need: 34, total: 35, w: 2 },
    { id: 'stickups', name: 'Assaltos (Stick Ups)', need: 50, total: 91, w: 2 },
    { id: 'narcotics', name: 'Narcóticos revendidos (US$ mil)', need: 100, total: 100, w: 2, unit: 'mil' },
    { id: 'jewelry', name: 'Joias revendidas (US$ mil)', need: 100, total: 100, w: 2, unit: 'mil' },
    { id: 'bills', name: 'Marked Bills lavados (US$ mil)', need: 250, total: 250, w: 2, unit: 'mil' },
    { id: 'vaultshit', name: 'Cofres assaltados', need: 8, total: 8, w: 2 },
    { id: 'vehfenced', name: 'Veículos revendidos (US$ mil)', need: 200, total: 200, w: 2, unit: 'mil' }
  ] },
  { group: 'Exploração & atividades', weight: 20, items: [
    { id: 'kenton', name: 'Coleções do Kenton', need: 5, total: 7, w: 1 },
    { id: 'cards', name: 'Coleções de Collectible Cards', need: 15, total: 18, w: 1 },
    { id: 'waink', name: 'Locais de WAiNK', need: 100, total: 100, w: 1 },
    { id: 'underwater', name: 'Descobertas subaquáticas', need: 33, total: 33, w: 1 },
    { id: 'magazines', name: 'Revistas, livros e quadrinhos', need: 30, total: 34, w: 1 },
    { id: 'meditation', name: 'Pontos de meditação', need: 15, total: 18, w: 1 },
    { id: 'flamingos', name: 'Flamingos de cocaína', need: 100, total: 125, w: 1 },
    { id: 'playlists', name: 'Playlists únicas', need: 2, total: 2, w: 1 },
    { id: 'styles', name: 'Estilos descobertos', need: 70, total: 79, w: 1 },
    { id: 'raceswon', name: 'Corridas únicas vencidas', need: 30, total: 40, w: 1 },
    { id: 'racegold', name: 'Medalhas de ouro em desafios de corrida', need: 10, total: 13, w: 1 },
    { id: 'shootgold', name: 'Ouros no estande de tiro', need: 42, total: 42, w: 1 },
    { id: 'videogames', name: 'Videogames jogados', need: 4, total: 4, w: 1 },
    { id: 'pool', name: 'Adversários de sinuca vencidos', need: 5, total: 7, w: 1 },
    { id: 'minigolf', name: 'Minigolfes jogados', need: 2, total: 3, w: 1 },
    { id: 'hoops', name: 'Cestas de basquete', need: 90, total: 100, w: 1 },
    { id: 'drone', name: 'Contrarrelógios de drone', need: 42, total: 42, w: 1 },
    { id: 'stunts', name: 'Acrobacias concluídas', need: 300, total: 397, w: 1 },
    { id: 'challenges', name: 'Desafios concluídos', need: 70, total: 80, w: 1 },
    { id: 'bret', name: 'Target Decks do Bret', need: 15, total: 15, w: 1 }
  ] },
  { group: 'Descobertas', weight: 3, items: [
    { id: 'vehicles', name: 'Veículos base escaneados', need: 200, total: 277, w: 1 },
    { id: 'weapons', name: 'Armas padrão', need: 50, total: 66, w: 1 },
    { id: 'animals', name: 'Animais estudados', need: 100, total: 255, w: 1 }
  ] }
];

// Tipos de colecionáveis com detalhes (fonte: gta6-life.com, guia de colecionáveis e checklist).
export const COLLECTIBLES = [
  { id: 'cards', name: 'Collectible Cards', total: 480, unit: 'cartas em 18 coleções', tip: 'São 15 coleções completas para os 100%. Três coleções completas dão o troféu Don\'t Touch My Deck.', color: '#ffb547' },
  { id: 'waink', name: 'Fotos WAiNK', total: 100, unit: 'locais', tip: 'Escaneie marcos, curiosidades, esculturas e tags No Flusher com o app WAiNK do celular.', color: '#ff3d8b' },
  { id: 'underwater', name: 'Descobertas subaquáticas', total: 33, unit: 'naufrágios e tesouros', tip: 'Ligadas à caça ao tesouro do Kenton. Todas contam para os 100%.', color: '#2ed3c6' },
  { id: 'kenton', name: 'Tesouros do Kenton', total: 7, unit: 'coleções', tip: 'Sete naufrágios com tesouros; a missão final do Kenton dá um troféu oculto.', color: '#2ed3c6' },
  { id: 'magazines', name: 'Revistas, livros e quadrinhos', total: 34, unit: 'itens', tip: '27 leituras e 7 trocas de livros (Book Swaps). São necessários 30.', color: '#c7a4ff' },
  { id: 'meditation', name: 'Pontos de meditação', total: 18, unit: 'pontos', tip: 'Cada ponto conta duas vezes: uma com Jason e outra com Lucia.', color: '#9be7c4' },
  { id: 'flamingos', name: 'Flamingos de cocaína', total: 125, unit: 'flamingos', tip: 'Cada flamingo solta um pacote de cocaína, que também conta para os narcóticos revendidos.', color: '#ff7ab6' },
  { id: 'playlists', name: 'Playlists únicas', total: 2, unit: 'playlists', tip: 'The Sniper of La Perle e The Vault Radio, liberadas escaneando cartazes.', color: '#ffb547' },
  { id: 'styles', name: 'Estilos', total: 79, unit: 'estilos', tip: '45 tatuagens de revistas e 34 relógios de luxo.', color: '#ff3d8b' },
  { id: 'stunts', name: 'Acrobacias', total: 397, unit: 'saltos', tip: '250 dão o troféu Cunning Stunts; 300 contam para os 100%.', color: '#ff6a5c' },
  { id: 'challenges', name: 'Desafios', total: 80, unit: 'desafios', tip: '50 dão o troféu One Last Thing; 70 contam para os 100%.', color: '#c7a4ff' },
  { id: 'vehicles', name: 'Veículos', total: 277, unit: 'modelos base', tip: 'Escaneie para descobrir. 100 dão Whip It Good; 200 contam para os 100%.', color: '#2ed3c6' },
  { id: 'weapons', name: 'Armas', total: 66, unit: 'armas padrão', tip: '50 contam para os 100%. Há também 34 armas raras escondidas.', color: '#ff6a5c' },
  { id: 'animals', name: 'Animais', total: 255, unit: 'registros', tip: 'Estude 100 animais para os 100%.', color: '#9be7c4' }
];

// Categorias do mapa interativo de referência (4.294 locais em 17 categorias, gta6-life.com).
export const WORLD_CATEGORIES = [
  ['Segredos', 70], ['Marcos', 158], ['Pontos de interesse', 261], ['Assaltos', 368], ['Veículos', 678], ['Estilo', 220],
  ['Comida & bebida', 330], ['Fotos WAiNK', 108], ['Arte de rua Ahol', 112], ['Exploração', 608], ['Tesouros do Kenton', 152],
  ['Collectible Cards', 483], ['Esportes', 133], ['Atividades', 81], ['Acrobacias', 397], ['Corridas', 95], ['Operações ilegais', 40]
];
