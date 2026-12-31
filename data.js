/* ============================================================================
   AS SOMBRAS DO SEGUNDO CREPÚSCULO — dados da campanha (sistema d100)
   ----------------------------------------------------------------------------
   Jogabilidade no modelo de investigação sombria percentual: características
   em %, teste d100 (sucesso tirando igual ou abaixo do alvo), graus de
   sucesso/falha, Pontos de Destino, Ferimentos, dano crítico por localização,
   Corrupção da Sombra, Abalo, Sigilo da missão e quadro de pistas.
   Textos, nomes e tabelas são originais desta campanha.
   Para adicionar a Sessão 2: copie o bloco de cenas da Sessão 1, ligue a
   última cena anterior à nova (campo "vai") e marque jogavel: true.
   ============================================================================ */

window.DADOS = {

  titulo: "As Sombras do Segundo Crepúsculo",
  subtitulo: "Investigação sombria na Terra-média · sistema d100 · 15 sessões",

  arcos: [
    { nome: "Arco I — O despertar das sombras", niveis: "sessões 1–4",
      objetivo: "Apresentar o mistério, reunir a companhia e revelar a existência dos três selos.",
      sessoes: [
        { n: 1, nome: "O mensageiro que não lembrava", local: "Valfenda", jogavel: true },
        { n: 2, nome: "A estrada das pedras mudas", local: "Estrada para Eregion", jogavel: false },
        { n: 3, nome: "As oficinas de Eregion", local: "Ruínas de Eregion", jogavel: false },
        { n: 4, nome: "A primeira escolha", local: "Eregion", jogavel: false }
      ] },
    { nome: "Arco II — A guerra das antigas alianças", niveis: "sessões 5–8",
      objetivo: "Levar a companhia a Moria, aprofundar as alianças e descobrir por que o Coração foi dividido.",
      sessoes: [
        { n: 5, nome: "O portão sob a montanha", local: "Portões de Moria", jogavel: false },
        { n: 6, nome: "O salão das vozes", local: "Moria", jogavel: false },
        { n: 7, nome: "O juramento de pedra", local: "Câmara do segundo selo", jogavel: false },
        { n: 8, nome: "A noite sem estrelas", local: "Moria", jogavel: false }
      ] },
    { nome: "Arco III — O segredo além das montanhas", niveis: "sessões 9–12",
      objetivo: "Obter o terceiro selo, compreender a fraqueza do Eco e decidir quem deve conhecer a verdade.",
      sessoes: [
        { n: 9, nome: "A floresta que recorda", local: "Lothlórien", jogavel: false },
        { n: 10, nome: "O terceiro selo", local: "Torre de observação esquecida", jogavel: false },
        { n: 11, nome: "A verdade de Ilyra", local: "Esconderijo do Círculo do Véu", jogavel: false },
        { n: 12, nome: "O caminho para a Fenda", local: "Ruínas das Montanhas Sombrias", jogavel: false }
      ] },
    { nome: "Arco IV — O último crepúsculo", niveis: "sessões 13–15",
      objetivo: "Decidir o destino do Coração de Namar e enfrentar o Eco de Thûl.",
      sessoes: [
        { n: 13, nome: "A Fenda de Namar", local: "Sob as Montanhas Sombrias", jogavel: false },
        { n: 14, nome: "A última promessa", local: "A Fenda de Namar", jogavel: false },
        { n: 15, nome: "O destino do Coração", local: "A Fenda de Namar", jogavel: false }
      ] }
  ],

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

  /* ---- Características percentuais (bônus = dezena do valor) ---- */
  caracteristicas: [
    { id: "armas", nome: "Habilidade com Armas", sigla: "HA" },
    { id: "tiro", nome: "Habilidade de Tiro", sigla: "HT" },
    { id: "forca", nome: "Força", sigla: "Fo" },
    { id: "resistencia", nome: "Resistência", sigla: "Re" },
    { id: "agilidade", nome: "Agilidade", sigla: "Ag" },
    { id: "inteligencia", nome: "Inteligência", sigla: "In" },
    { id: "percepcao", nome: "Percepção", sigla: "Pe" },
    { id: "vontade", nome: "Vontade", sigla: "Vo" },
    { id: "carisma", nome: "Carisma", sigla: "Ca" }
  ],

  /* Perícias: caracteristica-base; avancada = destreinado sofre −20 */
  pericias: [
    { id: "investigacao", nome: "Investigação", caracteristica: "inteligencia", avancada: true },
    { id: "interrogatorio", nome: "Interrogatório", caracteristica: "carisma", avancada: true },
    { id: "persuasao", nome: "Persuasão", caracteristica: "carisma", avancada: false },
    { id: "intuicao", nome: "Intuição", caracteristica: "percepcao", avancada: false },
    { id: "furtividade", nome: "Furtividade", caracteristica: "agilidade", avancada: false },
    { id: "esquiva", nome: "Esquiva", caracteristica: "agilidade", avancada: false },
    { id: "conhecimento", nome: "Conhecimento antigo", caracteristica: "inteligencia", avancada: true },
    { id: "medicina", nome: "Medicina", caracteristica: "inteligencia", avancada: true },
    { id: "sobrevivencia", nome: "Sobrevivência", caracteristica: "percepcao", avancada: false },
    { id: "atletismo", nome: "Atletismo", caracteristica: "forca", avancada: false }
  ],

  povos: [
    { id: "homem", nome: "Homem", desc: "Versátil e determinado, herdeiro de juramentos antigos.",
      ajustes: { carisma: 5, vontade: 3 }, destino: 3 },
    { id: "elfo", nome: "Elfo", desc: "Olhos antigos, passo leve e memória longa demais.",
      ajustes: { agilidade: 6, percepcao: 5, resistencia: -4 }, destino: 2 },
    { id: "anao", nome: "Anão", desc: "Filho da pedra: duro de derrubar, duro de convencer.",
      ajustes: { resistencia: 7, forca: 4, agilidade: -4, carisma: -3 }, destino: 3 },
    { id: "hobbit", nome: "Hobbit", desc: "Pequeno, sortudo e teimoso. O Destino gosta dele.",
      ajustes: { agilidade: 6, carisma: 4, forca: -6, vontade: 3 }, destino: 3 }
  ],

  origens: [
    { id: "guarda", nome: "Guarda de fronteira", desc: "Anos vigiando estradas onde viajantes somem.",
      ajustes: { percepcao: 4, armas: 3 }, pericias: { sobrevivencia: 10, intuicao: 0 } },
    { id: "escriba", nome: "Escriba de Valfenda", desc: "Criado entre crônicas — e páginas que faltam.",
      ajustes: { inteligencia: 5, vontade: 2 }, pericias: { conhecimento: 10, investigacao: 0 } },
    { id: "ferreiro", nome: "Ferreiro das montanhas", desc: "Conhece pedra, metal e o peso de um juramento.",
      ajustes: { forca: 4, resistencia: 3 }, pericias: { conhecimento: 0, atletismo: 10 } },
    { id: "batedor", nome: "Batedor das estradas", desc: "Vive de não ser visto e de voltar com notícias.",
      ajustes: { agilidade: 4, percepcao: 3 }, pericias: { furtividade: 10, sobrevivencia: 0 } },
    { id: "curandeiro", nome: "Curandeiro de aldeia", desc: "Já fechou feridas que não eram só do corpo.",
      ajustes: { inteligencia: 3, carisma: 3 }, pericias: { medicina: 10, intuicao: 0 } }
  ],

  /* Carreiras: características-base, arma, armadura por localização, talentos */
  carreiras: [
    { id: "guerreiro", nome: "Guerreiro", desc: "Muralha da companhia. Aguenta o que derruba os outros.",
      base: { armas: 42, tiro: 32, forca: 40, resistencia: 40, agilidade: 34, inteligencia: 30, percepcao: 33, vontade: 36, carisma: 32 },
      arma: "Espada longa", tipoDano: "corte", caracteristicaAtaque: "armas", danoBonusTipo: "forca",
      ferimentosBonus: 4, armadura: { cabeca: 2, braco: 2, tronco: 3, perna: 2 },
      pericias: { esquiva: 0, atletismo: 0, intimidacao: 0 },
      habilidade: { nome: "Golpe de abertura", desc: "Ataque com +3 de dano (1 vez por combate).", tipo: "danoExtra", valor: 3 } },
    { id: "patrulheiro", nome: "Patrulheiro", desc: "Olhos da estrada. Mata de longe e some na névoa.",
      base: { armas: 36, tiro: 44, forca: 34, resistencia: 36, agilidade: 42, inteligencia: 33, percepcao: 42, vontade: 34, carisma: 30 },
      arma: "Arco longo", tipoDano: "perfuracao", caracteristicaAtaque: "tiro", danoBonusTipo: "nenhum", danoFixo: 2,
      ferimentosBonus: 2, armadura: { cabeca: 1, braco: 1, tronco: 2, perna: 1 },
      pericias: { furtividade: 0, sobrevivencia: 10, esquiva: 10, investigacao: 0 },
      habilidade: { nome: "Tiro calculado", desc: "Ataque com +20 para acertar (1 vez por combate).", tipo: "bonusAtaque", valor: 20 } },
    { id: "sabio", nome: "Sábio", desc: "Magia antiga, rara e custosa. A luz cobra preço.",
      base: { armas: 30, tiro: 32, forca: 28, resistencia: 32, agilidade: 34, inteligencia: 45, percepcao: 36, vontade: 42, carisma: 33 },
      arma: "Luz de Anor", tipoDano: "energia", caracteristicaAtaque: "vontade", danoBonusTipo: "vontade",
      ferimentosBonus: 0, armadura: { cabeca: 0, braco: 1, tronco: 1, perna: 0 },
      pericias: { conhecimento: 10, investigacao: 10, intuicao: 0 },
      habilidade: { nome: "Clarão da aurora", desc: "Luz que fere todas as sombras: 1d10 de dano em cada uma (1 vez por combate).", tipo: "area" } },
    { id: "curandeiro", nome: "Guardião de juramentos", desc: "Cura, protege e lembra os outros de quem são.",
      base: { armas: 38, tiro: 30, forca: 36, resistencia: 38, agilidade: 32, inteligencia: 36, percepcao: 35, vontade: 40, carisma: 38 },
      arma: "Maça consagrada", tipoDano: "impacto", caracteristicaAtaque: "armas", danoBonusTipo: "forca",
      ferimentosBonus: 2, armadura: { cabeca: 1, braco: 2, tronco: 3, perna: 1 },
      pericias: { medicina: 10, persuasao: 10, interrogatorio: 0, intuicao: 0 },
      habilidade: { nome: "Palavra que restaura", desc: "Cura 1d10 Ferimentos do aliado mais ferido (1 vez por combate).", tipo: "cura" } }
  ],

  companheiros: [
    { id: "maereth", nome: "Maereth", papel: "Escriba élfica", inicial: "M", cor: "#7fd4c1",
      caracteristicas: { armas: 32, tiro: 36, forca: 28, resistencia: 32, agilidade: 42, inteligencia: 46, percepcao: 42, vontade: 40, carisma: 36 },
      ferimentos: 10, arma: "Luz arcana", tipoDano: "energia", caracteristicaAtaque: "vontade", danoBonusTipo: "vontade",
      armadura: { cabeca: 0, braco: 1, tronco: 1, perna: 0 }, destino: 2,
      fala: "Os registros não mentem. As pessoas é que esquecem o que escreveram." },
    { id: "barin", nome: "Barin", papel: "Guerreiro anão", inicial: "B", cor: "#e0a458",
      caracteristicas: { armas: 45, tiro: 30, forca: 44, resistencia: 46, agilidade: 30, inteligencia: 32, percepcao: 34, vontade: 42, carisma: 28 },
      ferimentos: 15, arma: "Machado de guerra", tipoDano: "corte", caracteristicaAtaque: "armas", danoBonusTipo: "forca",
      armadura: { cabeca: 3, braco: 2, tronco: 4, perna: 2 }, destino: 2,
      fala: "Sombra nenhuma passa por mim. Podem anotar." }
  ],

  inimigosSessao1: [
    { id: "sombra1", nome: "Sombra errante", inicial: "S", variante: 0,
      caracteristicas: { armas: 38, tiro: 0, forca: 34, resistencia: 30, agilidade: 42, inteligencia: 20, percepcao: 40, vontade: 45, carisma: 5 },
      ferimentos: 9, arma: "Toque gélido", tipoDano: "energia", caracteristicaAtaque: "armas", danoBonusTipo: "fixo", danoFixo: 2,
      armadura: { cabeca: 1, braco: 1, tronco: 1, perna: 1 }, xp: 50 },
    { id: "sombra2", nome: "Sombra errante", inicial: "S", variante: 1,
      caracteristicas: { armas: 38, tiro: 0, forca: 34, resistencia: 30, agilidade: 42, inteligencia: 20, percepcao: 40, vontade: 45, carisma: 5 },
      ferimentos: 9, arma: "Toque gélido", tipoDano: "energia", caracteristicaAtaque: "armas", danoBonusTipo: "fixo", danoFixo: 2,
      armadura: { cabeca: 1, braco: 1, tronco: 1, perna: 1 }, xp: 50 },
    { id: "sombra3", nome: "Sombra sussurrante", inicial: "S", variante: 2,
      caracteristicas: { armas: 42, tiro: 0, forca: 38, resistencia: 34, agilidade: 44, inteligencia: 30, percepcao: 45, vontade: 52, carisma: 10 },
      ferimentos: 13, arma: "Sussurro que corta", tipoDano: "energia", caracteristicaAtaque: "armas", danoBonusTipo: "fixo", danoFixo: 3,
      armadura: { cabeca: 1, braco: 1, tronco: 2, perna: 1 }, xp: 100 }
  ],

  /* Quadro de pistas/provas da investigação */
  pistas: {
    fragmento: { nome: "Fragmento de três círculos", desc: "Pedra morna de Eregion; guarda sons antigos e reage ao toque." },
    frase: { nome: "“A promessa ainda respira”", desc: "A frase que o mensageiro repete sem parar." },
    queimadura: { nome: "Queimaduras de fumaça fria", desc: "Ferimentos que não combinam com fogo comum." },
    pegadas: { nome: "Pegadas na ponte", desc: "Botas leves, passo treinado — alguém observava Valfenda." },
    carta: { nome: "Carta selada desaparecida", desc: "O mensageiro levava uma carta; não sabe para quem." },
    marco: { nome: "Marco que repete promessas", desc: "Na estrada das pedras mudas, um marco repetiu uma promessa de infância." },
    memoriaEditada: { nome: "Memória editada", desc: "O mensageiro não esquece: alguém está apagando lembranças dele." },
    coracao: { nome: "Coração de Namar", desc: "Artefato que guardava memórias e juramentos, dividido em três selos." },
    pagina: { nome: "Página arrancada", desc: "Corte recente no volume mais antigo da biblioteca." },
    maereth: { nome: "Lembrança em dobro de Maereth", desc: "Um dia da vida dela existe com dois finais diferentes." },
    seloAnao: { nome: "Selo dos Guardiões de Khazad", desc: "Os anões guardam um dos três selos e não falam disso." },
    seloCera: { nome: "Selo de cera negra", desc: "Um véu sobre três círculos: a marca do Círculo do Véu." },
    nomeTam: { nome: "O nome do mensageiro: Tam", desc: "Ele lembrou quem é — e que não estava sozinho na estrada." }
  },

  /* Talentos originais compráveis com XP */
  talentos: [
    { id: "reflexos", nome: "Reflexos de estrada", custo: 150, desc: "+10 em testes de Esquiva e Aparar." },
    { id: "olhos", nome: "Olhos que não dormem", custo: 150, desc: "+10 em Investigação e Intuição." },
    { id: "coracaoFirme", nome: "Coração firme", custo: 150, desc: "+10 em Vontade contra medo, Corrupção e Abalo." },
    { id: "maoPesada", nome: "Mão pesada", custo: 150, desc: "+1 de dano com a sua arma." },
    { id: "passoLeve", nome: "Passo leve", custo: 100, desc: "+10 em Furtividade." }
  ],

  /* ==========================================================================
     CENAS DA SESSÃO 1
     teste: { pericia, rotulo, modificador } — alvo = característica da perícia
     + treino + modificador. Sucesso: d100 ≤ alvo. Graus a cada 10 de margem.
     efeitos: { marca, faccao, faccao2, eco, aliancas, xp, ouro, item, pista,
                sigilo, corrupcao, abalo }
     efeitosForte: bônus extra com 3+ Graus de Sucesso.
     efeitosGrave: custo extra com 3+ Graus de Falha.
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
          custo: "Custo: a confiança dele pode esfriar logo na chegada. Sigilo intacto.",
          teste: { pericia: "persuasao", rotulo: "Persuasão", modificador: 10, dificuldade: "Rotineiro (+10)" },
          sucesso: { texto: "Elrond sustenta o seu olhar por um longo momento. — Justo. Há registros que eu mesmo lacrei, porque neles aparece o nome de alguém ainda vivo. Se o que temo estiver certo, você saberá em breve. E preferia que não soubesse.",
            vai: "mensageiro",
            efeitos: { marca: "Elrond admitiu que lacrou registros antigos.", faccao: ["conselho", 0, "Respeitosa"], xp: 25 },
            efeitosForte: { pista: "pagina", xp: 15 } },
          falha: { texto: "O rosto de Elrond se fecha como uma porta de pedra. — A hospitalidade de Valfenda não exige interrogatório, {nome}. Coma. Descanse. O resto, o tempo mostra.",
            vai: "mensageiro",
            efeitos: { marca: "Elrond se fechou diante das perguntas do herói.", xp: 10 } } },
        { texto: "Aceitar a hospitalidade e observar em silêncio.",
          custo: "Custo: perde a chance de pressionar agora — mas ninguém nota você. Sigilo sobe.",
          vai: "mensageiro",
          efeitos: { marca: "O herói observou Valfenda em silêncio e notou vigias dobrados na ponte.", sigilo: 10, xp: 15 } },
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
          teste: { pericia: "conhecimento", rotulo: "Conhecimento antigo", modificador: 10, dificuldade: "Rotineiro (+10)" },
          sucesso: { texto: "A pedra está morna. Os três círculos não são entalhe: são veios naturais de um minério que só existe nas oficinas de Eregion. E, por um instante, você ouve uma forja trabalhando — numa sala vazia, séculos atrás.",
            vai: "interrogatorio",
            efeitos: { marca: "O fragmento veio de Eregion — e guarda sons antigos.", pista: "fragmento", eco: 1, xp: 30 },
            efeitosForte: { pista: "frase", xp: 15 } },
          falha: { texto: "A pedra esfria de repente na sua mão e uma dor fina sobe pelo braço, como uma lembrança que não é sua tentando entrar. Você a devolve depressa. Maereth, a escriba, observa você com preocupação.",
            vai: "interrogatorio",
            efeitos: { marca: "O fragmento reagiu ao toque do herói com uma dor estranha.", pista: "fragmento", eco: 1, xp: 15 },
            efeitosGrave: { sigilo: -5 } } },
        { texto: "Cuidar dos ferimentos dele primeiro.",
          custo: "Teste de Medicina: tempo gasto, mas ele pode falar depois.",
          teste: { pericia: "medicina", rotulo: "Medicina", modificador: 20, dificuldade: "Fácil (+20)" },
          sucesso: { texto: "As queimaduras não são de fogo: são de frio, como se uma névoa tivesse mordido a pele dele. Você limpa, unta e enfaixa. A respiração dele firma — e, dormindo, ele murmura um nome de lugar: Eregion.",
            vai: "interrogatorio",
            efeitos: { marca: "O mensageiro foi estabilizado; as queimaduras são de fumaça fria.", pista: "queimadura", faccao: ["conselho", 0, "Grata"], xp: 30 } },
          falha: { texto: "Você faz o que pode, mas as feridas estranhas não respondem como deveriam. Ele estabiliza, ao menos. Maereth assume os curativos com mãos mais experientes.",
            vai: "interrogatorio",
            efeitos: { marca: "Os ferimentos do mensageiro resistem a tratamento comum.", pista: "queimadura", xp: 15 } } },
        { texto: "Mandar vigias revistarem a ponte e a estrada.",
          custo: "Custo: Valfenda inteira saberá que algo aconteceu. Sigilo cai bastante.",
          vai: "interrogatorio",
          efeitos: { marca: "Vigias foram dobrados na ponte; boatos começaram em Valfenda.", pista: "pegadas", sigilo: -25, faccao: ["vigias", 1, null], xp: 20 } }
      ]
    },

    interrogatorio: {
      cenario: "quarto", titulo: "Perguntas na névoa", audio: "interrogatorio",
      texto: [
        "Você se ajoelha ao lado da cama. Os olhos do mensageiro vagam por rostos que não estão na sala. Cada pergunta atravessa uma névoa: ele responde a outra conversa, de outro dia, com outra pessoa.",
        "Em algum lugar dentro dele, uma lembrança verdadeira luta contra algo que a está apagando. O que ele disser agora pode não voltar. Isto é um interrogatório — graus de sucesso decidem quantas pistas você arranca da névoa."
      ],
      escolhas: [
        { texto: "Ouvir o que ele NÃO está dizendo — ler a névoa.",
          custo: "Teste de Intuição: falhar pode fechar a mente dele de vez.",
          teste: { pericia: "intuicao", rotulo: "Intuição", modificador: 10, dificuldade: "Rotineiro (+10)" },
          sucesso: { texto: "Ele não está esquecendo: está sendo editado. As pausas têm forma, como páginas arrancadas. E num lampejo ele agarra o seu pulso: — Não deixe que eles terminem de me apagar. Eregion. Foi em Eregion que a pedra falou.",
            vai: "fimEtapa1",
            efeitos: { marca: "O mensageiro confirmou: a pedra falou em Eregion. Alguém está apagando a memória dele.", pista: "memoriaEditada", xp: 45 },
            efeitosForte: { pista: "carta", xp: 20 } },
          falha: { texto: "Você pressiona no ponto errado. Os olhos dele se apagam como velas e ele dorme um sono sem sonhos. Maereth murmura: — A névoa venceu desta vez. Mas os arquivos podem falar por ele.",
            vai: "fimEtapa1",
            efeitos: { marca: "A mente do mensageiro se fechou; a pista terá de vir dos arquivos.", eco: 1, xp: 15 },
            efeitosGrave: { eco: 1 } } },
        { texto: "Interrogar com calma, pergunta por pergunta.",
          custo: "Teste de Interrogatório: a calma pode não bastar contra a névoa.",
          teste: { pericia: "interrogatorio", rotulo: "Interrogatório", modificador: 20, dificuldade: "Fácil (+20)" },
          sucesso: { texto: "A voz baixa funciona. Ele respira, foca — e por um minuto é um homem inteiro: — Eu levava uma carta selada. Não sei para quem. Na estrada das pedras mudas, um marco repetiu uma promessa que eu fiz criança. Depois… depois só a pedra na mão.",
            vai: "fimEtapa1",
            efeitos: { marca: "O mensageiro levava uma carta selada; um marco de pedra repetiu uma promessa da infância dele.", pista: "carta", xp: 45 },
            efeitosForte: { pista: "marco", xp: 20 } },
          falha: { texto: "Ele tenta. Você vê o esforço — e vê a névoa engolir cada frase antes do fim. — A promessa ainda respira — ele repete, e chora sem saber por quê.",
            vai: "fimEtapa1",
            efeitos: { marca: "A névoa venceu as palavras; restou só a frase repetida.", pista: "frase", xp: 15 } } },
        { texto: "Deixá-lo descansar e ir direto aos arquivos.",
          custo: "Custo: ele pode acordar sem lembrar de nada — nem da frase. Sigilo preservado.",
          vai: "fimEtapa1",
          efeitos: { marca: "O herói poupou o mensageiro e foi aos arquivos.", sigilo: 5, xp: 20 } }
      ]
    },


    fimEtapa1: {
      cenario: "quarto", titulo: "Fim da Etapa 1", audio: null, fimEtapa: true,
      texto: [
        "A névoa recua um pouco. O mensageiro dorme, o fragmento de três círculos esfria sobre a mesa — e Valfenda inteira parece segurar a respiração.",
        "Você já tem as primeiras pistas, um nome sussurrado no escuro e a certeza de que alguém está apagando lembranças. Amanhã, a biblioteca de Elrond. E talvez algo pior no pátio.",
        "— Descanse, {nome} — diz Maereth. — A próxima etapa começa entre os arquivos."
      ],
      escolhas: []
    },

    /* ETAPA 2+ (futuro): cenas da Sessão 1 completa, ainda inacessíveis na Etapa 1. */
    biblioteca: {
      cenario: "biblioteca", titulo: "A biblioteca de Elrond", audio: "biblioteca",
      texto: [
        "Maereth, a escriba élfica, espalha mapas e crônicas sobre a mesa de pedra. Barin, o guerreiro anão de passagem por Valfenda, cruza os braços na porta — anões desconfiam de papel, mas ele ficou.",
        "O símbolo de três círculos aparece nos registros das oficinas de Eregion, onde ferreiros élficos guardavam memórias em pedra. Mas no volume mais antigo, uma página foi arrancada. O corte é recente.",
        "— Eu catalogo este arquivo há duzentos anos — diz Maereth, pálida. — E eu não me lembro de ter visto esta página faltando. Eu deveria me lembrar."
      ],
      escolhas: [
        { texto: "Cruzar os registros: de onde veio o fragmento?",
          custo: "Teste de Investigação: os arquivos de Eregion são um labirinto.",
          teste: { pericia: "investigacao", rotulo: "Investigação", modificador: 10, dificuldade: "Rotineiro (+10)" },
          sucesso: { texto: "Três círculos: três povos, três selos. Anões, elfos e homens dividiram um artefato chamado Coração de Namar, que guardava memórias e juramentos. O fragmento é lasca do selo de Eregion. E alguém que conhece estes arquivos arrancou a página que dizia onde ele dormia.",
            vai: "voz",
            efeitos: { marca: "Descoberto: o Coração de Namar foi dividido em três selos. O fragmento é do selo de Eregion.", pista: "coracao", xp: 55 },
            efeitosForte: { pista: "pagina", xp: 20 } },
          falha: { texto: "Horas de poeira e caligrafia antiga. Você confirma o essencial — Eregion, três círculos, algo dividido entre três povos — mas o nome do artefato escapa, como palavra na ponta da língua. Maereth promete continuar ao amanhecer.",
            vai: "voz",
            efeitos: { marca: "O fragmento veio de Eregion; o nome do artefato continua escapando.", pista: "pagina", xp: 25 } } },
        { texto: "Perguntar a Maereth sobre a lembrança que falta nela.",
          custo: "Teste de Intuição difícil: tocar numa ferida pode afastar uma aliada.",
          teste: { pericia: "intuicao", rotulo: "Intuição", modificador: 0, dificuldade: "Desafiador (+0)" },
          sucesso: { texto: "Ela demora a responder. — Há um dia inteiro da minha vida que eu lembro em dobro, com dois finais diferentes. Achei que era cansaço. — Ela olha para o fragmento. — Não é cansaço, {nome}. Algo está mexendo nas nossas lembranças.",
            vai: "voz",
            efeitos: { marca: "Maereth confessou: uma lembrança dela existe em duas versões.", pista: "maereth", faccao: ["conselho", 0, "Aliada cautelosa"], abalo: 1, xp: 55 } },
          falha: { texto: "Maereth se fecha. — Escribas também têm dias ruins. — Ela volta aos mapas, mas as mãos tremem sobre a página arrancada.",
            vai: "voz",
            efeitos: { marca: "Maereth esconde algo sobre a própria memória.", xp: 20 } } },
        { texto: "Pedir a Barin o que os anões sabem dos três círculos.",
          custo: "Custo: anões cobram favores — e lembram de todos.",
          vai: "voz",
          efeitos: { marca: "Barin revelou: os Guardiões de Khazad guardam um dos três selos — e não falam disso com estranhos. Agora ele espera um favor.", pista: "seloAnao", faccao: ["guardioes", 0, "Atenta"], xp: 40 } }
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
          custo: "Combate brutal: teste de medo, ferimentos e dano crítico valem para todos. Barulho derruba o Sigilo.",
          vai: "combate",
          efeitos: { marca: "Uma voz sem garganta chamou o herói pelo nome.", corrupcao: 1, abalo: 1, sigilo: -10, xp: 10 } }
      ]
    },

    combate: { especial: "combate", titulo: "Ataque de sombras no pátio", audio: "combate" },

    derrota: {
      cenario: "quarto", titulo: "Você acorda em Valfenda", audio: null,
      texto: [
        "O escuro tem gosto de cinza fria. Você acorda numa cama de Valfenda, com Maereth cochilando na cadeira ao lado e um curativo bem feito na testa.",
        "— As sombras recuaram quando os sinos tocaram — diz ela. — Mas levaram um pedaço do fragmento. E o mensageiro… continua repetindo a frase. Só a frase.",
        "Você sobreviveu. Mas o Eco sabe o seu nome agora — e cobrou o preço da derrota em Corrupção e Abalo."
      ],
      escolhas: [
        { texto: "Levantar. A estrada para Eregion não espera.",
          custo: "Custo da derrota: o relógio do Eco avançou e parte do fragmento se perdeu.",
          vai: "escolhaFinal",
          efeitos: { marca: "Derrotado no pátio, o herói acordou em Valfenda; as sombras levaram uma lasca do fragmento.", eco: 1, corrupcao: 2, abalo: 2 } }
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
                     pista: "seloCera", faccao: ["circulo", -1, "Exposta"], eco: 1, sigilo: -10, xp: 60 } }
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
