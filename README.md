# 🌻 Vale do Sossego

Um jogo de construir vila, com visão de cima, para jogar a dois no seu ritmo. Você vê os aldeões andando pelo mapa, cortando árvores, colhendo frutas, minerando e levando tudo para as construções. As obras sobem por etapas, com andaimes e construtor martelando. Nada estraga, ninguém tem pressa e não existe "fim".

Roda no navegador (PC, Android e iPhone) e pode ser **instalado como app** (PWA). É só HTML, CSS e JavaScript, sem servidor, então dá para hospedar de graça no **GitHub Pages**.

## Como jogar

- **Mapa:** arraste para mover. Use dois dedos, a rodinha do mouse ou `+`/`-` para dar zoom. No PC, as setas e WASD também movem.
- **Toque numa construção** para ver detalhes, melhorar ou mover. **Toque num recurso** (árvore, arbusto, rocha, ferro, ouro) para mandar aldeões trabalharem nele. **Toque num aldeão** para ver o que ele está fazendo, e **no Caramelo 🐕** para ganhar um presente (a cada 2h).
- **🔨 Construir:** escolha a construção e posicione onde quiser. Toque ou arraste no mapa: verde pode, vermelho não pode. Depois toque em ✔ Confirmar.
- **👥 Aldeões:** quantos trabalham em cada recurso. Os livres passeiam pela praça.
- **📋 Pedidos:** clientes pedem recursos e pagam com ouro, XP e bônus.
- **📜 Missões:** desafio da semana, missão da história e as 3 missões do dia.
- **🧭 Expedição** (botão no canto do mapa, a partir do nível 3): mande aldeões explorar.
- **😊 / 👍 no topo:** felicidade e satisfação da vila. Toque para ver o que ajuda e o que atrapalha.
- **💑 Casal:** Projeto do Casal, Coreto do Amor e presentes com cartinha.
- **🗺️ Expandir:** compra mais terra, com novas florestas, rochas e minas de ouro.

### 🎨 Dois estilos de gráfico
- **🖼️ Detalhado:** o visual suave de sempre.
- **👾 Pixel art:** arte própria desenhada pixel a pixel, no estilo dos jogos de fazenda em pixel: grama com tufos e flores, caminhos de terra ligando as casas à praça, praça de pedra, árvores com folhagem sombreada, casas com telhas, tijolos, janelas e floreiras, aldeões e bichos animados, neve nos telhados no inverno, janelas acesas e vaga-lumes à noite, borboletas de dia. A interface fica quadradinha.
- Escolha na tela inicial ou em ⚙️ Opções → Gráficos. Dá para trocar quando quiser, sem perder nada. A escolha vale para o aparelho, então cada um de vocês pode usar o seu estilo.

### Mecânicas
- **Recursos no mapa:** 🍖 comida (arbustos e plantações), 🪵 madeira (árvores), 🪨 pedra, 🔩 ferro e 🪙 ouro (rochas e veios). Os recursos acabam e voltam a crescer depois de um tempo.
- **Logística:** os aldeões levam o que coletam até o depósito mais próximo (Centro, Serraria, Moinho, Mineração). Construir depósitos perto dos recursos deixa tudo mais rápido.
- **17 tipos de construção**, todas com níveis infinitos. O visual muda com o nível: tábuas → base de pedra → enxaimel com floreiras → telhado azul com detalhes dourados. Telhados de telha, chaminés, lampiões e janelas que acendem à noite.
- **Obras com tempo real**, crescendo aos poucos. Centro da Vila: nível 2 ≈ 24 min, nível 5 ≈ 2h30, nível 10 ≈ 10h, nível 20 ≈ 40h. Cada casa, plantação etc. a mais custa mais que a anterior. O número de obras ao mesmo tempo é limitado pelos construtores.
- **População:** Casas aumentam o limite e o Centro da Vila treina novos aldeões.
- **Ferraria:** pesquisas infinitas (machado, foice, picareta, mochila, botas).
- **Curral:** ovelhas, vacas e galinhas andando, produzindo comida sozinhas.
- **Beleza:** jardins, poços, torres e estátuas deixam os aldeões mais rápidos.
- **XP e nível do jogador** sem limite. **Nível da vila** (soma das construções) com títulos, de Acampamento até Lenda do Vale.
- **Acelerar:** ⏳ Ampulheta (−30 min numa obra, treino ou pesquisa) e 🎉 Festa (todos 2× mais rápidos por 15 min).
- **Progresso offline:** os aldeões continuam trabalhando com o jogo fechado (até 10h, rendendo menos do que jogando e respeitando o limite do depósito). Ao voltar aparece um resumo.
- **Dia e noite** conforme o horário real, com janelas acesas à noite.
- **Presente diário** (sequência de 7 dias) e **conquistas infinitas**.
- **📜 Missões com história:** 18 missões dos moradores (Prefeito Benê, Dona Cida, Chef Marta...) guiam o começo. Depois aparecem missões novas sem fim. O cartão fica no canto do mapa.
- **🏆 Desafio da semana:** cada semana tem um tema (colheita, construtores, lenha, comércio, minas, aventura) com medalhas 🥉🥈🥇. A medalha de ouro dá um troféu. Tem **placar com seu par e os amigos**: vejam quem vai mais longe na semana!
- **🧭 Expedições:** mande 2 a 6 aldeões livres para o Bosque (1h), a Serra (4h), o Rio Dourado (8h) ou as Terras Distantes (12h). Eles somem do mapa e voltam com tesouros, mesmo com o jogo fechado.
- **🏺 Relíquias:** 12 itens raros achados nas expedições. Cada um dá um bônus para sempre. Complete a coleção!
- **☀️ Missões do dia:** 3 missões novas por dia (juntar recursos, entregar pedidos, treinar, ajudar visitantes, carinho no Caramelo...). Completar as 3 dá 🎉 + ⏳ de bônus.
- **😊 Felicidade e 👍 Satisfação:** a satisfação vem das necessidades (comida guardada, casas com espaço, poço, ferramentas, folga, lareira no inverno). A felicidade vem da alegria (beleza, festas, eventos, gatinhos, Caramelo, Coreto, clima). Juntas mudam a coleta de −15% a +15%. Com a vila bem feliz, **famílias novas se mudam** sozinhas de vez em quando.
- **✋ Mover recursos:** toque em qualquer recurso dentro das suas terras (árvore, arbusto, rochas, veio de ferro ou de ouro) e em **✋ Mover**. Ele vai para onde você quiser, sem custo, com o mesmo jeitinho e com o que ainda sobrava para coletar.
- **🌸 Decoração:** em Construir → **Decoração** há mais de 50 enfeites: árvores de vários tipos e cores (com frutas, com flores, palmeiras, pinheiros, salgueiro, ipês), canteiros de flores, bancos, postes, bica d'água, fonte, chafariz grande, laguinho de patos, cercas e caminhos que se emendam sozinhos, bandeirinhas e muito mais. Ficam prontos na hora, dá para colocar vários seguidos, mover, virar ou guardar (volta metade do custo).
- **🌊 Rios e água** (Decoração → Rios e água): riacho que se emenda sozinho (desenhe o rio do jeito que quiser), pontes de madeira e de pedra que entram no meio do rio, cachoeira, taboas e juncos e píer com barquinho. O riacho conta como água fresca.
- **🏛️ Praça** (Decoração → Praça): piso da praça, canteiro redondo, relógio que mostra a hora de verdade, mastro com bandeira, pombinhos, carrinhos de pipoca e de sorvete, barraca de feira, banca de jornal, mesa de xadrez e palquinho com músicos.
- **🏗️ Mais construções:** 💧 Moinho d'água (a roda gira e faz comida sozinho), 🐴 Estábulo (aldeões até 30% mais rápidos), 🏛️ Prefeitura (+1 construtor, +2 no nível 5) e 🎭 Teatro (muita felicidade).
- **🖌️ Pincel de construção:** ao colocar um enfeite, toque em 🖌️ e arraste o dedo para pintar riacho, caminho, cerca ou piso de uma vez; 🧽 apaga arrastando (o que acabou de pintar volta inteiro). Em cada construção tem 🔁 "construir outro igual".
- **🪑 Aldeões usando a vila:** quem está de folga senta nos bancos, joga xadrez, faz fila na pipoca e no sorvete, lê jornal, pesca no píer, olha as fontes, dá milho aos pombos e, à noite, dança no palquinho e no coreto.
- **🥕 Horta com sementes:** escolha alface, cenoura, milho, tomate, morango, abóbora ou girassol; cada uma tem seu tempo e sua estação (fora dela cresce na metade da velocidade). A plantação aparece crescendo no mapa; toque para colher.
- **🍳 Cozinha e receitas:** a padaria e a taverna transformam o que vem da horta, das frutas e da pescaria em pão, bolo, torta, geleia, suco, salada, sopa, pamonha, peixe assado e pipoca. Sirva para a vila (bônus por um tempo) ou dê de presente para um aldeão (amizade). Tudo fica na 🧺 Despensa.
- **🧺 Feira de sábado:** barraquinhas na praça com ofertas especiais (adubo mágico, ingredientes, roupas, recursos baratos) e mais visitantes.
- **🎃 Festa da colheita:** dos dias 20 a 22 de todo mês a horta rende 50% a mais, e tem o concurso da maior abóbora.
- **🦆 Patos e peixes:** patinhos (às vezes com filhotes) nadam no riacho e nos lagos, peixes pulam de vez em quando, e na chuva o rio enche.
- **👒 Roupas e chapéus:** 12 chapéus e 12 camisas para vestir os aldeões e um chapéu para o seu retrato. Ganhe em missões, minijogos, na feira, no concurso e a cada 3 níveis.
- **🧭 Regiões novas ao expandir:** 🏖️ praia a leste (coqueiros, conchinhas que dão ouro e o mar), ⛰️ montanha ao norte (pedra, ferro, ouro e pinheiros), 🐸 pântano ao sul (poças e cogumelos) e 🌲 bosque fundo a oeste.
- **📔 Diário da vila:** linha do tempo dos momentos marcantes (primeira de cada construção, níveis, terras, casamentos, bebês, bichinhos, festas, regiões, colheitas, receitas), com uma foto automática da vila em cada um. Fica no 📖 Álbum.
- **📱 Tela mais limpa:** a barra de cima tem só duas linhas (estação, clima e o nome da vila foram para a faixa que desliza), e os botões da esquerda ficam recolhidos só com o ícone; toque em ▶ para ver com o nome e em ◀ para recolher de novo.
- **⚡ Mais leve:** árvores e pedras viram figurinhas prontas (o vento continua balançando), o chão é guardado aos pedaços conforme aparece na tela e os minijogos só são baixados quando você abre o cantinho dos jogos.
- **🐔 Fazenda:** galinheiro, curral e aprisco com galinhas, vacas e ovelhas. Ovos, leite e lã viram omelete, queijo, pudim, bolo de fubá, canjica, panqueca e roupas de tricô.
- **👶 Vida na vila:** crianças vão à escola de manhã e, quando crescem, seguem a profissão dos pais. Os aldeões fazem aniversário (o prato favorito no dia vale corações em dobro), pedem favores uns para os outros e bichinhos perdidos aparecem para adoção.
- **🎉 Festas brasileiras:** bloquinho de Carnaval com confete, caça aos ovos de Páscoa, Dia das Crianças e quadrilha em volta da fogueira na festa junina.
- **⛈️ Clima raro:** neblina de manhã e tempestades com raios que quebram cercas (é só consertar).
- **⛵ Barco e ilha:** o cais na praia manda o barco pescar em alto-mar ou visitar a ilha dos tesouros.
- **⛏️ Caverna:** na montanha, explore com a tocha, ache cristais e desça cada vez mais fundo.
- **🗺️ Mapa do tesouro:** junte os 4 pedaços (caverna, ilha, conchas, pescaria) e cave no X.
- **📖 Coleções novas:** insetos com rede de borboleta, conchas da praia, cristais, peixes do mar e receitas. O 🏛️ museu expõe tudo e cobra ingresso.
- **🌸 Vila mais bonita do mês:** do dia 25 em diante os jurados dão nota e prêmios, com dicas do que melhorar.
- **🛋️ Casas por dentro:** cama, mesa, tapete, quadro, planta e luz. Casa aconchegante deixa os moradores mais satisfeitos.
- **🌼 Para pintar e enfeitar:** flores do campo, papoulas, grama alta, trevos e placas com nome que os aldeões comentam.
- **🎞️ Modo foto:** esconde os botões, escolhe hora, clima e filtro e salva a imagem.
- **📁 Backup automático:** no computador o jogo salva sozinho num arquivo que você escolhe; nos outros aparelhos ele lembra toda semana.
- **💞 Laço do casal:** conexão direta entre as duas vilas, sem servidor do jogo (WebRTC com PeerJS). Quem cria o laço vira o anfitrião com um endereço fixo; o outro digita o código uma vez e, dali em diante, os dois se conectam sozinhos sempre que abrem o jogo. Pontos de amor, beijos, bilhetes e presentes chegam na hora, e o que for mandado com o outro fora fica guardado até ele voltar.
- **🔤 Conforto:** tamanho do texto ajustável, 🔋 economia de bateria, ❓ ajuda rápida e uma dica na primeira vez que abre cada tela (tudo em ⚙️ Opções).
- **🎨 Personalizar construções:** toque numa construção e em **🎨 Personalizar** para escolher a cor do telhado e das paredes, usar o visual de um nível mais baixo ou virar para o outro lado. É grátis e os amigos veem igual.
- **🌦️ Clima:** sol, nublado, garoa, chuva, neblina, vento e neve (no inverno), mudando a cada 25 minutos. O clima é igual para o casal e mexe no jogo: chuva rende mais comida, vento ajuda a lenha, neblina esconde mais baús. Depois da chuva pode sair **arco-íris 🌈**. Toque no clima no topo para ver a previsão.
- **🌠 Estrelas cadentes:** à noite passam estrelas. Toque nelas para fazer um pedido e ganhar um presente (até 5 por noite). Em datas especiais e no Ano Novo tem **🎆 fogos**.
- **🍎 Frutas no pé:** macieiras, laranjeiras, coqueiros e outras árvores com fruta amadurecem com o tempo. Toque na árvore madura (aparece um 🧺) para colher. Mais devagar no inverno, mais rápido no outono.
- **🗺️ Caça ao tesouro do dia** (a partir do nível 2): um mapa com uma pista diz onde está o tesouro enterrado. Toque no chão para cavar; o jogo diz se está quente 🔥 ou frio ❄️. Achar em até 3 buracos dá prêmio em dobro.
- **🎣 Pescaria:** no Lago de Pesca, toque em 🎣 Pescar. Espere morder, puxe na hora certa e acerte a marquinha no verde. São 15 achados (peixes comuns a lendários, bota velha, garrafa com bilhete...), diferentes em cada estação e de noite. Com chuva e com o lago mais alto, saem mais peixes raros. Iscas voltam sozinhas.
- **🎪 Cantinho dos jogos** (botão no canto do mapa): junta a caça ao tesouro, a pescaria e 6 minijogos: 🃏 **Jogo da memória**, 🐛 **Espanta-pragas** (toque nas pragas, não nas abelhas), 🧺 **Chuva de frutas** (pegue com o cesto, fuja das pedras), 🪨 **Pedrinhas no lago** (força e ângulo certos para quicar), 🔔 **Sinos da capela** (repita a musiquinha) e 🐑 **Pastor de ovelhas**. Cada jogo dá prêmio 3 vezes por dia, maior quanto melhor você for, e guarda seu recorde com medalhas 🥉🥈🥇.
- **🐾 Bichinhos de estimação:** adote coelho, pato, porquinho, tartaruga, raposa, papagaio e cachorrinho (em 👥 Aldeões → 🐾 Bichinhos). Dê nome, escolha qual aldeão cada um segue e faça carinho de hora em hora. Eles deixam a vila mais feliz.
- **🧑‍🤝‍🧑 Aldeões com personalidade:** toque num aldeão para ver o jeito, do que gosta e do que não gosta (flores, chuva, frio, música, doces...), o humor e a amizade com você. Eles fazem **pedidos 💬** (recursos, um enfeite, um peixe, uma fruta...) que dão amizade e alegria. Com amizade, dois aldeões se apaixonam: faça o **casamento 💍** (festa na vila) e depois chega **bebê 👶**, que cresce em um dia e vira aldeão.
- **📖 Álbum de figurinhas:** peixes, frutas, bichinhos, clima, visitantes e festas. Cada página completa dá um prêmio.
- **🎁 Enfeites de época:** árvore de Natal, presentes, trenó, fogueira e balão juninos, coração e balões do amor, iglu no inverno, casinha de passarinho na primavera, folhas e abóbora no outono, guarda-sol no verão. Só aparecem para colocar na época certa, mas ficam na vila para sempre.
- **💌 Recadinhos e datas especiais:** em 💑 Casal escreva um recadinho. Quando seu par abrir o link da sua vila, ele aparece na tela dele(a). Guarde também as datas de vocês (primeiro encontro, casamento...): no dia tem festa, fogos à noite e presente.
- **📷 Foto da vila:** o botão 📷 no topo tira uma foto bonita (sem as plaquinhas), com moldura, nome da vila e data, pronta para mandar.
- **↶ Desfazer:** errou? Logo depois de colocar, guardar, mover ou personalizar algo aparece o botão Desfazer por 30 segundos.
- **🔍 Zoom:** botões ＋/－ no canto e toque duplo no chão para aproximar.
- **🔊 Sons e música:** música calminha que muda à noite e no inverno, passarinhos de dia, grilos à noite, chuva e vento conforme o clima, e efeitos nos toques. Tudo feito pelo próprio jogo, sem arquivos de som. Ajuste o volume em ⚙️ Opções.
- **🔔 Avisos:** em ⚙️ Opções ligue os avisos para saber quando obras, pesquisas, expedições e frutas ficarem prontas. Funciona enquanto o app continua aberto em segundo plano; com o app fechado de vez, o aparelho não avisa.
- **📱 iPhone, links e saves:** no iPhone os links sempre abrem no Safari, que guarda um jogo separado do app da tela inicial. Por isso o Safari mostra um aviso com **Copiar link**, e no app é só tocar em **👥 Amigos → 📋 Colar link**. Para levar a vila de um lugar para o outro: ⚙️ Opções → **Copiar backup** e, no outro, **Colar e restaurar** (também dá direto na tela de início).
- **🏗️ Construções extras:** 🐝 Apiário (o mel vira ouro sozinho, muda com a estação), 🎣 Lago de Pesca (comida sozinha, metade no inverno), 🥖 Padaria (comida sozinha e mais satisfação), 🍺 Taverna (mais felicidade), ⛪ Capela (beleza e felicidade) e 📚 Escola (+5% de XP por nível, até +60%).
- **🥣 Comida:** os aldeões comem um pouquinho (0,4 🍖 por minuto cada, 50% a mais no inverno). Se a comida acabar, ninguém morre: só ficam com fome e tristes até você repor.
- **Visitantes surpresa:** a cada poucos minutos chega alguém. Toque nele! 🧳 Mercador (ofertas especiais), 🎻 Bardo (festa grátis), 🧙 Viajante (troca comida por ouro), 🐱 Gatinho (adote e ele passa a morar na vila), 🧚 Fada (rara, dá ampulhetas).
- **Baús 🎁:** às vezes um aldeão acha um baú ao esgotar um recurso. Toque para abrir.
- **Estações do ano** (calendário do Brasil) mudam o visual e a coleta:
  - ☀️ Verão: madeira +15%, comida +5%, pedra −15%.
  - 🍂 Outono: comida +25% (colheita), ouro −15%.
  - ❄️ Inverno: comida −35% (neve nas plantações), madeira −15%, ferro +15%, pedra +10%. Aldeões andam mais devagar e comem mais.
  - 🌸 Primavera: comida e madeira +10%, ferro −15% (lama nas minas).
  - Toque na estação no topo para ver os efeitos atuais.
- **Eventos com presente:** 🎄 Natal (15/12 a 6/1), 🌽 Festa Junina (junho e começo de julho, com fogueira e bandeirinhas), 💘 Dia dos Namorados (12/6) e 💕 **aniversário de namoro** (escolha a data em ⚙️ Opções). Cada evento dá um presente por ano.
- **💑 Projeto do Casal:** escolham um ao outro como par (🤍 em 👥 Amigos). Doem recursos para juntar pontos de amor. Os pontos dos dois somam (os do par chegam quando ele/ela manda o link da vila de novo). Cada estágio dá recompensas e faz o **Coreto do Amor** crescer, com luzinhas e corações.
- **💌 Presentes:** mande recursos com uma cartinha. O presente vira um link, e quem abrir recebe uma vez só.
- **Amigos:** compartilhe o link da sua vila. Quem abrir **visita sua vila de verdade**, no mapa, com os aldeões andando, e pode "ajudar" uma vez por dia (ganha um presentinho). É um retrato do momento do link: mande de novo para mostrar novidades.

### Salvamento
- **Salva sozinho** a cada 5 segundos e quando o app vai para segundo plano (`localStorage` do aparelho). Um pontinho verde pisca no canto quando salva.
- Saves, backups e links estragados ou mexidos são limpos ao carregar, para não quebrar o jogo.
- **Backup:** ⚙️ → *Baixar backup* ou *Copiar backup*. Serve para trocar de aparelho ou de navegador.
- ⚠️ **iPhone:** o Safari pode apagar dados de sites que ficam muitos dias sem uso. **Instale na tela inicial** (Compartilhar → *Adicionar à Tela de Início*) e faça backup de vez em quando.

## Publicar no GitHub Pages (grátis)

1. Crie um repositório no GitHub chamado `ValeDoSossego` (pode ser público).
2. Nesta pasta, rode:
   ```powershell
   git init
   git add .
   git commit -m "Vale do Sossego"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/ValeDoSossego.git
   git push -u origin main
   ```
3. No GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `(root)`** → Save.
4. Em 1 ou 2 minutos o jogo fica em `https://SEU_USUARIO.github.io/ValeDoSossego/`.
5. No celular, abra esse link e instale:
   - **Android (Chrome):** menu ⋮ → *Instalar app* / *Adicionar à tela inicial*.
   - **iPhone (Safari):** Compartilhar → *Adicionar à Tela de Início*.
   - **PC (Chrome/Edge):** ícone de instalar na barra de endereço.

> Ao publicar uma atualização, mude `CACHE = 'sossego-v21'` em `sw.js` para `v22`, `v23`... Assim os aparelhos percebem a versão nova: ao abrir ou voltar para o app, ele salva a vila e recarrega sozinho (no meio do jogo, espera você ficar uns segundos parado).

## Rodar localmente

```powershell
python -m http.server 8765
```
Depois abra http://localhost:8765

## Estrutura

```
index.html            página principal
style.css             visual
js/data.js            recursos, construções, pesquisas, conquistas (ajuste o balanceamento aqui)
js/world.js           mapa, estado, economia e salvamento
js/sim.js             aldeões, animais, cachorro e partículas
js/extras.js          visitantes, baús, estações, eventos, missões, humor, expedições, desafio da semana, casal e presentes
tools/bot.js          robô de calibragem da dificuldade (não vai para o jogo)
js/render.js          desenho do mapa no canvas (modo detalhado)
js/pixel.js           desenho do mapa no modo pixel art
js/deco.js            decorações e personalização das construções
js/vida.js            clima, frutas, tesouro, pescaria, bichinhos, aldeões, álbum, enfeites de época, recadinhos, desfazer
js/vidadraw.js        desenho do clima, bichinhos e enfeites de época (nos dois modos)
js/som.js             música e sons (WebAudio, sem arquivos)
js/vidaui.js          telas da pescaria, bichinhos, aldeões, álbum, tesouro, foto, zoom e avisos
js/jogos.js           cantinho dos jogos e os minijogos
js/praca.js           rios, coisas da praça e as construções moinho d'água, estábulo, prefeitura e teatro
js/regioes.js         regiões novas ao expandir (praia, montanha, pântano, bosque)
js/horta.js           horta, cozinha, feira de sábado, festa da colheita e patos
js/mais.js            pincel, aldeões usando a vila, roupas, diário, texto, bateria e ajuda
js/fazenda.js         animais da fazenda, crianças, aniversários, favores, festas e clima raro
js/explorar.js        barco, caverna, mapa do tesouro, coleções, museu, vila bonita, casas e placas
js/ferramentas.js     modo foto, backup automático e avisos novos
js/casal.js           laço do casal: conexão direta e permanente entre as duas vilas
js/ui.js              painéis, controles de toque/mouse e loop do jogo
sw.js                 service worker (funciona offline)
manifest.webmanifest  dados de instalação do app
icons/                ícones
```

## Dificuldade

O ritmo foi calibrado com um robô que joga sozinho e acelera o tempo ([tools/bot.js](tools/bot.js)). Jogando 2 vezes por dia, 30 minutos cada:

| Tempo | Nível | Centro da Vila | Aldeões |
|---|---|---|---|
| 1ª hora | 4 | 3 | ~20 |
| 1 semana | ~12 | 7 | ~55 |
| 1 mês | ~25 | 13 | ~160 |

Para rodar o robô: abra o jogo, aperte F12 e cole no console:
```js
eval(await (await fetch('tools/bot.js')).text()); await botRun({ hours: 0.5, sessions: 14, offlineHours: 11.5 })
```
⚠️ Ele apaga o save do navegador onde rodar. Use em outro navegador ou faça backup antes.

Os números ficam em `js/data.js` e no começo de `js/world.js` (`needXP`, `bldCost`, `bldTime`, `trainTime`, `ORDER_WAIT`, limites da lojinha).

## Ideias para depois
- Vila de amigos **ao vivo** (sem precisar mandar link de novo) usando o Firebase gratuito (plano Spark).
- Caminhos/estradas entre construções e desvio de obstáculos para os aldeões.
