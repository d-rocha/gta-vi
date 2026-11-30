// Troféus de GTA VI (PS5: 55 = 1 platina, 2 ouro, 6 prata, 46 bronze; Xbox: 54 conquistas + 1 Mythic).
// Fontes: gta6-life.com (tools/trophies, guia de troféus) e gtabase.com (lista de conquistas).
// Nomes oficiais em inglês; descrições traduzidas. mission/chapter ligam o troféu ao guia.
export const TROPHIES = [
  { id: 't-plat', name: 'Vice Got a Price!', tier: 'platinum', cat: 'platina', desc: 'Desbloqueie todos os outros troféus.' },

  { id: 't-paradise', name: 'Just Like Paradise', tier: 'bronze', cat: 'historia', mission: 'gone-fishing', desc: 'Conclua "Gone Fishing".' },
  { id: 't-ch1', name: 'Paradise Lost', tier: 'bronze', cat: 'historia', chapter: 1, desc: 'Conclua o Capítulo 1.' },
  { id: 't-ch2', name: 'T**s Ass Drug Money', tier: 'bronze', cat: 'historia', chapter: 2, desc: 'Conclua o Capítulo 2.' },
  { id: 't-ch3', name: 'Vice City, Baby!', tier: 'bronze', cat: 'historia', chapter: 3, desc: 'Conclua o Capítulo 3.' },
  { id: 't-ch4', name: 'Top Of The World, Ma', tier: 'bronze', cat: 'historia', chapter: 4, desc: 'Conclua o Capítulo 4.' },
  { id: 't-trust', name: 'Trust', tier: 'bronze', cat: 'historia', mission: 'breakfast-run', desc: 'Conclua "Breakfast Run".' },
  { id: 't-bank', name: 'Break the Bank', tier: 'bronze', cat: 'historia', mission: 'the-cartel-heist', desc: 'Conclua "The Cartel Heist".' },
  { id: 't-family', name: 'Family Matters', tier: 'bronze', cat: 'historia', mission: 'childs-play', desc: 'Conclua "Child\'s Play".' },
  { id: 't-dwnfall', name: 'DWNFALL', tier: 'bronze', cat: 'historia', mission: 'headliners', desc: 'Conclua "Headliners".' },
  { id: 't-hijacked', name: 'Hi-Jacked', tier: 'bronze', cat: 'historia', mission: 'vcia-takedown', desc: 'Conclua "VCIA Takedown".' },
  { id: 't-snow', name: 'Snow Storm', tier: 'bronze', cat: 'historia', mission: 'operation-savage-glory', desc: 'Conclua "Operation Savage Glory".' },
  { id: 't-final', name: 'You Gotta Know When to Get Off', tier: 'gold', cat: 'historia', desc: 'Conclua a missão final da história.' },

  { id: 't-100', name: 'A Long Road', tier: 'gold', cat: 'conclusao', link: '/progresso', desc: 'Alcance 100% de conclusão.' },
  { id: 't-map', name: 'The Goodtime State', tier: 'bronze', cat: 'conclusao', link: '/mapa', desc: 'Explore o mapa inteiro.' },
  { id: 't-cards', name: "Don't Touch My Deck", tier: 'silver', cat: 'conclusao', collect: 'cards', desc: 'Complete 3 coleções de Collectible Cards.' },
  { id: 't-waink', name: 'You WAiNKer!', tier: 'silver', cat: 'conclusao', collect: 'waink', desc: 'Faça WAiNK em 100 locais.' },
  { id: 't-challenges', name: 'One Last Thing', tier: 'bronze', cat: 'conclusao', collect: 'challenges', desc: 'Conclua 50 dos 80 desafios.' },
  { id: 't-vehicles', name: 'Whip It Good', tier: 'bronze', cat: 'conclusao', collect: 'vehicles', desc: 'Descubra 100 veículos.' },
  { id: 't-meditate', name: 'Positive Mental Attitude', tier: 'bronze', cat: 'conclusao', collect: 'meditation', desc: 'Medite em todos os pontos (18; cada ponto conta duas vezes, uma com cada protagonista).' },

  { id: 't-stunts', name: 'Cunning Stunts', tier: 'silver', cat: 'atividades', collect: 'stunts', desc: 'Conclua 250 acrobacias (de 397).' },
  { id: 't-none', name: 'Master of None', tier: 'bronze', cat: 'atividades', link: '/guia/atividades', desc: 'Experimente cada tipo de atividade: pesca, caça, golfe, estande de tiro, sinuca, basquete, fliperama, vencer uma corrida e uma acrobacia.' },
  { id: 't-shootist', name: 'The Shootist', tier: 'silver', cat: 'atividades', desc: 'Ouro em todos os desafios do estande de tiro.' },
  { id: 't-topfun', name: 'Top Fun', tier: 'bronze', cat: 'atividades', desc: 'Vença uma corrida de drone Top Fun em todos os locais.' },
  { id: 't-races', name: 'Earn Cash, Not Kudos', tier: 'bronze', cat: 'atividades', desc: 'Vença 20 corridas diferentes (de 40).' },
  { id: 't-tackle', name: 'Baited My Tackle', tier: 'bronze', cat: 'atividades', desc: 'Vença o Cal num desafio de pesca.' },
  { id: 't-arcade', name: 'Stick Fiddler', tier: 'bronze', cat: 'atividades', desc: 'Termine um jogo de fliperama.' },
  { id: 't-strangers', name: 'Strangers & Freaks', tier: 'silver', cat: 'atividades', link: '/guia/estranhos', desc: 'Conclua 8 linhas de missões de estranhos.' },

  { id: 't-hot', name: 'Hot Together', tier: 'bronze', cat: 'crime', desc: 'Despiste 4 estrelas de procurado junto com a parceria e escape.' },
  { id: 't-retail', name: 'Retail Therapy', tier: 'bronze', cat: 'crime', desc: 'Assalte 3 lojas seguidas com a parceria sem perder o nível de procurado.' },
  { id: 't-gunslinger', name: 'Gunslinger', tier: 'bronze', cat: 'crime', desc: 'Derrube 5 inimigos em um único uso do Combat Focus.' },
  { id: 't-tank', name: 'Challenging Tank', tier: 'bronze', cat: 'crime', desc: 'Roube um tanque militar.' },
  { id: 't-sneak', name: 'Sneakthief', tier: 'bronze', cat: 'crime', desc: 'Assalte uma joalheria sem ser detectado.' },
  { id: 't-vaults', name: 'Maximum Withdrawal', tier: 'silver', cat: 'crime', desc: 'Roube 5 cofres de banco e escape.' },
  { id: 't-blitz', name: 'A Classic Blitz Play', tier: 'bronze', cat: 'crime', desc: 'Roube um carro-forte e escape.' },
  { id: 't-pest', name: 'Pest Control', tier: 'bronze', cat: 'crime', desc: 'Assalte uma operação ilegal de cada gangue.' },
  { id: 't-dime', name: 'Dime on the Dollar', tier: 'bronze', cat: 'crime', desc: 'Lave US$ 250.000 com Marked Bills.' },
  { id: 't-treat', name: 'Treat Yo Self', tier: 'bronze', cat: 'crime', desc: 'Gaste US$ 100.000 em lojas.' },
  { id: 't-boxes', name: 'Little Boxes', tier: 'bronze', cat: 'crime', desc: 'Compre todas as garagens.' },
  { id: 't-spot', name: 'On the Spot', tier: 'bronze', cat: 'crime', desc: 'Registre 10 veículos no app Scooter Bros.' },

  { id: 't-rehab', name: 'Road to Rehabilitation', tier: 'bronze', cat: 'ocultos', hidden: true, desc: 'Conclua a missão final do Andy (cinco trabalhos da Cellerica, só com Lucia).' },
  { id: 't-boat', name: 'This Was No Boat Accident', tier: 'bronze', cat: 'ocultos', hidden: true, desc: 'Conclua a missão final do Kenton (7 tesouros de naufrágio).' },
  { id: 't-rider', name: 'The Lone Rider', tier: 'bronze', cat: 'ocultos', hidden: true, desc: 'Conclua a missão final do Billy (cinco trabalhos do Thrillbilly Mudclub, Kelly County).' },
  { id: 't-supply', name: 'Supply & Demand', tier: 'bronze', cat: 'ocultos', hidden: true, desc: 'Conclua a missão final do Randy (entregar 16 carros esportivos da lista dele).' },
  { id: 't-spin', name: 'Spin On This!', tier: 'bronze', cat: 'ocultos', hidden: true, desc: 'Conclua a missão final do Tyrone (destruir laboratórios sintéticos, só com Jason).' },
  { id: 't-fair', name: 'Fair Game', tier: 'bronze', cat: 'ocultos', hidden: true, desc: 'Cace um animal único para o Bret.' },
  { id: 't-catch', name: 'Catch Me If You Can', tier: 'bronze', cat: 'ocultos', hidden: true, desc: 'Pegue um jato de passageiros numa ponte de embarque do VCIA e se afaste cerca de 1 km.' },
  { id: 't-beginning', name: 'In The Beginning...', tier: 'bronze', cat: 'ocultos', hidden: true, desc: 'Um coquetel com vista em Ocean Beach.' },
  { id: 't-capital', name: 'Capital Offense', tier: 'bronze', cat: 'ocultos', hidden: true, desc: 'Saia de uma concessionária quebrando a vitrine com um veículo.' },
  { id: 't-bowling', name: "Let's Go Bowling", tier: 'bronze', cat: 'ocultos', hidden: true, desc: 'Leve os valores do Kingpin Bowling, em Port Gellhorn (desbloqueia depois de despistar a polícia).' },
  { id: 't-best', name: 'Personal Best', tier: 'bronze', cat: 'ocultos', hidden: true, desc: 'Leve a Força de Jason e Lucia ao máximo.' },
  { id: 't-actions', name: 'Actions Speak Louder', tier: 'bronze', cat: 'ocultos', hidden: true, desc: 'Faça 500 ações que mudam seu Perfil Criminal.' },
  { id: 't-badluck', name: 'Bad Luck, I Guess', tier: 'bronze', cat: 'ocultos', hidden: true, desc: 'Tenha sucesso numa segunda tentativa.' },
  { id: 't-truth', name: 'The Truth Is Out There', tier: 'bronze', cat: 'ocultos', hidden: true, link: '/segredos', desc: 'Presencie um evento estranho ou easter egg.' },
  { id: 't-tenpin', name: 'Ten Pin', tier: 'bronze', cat: 'ocultos', hidden: true, desc: 'Derrube pessoas com um ataque corpo a corpo de dentro de um veículo.' }
];

export const TROPHY_CATS = {
  historia: 'História',
  conclusao: '100% e coleções',
  atividades: 'Atividades',
  crime: 'Crime',
  ocultos: 'Ocultos'
};

export const TIER_LABEL = { platinum: 'Platina', gold: 'Ouro', silver: 'Prata', bronze: 'Bronze' };
