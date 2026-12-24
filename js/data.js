// Vale do Sossego — dados do jogo
'use strict';

const TS = 32;            // tamanho de um quadradinho do mapa (px no mundo)
const MAP = 96;           // mapa de 96 x 96
const START_R = 10;       // terra inicial: 20 x 20
const EXP_STEP = 3;       // cada expansão aumenta 3 quadradinhos para cada lado
const MAX_R = 46;

const RES = {
  comida:  { n: 'Comida',  e: '🍖', val: 0.2 },
  madeira: { n: 'Madeira', e: '🪵', val: 0.2 },
  pedra:   { n: 'Pedra',   e: '🪨', val: 0.3 },
  ferro:   { n: 'Ferro',   e: '🔩', val: 0.45 },
  ouro:    { n: 'Ouro',    e: '🪙', val: 1 },
};
const RES_KEYS = Object.keys(RES);

// Recursos espalhados pelo mapa (a = quantidade, regrow = segundos para voltar, rate = por segundo)
const NODES = {
  arvore:  { n: 'Árvore',            res: 'madeira', a: 150, regrow: 8 * 60,  rate: 0.35 },
  arbusto: { n: 'Arbusto de Frutas', res: 'comida',  a: 100, regrow: 5 * 60,  rate: 0.4 },
  pedra:   { n: 'Rochas',            res: 'pedra',   a: 400, regrow: 20 * 60, rate: 0.25 },
  ferro:   { n: 'Veio de Ferro',     res: 'ferro',   a: 350, regrow: 25 * 60, rate: 0.15 },
  ouro:    { n: 'Veio de Ouro',      res: 'ouro',    a: 300, regrow: 30 * 60, rate: 0.1 },
};
const FARM_RATE = 0.3;

const JOBS = {
  comida:  { n: 'Coletores',  e: '🧺', color: '#d9534f', d: 'Colhem frutas e trabalham nas plantações' },
  madeira: { n: 'Lenhadores', e: '🪓', color: '#4f8a3a', d: 'Cortam árvores' },
  pedra:   { n: 'Pedreiros',  e: '🪨', color: '#9a9a9a', d: 'Quebram rochas' },
  ferro:   { n: 'Mineiros',   e: '⛏️', color: '#3f4a5a', d: 'Mineram ferro' },
  ouro:    { n: 'Garimpeiros',e: '✨', color: '#e2b007', d: 'Mineram ouro' },
};

// Construções. w/h = tamanho em quadradinhos. lv = nível de jogador para liberar.
// cost = custo para construir (nível 1). Melhorias custam cost × nível².
// max(c) = quantas dá para ter, de acordo com o nível do Centro da Vila.
const BUILDINGS = {
  centro:   { n: 'Centro da Vila', e: '🏰', w: 3, h: 3, lv: 1, cost: { madeira: 200, pedra: 120, ouro: 60 }, t: 180, max: () => 1,
              drop: RES_KEYS, d: 'Treina aldeões, recebe todos os recursos e libera níveis maiores para as outras construções.' },
  casa:     { n: 'Casa',      e: '🏠', w: 2, h: 2, lv: 1, cost: { madeira: 50 }, t: 25, max: c => 2 + c,
              d: 'Moradia: aumenta a população máxima.' },
  fazenda:  { n: 'Plantação', e: '🌾', w: 3, h: 3, lv: 1, cost: { madeira: 60 }, t: 40, max: c => 1 + c,
              d: 'Comida que nunca acaba. Cada nível aceita mais coletores trabalhando nela.' },
  serraria: { n: 'Serraria',  e: '🪚', w: 2, h: 2, lv: 1, cost: { madeira: 80 }, t: 45, max: c => 1 + Math.floor(c / 2),
              drop: ['madeira'], d: 'Lenhadores entregam madeira aqui. Construa perto das árvores! Níveis aceleram a madeira.' },
  moinho:   { n: 'Moinho',    e: '🌬️', w: 2, h: 2, lv: 2, cost: { madeira: 90 }, t: 50, max: c => 1 + Math.floor(c / 2),
              drop: ['comida'], d: 'Coletores entregam comida aqui. Construa perto de plantações e arbustos.' },
  mina:     { n: 'Acampamento de Mineração', e: '⛏️', w: 2, h: 2, lv: 2, cost: { madeira: 100 }, t: 60, max: c => 1 + Math.floor(c / 2),
              drop: ['pedra', 'ferro', 'ouro'], d: 'Recebe pedra, ferro e ouro. Construa perto das rochas.' },
  jardim:   { n: 'Jardim',    e: '🌷', w: 1, h: 1, lv: 2, cost: { comida: 20, madeira: 20 }, t: 15, max: c => 2 + 2 * c, deco: 1,
              d: 'Decoração. Cada 2 pontos de beleza deixam os aldeões 1% mais rápidos (até +30%).' },
  armazem:  { n: 'Armazém',   e: '📦', w: 2, h: 2, lv: 3, cost: { madeira: 120, pedra: 40 }, t: 90, max: c => 1 + Math.floor(c / 2),
              d: 'Aumenta quanto de cada recurso dá para guardar.' },
  poco:     { n: 'Poço',      e: '⛲', w: 1, h: 1, lv: 3, cost: { madeira: 20, pedra: 40 }, t: 30, max: c => 1 + c, deco: 2,
              d: 'Decoração charmosa. Dá beleza à vila.' },
  curral:   { n: 'Curral',    e: '🐑', w: 3, h: 2, lv: 4, cost: { madeira: 140, comida: 60 }, t: 120, max: c => 1 + Math.floor(c / 2),
              d: 'Ovelhas e vacas que produzem comida sozinhas, até com o jogo fechado.' },
  mercado:  { n: 'Mercado',   e: '🏪', w: 3, h: 2, lv: 5, cost: { madeira: 160, pedra: 60 }, t: 150, max: () => 1,
              d: 'Mais pedidos de clientes e troca de recursos por ouro.' },
  ferraria: { n: 'Ferraria',  e: '⚒️', w: 2, h: 2, lv: 6, cost: { madeira: 140, pedra: 80, ferro: 40 }, t: 180, max: () => 1,
              d: 'Pesquisa ferramentas que deixam os aldeões mais eficientes.' },
  torre:    { n: 'Torre de Vigia', e: '🗼', w: 2, h: 2, lv: 8, cost: { madeira: 200, pedra: 160 }, t: 240, max: c => Math.floor(c / 2), deco: 5,
              d: 'Imponente! Dá muita beleza à vila.' },
  coreto:   { n: 'Coreto do Amor', e: '💕', w: 2, h: 2, lv: 1, cost: { madeira: 100, pedra: 50 }, t: 60, max: () => 1, deco: 3,
              d: 'Monumento do casal. Cresce com o Projeto do Casal 💑 (escolha seu par em Amigos).' },
  estatua:  { n: 'Estátua',   e: '🗿', w: 2, h: 2, lv: 10, cost: { pedra: 250, ouro: 120 }, t: 300, max: c => Math.floor(c / 3), deco: 10,
              d: 'Uma homenagem aos fundadores. Muita beleza.' },
  apiario:  { n: 'Apiário',   e: '🐝', w: 1, h: 1, lv: 3, cost: { madeira: 60, comida: 40 }, t: 45, max: c => 1 + Math.floor(c / 2),
              d: 'Colmeias: o mel vira ouro sozinho, até com o jogo fechado. Rende mais na primavera e quase nada no inverno.' },
  lago:     { n: 'Lago de Pesca', e: '🎣', w: 3, h: 2, lv: 3, cost: { madeira: 100, pedra: 40 }, t: 90, max: c => 1 + Math.floor(c / 3),
              d: 'Peixe fresco: comida sozinha, até com o jogo fechado. No inverno o lago congela e pesca menos.' },
  padaria:  { n: 'Padaria',   e: '🥖', w: 2, h: 2, lv: 4, cost: { madeira: 150, pedra: 60, comida: 50 }, t: 120, max: c => 1 + Math.floor(c / 4),
              d: 'Pão quentinho: faz comida sozinha e deixa os aldeões mais satisfeitos.' },
  taverna:  { n: 'Taverna',   e: '🍺', w: 3, h: 2, lv: 5, cost: { madeira: 220, pedra: 80, ouro: 40 }, t: 200, max: () => 1,
              d: 'Música e conversa no fim do dia. Deixa todo mundo mais feliz.' },
  capela:   { n: 'Capela',    e: '⛪', w: 2, h: 2, lv: 6, cost: { madeira: 120, pedra: 220, ouro: 60 }, t: 240, max: () => 1, deco: 4,
              d: 'Sinos tocando ao longe: dá beleza e paz, e a vila fica mais feliz.' },
  escola:   { n: 'Escola',    e: '📚', w: 2, h: 2, lv: 7, cost: { madeira: 200, pedra: 150, ouro: 80 }, t: 260, max: () => 1,
              d: 'Os aldeões aprendem coisas novas: toda XP que vocês ganham aumenta.' },
};

// Pesquisas da Ferraria (níveis infinitos)
const TECHS = {
  machado:  { n: 'Machado Afiado',    e: '🪓', d: '+10% de madeira' },
  foice:    { n: 'Foice e Cestos',    e: '🧺', d: '+10% de comida' },
  picareta: { n: 'Picareta de Ferro', e: '⛏️', d: '+10% de pedra, ferro e ouro' },
  mochila:  { n: 'Mochila Grande',    e: '🎒', d: '+3 de carga por viagem' },
  botas:    { n: 'Botas de Couro',    e: '🥾', d: '+8% de velocidade andando' },
};
const TECH_FOR = { madeira: 'machado', comida: 'foice', pedra: 'picareta', ferro: 'picareta', ouro: 'picareta' };

const VILLAGE_TITLES = [
  [1, 'Acampamento'], [6, 'Sítio'], [15, 'Vilarejo'], [30, 'Vila'], [55, 'Vila Próspera'],
  [90, 'Cidadezinha'], [140, 'Cidade Rural'], [210, 'Capital do Campo'], [320, 'Joia do Vale'], [500, 'Lenda do Vale'],
];

const CUSTOMERS = ['👵 Dona Cida', '👴 Seu Zé', '🧒 Lucas', '👧 Aninha', '👩‍🍳 Chef Marta', '🧔 Tonhão', '👩 Dona Lurdes',
  '👨‍🦳 Seu Juca', '🧑‍🎨 Bia', '🐻 Urso Pardo', '🦊 Raposa Rosa', '🐰 Coelho Tico', '🧙 Mago Benê', '🤴 Príncipe Dudu', '🧑‍🏫 Prof. Lia'];

const VNAMES = ['Ana', 'Beto', 'Caio', 'Duda', 'Edu', 'Fafá', 'Gui', 'Helô', 'Iara', 'Juca', 'Kiko', 'Lia', 'Malu', 'Nico', 'Olga',
  'Pipo', 'Quel', 'Rafa', 'Sol', 'Tati', 'Uli', 'Vivi', 'Wil', 'Xandi', 'Yara', 'Zeca', 'Bia', 'Dani', 'Lulu', 'Tito', 'Nina', 'Teo'];

const ACHIEVEMENTS = [
  { id: 'madeira', n: 'Lenhador Lendário', e: '🪓', d: 'Junte madeira' },
  { id: 'comida',  n: 'Mesa Farta',        e: '🍖', d: 'Junte comida' },
  { id: 'minerio', n: 'Coração de Pedra',  e: '⛏️', d: 'Junte pedra, ferro e ouro' },
  { id: 'builds',  n: 'Mestre de Obras',   e: '🔨', d: 'Construa ou melhore' },
  { id: 'orders',  n: 'Querido da Região', e: '📋', d: 'Entregue pedidos' },
  { id: 'trained', n: 'Vila Cheia',        e: '👥', d: 'Treine aldeões' },
  { id: 'pets',    n: 'Melhor Amigo',      e: '🐕', d: 'Faça carinho no Caramelo' },
  { id: 'days',    n: 'Freguês Fiel',      e: '📅', d: 'Resgate o presente diário' },
];
const ACH_TIERS = [10, 50, 150, 400, 1000, 2500, 6000, 15000, 40000, 100000];
const ACH_SCALE = { madeira: 20, comida: 20, minerio: 20 }; // recursos contam em quantidades maiores

const DAILY = [
  { comida: 100, madeira: 100 }, { pedra: 80, ouro: 30 }, { amp: 1 }, { madeira: 250, comida: 150 },
  { ferro: 60, ouro: 60 }, { amp: 2, festa: 1 }, { ouro: 150, amp: 3, festa: 1 },
];

const AVATARS = ['👩‍🌾', '🧑‍🌾', '👨‍🌾', '👸', '🤴', '🐰', '🦊', '🐻', '🐱', '🐸'];

const TIPS = [
  'Arraste para mover o mapa e use dois dedos (ou a rodinha) para dar zoom.',
  'Toque numa construção para ver detalhes e melhorar.',
  'Em 👥 Aldeões você escolhe quantos trabalham em cada recurso.',
  'Construa Serraria, Moinho e Mineração perto dos recursos: os aldeões andam menos!',
  'Faça Casas para ter mais aldeões e treine-os no Centro da Vila.',
  'Em 🗺️ Expandir você ganha mais terra, com novas florestas e minas de ouro.',
  'A ⏳ Ampulheta adianta 30 minutos. A 🎉 Festa deixa todos 2× mais rápidos por 15 minutos.',
  'O Caramelo 🐕 passeia pela vila. Toque nele a cada 2 horas para ganhar um presente.',
  'Visitantes aparecem de vez em quando: toque neles! O mercador traz ofertas e a fada traz presentes 🧚',
  'Às vezes os aldeões acham baús 🎁 escondidos ao coletar recursos.',
  'Em 💑 Casal vocês juntam pontos de amor e mandam presentes um para o outro.',
  'Nada estraga e ninguém tem pressa aqui. Jogue no seu ritmo 🌤️',
];
