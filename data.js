/* ============================================================================
   AS SOMBRAS DO SEGUNDO CREPÚSCULO — dados da campanha
   ----------------------------------------------------------------------------
   Este arquivo guarda SÓ os dados (textos, sessões, facções, cenas).
   A lógica do jogo fica em game.js. Para adicionar a Sessão 2 (e as outras):
   1. Copie o bloco de cenas da Sessão 1 em CENAS e adapte os textos.
   2. Ligue a última cena da sessão anterior à primeira cena nova (campo "vai").
   3. Marque a sessão como jogavel: true em ARCOS.
   4. Se gravar narração nova, adicione o áudio em audio.js e cite o id
      no campo "audio" da cena.
   Tudo em português, sem acento nos ids (só nos textos que aparecem na tela).
   ============================================================================ */

window.DADOS = {

  titulo: "As Sombras do Segundo Crepúsculo",
  subtitulo: "Uma campanha na Terra-média · níveis 1–12 · 15 sessões",

  /* ---- Os 4 arcos e as 15 sessões (do Guia do Mestre) ---- */
  arcos: [
    { nome: "Arco I — O despertar das sombras", niveis: "níveis 1–4",
      objetivo: "Apresentar o mistério, reunir os heróis e revelar a existência dos três selos.",
      sessoes: [
        { n: 1, nome: "O mensageiro que não lembrava", local: "Valfenda", jogavel: true },
        { n: 2, nome: "A estrada das pedras mudas", local: "Estrada para Eregion", jogavel: false },
        { n: 3, nome: "As oficinas de Eregion", local: "Ruínas de Eregion", jogavel: false },
        { n: 4, nome: "A primeira escolha", local: "Eregion", jogavel: false }
      ] },
    { nome: "Arco II — A guerra das antigas alianças", niveis: "níveis 5–7",
      objetivo: "Levar os heróis a Moria, aprofundar as alianças e descobrir por que o Coração foi dividido.",
      sessoes: [
        { n: 5, nome: "O portão sob a montanha", local: "Portões de Moria", jogavel: false },
        { n: 6, nome: "O salão das vozes", local: "Moria", jogavel: false },
        { n: 7, nome: "O juramento de pedra", local: "Câmara do segundo selo", jogavel: false },
        { n: 8, nome: "A noite sem estrelas", local: "Moria", jogavel: false }
      ] },
    { nome: "Arco III — O segredo além das montanhas", niveis: "níveis 8–10",
      objetivo: "Obter o terceiro selo, compreender a fraqueza do Eco e decidir quem deve conhecer a verdade.",
      sessoes: [
        { n: 9, nome: "A floresta que recorda", local: "Lothlórien", jogavel: false },
        { n: 10, nome: "O terceiro selo", local: "Torre de observação esquecida", jogavel: false },
        { n: 11, nome: "A verdade de Ilyra", local: "Esconderijo do Círculo do Véu", jogavel: false },
        { n: 12, nome: "O caminho para a Fenda", local: "Ruínas das Montanhas Sombrias", jogavel: false }
      ] },
    { nome: "Arco IV — O último crepúsculo", niveis: "níveis 11–12",
      objetivo: "Decidir o destino do Coração de Namar e enfrentar o Eco de Thûl.",
      sessoes: [
        { n: 13, nome: "A Fenda de Namar", local: "Sob as Montanhas Sombrias", jogavel: false },
        { n: 14, nome: "A última promessa", local: "A Fenda de Namar", jogavel: false },
        { n: 15, nome: "O destino do Coração", local: "A Fenda de Namar", jogavel: false }
      ] }
  ],

  /* ---- Facções: Poder 1–5 e Atitude, como no Guia ---- */
  faccoes: [
    { id: "conselho", nome: "Conselho de Valfenda", poder: 4, atitude: "Neutra",
      objetivo: "Manter o Coração adormecido e evitar uma guerra entre povos." },
    { id: "guardioes", nome: "Guardiões de Khazad", poder: 3, atitude: "Desconfiada",
      objetivo: "Recuperar Moria e impedir que estranhos profanem os salões." },
    { id: "circulo", nome: "Círculo do Véu", poder: 2, atitude: "Oculta",
      objetivo: "Controlar o Coração para impor uma paz sem conflitos." },
    { id: "mercadores", nome: "Companhia dos Mercadores", poder: 3, atitude: "Neutra",
      objetivo: "Garantir rotas e lucrar com a reconstrução." },
    { id: "vigias", nome: "Vigias da Floresta", poder: 3, atitude: "Aliada cautelosa",
      objetivo: "Proteger Lothlórien e impedir que o Eco alcance as raízes antigas." }
  ],

  /* ---- Povos e classes da criação de personagem ---- */
  povos: [
    { id: "homem", nome: "Homem", desc: "Versátil e determinado. +1 em todos os testes de Carisma e Constituição.",
      bonus: { car: 1, con: 1 } },
    { id: "elfo", nome: "Elfo", desc: "Olhos antigos e passo leve. +2 em Destreza, visão no escuro.",
      bonus: { des: 2 } },
    { id: "anao", nome: "Anão", desc: "Filho da pedra. +2 em Constituição, resistente como a montanha.",
      bonus: { con: 2 } },
    { id: "hobbit", nome: "Hobbit", desc: "Pequeno, sortudo e teimoso. +2 em Destreza e sorte nos dados.",
      bonus: { des: 2 } }
  ],

  classes: [
    { id: "guerreiro", nome: "Guerreiro", pv: 12, ca: 16, atributo: "for",
      arma: "Espada longa", dano: [1, 8], desc: "Muralha do grupo. Muita vida, armadura pesada.",
      habilidade: { nome: "Golpe poderoso", desc: "Ataque com +2 de dano neste turno (1 vez por combate).", tipo: "danoExtra", valor: 2 } },
    { id: "patrulheiro", nome: "Patrulheiro", pv: 10, ca: 14, atributo: "des",
      arma: "Arco longo", dano: [1, 8], desc: "Olhos da estrada. Preciso à distância e nas trilhas.",
      habilidade: { nome: "Tiro certeiro", desc: "Ataque com vantagem: rola 2d20 e fica com o maior (1 vez por combate).", tipo: "vantagem" } },
    { id: "mago", nome: "Mago", pv: 7, ca: 12, atributo: "int",
      arma: "Míssil arcano", dano: [1, 10], desc: "Magia antiga e rara. Pouca vida, dano alto.",
      habilidade: { nome: "Chama de Anor", desc: "Explosão de luz: 2d6 de dano em todas as sombras (1 vez por combate).", tipo: "area", dados: [2, 6] } },
    { id: "clerigo", nome: "Clérigo", pv: 9, ca: 15, atributo: "sab",
      arma: "Maça consagrada", dano: [1, 6], desc: "Guardião dos juramentos. Cura e protege o grupo.",
      habilidade: { nome: "Palavra de cura", desc: "Cura 1d8+2 PV de si mesmo ou de um aliado (1 vez por combate).", tipo: "cura", dados: [1, 8], bonus: 2 } }
  ],

  /* Atributos-base por classe (modificadores, estilo D&D 5e simplificado) */
  atributosBase: {
    guerreiro:  { for: 3, des: 1, con: 2, int: 0, sab: 1, car: 1 },
    patrulheiro:{ for: 1, des: 3, con: 1, int: 1, sab: 2, car: 0 },
    mago:       { for: 0, des: 1, con: 0, int: 3, sab: 2, car: 1 },
    clerigo:    { for: 2, des: 0, con: 2, int: 1, sab: 3, car: 2 }
  },

  /* Companheiros fixos do grupo (como na imagem: grupo de 3) */
  companheiros: [
    { id: "maereth", nome: "Maereth", papel: "Escriba élfica", nivel: 1, pv: 8, ca: 13,
      ataque: 4, dano: [1, 6], danoBonus: 2, arma: "Luz arcana", cor: "#7fd4c1", inicial: "M",
      fala: "Os registros não mentem. As pessoas é que esquecem o que escreveram." },
    { id: "barin", nome: "Barin", papel: "Guerreiro anão", nivel: 1, pv: 14, ca: 16,
      ataque: 4, dano: [1, 8], danoBonus: 2, arma: "Machado de guerra", cor: "#e0a458", inicial: "B",
      fala: "Sombra nenhuma passa por mim. Podem anotar." }
  ],

  /* Inimigos da Sessão 1 — sombras errantes (fracas, nível 1) */
  inimigosSessao1: [
    { id: "sombra1", nome: "Sombra errante", nivel: 1, pv: 9, ca: 12, ataque: 3, dano: [1, 6], danoBonus: 0, xp: 50 },
    { id: "sombra2", nome: "Sombra errante", nivel: 1, pv: 9, ca: 12, ataque: 3, dano: [1, 6], danoBonus: 0, xp: 50 },
    { id: "sombra3", nome: "Sombra sussurrante", nivel: 2, pv: 13, ca: 13, ataque: 3, dano: [1, 6], danoBonus: 1, xp: 100 }
  ],

  /* ==========================================================================
     CENAS DA SESSÃO 1 — "O mensageiro que não lembrava"
     Cada cena: id, cenario (valfenda|quarto|biblioteca|salao|patio),
     titulo, audio (id em audio.js, ou null), texto (parágrafos; {nome} vira
     o nome do herói), e escolhas. Cada escolha pode ter:
       custo      -> texto do custo visível mostrado no botão
       teste      -> { atributo, rotulo, cd } rola d20 + modificador
       sucesso / falha -> { texto, vai, efeitos }
       vai        -> próxima cena (sem teste)
       efeitos    -> { marca, faccao: [id, deltaPoder, novaAtitude],
                       eco: +n, aliancas: +n, xp, ouro, item }
     ========================================================================== */
  cenas: {

    chegada: {
      cenario: "valfenda", titulo: "Valfenda, ao entardecer", audio: "chegada",
      texto: [
        "A ponte sobre o Bruinen range sob os seus pés, {nome}. Valfenda se abre entre cachoeiras e pinheiros: a Última Casa Amiga a leste do mar.",
        "Você veio por causa das mensagens — viajantes desaparecidos na estrada de Eregion, pedras antigas que sussurram nomes de quem passa. Elrond recebe você no salão com vinho, pão e uma cautela que não combina com a fama do lugar.",
        "— Abrigo, cura e os arquivos estão à sua disposição — diz ele. — Mas peço discrição. Há quem lucrasse com o pânico, e quem lucrasse ainda mais com o silêncio."
      ],
      escolhas: [
        { texto: "Perguntar direto: o que Elrond está escondendo?",
          custo: "Custo: a confiança dele pode esfriar logo na chegada.",
          teste: { atributo: "car", rotulo: "Persuasão", cd: 13 },
          sucesso: { texto: "Elrond sustenta o seu olhar por um longo momento. — Justo. Há registros que eu mesmo lacrei, porque neles aparece o nome de alguém ainda vivo. Se o que temo estiver certo, você saberá em breve. E preferia que não soubesse.",
            vai: "mensageiro",
            efeitos: { marca: "Elrond admitiu que lacrou registros antigos.", faccao: ["conselho", 0, "Respeitosa"], xp: 25 } },
          falha: { texto: "O rosto de Elrond se fecha como uma porta de pedra. — A hospitalidade de Valfenda não exige interrogatório, {nome}. Coma. Descanse. O resto, o tempo mostra.",
            vai: "mensageiro",
            efeitos: { marca: "Elrond se fechou diante das perguntas do herói.", xp: 10 } } },
        { texto: "Aceitar a hospitalidade e observar em silêncio.",
          custo: "Custo: você perde a chance de pressionar agora — mas ganha olhos atentos.",
          vai: "mensageiro",
          efeitos: { marca: "O herói observou Valfenda em silêncio e notou vigias dobrados na ponte.", xp: 15 } },
        { texto: "Pedir para ver os arquivos ainda esta noite.",
          custo: "Custo: nada de descanso — a noite será longa.",
          vai: "mensageiro",
          efeitos: { marca: "O herói trocou o descanso pela biblioteca de Elrond.", xp: 15 } }
      ]
    },

    mensageiro: {
      cenario: "quarto", titulo: "O mensageiro que não lembrava", audio: "mensageiro",
      texto: [
        "Os sinos da ponte soam fora de hora. Vigias entram carregando um homem ferido, roupas queimadas nas bordas, cheiro de fumaça fria. Ele não lembra de onde veio. Não lembra o próprio nome.",
        "Na mão fechada, ele aperta um fragmento de pedra marcado com três círculos entrelaçados. E repete, sem parar, como quem reza:",
        "— A promessa ainda respira. A promessa ainda respira…"
      ],
      escolhas: [
        { texto: "Examinar o fragmento de pedra de perto.",
          custo: "Custo: a pedra reage ao toque — e algo pode notar você.",
          teste: { atributo: "int", rotulo: "Arcanismo", cd: 12 },
          sucesso: { texto: "A pedra está morna. Os três círculos não são entalhe: são veios naturais de um minério que só existe nas oficinas de Eregion. E, por um instante, você ouve uma forja trabalhando — numa sala vazia, séculos atrás.",
            vai: "interrogatorio",
            efeitos: { marca: "O fragmento veio de Eregion — e guarda sons antigos.", eco: 1, xp: 25 } },
          falha: { texto: "A pedra esfria de repente na sua mão e uma dor fina sobe pelo braço, como uma lembrança que não é sua tentando entrar. Você a devolve depressa. Maereth, a escriba, observa você com preocupação.",
            vai: "interrogatorio",
            efeitos: { marca: "O fragmento reagiu ao toque do herói com uma dor estranha.", eco: 1, xp: 10 } } },
        { texto: "Cuidar dos ferimentos dele primeiro.",
          custo: "Custo: tempo — a trilha de quem o feriu esfria lá fora.",
          vai: "interrogatorio",
          efeitos: { marca: "O mensageiro foi estabilizado pelas mãos do herói.", faccao: ["conselho", 0, "Grata"], xp: 20 } },
        { texto: "Mandar vigias revistarem a ponte e a estrada.",
          custo: "Custo: Valfenda inteira saberá que algo aconteceu.",
          vai: "interrogatorio",
          efeitos: { marca: "Vigias foram dobrados na ponte; boatos começaram em Valfenda.", faccao: ["vigias", 1, null], xp: 15 } }
      ]
    },

    interrogatorio: {
      cenario: "quarto", titulo: "Perguntas na névoa", audio: "interrogatorio",
      texto: [
        "Você se ajoelha ao lado da cama. Os olhos do mensageiro vagam por rostos que não estão na sala. Cada pergunta atravessa uma névoa: ele responde a outra conversa, de outro dia, com outra pessoa.",
        "Em algum lugar dentro dele, uma lembrança verdadeira luta contra algo que a está apagando. O que ele disser agora pode não voltar."
      ],
      escolhas: [
        { texto: "Ouvir o que ele NÃO está dizendo — ler a névoa.",
          custo: "Teste de Intuição: falhar pode fechar a mente dele de vez.",
          teste: { atributo: "sab", rotulo: "Intuição", cd: 12 },
          sucesso: { texto: "Ele não está esquecendo: está sendo editado. As pausas têm forma, como páginas arrancadas. E num lampejo ele agarra o seu pulso: — Não deixe que eles terminem de me apagar. Eregion. Foi em Eregion que a pedra falou.",
            vai: "biblioteca",
            efeitos: { marca: "O mensageiro confirmou: a pedra falou em Eregion. Alguém está apagando a memória dele.", xp: 40 } },
          falha: { texto: "Você pressiona no ponto errado. Os olhos dele se apagam como velas e ele dorme um sono sem sonhos. Maereth murmura: — A névoa venceu desta vez. Mas os arquivos podem falar por ele.",
            vai: "biblioteca",
            efeitos: { marca: "A mente do mensageiro se fechou; a pista terá de vir dos arquivos.", eco: 1, xp: 15 } } },
        { texto: "Falar com calma, como quem conversa com um amigo.",
          custo: "Teste de Persuasão: a calma pode não bastar contra a névoa.",
          teste: { atributo: "car", rotulo: "Persuasão", cd: 11 },
          sucesso: { texto: "A voz baixa funciona. Ele respira, foca — e por um minuto é um homem inteiro: — Eu levava uma carta selada. Não sei para quem. Na estrada das pedras mudas, um marco repetiu uma promessa que eu fiz criança. Depois… depois só a pedra na mão.",
            vai: "biblioteca",
            efeitos: { marca: "O mensageiro levava uma carta selada; um marco de pedra repetiu uma promessa da infância dele.", xp: 40 } },
          falha: { texto: "Ele tenta. Você vê o esforço — e vê a névoa engolir cada frase antes do fim. — A promessa ainda respira — ele repete, e chora sem saber por quê.",
            vai: "biblioteca",
            efeitos: { marca: "A névoa venceu as palavras; restou só a frase repetida.", xp: 15 } } },
        { texto: "Deixá-lo descansar e ir direto aos arquivos.",
          custo: "Custo: ele pode acordar sem lembrar de nada — nem da frase.",
          vai: "biblioteca",
          efeitos: { marca: "O herói poupou o mensageiro e foi aos arquivos.", xp: 20 } }
      ]
    },

    biblioteca: {
      cenario: "biblioteca", titulo: "A biblioteca de Elrond", audio: "biblioteca",
      texto: [
        "Maereth, a escriba élfica, espalha mapas e crônicas sobre a mesa de pedra. Barin, o guerreiro anão de passagem por Valfenda, cruza os braços na porta — anões desconfiam de papel, mas ele ficou.",
        "O símbolo de três círculos aparece nos registros das oficinas de Eregion, onde ferreiros élficos guardavam memórias em pedra. Mas no volume mais antigo, uma página foi arrancada. O corte é recente.",
        "— Eu catalogo este arquivo há duzentos anos — diz Maereth, pálida. — E eu não me lembro de ter visto esta página faltando. Eu deveria me lembrar."
      ],
      escolhas: [
        { texto: "Cruzar os registros: de onde veio o fragmento?",
          custo: "Teste de História: os arquivos de Eregion são um labirinto.",
          teste: { atributo: "int", rotulo: "História", cd: 12 },
          sucesso: { texto: "Três círculos: três povos, três selos. Anões, elfos e homens dividiram um artefato chamado Coração de Namar, que guardava memórias e juramentos. O fragmento é lasca do selo de Eregion. E alguém que conhece estes arquivos arrancou a página que dizia onde ele dormia.",
            vai: "voz",
            efeitos: { marca: "Descoberto: o Coração de Namar foi dividido em três selos. O fragmento é do selo de Eregion.", xp: 50 } },
          falha: { texto: "Horas de poeira e caligrafia antiga. Você confirma o essencial — Eregion, três círculos, algo dividido entre três povos — mas o nome do artefato escapa, como palavra na ponta da língua. Maereth promete continuar ao amanhecer.",
            vai: "voz",
            efeitos: { marca: "O fragmento veio de Eregion; o nome do artefato continua escapando.", xp: 25 } } },
        { texto: "Perguntar a Maereth sobre a lembrança que falta nela.",
          custo: "Custo: tocar numa ferida pode afastar uma aliada.",
          teste: { atributo: "sab", rotulo: "Intuição", cd: 13 },
          sucesso: { texto: "Ela demora a responder. — Há um dia inteiro da minha vida que eu lembro em dobro, com dois finais diferentes. Achei que era cansaço. — Ela olha para o fragmento. — Não é cansaço, {nome}. Algo está mexendo nas nossas lembranças.",
            vai: "voz",
            efeitos: { marca: "Maereth confessou: uma lembrança dela existe em duas versões.", faccao: ["conselho", 0, "Aliada cautelosa"], xp: 50 } },
          falha: { texto: "Maereth se fecha. — Escribas também têm dias ruins. — Ela volta aos mapas, mas as mãos tremem sobre a página arrancada.",
            vai: "voz",
            efeitos: { marca: "Maereth esconde algo sobre a própria memória.", xp: 20 } } },
        { texto: "Pedir a Barin o que os anões sabem dos três círculos.",
          custo: "Custo: anões cobram favores — e lembram de todos.",
          vai: "voz",
          efeitos: { marca: "Barin revelou: os Guardiões de Khazad guardam um dos três selos — e não falam disso com estranhos. Agora ele espera um favor.", faccao: ["guardioes", 0, "Atenta"], xp: 35 } }
      ]
    },

    voz: {
      cenario: "salao", titulo: "As tochas apagam", audio: "voz",
      texto: [
        "As tochas apagam. Todas. Ao mesmo tempo.",
        "No escuro do salão, uma voz que não vem de nenhuma garganta diz o seu nome, {nome}. Devagar. Como quem prova uma palavra guardada por séculos.",
        "Quando a luz volta, o fragmento está quente na mesa. E lá fora, no pátio, as lanternas começam a apagar uma a uma — e algo se move entre as sombras, na direção do quarto do mensageiro."
      ],
      escolhas: [
        { texto: "Armas na mão: segurar o pátio com Maereth e Barin.",
          custo: "Combate: sombras errantes vieram pelo fragmento e pelo mensageiro.",
          vai: "combate",
          efeitos: { marca: "Uma voz sem garganta chamou o herói pelo nome.", xp: 10 } }
      ]
    },

    /* A cena "combate" é especial: game.js abre a tela de combate BG3.
       Vitória -> cena "escolhaFinal". Derrota -> cena "derrota". */
    combate: { especial: "combate", titulo: "Ataque de sombras no pátio", audio: "combate" },

    derrota: {
      cenario: "quarto", titulo: "Você acorda em Valfenda", audio: null,
      texto: [
        "O escuro tem gosto de cinza fria. Você acorda numa cama de Valfenda, com Maereth cochilando na cadeira ao lado e um curativo bem feito na testa.",
        "— As sombras recuaram quando os sinos tocaram — diz ela. — Mas levaram um pedaço do fragmento. E o mensageiro… continua repetindo a frase. Só a frase.",
        "Você sobreviveu. Mas o Eco sabe o seu nome agora — e cobrou o preço da derrota."
      ],
      escolhas: [
        { texto: "Levantar. A estrada para Eregion não espera.",
          custo: "Custo da derrota: o relógio do Eco avançou e parte do fragmento se perdeu.",
          vai: "escolhaFinal",
          efeitos: { marca: "Derrotado no pátio, o herói acordou em Valfenda; as sombras levaram uma lasca do fragmento.", eco: 1 } }
      ]
    },

    escolhaFinal: {
      cenario: "patio", titulo: "A escolha da noite", audio: null,
      texto: [
        "O pátio volta a respirar. Lanternas reacendem. É então que você vê: no telhado da estrebaria, uma figura encapuzada observa — e foge pela ponte sobre o Bruinen, rápida demais para um ladrão comum. Um agente. Alguém mandou as sombras, ou veio colher o resultado.",
        "Atrás de você, no quarto, o mensageiro geme no sono: a névoa volta a fechar sobre ele, e sem alguém ao lado, o que restou da memória dele pode se apagar esta noite.",
        "Não dá para fazer os dois. Proteger o mensageiro — ou perseguir o agente que foge."
      ],
      escolhas: [
        { texto: "Ficar e proteger o mensageiro.",
          custo: "Custo visível: o agente escapa com as respostas. O Círculo do Véu ganha tempo.",
          vai: "fimProteger",
          efeitos: { marca: "O herói protegeu o mensageiro; o agente do Véu escapou na noite.",
                     faccao: ["conselho", 0, "Aliada"], faccao2: ["circulo", 1, "Oculta"], xp: 60 } },
        { texto: "Perseguir o agente pela ponte.",
          custo: "Custo visível: o mensageiro fica sozinho com a névoa. Parte do que ele sabia se apaga.",
          vai: "fimPerseguir",
          efeitos: { marca: "O herói perseguiu o agente e achou o selo de cera negra do Círculo do Véu; o mensageiro perdeu mais lembranças.",
                     faccao: ["circulo", -1, "Exposta"], eco: 1, xp: 60 } }
      ]
    },

    fimProteger: {
      cenario: "valfenda", titulo: "Fim da Sessão 1", audio: "fim_proteger", fimSessao: true,
      texto: [
        "Você fica. A noite passa com a sua mão no pulso do mensageiro, repetindo o nome dele até ele lembrar de respirar. Ao amanhecer, ele acorda e, pela primeira vez, diz uma frase nova:",
        "— Meu nome é Tam. E eu não estava sozinho na estrada.",
        "Elrond olha para o fragmento de três círculos e diz apenas: — Então começou. Maereth já prepara os mapas. Barin já afia o machado. A estrada para Eregion espera."
      ],
      escolhas: []
    },

    fimPerseguir: {
      cenario: "valfenda", titulo: "Fim da Sessão 1", audio: "fim_perseguir", fimSessao: true,
      texto: [
        "Você corre. O agente é rápido, conhece os telhados, some na névoa do Bruinen — mas no parapeito da ponte fica um selo de cera negra, ainda morno: um véu sobre três círculos. O Círculo do Véu existe. E sabe o seu nome.",
        "Quando você volta, o mensageiro dorme um sono vazio. A frase continua. O resto, talvez não.",
        "Elrond é claro ao amanhecer: — A estrada para Eregion não pode esperar. Maereth prepara os mapas. Barin afia o machado. E você carrega uma pergunta nova: quem mandou apagar aquele homem?"
      ],
      escolhas: []
    }
  }
};
