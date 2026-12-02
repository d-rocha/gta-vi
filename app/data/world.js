// Mundo, personagens, códigos, atividades, segredos e curiosidades de GTA VI.
// Fontes: gta6-life.com, gtabase.com, leonidaverse.com, ldshop.gg (fã-sites, sem afiliação com a Rockstar).

export const CHARACTERS = [
  { id: 'J', name: 'Jason Duval', role: 'Protagonista', color: '#2ed3c6', bio: 'Vive numa casa em Key Lento e faz bicos para Brian nas Leonida Keys. Depois se muda para um apartamento em Bayside, Vice City.' },
  { id: 'L', name: 'Lucia Caminos', role: 'Protagonista', color: '#ff3d8b', bio: 'Começa a história cumprindo pena na Hamlet Correctional. Parceira de Jason; a mãe dela, Mia, tem uma imobiliária.' },
  { id: 'cal', name: 'Cal', role: 'Amigo de Jason', color: '#9be7c4', bio: 'Parceiro de pesca e de bicos nas Keys. Também lança desafios de pesca.' },
  { id: 'brian', name: 'Brian Heder', role: 'Dono da marina', color: '#ffb547', bio: 'Aluga imóveis e passa trabalhos para Jason.' },
  { id: 'dreq', name: 'Dre\'Quan Priest', role: 'Velho amigo em Vice City', color: '#c7a4ff', bio: 'Envolvido em negócios, shows e ensaios promocionais com os Real Dimez.' },
  { id: 'raul', name: 'Raul Bautista', role: 'Especialista em assaltos', color: '#ff6a5c', bio: 'Planeja e lidera a equipe do The Cartel Heist.' },
  { id: 'boobie', name: 'Boobie Ike', role: 'Empresário de Vice City', color: '#ff7ab6', bio: 'Jason fica devendo um favor a ele pelo apartamento.' },
  { id: 'mia', name: 'Mia', role: 'Mãe de Lucia', color: '#ffd0e4', bio: 'Abriu uma imobiliária em Peacock Bay.' },
  { id: 'moses', name: 'Moses', role: 'Mecânico em Port Gellhorn', color: '#9ad0ff', bio: 'Arruma carro para Lucia e revende veículos roubados.' },
  { id: 'kenton', name: 'Kenton', role: 'Caçador de tesouros', color: '#2ed3c6', bio: 'Leva Jason num mergulho em naufrágio; a caça aos tesouros dele vira uma linha de missões.' },
  { id: 'abe', name: 'Abe Gonzalez', role: 'Advogado', color: '#f6e7d2', bio: 'Advogado que faz uma proposta decisiva na reta final.' },
  { id: 'vicki', name: 'Vicki', role: 'Amiga em Port Gellhorn', color: '#ffb547', bio: 'Ajuda com os analgésicos e propõe o assalto à Delights.' }
];

export const REGIONS = [
  { id: 'vice-city', name: 'Vice City', desc: 'A metrópole do sudeste, em Vice-Dale County: Ocean Beach, Little Cuba, o mercado Tisha-Wocka e o porto.' },
  { id: 'key-lento', name: 'Leonida Keys', desc: 'Cadeia de ilhas ao sul ligada pela Route 1A: Key Lento, Mile Zero Air Station, Bobcat Key e Belpoint Island.' },
  { id: 'grassrivers', name: 'Grassrivers', desc: 'Pântanos a sudoeste do aeroporto, cheios de jacarés.' },
  { id: 'port-gellhorn', name: 'Port Gellhorn', desc: 'A "costa esquecida" no oeste: motéis baratos e atrações fechadas.' },
  { id: 'ambrosia', name: 'Ambrosia', desc: 'O coração de Leonida: a refinaria de açúcar Allied Crystal e uma gangue de motoqueiros.' },
  { id: 'mount-kalaga', name: 'Mount Kalaga National Park', desc: 'Divisa norte, em Lummox County: caça, pesca e trilhas off-road.' }
];

export const COUNTIES = ['Lummox (norte)', 'Kelly (oeste)', 'Leonard (centro-leste)', 'Vice-Dale (sudeste)', 'Mariana (sul)'];

// Códigos: entradas idênticas no PS5 e no Xbox (só direcional). U=↑ D=↓ L=← R=→
// Abrir: ↑ no direcional, segure L1+R1 (PS5) ou LB+RB (Xbox) e digite. Liberados após a história.
export const CHEAT_NOTE = 'Os códigos ficam disponíveis depois da história (Progresso > Códigos), cada um liberado por um desafio. Usar um código desativa o salvamento e os troféus até você sair do jogo.';
const c = (cat, name, seq, unlock) => ({ id: `k-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, cat, name, seq, unlock });
export const CHEATS = [
  c('Jogador', 'US$ 250.000', 'U R D L U L D R', 'Termine a história'),
  c('Jogador', 'Bêbado', 'U L R U U L R U L R', 'Gaste US$ 2.500 em bebida'),
  c('Jogador', 'Aumentar o Heat', 'L D R D U D U', 'Despiste 3 estrelas 25 vezes'),
  c('Jogador', 'Aumentar procurado', 'L D R D U R U', 'Despiste 3 estrelas 50 vezes'),
  c('Jogador', 'Foco infinito', 'D U U D U D U D U R', 'Termine a história'),
  c('Jogador', 'Sem dano de queda', 'D U U U U U U U D', 'Sobreviva a 20 quedas de 12 m'),
  c('Jogador', 'Paraquedas', 'R U L U R U L U R', '50 saltos de paraquedas de 90 m ou mais'),
  c('Jogador', 'Colete', 'D U L U U U U U D D', '100 treinos na academia'),
  c('Jogador', 'Consertar veículo', 'R D D R D R R D', 'Vença 10 corridas em Gellhorn Raceway, Thrillbilly Mud Club e Boone Speedway'),
  c('Jogador', 'Nitro infinito', 'R D D R D R R L', '50 saltos acrobáticos'),
  c('Combate', 'Munição máxima', 'D U R D L L U U D L', '25 estandes de tiro com bronze ou mais'),
  c('Combate', 'Munição infinita', 'D U R D L L U D D D', '25 estandes com prata ou mais'),
  c('Combate', 'Sem recarregar', 'D U R D L L U D D U', '25 estandes com ouro'),
  c('Combate', 'Todas as armas explosivas', 'R U L U R U L U L', 'Lance 100 granadas'),
  c('Combate', 'Munição incendiária', 'D U R D L D U R D D', 'Queime 100 inimigos'),
  c('Combate', 'Garrafas explosivas', 'D U L L R D D U L', 'Lance 100 coquetéis molotov'),
  c('Combate', 'Escopeta explosiva', 'D U R D L D U R D L', '100 acertos explosivos'),
  c('Combate', 'Hauners H-AT', 'R U L U R U L U U', 'Exploda 100 veículos'),
  c('Combate', 'Attack Force', 'D U L L R D D U D', 'Termine a história'),
  c('Combate', 'Bolas explosivas', 'D U L L R D D U R', '20 acertos explosivos'),
  c('Combate', 'Força veicular', 'D U L L R D L U D', 'Elimine 25 com veículo'),
  c('Veículos', 'Interstate Ambulance', 'L U R D L R R R', ''), c('Veículos', 'Airboat 09', 'L U R D L D U R', ''),
  c('Veículos', 'Bravado Banshee', 'L U R D L R U L', ''), c('Veículos', 'Tuff BMX', 'L U R D L L U R', ''),
  c('Veículos', 'Maibatsu Boomazoom', 'L U R D L L U L', ''), c('Veículos', 'Nagasaki Carbon RS', 'L U R D L L U U', ''),
  c('Veículos', "'65 Vapid Dominator", 'L U R D L R L R', ''), c('Veículos', 'Progen Emerus', 'L U R D L R U R', ''),
  c('Veículos', 'Flamingo inflável', 'L U R D L D U D', ''), c('Veículos', 'MTL Pumper', 'L U R D L R R U', ''),
  c('Veículos', 'Vapid Stanier G2 Taxi', 'L U R D L R R L', ''), c('Veículos', 'Hauners P-996 Lazer', 'L U R D L U U D', ''),
  c('Veículos', 'HVY Bulldozer', 'L U R D L R R D', ''), c('Veículos', 'Lapwing Mallard', 'L U R D L U U U', ''),
  c('Veículos', 'Brimstone Golfer', 'L U R D L R U D', ''), c('Veículos', 'Hauners Rhino Tank', 'L U R D L R L U', ''),
  c('Veículos', 'Maibatsu Sanchez', 'L U R D L L R U', ''), c('Veículos', 'Nagasaki Sea Sparrow', 'L U R D L U U R', ''),
  c('Veículos', 'Speeder 700 GT', 'L U R D L D U U', ''), c('Veículos', 'Truffade Thrax', 'L U R D L R U U', ''),
  c('Veículos', 'Western Zombie Bobber', 'L U R D L L U D', ''),
  c('Mundo', 'Avançar o tempo', 'D R U D R U U', '10 relógios'),
  c('Mundo', 'Pausar a hora do dia', 'D R U D R U L', '20 relógios'),
  c('Mundo', 'Trocar o clima', 'D R U D R U R', 'Termine a história'),
  c('Filtros', 'Golden Hour', 'D D U R R U L L U U', '4 horas de mãos dadas'),
  c('Filtros', 'Powdered Sugar', 'D D U R R U L L U R', 'Escaneie todos os destroços com o WAiNK'),
  c('Filtros', 'Pinhole', 'D D U R R U L L U D', '25 operações de gangue em dupla'),
  c('Filtros', 'Neon Jungle', 'D D U R R U L L U L', '16 veículos Girlypop'),
  c('Filtros', 'Yesteryear', 'D D U R R U L L R U', 'Descubra o Ridgway'),
  c('Filtros', 'Cataclysm', 'D D U R R U L L R R', 'Descubra o Vamos da Martha'),
  c('Filtros', 'Videotape', 'D D U R R U L L R D', '50 atividades em dupla'),
  c('Filtros', 'Dark Mirror', 'D D U R R U L L R L', 'US$ 500.000 vendendo veículos'),
  c('Filtros', 'Dollhouse', 'D D U R R U L L D R', '8 horas em dupla'),
  c('Filtros', 'Bubblegum', 'D D U R R U L L D D', 'Os 24 flamingos de Vice City'),
  c('Filtros', 'Fast Forward', 'D D U R R U L L D L', '50 meditações'),
  c('Filtros', 'Fisheye', 'D D U R R U L L L U', '100 peixes'),
  c('Filtros', 'Faded Glory', 'D D U R R U L L L R', 'Assalte 50 lojas em dupla'),
  c('Filtros', 'Pixel Art', 'D D U R R U L L L D', 'US$ 250.000 vendendo colecionáveis'),
  c('Filtros', 'Hellscape', 'D D U R R U L L L L', 'Roube 100 viaturas')
];

export const ACTIVITIES = [
  { group: 'Esportes & lazer', items: ['Basquete', 'Minigolfe', 'Sinuca', 'Boliche', 'Academia', 'Boxe e luta', 'Luta livre', 'Meditação', 'Fliperama e videogames'] },
  { group: 'Ao ar livre', items: ['Pesca (desafios do Cal)', 'Caça (Target Decks do Bret)', 'Caiaque', 'Mergulho', 'Paraquedismo e base jump', 'Aerobarco', 'Jet ski', 'Estudo de animais'] },
  { group: 'Corridas', items: ['Corridas de rua', 'Corridas off-road', 'Corridas no mar', 'Drones Top Fun', 'Gellhorn Raceway', 'Thrillbilly Mud Club', 'Boone Speedway'] },
  { group: 'Vida noturna & cidade', items: ['Boates', 'Strip clubs', 'Parques de diversão', 'Zoológico', 'Encontros de carros, motos e barcos', 'Redes sociais', 'Compras e salões'] },
  { group: 'Crime', items: ['Stick Ups (91)', "Smash 'N' Grabs (35)", 'Trabalhos de banco (22)', 'Cofres (8)', 'Operações de gangue (39)', 'Carros-fortes', 'Joalherias', 'Revenda em fences'] }
];

export const SIDE_STORIES = [
  { id: 'kirk', name: 'Skunk Ape', who: 'Kirk', chars: ['J', 'L'], where: 'Cartazes em Key Lento', desc: 'A caça ao "skunk ape", o pé-grande de Leonida. Conta para o troféu Strangers & Freaks.', loc: 'key-lento' },
  { id: 'kyle', name: 'Kyle', who: 'Kyle McKittrick', chars: ['J', 'L'], where: 'Frogswater (capítulo 2)', desc: 'Linha de missões de estranho. Conta para Strangers & Freaks.' },
  { id: 'yago', name: 'Yago', who: 'Yago', chars: ['J', 'L'], where: 'Vice City (capítulo 3)', desc: 'Corredor de rua. Conta para Strangers & Freaks.', loc: 'vice-city' },
  { id: 'pete', name: 'Pilot Pete', who: 'Pete', chars: ['J', 'L'], where: '—', desc: 'Missões de piloto. Conta para Strangers & Freaks.' },
  { id: 'noflush', name: 'No Flushers', who: 'Dr. Merle', chars: ['J', 'L'], where: '—', desc: 'Tags No Flusher escaneadas com o WAiNK.' },
  { id: 'dodo', name: 'Dodo Rising', who: 'Grupo pelos direitos dos animais', chars: ['J', 'L'], where: 'Perto do VCIA', desc: 'Missões de um grupo ativista.', loc: 'vcia' },
  { id: 'papa', name: 'Papa Audacity', who: 'Dublê', chars: ['J', 'L'], where: 'Ocean Beach', desc: 'Desafios de acrobacia.', loc: 'vice-beach' },
  { id: 'andy', name: 'Cellerica', who: 'Andy', chars: ['L'], where: 'Belville', desc: 'Cinco trabalhos da Cellerica, só com Lucia. A final dá o troféu oculto Road to Rehabilitation.', loc: 'belville' },
  { id: 'kenton', name: 'Tesouros do Kenton', who: 'Kenton', chars: ['J'], where: 'Leonida Keys', desc: 'Sete naufrágios com tesouro. A final dá o troféu oculto This Was No Boat Accident.', loc: 'key-lento' },
  { id: 'billy', name: 'Thrillbilly', who: 'Billy', chars: ['J', 'L'], where: 'Thrillbilly Mud Club, Kelly County', desc: 'Cinco trabalhos. A final dá o troféu oculto The Lone Rider.', loc: 'kelly-county' },
  { id: 'randy', name: 'Wish List', who: 'Randy', chars: ['J', 'L'], where: 'Vice City', desc: 'Entregar 16 carros esportivos da lista. A final dá Supply & Demand.', loc: 'vice-city' },
  { id: 'tyrone', name: 'Laboratórios sintéticos', who: 'Tyrone', chars: ['J'], where: 'Vice City', desc: 'Destruir laboratórios, só com Jason. A final dá Spin On This!.', loc: 'vice-city' },
  { id: 'bret', name: 'Target Decks', who: 'Bret', chars: ['J', 'L'], where: '—', desc: 'Caçadas com baralhos de alvos (15). Um animal único dá Fair Game.' },
  { id: 'yasmani', name: 'Joias do Yasmani', who: 'Yasmani', chars: ['J', 'L'], where: 'Vice City', desc: 'Assaltos a joalherias e trabalhos de banco.', loc: 'vice-city' }
];

// Segredos (gta6-life.com: 118 em 4 grupos). Só nomes: as localizações exatas não foram verificadas.
export const SECRETS = {
  'Paranormal & mistérios': ['Alien bunker', 'Ambrosia UFO house', 'Big House Storage cup', 'Bigfoot', 'Capri demon', 'Fountain of Youth', 'Four Horsemen', 'Four-horse monument', 'Frampton bunker', 'Ghost ship', 'Gliding Man', 'Haymarket clown', 'In the Tall Grass', 'La Llorona', 'Marbelle Hotel', 'Max Manhours', 'Missing persons', 'Mushroom trip', 'Peewees billboards', "President's bunker", 'Project Rumba', 'Robot warehouse', 'Satan', 'Sea monster skeleton', 'Selkie Hole', 'SOS Island', 'Stone Hills Tower', 'UFO abduction', 'UFO house', 'Unkillable NPC'],
  'Referências': ['Arthur Morgan figurine', "Arthur Morgan's hat", 'Breaking Bad nods', "Brian's Marina novel", 'Collateral easter egg', 'Dexter kill room', "Dexter's apartment", 'ERIS Strife sneakers', 'Fabien LaRouche', 'Fatal Incursion plaque', 'Hamlet memorial', 'Hyde Island ambush', "Jacob's Tavern western", 'Jake Paul Easter egg', 'Jet ski dog', 'Kraken', 'Liberty City memoir', 'Literal Easter egg', 'Looney Tunes tunnel', 'Merman', 'Ninja Turtles', 'Pet Sematary easter egg', 'Polar bear event', 'QR codes', 'Race and Chase 7', 'Red Hulk', 'Scarface easter egg', 'Sniper of La Perle', 'Super Mario Easter egg', 'Tommy Vercetti shirt', 'Vault Radio', 'We Came Together', 'Wind Chimes ringtone'],
  'Armas raras': ['Arras Bullhead speargun', 'Assassin Nipper .38', 'Black Eagle Import M306 TMR', 'Brontasaurus Bat', 'Cargo H&L .38', 'Cockroach Xtreme 556', 'Conspiracist Type 9', 'Couch Potato Mustang .357', 'Crabshack VF5', "Cruel Huntsman's SM-69", 'Deadringer & Money Bag 1992', 'Dirty Drifter', "Donnie's Knife", 'Double Cross Vatra', 'Drug Mule KZ-59', 'Furry DW-9', 'Gun Nut SMS-01', 'IAA SMS-01', 'Internal Affairs FF-SR', 'Island Poacher FF-50', 'Little Friend W-10', "Lyle's H&L .38", "Martha's 1992", 'Mercenary LMG 6', 'Patriarch DRX', 'Redneck W-22', 'Shark Knife', 'Smuggler Gorse 425', "Soldier's Combat Knife", 'Stoner K17', 'Swamp Bait Akulus', 'Turnt Nipper .38', "Twin's Laird 350", 'Unpacked Comshot 12'],
  'Veículos escondidos': ["Andrew Node's Thrax", 'Anime car', 'Applesauce Bobcat', 'Black Widow Emerus', 'Caliente Picador', 'Christine', "Dom Toretto's Charger", "Dom's Chevelle", "DWNPLY's car", 'Ecto-1', 'Gold Lamborghini', 'Grotti Cheetah 1010', 'Interdimensional Youga', "Martha's Vamos", "Nancy's garage code", "Paul Walker's car", 'Pixel Elegy', 'Scarface car', 'Spiderweb Coquette', "Vanessa's laptop", "Yasmani's truck"]
};

// Dicas de onde achar algumas armas raras (títulos de guias do gta6-life.com)
export const SECRET_HINTS = {
  'Cockroach Xtreme 556': 'Fuzil grátis em Tequesta.',
  'Little Friend W-10': 'A submetralhadora "Scarface", no Sunlite Motel.',
  'Stoner K17': 'Pistola automática no Big Day Motel, quarto 115.',
  'Gun Nut SMS-01': 'Fuzil de precisão em Key Lento.',
  'Conspiracist Type 9': 'Submetralhadora com lança-foguetes.',
  'Ambrosia UFO house': 'Em Ambrosia.',
  'Capri demon': 'Em Capri.',
  'Hyde Island ambush': 'Em Hyde Island.',
  'Hamlet memorial': 'Em Hamlet.',
  'Stone Hills Tower': 'Em Stone Hills.'
};

export const TIPS = [
  'O app WAiNK do celular escaneia marcos, curiosidades, esculturas e tags: são 100 locais para os 100%.',
  'O jogo tem 15 espaços de salvamento manual, além do salvamento automático.',
  'Não há estrela de procurado sem testemunha. A polícia também se lembra da sua roupa: troque de visual para despistar.',
  'O nível de procurado vai até seis estrelas.',
  'A viagem rápida funciona por RydeMe ou Paradise Taxi; pular a corrida custa US$ 100.',
  'Cada flamingo de cocaína solta um pacote que também conta para os narcóticos revendidos.',
  'Um dia completo no jogo dura de 2 a 2,4 horas reais.',
  'Os pontos de meditação contam duas vezes: um com Jason, outro com Lucia.',
  'Garagens custam de US$ 4.000 a US$ 50.000. São 8 à venda, uma vaga cada.',
  'Usar códigos desativa o salvamento e os troféus até você sair do jogo.'
];

export const FACTS = [
  ['Lançamento', '19 de novembro de 2026'],
  ['Plataformas', 'PS5 e Xbox Series X|S (PC sem data)'],
  ['Modo', 'Só um jogador'],
  ['Protagonistas', 'Jason Duval e Lucia Caminos'],
  ['Cenário', 'Leonida e Vice City, em 2026'],
  ['Missões principais', '104 a 109, conforme a contagem'],
  ['Troféus', '55 (1 platina, 2 ouro, 6 prata, 46 bronze)'],
  ['Códigos', '61'],
  ['Instalação', 'Até 212 GB'],
  ['Mapa', 'Cerca de 2× o de GTA V, segundo a Rockstar']
];

export const EDITIONS = [
  { name: 'Standard', price: 'US$ 79,99', desc: 'PS5 e Xbox Series X|S. Caixa com código de download, sem disco.' },
  { name: 'Ultimate', price: 'US$ 99,99', desc: '16 extras, só digital. Upgrade a partir da Standard por US$ 20.' }
];
