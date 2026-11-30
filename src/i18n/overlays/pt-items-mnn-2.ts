import type { StudyItemPtOverlay } from "@/i18n/types";

const READING_INSTRUCTION =
  "Leia para compreender — toque em qualquer palavra sublinhada para ver a leitura.";

const TRANSFORM_PLACEHOLDER = "Digite a frase reescrita em japonês...";
const PRODUCE_PLACEHOLDER = "Escreva sua própria frase em japonês...";

/**
 * Direct JP -> PT-BR overlays for all 243 non-vocab, non-kanji Minna no Nihongo II
 * study items (mnn-26 through mnn-50, including frontier and class-note items).
 */
export const PT_MNN_2_ITEM_OVERLAYS: Record<string, StudyItemPtOverlay> = {
  // =========================================================================
  // mnn-26 (8 items)
  // =========================================================================
  "mnn26-listen-1": {
    variants: [
      {
        question: "Com o que o falante precisa de ajuda?",
        correctAnswer:
          "Ele não sabe ler um kanji e pede com educação que lhe ensinem",
        distractors: [
          "Ele esqueceu como escrever o próprio nome em kanji",
          "Ele está se oferecendo para ensinar alguém a ler um livro",
          "Ele não consegue encontrar o dicionário de kanji na biblioteca",
        ],
        translation:
          "Com licença, é que eu não sei a leitura deste kanji — você poderia me dizer, por favor?",
        note: "〜んですが、〜ていただけませんか — introdução suave + pedido educado",
      },
      {
        question: "Por que o falante está com sono hoje?",
        correctAnswer: "Porque trabalhou até tarde ontem à noite",
        distractors: [
          "Porque ficou acordado vendo filmes com amigos",
          "Porque acordou às 5h da manhã para pegar um voo cedo",
          "Porque tomou remédio para resfriado hoje de manhã",
        ],
        translation:
          "Como trabalhei até tarde ontem à noite, hoje estou com um pouco de sono.",
        note: "〜んです — explica contexto ou motivo de fundo",
      },
    ],
    askHint:
      "Preste atenção em 〜んです (explicar situação/motivo) e nos pedidos educados com 〜ていただけませんか.",
  },
  "mnn26-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Meu computador está dando problema e não consigo trabalhar. Com licença, você poderia dar uma olhadinha nele, por favor?",
    askHint:
      "Combinação clássica da Lição 26: 〜んです apresenta o contexto de forma natural antes de um pedido educado com 〜ていただけませんか.",
  },
  "mnn26-speak-1": {
    cue: "Diga em voz alta: Peça com educação a alguém que lhe diga como se lê este kanji.",
    englishGloss: "Você poderia me dizer como se lê este kanji, por favor?",
    askHint:
      "V-ていただけませんか é mais suave e respeitoso do que 〜てください.",
  },
  "mnn26-cloze-1": {
    cue: "Peça um conselho usando 〜たらいいですか (“Qual livro devo ler?”)",
    explanation:
      "Pronome interrogativo + V-たらいいですか serve para pedir conselho ou orientação (“o que/qual eu deveria...?”).",
    askHint: "読む → 読んだ + ら = 読んだら (com だら sonorizado!).",
  },
  "mnn26-transform-1": {
    cue: "Deixe o pedido muito mais educado usando 〜ていただけませんか",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Trocar 〜てください por 〜ていただけませんか transforma um pedido direto em um favor cortês.",
    askHint: "Mantenha a forma て (話して) e troque ください → いただけませんか.",
  },
  "mnn26-produce-1": {
    cue: "Dê uma explicação educada usando 〜んです (por exemplo, por que você está cansado, atrasado ou estudando japonês) ou peça um conselho com 〜たらいいですか.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "〜んです enquadra a frase como contexto ou explicação suave; adjetivos-な e substantivos recebem な (ひまなんです).",
    askHint: "Lembre-se: 痛いんです (adj-い), 行くんです (verbo), 休みなんです (substantivo).",
  },
  "notes-jp-nuance-iru": {
    prompt:
      "Você quer dizer “Não preciso de sacola”. Qual forma negativa usa o grupo verbal correto de 要る (precisar)?",
    optionExplanations: [
      "いません é a negativa de いる (Grupo II, existir para seres animados).",
      "要る (いる, precisar) é verbo do Grupo I, por isso conjuga 要ります / 要りません.",
    ],
    askHint:
      "Pegadinha clássica: いる (existir, Grupo II → います) vs. 要る (precisar, Grupo I → いります).",
  },
  "notes-jp-nuance-invite": {
    prompt:
      "Você percebe que seu amigo não arrumou as coisas para a festa e quer confirmar com leve surpresa: “Você não vai à festa?”",
    optionExplanations: [
      "〜ませんか funciona como convite (“Você não quer ir comigo?”).",
      "Forma simples negativa + んですか busca confirmação ou explicação sobre algo que você acabou de notar.",
    ],
    askHint:
      "食べませんか = Vamos comer / Quer comer? vs. 食べないんですか = Ué, você não vai comer?",
  },

  // =========================================================================
  // mnn-27 (8 items)
  // =========================================================================
  "mnn27-listen-1": {
    variants: [
      {
        question: "O que há de especial neste quarto?",
        correctAnswer: "Dá para ver o Monte Fuji pela janela em dias de tempo bom",
        distractors: [
          "Dá para ouvir os trens passando bem em frente à janela",
          "O Monte Fuji fica visível todos os dias, mesmo quando chove",
          "É preciso subir até o terraço para conseguir ver o Monte Fuji",
        ],
        translation:
          "Em dias de tempo bom, dá para ver o Monte Fuji da janela deste quarto.",
        note: "N が 見えます — entra naturalmente no campo de visão (diferente de 見られます)",
      },
      {
        question: "Por que o falante não pode pegar um táxi?",
        correctAnswer: "Porque só tem 500 ienes na carteira",
        distractors: [
          "Porque não há táxis esperando do lado de fora da estação",
          "Porque esqueceu a carteira em casa e está sem nenhum dinheiro",
          "Porque a corrida custa só 500 ienes e ele prefere ir a pé",
        ],
        translation:
          "Como só tenho 500 ienes na carteira, não dá para pegar táxi.",
        note: "〜しか + negativa (“só, e não basta”) + potencial 乗れません",
      },
    ],
    askHint:
      "Preste atenção em 見えます (visível naturalmente), formas potenciais (乗れません) e 〜しか + negativa (só/apenas).",
  },
  "mnn27-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Meu prédio novo é silencioso e, da janela, dá para ver o mar lindo. Leva só cinco minutos a pé até a estação.",
    askHint:
      "Combina 見えます (visível naturalmente) e 〜しか + negativa (五分しかかかりません = leva só 5 minutos).",
  },
  "mnn27-speak-1": {
    cue: "Diga em voz alta: Diga que você consegue ler um pouco de jornal em japonês.",
    englishGloss: "Eu consigo ler um pouco de jornal em japonês.",
    askHint:
      "Verbos na forma potencial costumam marcar o objeto com が (新聞が読めます).",
  },
  "mnn27-cloze-1": {
    cue: "Conjugue na forma potencial educada (“consegue falar francês”)",
    explanation:
      "Verbos do Grupo I mudam a vogal u → e + る/ます: 話す → 話せる → 話せます.",
    askHint:
      "Todo verbo potencial passa a se conjugar exatamente como um verbo do Grupo II (話せる → 話せます).",
  },
  "mnn27-transform-1": {
    cue: "Reescreva usando a forma potencial curta (lembre-se de trocar を → が!)",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "弾く (Grupo I) vira 弾けます, e a partícula de objeto direto を muda para が.",
    askHint: "ピアノを弾くことができます → ピアノが弾けます.",
  },
  "mnn27-produce-1": {
    cue: "Escreva uma frase sobre algo que você consegue (ou ainda não consegue) fazer usando a forma potencial, ou expresse uma limitação com 〜しか + negativa.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "Verbo potencial + が expressa habilidades de forma natural, e 〜しか + negativa enfatiza “só (e não é suficiente)”.",
    askHint: "Exemplos: 泳げます, 食べられます, 日本語が少ししか話せません.",
  },
  "notes-jp-nuance-kikoeru": {
    prompt:
      "Sentado perto da janela, o som das ondas do mar chega naturalmente aos seus ouvidos. Qual verbo se encaixa?",
    optionExplanations: [
      "聞ける indica capacidade intencional de ouvir por meio de um aparelho ou recurso (como rádio ou fones).",
      "聞こえる descreve o som que chega naturalmente aos seus ouvidos, sem esforço ativo.",
    ],
    askHint:
      "Mesma diferença para 見る: 見られる (poder assistir usando um meio/lugar) vs. 見える (visível naturalmente).",
  },
  "notes-jp-nuance-shika": {
    prompt:
      "Você quer enfatizar que 10 minutos NÃO são suficientes: “Só tenho mais 10 minutos”.",
    optionExplanations: [
      "だけ é neutro (“apenas 10 minutos”) e acompanha verbo na afirmativa.",
      "しか + verbo negativo destaca a escassez (“não tenho mais do que 10 minutos”).",
    ],
    askHint: "だけ + afirmativa (neutro); しか + negativa (enfatiza insuficiência).",
  },

  // =========================================================================
  // mnn-28 (7 items)
  // =========================================================================
  "mnn28-listen-1": {
    variants: [
      {
        question: "Por que o falante costuma ir a essa cafeteria?",
        correctAnswer: "Porque o café é gostoso e o lugar é tranquilo para ler",
        distractors: [
          "Porque fica bem ao lado do trabalho e funciona a noite toda",
          "Porque é bem movimentada e ótima para reunir grupos grandes",
          "Porque vendem livros baratos perto da entrada",
        ],
        translation:
          "Nessa cafeteria o café é gostoso, o ambiente é silencioso, então eu venho bastante ler aqui.",
        note: "〜し、〜し — enumera vários motivos",
      },
      {
        question: "Qual é a rotina matinal do falante?",
        correctAnswer: "Preparar o café da manhã enquanto ouve rádio japonês",
        distractors: [
          "Ouvir rádio só depois de terminar o café da manhã",
          "Assistir à TV japonesa antes de sair para o escritório",
          "Ler o jornal da manhã enquanto toma chá",
        ],
        translation:
          "Toda manhã eu faço o café da manhã ouvindo rádio japonês.",
        note: "Radical de V-ます + ながら — fazer duas ações ao mesmo tempo",
      },
    ],
    askHint:
      "Preste atenção em 〜ながら (fazer duas coisas ao mesmo tempo) e 〜し、〜し (enumerar vários motivos).",
  },
  "mnn28-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Toda manhã eu faço o café da manhã ouvindo música. A padaria perto da estação é barata e gostosa, então vou lá comprar pão com frequência.",
    askHint:
      "Reúne os três padrões da Lição 28: V-ながら (enquanto), 〜ています (hábito) e 〜し、〜し (lista de motivos).",
  },
  "mnn28-speak-1": {
    cue: "Diga em voz alta: Diga que você estuda japonês tomando café todas as manhãs.",
    englishGloss: "Toda manhã eu estudo japonês tomando café.",
    askHint:
      "Junte ながら ao radical de ます da ação secundária (飲みながら) e deixe a ação principal por último.",
  },
  "mnn28-nuance-1": {
    prompt:
      "Você é estudante universitário e também faz bico em um café nas horas vagas. Qual frase coloca estudar na universidade como atividade principal?",
    optionExplanations: [
      "Isso inverte o foco, colocando o trabalho de meio período no café como atividade principal.",
      "Em V1-ながら V2, V2 é sempre o foco principal — aqui, estudar na universidade.",
      "ながら se junta ao radical de ます (し), nunca à forma て (して).",
    ],
    askHint: "Lembre-se: [radical de ます da ação secundária] + ながら + [ação principal].",
  },
  "mnn28-cloze-1": {
    cue: "Acumule motivos usando a forma simples + し (“Este quarto é silencioso, perto da estação e muito bom”)",
    explanation:
      "Adjetivos-な e substantivos mantêm だ antes de し: 静かだ → 静かだし.",
    askHint:
      "Forma simples + し: adj-い fica como está (近いし), adj-な/substantivo precisa de だ (静かだし).",
  },
  "mnn28-transform-nagara": {
    cue: "Junte em ações simultâneas (“tomar café lendo as notícias”)",
    explanation:
      "Anexe ながら ao radical de ます da ação secundária de fundo; a ação principal vem por último.",
    askHint: "Estrutura: [radical de ます da ação secundária] + ながら + [ação principal].",
  },
  "mnn28-vocab-shishi": {
    cue: "Dê dois motivos pelos quais você gosta de uma cafeteria ou bairro usando 〜し、〜し。",
    explanation:
      "〜し empilha motivos naturais rumo a uma conclusão (lembre-se de usar だ antes de し em adj-な e substantivos).",
    askHint: "静かだ → 静かだし; おいしい → おいしいし; 近い → 近いし.",
  },

  // =========================================================================
  // mnn-29 (7 items)
  // =========================================================================
  "mnn29-listen-1": {
    variants: [
      {
        question: "O que aconteceu com o falante?",
        correctAnswer: "Ele acabou esquecendo o guarda-chuva no trem sem querer",
        distractors: [
          "Ele quebrou o guarda-chuva correndo para a estação",
          "Ele emprestou o guarda-chuva a alguém no trem",
          "Ele encontrou um guarda-chuva perdido dentro da estação",
        ],
        translation:
          "Agora há pouco, no caminho para a estação, acabei esquecendo meu guarda-chuva dentro do trem.",
        note: "V-てしまいました — ação acidental ou lamentável (“acabar fazendo”)",
      },
      {
        question: "Por que o falante está avisando o ouvinte?",
        correctAnswer:
          "O bolso da bolsa está aberto, então é melhor tomar cuidado para não deixar a carteira cair",
        distractors: [
          "Ele já deixou a carteira cair na calçada",
          "O zíper da bolsa quebrou e não abre de jeito nenhum",
          "Outra pessoa pegou a bolsa errada no bagageiro",
        ],
        translation:
          "Ei, o bolso da sua bolsa está aberto! Toma cuidado para não deixar a carteira cair.",
        note: "自動詞-ています — estado resultante observável",
      },
    ],
    askHint:
      "Preste atenção em 〜てしまいました (arrependimento / ação sem querer) e em verbos intransitivos com 〜ています (estado resultante).",
  },
  "mnn29-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Ei, a janela está aberta! Como saí correndo agora há pouco, acabei esquecendo a chave também.",
    askHint:
      "Une o estado intransitivo 窓が開いています (a janela está aberta) ao lamento de 忘れてしまいました (acabei esquecendo).",
  },
  "mnn29-speak-1": {
    cue: "Diga em voz alta: Lamente que você acabou esquecendo seu guarda-chuva no trem.",
    englishGloss: "Acabei esquecendo meu guarda-chuva no trem.",
    askHint:
      "Use に para o lugar onde algo foi esquecido e 〜てしまいました para expressar lamento/acidente.",
  },
  "mnn29-cloze-1": {
    cue: "Descreva um estado resultante visível usando verbo intransitivo + ています (“o copo está quebrado”)",
    explanation:
      "Verbo intransitivo + ています descreve um estado atual observável sem mencionar quem causou a ação.",
    askHint: "割れる (intransitivo, Grupo II) → 割れています.",
  },
  "mnn29-transform-1": {
    cue: "Reescreva usando 〜てしまいました para mostrar que apagou sem querer",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Acrescentar 〜てしまいました transmite “acabei apagando sem querer / por descuido”.",
    askHint: "消します → 消して + しまいました.",
  },
  "mnn29-produce-1": {
    cue: "Escreva uma frase sobre um pequeno imprevisto de que você se arrepende OU algo que terminou por completo usando 〜てしまいました.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "〜てしまいます expressa tanto conclusão total (“terminei tudo”) quanto um deslize involuntário (“acabei fazendo sem querer”).",
    askHint: "Exemplos: 財布を落としてしまいました / ケーキを全部食べてしまいました.",
  },
  "mnn29-nuance-shimau": {
    prompt:
      "Você terminou de ler um romance inteiro mais cedo do que esperava e está satisfeito. Qual frase expressa “terminei de ler por completo”?",
    optionExplanations: [
      "〜てしまいます expressa tanto conclusão total quanto arrependimento acidental, dependendo do contexto.",
      "〜ておきます foca em fazer algo com antecedência como preparação.",
    ],
    askHint:
      "Dois sentidos de 〜てしまいます: (1) concluir por completo, (2) acabar fazendo sem querer / com lamento.",
  },

  // =========================================================================
  // mnn-30 (7 items)
  // =========================================================================
  "mnn30-listen-1": {
    variants: [
      {
        question: "O que o falante fez antes de o amigo chegar?",
        correctAnswer: "Deixou bebidas geladas na geladeira com antecedência",
        distractors: [
          "Pediu ao amigo para trazer bebidas geladas",
          "Esqueceu de comprar bebidas antes de voltar para casa",
          "Tirou as bebidas da geladeira depois que o amigo foi embora",
        ],
        translation:
          "Antes de meu amigo chegar, já deixei bebidas geladas na geladeira.",
        note: "V-ておきます — fazer com antecedência como preparação",
      },
      {
        question: "O que já está pronto na sala de reunião?",
        correctAnswer:
          "Os materiais de hoje já estão dispostos sobre as mesas para todos",
        distractors: [
          "Os materiais ainda precisam ser impressos antes da reunião",
          "Só sobrou uma cópia do relatório na cadeira da frente",
          "Alguém jogou fora por engano as anotações da reunião de ontem",
        ],
        translation:
          "Sobre as mesas da sala de reunião, os materiais de hoje já estão dispostos na quantidade certa para todo mundo.",
        note: "他動詞-てあります — estado intencionalmente preparado/arrumado",
      },
    ],
    askHint:
      "Preste atenção em 〜てあります (estado deixado pronto de propósito) vs. 〜ておきます (fazer antes como preparação).",
  },
  "mnn30-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "As cadeiras já estão enfileiradas na sala antes da reunião. Também já tirei cópias dos materiais com antecedência.",
    askHint:
      "Contrasta o transitivo 〜てあります (estado arrumado intencionalmente) com 〜ておきました (preparado com antecedência).",
  },
  "mnn30-speak-1": {
    cue: "Diga em voz alta: Diga que vai reservar o hotel com antecedência antes da viagem.",
    englishGloss: "Vou deixar o hotel reservado antes da viagem.",
    askHint: "V-ておきます expressa fazer algo antecipadamente como preparação.",
  },
  "mnn30-cloze-1": {
    cue: "Use o transitivo 〜てあります para descrever um estado intencional (“há flores arrumadas”)",
    explanation:
      "Verbo transitivo + てあります mostra que alguém realizou a ação de propósito visando um efeito, e o objeto recebe が.",
    askHint: "飾る (Grupo I) → 飾って + あります.",
  },
  "mnn30-produce-1": {
    cue: "Escreva uma frase sobre algo que você prepara com antecedência (antes de uma viagem, prova ou festa) usando 〜ておきます.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "〜ておきます cobre preparação prévia, organização posterior ou deixar algo em certo estado de propósito.",
    askHint: "Exemplos: 切符を買っておきます / 部屋を掃除しておきます.",
  },
  "notes-jp-nuance-tomaru": {
    prompt: "Qual kanji significa “hospedar-se / passar a noite em um hotel”?",
    optionExplanations: [
      "泊まる (água + branco) significa pernoitar/hospedar-se e pede a partícula に.",
      "止まる significa parar/interromper o movimento (como um carro, ônibus ou relógio).",
    ],
    askHint:
      "Ambos se leem とまります: 泊まる = hospedar-se/pernoitar; 止まる = parar.",
  },
  "notes-jp-transform-teoku": {
    cue: "Diga que você vai comprar as passagens com antecedência antes da viagem",
    explanation:
      "〜ておきます expressa fazer algo antecipadamente como preparação.",
    askHint:
      "Também se usa para deixar algo em um estado de propósito: 置いておきます (deixar colocado).",
  },

  // =========================================================================
  // mnn-31 (7 items)
  // =========================================================================
  "mnn31-listen-1": {
    variants: [
      {
        question: "O que o falante está pensando em fazer no feriado prolongado?",
        correctAnswer: "Ir a Quioto com amigos para visitar templos antigos",
        distractors: [
          "Visitar um amigo que acabou de se mudar para Tóquio",
          "Ficar em casa durante o feriado para estudar história",
          "Fazer uma viagem sozinho para Quioto no próximo inverno",
        ],
        translation:
          "Neste feriado prolongado, estou pensando em ir a Quioto com amigos para ver templos antigos.",
        note: "Forma volitiva (意向形) + と思っています — estar pensando em / planejando fazer",
      },
      {
        question: "O que é verdade sobre a mudança do falante?",
        correctAnswer:
          "Está prevista para o fim do mês que vem, mas ele ainda não começou a empacotar nada",
        distractors: [
          "Ele já terminou de empacotar tudo e se muda amanhã",
          "Ele cancelou a mudança prevista para o fim deste mês",
          "Ele se mudou no mês passado e ainda não desfez as malas",
        ],
        translation:
          "Está previsto para eu me mudar no fim do mês que vem, mas ainda não comecei a arrumar a mudança.",
        note: "V-辞書形 + 予定です — estar previsto/marcado para",
      },
    ],
    askHint:
      "Preste atenção em 〜ようと思っています (estar pensando em), 〜つもりです (pretender) e 〜予定です (estar previsto/agendado).",
  },
  "mnn31-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Estou pensando em fazer intercâmbio no Japão no verão do ano que vem. A partida está prevista para julho.",
    askHint:
      "Combina intenção pessoal em andamento (留学しようと思っています) com um cronograma definido (七月の予定です).",
  },
  "mnn31-speak-1": {
    cue: "Diga em voz alta: Conte a um colega que você está pensando em descansar com calma em casa neste fim de semana.",
    englishGloss:
      "Estou pensando em descansar tranquilamente em casa neste fim de semana.",
    askHint:
      "No Grupo I, a forma volitiva troca u → o + う: 休む → 休もう + と思っています.",
  },
  "mnn31-nuance-1": {
    prompt:
      "Você quer avisar sua equipe: “A reunião está prevista para terminar às 15h”. Qual estrutura combina com um horário oficial?",
    optionExplanations: [
      "予定です expressa programação ou cronograma oficial e combina naturalmente com eventos como 会議.",
      "つもりです expressa a intenção firme de uma pessoa — um evento inanimado como uma reunião não tem つもり.",
      "Volitiva + と思っています indica um pensamento ou desejo pessoal contínuo, não um cronograma objetivo.",
    ],
    askHint:
      "Use 予定です para agendas e cronogramas; use つもりです ou 意向形 + と思っています para intenções pessoais.",
  },
  "mnn31-transform-1": {
    cue: "Transforme em uma intenção pessoal contínua usando Forma volitiva + と思っています",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Verbos do Grupo II tiram る e acrescentam よう na forma volitiva: 覚える → 覚えよう + と思っています.",
    askHint: "覚える é do Grupo II → 覚えよう (e não 覚えおう).",
  },
  "mnn31-produce-1": {
    cue: "Escreva uma frase compartilhando um plano ou meta pessoal para o próximo mês ou ano usando 〜ようと思っています ou 〜つもりです.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "〜ようと思っています soa reflexivo e em andamento (“estou pensando em”); 〜つもりです afirma uma decisão pessoal mais firme.",
    askHint: "Exemplos: 旅行しようと思っています / お酒を飲まないつもりです.",
  },
  "mnn31-cloze-volitional": {
    cue: "Use a forma volitiva + と思っています (“estou pensando em viajar”)",
    explanation:
      "No Grupo I, a sílaba da fileira u muda para a fileira o + う (行く → 行こう) para formar o volitivo.",
    askHint:
      "〜ようと思っています = intenção em andamento; 〜つもりです = plano mais firme; 〜予定です = plano agendado/previsto.",
  },

  // =========================================================================
  // mnn-32 (7 items)
  // =========================================================================
  "mnn32-reading-package": {
    instruction: READING_INSTRUCTION,
    translation:
      "Ontem no fim da tarde estava prevista a chegada de uma encomenda, mas o trânsito estava congestionado e ela acabou atrasando. Fiquei preocupado se chegaria no horário combinado, mas me avisaram logo e fiquei aliviado.",
    askHint:
      "Combina 予定です (L31), 〜てしまいました (L29), 心配 (L32) e 伝える (L33) usando apenas os kanjis já estudados.",
  },
  "mnn32-listen-1": {
    variants: [
      {
        question: "O que o falante está sugerindo?",
        correctAnswer: "Levar um guarda-chuva, pois pode ser que chova à tarde",
        distractors: [
          "Cancelar os planos da tarde porque já está caindo um temporal",
          "Comprar um guarda-chuva novo perto da estação hoje à noite",
          "Deixar o guarda-chuva em casa já que o tempo vai continuar ensolarado",
        ],
        translation:
          "Pode ser que chova à tarde, então é melhor levar um guarda-chuva.",
        note: "〜かもしれません (talvez / pode ser que) · 〜たほうがいい (conselho)",
      },
      {
        question: "O que o falante aconselha?",
        correctAnswer: "Não se esforçar demais e ir dormir cedo hoje",
        distractors: [
          "Dar uma corridinha leve para espantar a febre",
          "Ficar acordado até tarde para colocar o trabalho em dia",
          "Deixar de tomar o remédio porque a febre já passou",
        ],
        translation:
          "Pode ser que você ainda esteja com febre, então não se esforce demais — é melhor dormir cedo hoje.",
        note: "〜かもしれません · 〜たほうがいいですよ",
      },
      {
        question: "Com o que o falante está preocupado?",
        correctAnswer: "De não chegar a tempo porque o trânsito está parado",
        distractors: [
          "De chegar cedo demais antes de o restaurante abrir",
          "De se perder porque esqueceu o endereço do encontro",
          "De o compromisso ser transferido para outra rua",
        ],
        translation:
          "Como a rua está congestionada, talvez eu não chegue a tempo do compromisso.",
        note: "間に合わないかもしれません — pode ser que não chegue a tempo",
      },
    ],
    askHint:
      "Preste atenção em 〜かもしれません (talvez / pode ser que), 〜でしょう (provavelmente) e 〜たほうがいい (é melhor fazer).",
  },
  "mnn32-speak-advice": {
    cue: "Diga em voz alta: Aconselhe um amigo cansado a não se esforçar demais.",
    englishGloss: "É melhor você não se esforçar demais.",
    askHint:
      "V-ない + ほうがいいです dá um conselho gentil para evitar fazer algo.",
  },
  "mnn32-cloze-1": {
    cue: "Dê um conselho usando V-た + ほうがいいです (“Já que está com febre, é melhor dormir cedo hoje”)",
    explanation:
      "O conselho afirmativo usa a forma た antes de ほうがいいです (寝たほうがいいですよ), mesmo se referindo a uma ação futura!",
    askHint:
      "Conselho afirmativo = V-た + ほうがいい; conselho negativo = V-ない + ほうがいい.",
  },
  "mnn32-transform-1": {
    cue: "Suavize a previsão para uma possibilidade incerta (“Talvez neve amanhã”) usando 〜かもしれません",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Passe o verbo para a forma simples (降る) e acrescente かもしれません para expressar “talvez / pode ser que”.",
    askHint:
      "Forma simples (sem だ para adj-な/substantivo) + かもしれません.",
  },
  "mnn32-produce-1": {
    cue: "Dê um conselho amigável a alguém que pegou um resfriado ou está se preparando para uma prova usando V-た / V-ない + ほうがいいです.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "Acrescentar よ ou と思います suaviza ほうがいいです para que soe acolhedor em vez de autoritário.",
    askHint:
      "Atenção à forma: 飲んだほうがいい (fazer) vs. 無理をしないほうがいい (não fazer).",
  },
  "notes-jp-nuance-soudesu": {
    prompt:
      "Você vê nuvens pesadas e cinzentas e quer dizer “Parece que vai chover” (impressão visual).",
    optionExplanations: [
      "Radical de V-ます + そうです expressa impressão visual direta (“parece que vai...”).",
      "Forma simples + そうです relata algo ouvido de terceiros (“ouvi na previsão que vai chover”).",
    ],
    askHint:
      "Radical + そうです (おいしい → おいしそうです) = parece; Forma simples + そうです (おいしいそうです) = ouvi dizer que.",
  },

  // =========================================================================
  // mnn-33 (8 items)
  // =========================================================================
  "mnn33-nuance-request": {
    prompt:
      "Você quer pedir a um colega que passe um recado a um cliente — algo fora das tarefas habituais dele. Qual opção soa mais respeitosa?",
    optionExplanations: [
      "〜てください pressupõe que o pedido faz parte da função ou obrigação normal do ouvinte.",
      "〜ていただけませんか reconhece que você está pedindo um favor além da obrigação estrita da pessoa.",
    ],
    askHint:
      "Regra prática: 〜てください para tarefas de rotina; 〜ていただけませんか ao pedir um favor extra ou falar com superiores.",
  },
  "mnn33-cloze-prohibitive": {
    cue: "Escreva a forma proibitiva direta usando 〜な (“Não jogue lixo”)",
    explanation:
      "A forma proibitiva (禁止) simplesmente acrescenta な à forma de dicionário — em todos os grupos verbais.",
    askHint:
      "Diferente do imperativo (命令, onde o Grupo I muda u→e e o Grupo II troca る→ろ), o proibitivo é sempre Forma de dicionário + な.",
  },
  "mnn33-transform-reported": {
    cue: "Relate o que Tanaka disse mais cedo: “Amanhã vou me atrasar um pouco”",
    explanation:
      "Use a forma simples + と言っていました para transmitir o que alguém disse (especialmente ao passar um recado adiante).",
    askHint:
      "と言いました = disse diretamente para mim; と言っていました = comentou ou repassou indiretamente.",
  },
  "mnn33-listen-1": {
    variants: [
      {
        question: "O que o falante está pedindo?",
        correctAnswer: "Para avisar Tanaka que a reunião de amanhã começa às 15h",
        distractors: [
          "Para cancelar a reunião de amanhã porque Tanaka vai faltar",
          "Para perguntar a Tanaka se a reunião de hoje às 15h pode passar para amanhã",
          "Para lembrar Tanaka de chegar três horas mais cedo hoje",
        ],
        translation:
          "Com licença, você poderia avisar o Sr. Tanaka que a reunião de amanhã é a partir das 15h?",
        note: "〜と伝えていただけませんか — você poderia avisar/repassar que...",
      },
      {
        question: "O que significa a placa?",
        correctAnswer: "Não entre — a entrada é proibida",
        distractors: [
          "Você pode entrar livremente após assinar na recepção",
          "Não fique parado perto da porta enquanto espera",
          "A loja está fechada hoje para reforma",
        ],
        translation:
          "Ali está escrito “Entrada Proibida”. Significa “por favor, não entre”.",
        note: "〜という意味です — significa que...",
      },
      {
        question: "Qual é o aviso na placa?",
        correctAnswer: "Nunca toque nesta máquina porque é perigosa",
        distractors: [
          "Desligue a máquina antes de apertar o botão",
          "Só toque na máquina se ela fizer um barulho alto",
          "Afaste a máquina da porta com cuidado",
        ],
        translation:
          "Está escrito para não tocar de jeito nenhum nesta máquina porque é perigosa.",
        note: "V-辞書形 + な (禁止形) — proibição forte",
      },
    ],
    askHint:
      "Preste atenção em 〜という意味 (significa...), 〜と書いてあります (está escrito...) e 〜と伝えていただけませんか (você poderia avisar...).",
  },
  "mnn33-speak-relay": {
    cue: "Diga em voz alta: Peça com educação a alguém que avise Tanaka que você chegará às 10h amanhã.",
    englishGloss:
      "Você poderia avisar o Sr. Tanaka que eu chego às 10h amanhã, por favor?",
    askHint: "Forma simples (来る) + と + 伝えていただけませんか.",
  },
  "mnn33-speak-desk": {
    cue: "Diga em voz alta: Informe a quem ligou que Tanaka saiu da mesa no momento.",
    englishGloss: "O Sr. Tanaka não está na mesa dele no momento.",
    askHint:
      "Expressão educada padrão no ambiente de trabalho: 席を外しています.",
  },
  "mnn33-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Na entrada está escrito “Uso Proibido”. Como está quebrado, significa “não use”.",
    askHint:
      "Combina citação de placas da Lição 33 (〜と書いてあります), forma proibitiva (使うな) e explicação (〜という意味です).",
  },
  "mnn33-produce-1": {
    cue: "Escreva uma frase explicando o que uma placa diz ou significa (〜と書いてあります / 〜という意味です), ou pedindo com educação para alguém passar um recado (〜と伝えていただけませんか).",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "A Lição 33 prepara você para citar placas, definir palavras ou símbolos e repassar recados com cortesia no trabalho.",
    askHint:
      "Mantenha a oração citada na forma simples antes de と (ex.: 明日休むと伝えていただけませんか).",
  },

  // =========================================================================
  // mnn-34 (7 items)
  // =========================================================================
  "mnn34-listen-1": {
    variants: [
      {
        question: "Como o falante conseguiu terminar a montagem?",
        correctAnswer: "Seguindo o manual de instruções, em cerca de 30 minutos",
        distractors: [
          "Sem ler o manual, levando mais de três horas",
          "Pedindo a um vendedor da loja para montar depois de 30 minutos",
          "Ele desistiu no meio porque o manual estava faltando",
        ],
        translation:
          "Quando montei exatamente conforme o manual de instruções, ficou pronto em uns trinta minutos.",
        note: "N のとおりに — exatamente conforme / seguindo N",
      },
      {
        question: "O que o falante fez hoje de manhã?",
        correctAnswer: "Saiu de casa sem tomar café da manhã porque estava com pressa",
        distractors: [
          "Tomou um café da manhã rápido em casa antes de sair cedo",
          "Ficou em casa a manhã toda depois do café da manhã",
          "Pulou o almoço no trabalho porque acordou atrasado",
        ],
        translation:
          "Como hoje eu estava com pressa, saí de casa sem tomar café da manhã.",
        note: "V-ないで — sem fazer V",
      },
    ],
    askHint:
      "Preste atenção em 〜とおりに (conforme / seguindo instruções), 〜あとで (depois de) e 〜ないで (sem fazer).",
  },
  "mnn34-speak-manual": {
    cue: "Diga em voz alta: Peça a alguém para dobrar o papel seguindo esta linha.",
    englishGloss: "Por favor, dobre seguindo esta linha.",
    askHint: "Substantivo + の + とおりに = conforme / seguindo [substantivo].",
  },
  "mnn34-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Depois de praticar exatamente como o professor disse, fiz a apresentação. Fiquei muito feliz porque consegui falar sem olhar as anotações.",
    askHint:
      "Integra os três padrões da Lição 34: V-た + とおりに, V-た + あとで e V-ないで.",
  },
  "mnn34-nuance-1": {
    prompt:
      "Você quer dizer “Saí sem levar guarda-chuva”. Qual frase usa o conector negativo correto?",
    optionExplanations: [
      "〜なくて expressa causa/motivo (“porque não tinha guarda-chuva, saí”), o que não faz sentido aqui.",
      "あとで só vem depois de V-た ou N の — nunca depois de V-ない.",
      "V-ないで expressa fazer a ação B sem fazer a ação A (“saí sem levar guarda-chuva”).",
    ],
    askHint: "V1-ないで V2 = fazer V2 sem fazer V1 (ou em vez de fazer V1).",
  },
  "mnn34-cloze-1": {
    cue: "Use V-た + あとで para marcar sequência (“depois que o trabalho terminar, vamos comer juntos”)",
    explanation:
      "Use sempre a forma た antes de あとで (終わったあとで), mesmo ao falar sobre o futuro.",
    askHint:
      "Compare V-辞書形 + まえに (L18, antes de) com V-た + あとで (L34, depois de).",
  },
  "mnn34-transform-1": {
    cue: "Junte em uma só frase usando V-ないで (“li o jornal japonês sem olhar o dicionário”)",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Transforme 見ません em 見ないで para mostrar o modo negativo que acompanha a ação (“sem olhar”).",
    askHint: "Forma ない (見ない) + で = 見ないで.",
  },
  "mnn34-produce-1": {
    cue: "Escreva uma frase sobre sua rotina ou sobre seguir instruções usando 〜とおりに, 〜あとで ou 〜ないで.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "Os três conectores da Lição 34 deixam claros o modo exato, a ordem das ações ou etapas puladas em relatos do dia a dia.",
    askHint:
      "Confira o tempo verbal antes de cada conector: V-た + とおりに / あとで; V-ない + で.",
  },

  // =========================================================================
  // mnn-35 (11 items)
  // =========================================================================
  "mnn35-cloze-ba-cond": {
    cue: "Use a condicional em ば (“Se você apertar este botão”)",
    explanation:
      "No Grupo I, a sílaba da fileira u muda para a fileira e + ば (押す → 押せば).",
    askHint:
      "Condicional ば no Grupo I: す → せば, く → けば, む → めば, う → えば.",
  },
  "mnn35-nuance-nara": {
    prompt:
      "Seu amigo diz: “Quero visitar uma estação de águas termais”. Qual condicional retoma naturalmente o assunto dele (“Se for águas termais, Hakone é ótimo”)?",
    optionExplanations: [
      "なら retoma um tópico trazido pelo ouvinte para oferecer um conselho ou recomendação sobre ele.",
      "〜と indica resultados automáticos e inevitáveis, soando artificial para recomendações pessoais.",
    ],
    askHint: "Use N なら para responder ao que a outra pessoa acabou de mencionar.",
  },
  "mnn35-transform-bahodo": {
    cue: "Expresse “Quanto mais ouço esta música, mais eu gosto dela” usando 〜ば〜ほど",
    explanation:
      "Estrutura: [V na forma ば] + [V na forma de dicionário] + ほど = “quanto mais se faz V, mais...”.",
    askHint: "Repita o mesmo verbo: 聴けば + 聴く + ほど.",
  },
  "mnn35-speak-advice": {
    cue: "Diga em voz alta: Recomende o outono caso alguém vá viajar para Quioto.",
    englishGloss: "Se você for para Quioto, o outono é ótimo.",
    askHint: "Condicional de tópico: 京都へ行くなら + recomendação.",
  },
  "mnn35-listen-1": {
    variants: [
      {
        question: "Como o ouvinte pode ver um mapa detalhado?",
        correctAnswer: "Clicando neste botão",
        distractors: [
          "Baixando um aplicativo separado na loja",
          "Diminuindo o zoom duas vezes na tela principal",
          "Pedindo uma cópia impressa na recepção",
        ],
        translation:
          "Se você clicar neste botão, dá para ver um mapa detalhado.",
        note: "V-ば — condição geral (“se você clicar...”)",
      },
      {
        question: "O que o falante recomenda para uma viagem a Quioto?",
        correctAnswer: "Ir em novembro, quando as folhas de outono estão lindas",
        distractors: [
          "Visitar em abril para ver as cerejeiras antes das multidões",
          "Evitar novembro porque os hotéis ficam completamente lotados",
          "Pegar um ônibus noturno em vez do trem-bala",
        ],
        translation:
          "Se você for viajar para Quioto, novembro — quando as folhas de outono ficam lindas — é a melhor época.",
        note: "〜なら — responde a um assunto/plano com recomendação",
      },
    ],
    askHint:
      "Preste atenção em 〜ば (condicional “se”), 〜なら (condicional de tópico) e 〜ば〜ほど (“quanto mais..., mais...”).",
  },
  "mnn35-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Quando chega a primavera e o tempo esquenta, as cerejeiras do parque florescem todas de uma vez. Se você for fazer hanami, recomendo ir de manhã cedo, quando há menos gente.",
    askHint:
      "Note as duas condicionais: 暖かくなれば (condição sazonal geral) e お花見をするなら (retomando o tema para dar uma dica).",
  },
  "mnn35-speak-1": {
    cue: "Diga em voz alta: Explique que, se tomar este remédio, o resfriado melhora rápido.",
    englishGloss: "Se você tomar este remédio, o resfriado passa rapidinho.",
    askHint:
      "Grupo I u→e + ば: 飲む → 飲めば. 治る (なおる) é intransitivo (“sarar / melhorar”).",
  },
  "mnn35-nuance-1": {
    prompt:
      "Um amigo comenta: “Estou pensando em comprar uma câmera neste fim de semana”. Você quer indicar uma boa loja em Akihabara. Qual frase soa mais natural?",
    optionExplanations: [
      "〜なら retoma diretamente o assunto mencionado pelo ouvinte (“se você vai comprar uma câmera...”) para dar uma sugestão.",
      "〜ば implica uma relação hipotética de causa e efeito, em vez de reagir ao plano do ouvinte.",
      "〜と expressa consequências automáticas e inevitáveis, não combinando com recomendações.",
    ],
    askHint:
      "Use 〜なら ao reagir a algo que a pessoa acabou de dizer que quer fazer ou que lhe interessa.",
  },
  "mnn35-cloze-1": {
    cue: "Conjugue na condicional ば (“se você ler com atenção”)",
    explanation:
      "Verbos do Grupo I trocam o som final u pela fileira e + ば: 読む → 読めば.",
    askHint: "Grupo I: u → e + ば; Grupo II: る → れば; 来る → 来れば; する → すれば.",
  },
  "mnn35-transform-1": {
    cue: "Reescreva usando 〜ば〜ほど (“Quanto mais se pratica japonês, melhor se fica”)",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Repita o verbo como V-ば + V-dicionário + ほど para indicar progressão proporcional (“quanto mais X, mais Y”).",
    askHint: "Estrutura: [V-ば] + [V-dicionário] + ほど〜 (ex.: 練習すればするほど / 読めば読むほど).",
  },
  "mnn35-produce-1": {
    cue: "Escreva uma frase condicional dando uma condição ou conselho sobre clima, viagem ou estudos usando 〜ば ou 〜なら.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "Lembre-se do adjetivo-い irregular いい → よければ, e use なら diretamente após substantivos ou verbos na forma simples.",
    askHint: "Exemplos: 時間があれば〜, 日本料理なら〜, 安ければ〜.",
  },

  // =========================================================================
  // mnn-36 (11 items)
  // =========================================================================
  "mnn36-cloze-youninaru": {
    cue: "Expresse uma nova habilidade conquistada com o tempo (“passei a conseguir ler os kanjis”)",
    explanation:
      "Verbo potencial + ようになりました descreve uma mudança gradual de capacidade.",
    askHint: "Estrutura: V-potencial + ようになりました = passou a conseguir fazer V.",
  },
  "mnn36-nuance-younishiteiru": {
    prompt:
      "Você quer dizer “Faço questão de caminhar todo dia pela minha saúde”. Qual estrutura expressa um hábito intencional?",
    optionExplanations: [
      "V-辞書形 + ようにしています expressa um esforço consciente e hábito mantido no dia a dia.",
      "〜ようになりました descreve uma mudança ocorrida (“passei a caminhar”), e não o esforço deliberado contínuo.",
    ],
    askHint:
      "ようにしています = procurar manter o hábito deliberadamente; ようになりました = passar a / tornar-se capaz de.",
  },
  "mnn36-produce-youni": {
    cue: "Escreva 1 frase sobre um hábito saudável ou de estudo que você procura manter usando 〜ようにしています.",
    explanation:
      "Use V-辞書形 + ようにしています para hábitos positivos e V-ない + ようにしています para o que você procura evitar.",
    askHint: "Exemplos: 野菜を食べるようにしています / 遅れないようにしています.",
  },
  "mnn36-speak-habit": {
    cue: "Diga em voz alta: Comente que você procura escrever um pouquinho de kanji todos os dias.",
    englishGloss: "Eu procuro escrever um pouquinho de kanji todo dia.",
    askHint: "〜ずつ = aos poucos / um pouco de cada vez; 〜ようにしています = procurar fazer / manter o hábito de.",
  },
  "mnn36-listen-1": {
    variants: [
      {
        question: "Como mudou a leitura em japonês do falante?",
        correctAnswer:
          "Agora ele consegue ler jornais aos poucos, embora no começo não conseguisse nada",
        distractors: [
          "Ele parou de ler jornais depois que chegou ao Japão",
          "Ele já conseguia ler jornais fluentemente desde o primeiro dia",
          "Ele ainda não consegue ler uma única palavra do jornal",
        ],
        translation:
          "Quando tinha acabado de chegar ao Japão eu não conseguia ler nada, mas ultimamente passei a conseguir ler jornal aos poucos.",
        note: "V-potencial + ようになりました — ganho gradual de habilidade",
      },
      {
        question: "Qual hábito diário o falante procura manter?",
        correctAnswer: "Subir de escada em vez de usar o elevador sempre que possível",
        distractors: [
          "Pegar o elevador todas as manhãs para economizar energia",
          "Subir escadas correndo só nos fins de semana na academia",
          "Ir a pé para o escritório em vez de pegar o trem",
        ],
        translation:
          "Pela minha saúde, procuro evitar o elevador ao máximo e ir de escada.",
        note: "V-dicionário / V-ない + ようにしています — esforço ou hábito contínuo",
      },
    ],
    askHint:
      "Preste atenção em 〜ように (para que), 〜ようになりました (passou a conseguir / começou a) e 〜ようにしています (procurar manter o hábito de).",
  },
  "mnn36-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Para que eu possa fazer a viagem do ano que vem, procuro guardar um pouco de dinheiro todo mês. Ultimamente tenho comido menos fora e passei a conseguir cozinhar minhas próprias refeições.",
    askHint:
      "Três padrões da Lição 36 em duas frases: 行けるように (objetivo), 貯金するようにしています (hábito) e 作れるようになりました (nova habilidade).",
  },
  "mnn36-speak-1": {
    cue: "Diga em voz alta: Explique que você procura estudar kanji nem que seja um pouquinho todo dia.",
    englishGloss: "Eu procuro estudar kanji nem que seja um pouquinho todo dia.",
    askHint:
      "V-dicionário + ようにしています expressa uma rotina consciente que você faz questão de manter.",
  },
  "mnn36-nuance-1": {
    prompt:
      "Você quer dizer “Vou anotar para não esquecer”. Qual frase usa 〜ように corretamente?",
    optionExplanations: [
      "V-ない + ように combina naturalmente com verbos não volitivos como 忘れない (“para que eu não esqueça”).",
      "〜ために exige verbo de ação voluntária e soa estranho com o não volitivo 忘れない.",
      "ようにしています descreve um hábito contínuo, não uma finalidade pontual de prevenção.",
    ],
    askHint:
      "Use 〜ように (e não 〜ために) com verbos potenciais (話せる), わかる e prevenção na negativa (忘れない・遅れない).",
  },
  "mnn36-cloze-1": {
    cue: "Complete com a forma potencial + ようになりました (“passei a conseguir nadar”)",
    explanation:
      "A forma potencial de 泳ぐ (Grupo I) é 泳げる; combine com ようになりました para indicar uma habilidade recém-adquirida.",
    askHint: "泳ぐ (u) → 泳げる (e + る). Conecte diretamente antes de ようになりました.",
  },
  "mnn36-transform-1": {
    cue: "Junte em uma única frase usando 〜ように (“Fale devagar para que todos entendam”)",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Use a forma de dicionário do verbo não volitivo わかる + ように para expressar o resultado desejado (“para que entendam”).",
    askHint: "Estrutura: [V não volitivo na forma de dicionário / V-ない] + ように、[ação].",
  },
  "mnn36-produce-1": {
    cue: "Descreva um hábito diário saudável ou produtivo que você procura manter usando 〜ようにしています.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "Use V-dicionário + ようにしています para hábitos positivos e V-ない + ようにしています para coisas que você procura evitar.",
    askHint: "Exemplos: 早く寝るようにしています / 甘いものを食べすぎないようにしています.",
  },

  // =========================================================================
  // mnn-37 (11 items)
  // =========================================================================
  "mnn37-cloze-passive": {
    cue: "Coloque 踏む (pisar) na voz passiva no passado (“pisaram no meu pé”)",
    explanation:
      "No Grupo I, む → まれる (踏まれる); passado educado → 踏まれました.",
    askHint:
      "A voz passiva indireta/adversativa expressa um acontecimento indesejado que afetou você.",
  },
  "mnn37-nuance-niyotte": {
    prompt:
      "Qual partícula indica corretamente a autoria histórica em “O Conto de Genji foi escrito por Murasaki Shikibu”?",
    optionExplanations: [
      "〜によって indica o criador, inventor, arquiteto ou autor de uma obra.",
      "に sozinho soa como uma ação interpessoal, e não como autoria histórica.",
    ],
    askHint:
      "Livros, invenções e construções usam 〜によって + verbo na voz passiva.",
  },
  "mnn37-transform-passive": {
    cue: "Reescreva da sua perspectiva usando a voz passiva (“Fui elogiado pelo professor”)",
    explanation:
      "A pessoa afetada vira o tópico (わたしは), o agente recebe に (先生に) e 褒める (Grupo II) → 褒められる.",
    askHint: "Na passiva do Grupo II, tira-se る e acrescenta-se られる.",
  },
  "mnn37-reading-airport": {
    instruction: READING_INSTRUCTION,
    translation:
      "O Aeroporto de Kansai foi construído aterrando o mar. Como não há problema de barulho, ele é utilizado 24 horas por dia.",
    askHint:
      "Note duas passivas inanimadas: 造られました (foi construído) e 利用されています (é utilizado).",
  },
  "mnn37-listen-1": {
    variants: [
      {
        question: "O que aconteceu com o falante no trem hoje de manhã?",
        correctAnswer: "Um desconhecido pisou no pé dele no trem lotado",
        distractors: [
          "Ele pisou sem querer na bolsa de um desconhecido ao embarcar",
          "Ele derrubou o celular na plataforma e rachou a tela",
          "Ele levou bronca do condutor por ocupar dois assentos",
        ],
        translation:
          "Hoje de manhã, no trem lotado, um desconhecido pisou no meu pé e doeu demais.",
        note: "Passiva adversativa/de posse: 足を踏まれる — ter o pé pisado",
      },
      {
        question: "O que se diz sobre o castelo?",
        correctAnswer:
          "Foi construído há 400 anos por um senhor feudal famoso",
        distractors: [
          "Foi destruído em um incêndio há 400 anos e nunca foi reconstruído",
          "Vai abrir ao público pela primeira vez no ano que vem",
          "Foi projetado por um arquiteto estrangeiro há 40 anos",
        ],
        translation:
          "Este castelo foi construído há 400 anos por um daimiô famoso.",
        note: "〜によって + passiva — indica o criador ou descobridor de uma obra/monumento",
      },
    ],
    askHint:
      "Preste atenção nos verbos na passiva (〜られる / 〜された), no agente marcado por に e em criadores históricos marcados por 〜によって.",
  },
  "mnn37-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Na apresentação da semana passada, fui elogiado pelo professor pela boa pronúncia. Mas, no caminho de volta, peguei uma chuva repentina e minha roupa ficou encharcada.",
    askHint:
      "Compare a passiva direta (先生に褒められました) com a passiva adversativa com verbo intransitivo (雨に降られました).",
  },
  "mnn37-speak-1": {
    cue: "Diga em voz alta: Conte a um amigo que você foi convidado para o casamento do Yamada.",
    englishGloss: "Fui convidado para o casamento do Sr. Yamada.",
    askHint: "Passiva do Grupo III: する → される (招待する → 招待される).",
  },
  "mnn37-nuance-1": {
    prompt:
      "Você quer apresentar um dado de museu: “O Conto de Genji foi escrito por Murasaki Shikibu”. Qual partícula marca a autora com naturalidade?",
    optionExplanations: [
      "に é usado em passivas pessoais, enquanto obras criativas, invenções e descobertas pedem によって.",
      "〜によって + passiva é a estrutura padrão para livros, pinturas, edifícios e invenções.",
      "から indica matéria-prima que muda de forma (ex.: 米から作られます), não autores.",
    ],
    askHint:
      "Use によって para criadores/inventores; で para materiais visíveis (木で作られる); から para matérias-primas transformadas (ぶどうから作られる).",
  },
  "mnn37-cloze-1": {
    cue: "Coloque o verbo na passiva educada no passado (“levei bronca da minha mãe”)",
    explanation:
      "Grupo I 叱る (u) → 叱られる (a + れる), e depois conjuga como verbo do Grupo II → 叱られました.",
    askHint:
      "Todo verbo na voz passiva passa a conjugar como Grupo II (叱られる → 叱られます → 叱られました).",
  },
  "mnn37-transform-1": {
    cue: "Reescreva da sua perspectiva usando a voz passiva (“Meu irmão mais novo quebrou meu computador”)",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Coloque você (わたしは) como tópico, marque o agente com に (弟に), mantenha o objeto com を e passe o verbo para a passiva.",
    askHint: "壊す (Grupo I) → 壊される → 壊されました.",
  },
  "mnn37-produce-1": {
    cue: "Escreva uma frase sobre uma situação em que alguém elogiou, convidou ou causou algum transtorno a você usando a voz passiva.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "Mantenha a pessoa afetada (você) como tópico e marque quem praticou a ação com に.",
    askHint:
      "Verbos úteis na passiva: 褒められました, 誘われました, 頼まれました, 踏まれました, 降られました.",
  },

  // =========================================================================
  // mnn-38 (11 items)
  // =========================================================================
  "mnn38-cloze-no-wo": {
    cue: "Use o nominalizador の + partícula (“Esqueci de trancar a porta”)",
    explanation:
      "忘れる pede objeto direto marcado por を → V-辞書形 + のを忘れました.",
    askHint:
      "のは + Adj; のが + 好き/上手/速い; のを + 忘れました/知っています.",
  },
  "mnn38-nuance-no-particles": {
    prompt:
      "Qual partícula combina naturalmente com 上手です (“Ele desenha muito bem”)?",
    optionExplanations: [
      "好き, 嫌い, 上手, 下手, 速い e 遅い pedem が → V-辞書形 + のが.",
      "上手 é um adjetivo que pede が, e não um verbo transitivo que pede を.",
    ],
    askHint: "Lembre-se da Lição 9: 好き・上手・下手 sempre usam が!",
  },
  "mnn38-transform-cleft": {
    cue: "Destaque “uma cidadezinha à beira-mar” usando 〜のは N です",
    explanation:
      "Coloque a oração de fundo na forma simples + のは e posicione o substantivo destacado antes de です.",
    askHint: "Estrutura: [Oração simples] のは [Substantivo em destaque] です.",
  },
  "mnn38-speak-nominalizer": {
    cue: "Diga em voz alta: Comente que você gosta de cultivar flores na varanda.",
    englishGloss: "Eu gosto de cultivar flores na varanda.",
    askHint: "Nominalize 育てる com の + が antes de 好きです.",
  },
  "mnn38-listen-1": {
    variants: [
      {
        question: "O que o falante esqueceu de fazer?",
        correctAnswer: "Desligar o ar-condicionado ao sair de casa",
        distractors: [
          "Trancar a porta da frente antes de pegar o trem",
          "Levar guarda-chuva mesmo com previsão de chuva",
          "Ligar o aquecedor antes de sair do escritório",
        ],
        translation:
          "Ai, que problema! Quando saí de casa, acabei esquecendo de desligar o ar-condicionado.",
        note: "V-dicionário + のを忘れる — esquecer de fazer V",
      },
      {
        question: "Quando o falante veio ao Japão pela primeira vez?",
        correctAnswer: "No Ano-Novo, há cinco anos",
        distractors: [
          "No verão passado, durante umas férias de cinco semanas",
          "Há quinze anos, na primavera",
          "No próximo Ano-Novo, pela primeira vez",
        ],
        translation:
          "Foi no Ano-Novo de cinco anos atrás que eu vim ao Japão pela primeira vez.",
        note: "〜のは [foco] です — destaca tempo, lugar ou motivo no final da frase",
      },
    ],
    askHint:
      "Preste atenção em V-simples + のは / のが / のを (transformando uma ação em substantivo) e na estrutura de ênfase 〜のは〜です.",
  },
  "mnn38-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Cultivar legumes e flores na varanda é muito gostoso. Mas, nas manhãs corridas, às vezes esqueço de regá-los.",
    askHint:
      "Repare na troca de partícula: 育てるのは楽しい (tópico antes de adjetivo) vs. 水をやるのを忘れる (objeto de 忘れる).",
  },
  "mnn38-speak-1": {
    cue: "Diga em voz alta: Pergunte a um colega se ele sabia que o Sr. Sato foi internado ontem.",
    englishGloss: "Você sabia que o Sr. Sato foi internado ontem?",
    askHint:
      "Forma simples + のを知っていますか = “Você sabia que...?”. (Use が dentro da oração subordinada: 佐藤さんが).",
  },
  "mnn38-nuance-1": {
    prompt:
      "Você quer dizer “Adoro assistir a filmes antigos em dias de chuva”. Qual partícula combina com 好き depois do nominalizador の?",
    optionExplanations: [
      "好き pede が (e não を) para aquilo de que se gosta.",
      "ので significa “porque / como”, e não nominalização.",
      "V-dicionário + のが combina naturalmente com 好き・嫌い・上手・下手・早い・遅い.",
    ],
    askHint:
      "Combine a partícula com o que vem depois: 〜のは [Adj], 〜のが 好き/上手/早い, 〜のを 忘れる/知っている.",
  },
  "mnn38-cloze-1": {
    cue: "Nominalize o verbo para dizer “carregar bagagem pesada dá trabalho”",
    explanation:
      "Use forma de dicionário + のは para transformar a ação no tópico do adjetivo 大変です.",
    askHint: "Estrutura: [V-dicionário] + のは + [adjetivo] です.",
  },
  "mnn38-transform-1": {
    cue: "Reescreva como frase clivada enfatizando 北海道 (“Onde eu nasci foi em Hokkaido”)",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Coloque o substantivo em destaque (北海道) antes de です e envolva o restante com 〜のは (trocando は por が dentro da oração).",
    askHint: "Estrutura: [oração na forma simples] + のは + [substantivo em foco] です.",
  },
  "mnn38-produce-1": {
    cue: "Escreva uma frase sobre uma atividade de que você gosta, em que manda bem ou que esqueceu de fazer recentemente usando のが ou のを.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "O nominalizador の permite que qualquer ação na forma simples funcione como substantivo com fluidez na conversa.",
    askHint: "Exemplos: 写真を撮るのが好きです / 書類を整理するのを忘れました.",
  },

  // =========================================================================
  // mnn-39 (11 items)
  // =========================================================================
  "mnn39-cloze-node": {
    cue: "Conecte o motivo de forma educada usando 〜ので (“Como este procedimento é complicado”)",
    explanation:
      "Adjetivos-な e substantivos inserem な antes de ので (複雑なので, 雨なので).",
    askHint: "Igual a んです: adj-な / substantivo + なので.",
  },
  "mnn39-nuance-te-vs-node": {
    prompt:
      "Você quer pedir com educação a um colega que espere um pouco porque ainda não terminou o trabalho. Qual conector é gramatical antes de um pedido?",
    optionExplanations: [
      "〜ので antecede pedidos, convites e intenções com suavidade e correção.",
      "A forma て de causa (〜て / 〜なくて) não pode ser seguida de pedidos, ordens ou intenções.",
    ],
    askHint:
      "Regra: forma て de causa → apenas sentimentos e resultados incontroláveis; 〜ので → funciona com pedidos e justificativas educadas!",
  },
  "mnn39-transform-te-cause": {
    cue: "Ligue o fato gerador à emoção com a forma て (“Fiquei aliviado ao ouvir a notícia”)",
    explanation:
      "A forma て do verbo conecta diretamente uma experiência à emoção que ela provocou (びっくりする, 安心する, がっかりする).",
    askHint: "聞く → 聞いて + 安心しました.",
  },
  "mnn39-speak-apology": {
    cue: "Diga em voz alta: Peça desculpas pelo atraso porque houve um acidente no caminho.",
    englishGloss:
      "Desculpe pelo atraso, houve um acidente no caminho.",
    askHint: "Combina 途中で, 〜ので e a forma て causal 遅れてすみません.",
  },
  "mnn39-listen-1": {
    variants: [
      {
        question: "Por que o falante vai se atrasar para a reunião de hoje?",
        correctAnswer: "Porque os trens pararam de circular por causa de um tufão",
        distractors: [
          "Porque perdeu a hora e perdeu o trem expresso",
          "Porque o local da reunião mudou para outra estação",
          "Porque uma nevasca fechou a rodovia perto da casa dele",
        ],
        translation:
          "Como os trens acabaram parando por causa do tufão, vou me atrasar um pouco para a reunião de hoje.",
        note: "N で (causa natural) + 〜ので (motivo objetivo e educado)",
      },
      {
        question: "Como o falante se sentiu ao saber da notícia?",
        correctAnswer:
          "Verdadeiramente aliviado por a cirurgia ter corrido bem",
        distractors: [
          "Decepcionado por a cirurgia ter sido adiada",
          "Surpreso por o médico ter mudado o horário",
          "Preocupado porque a recuperação levaria vários meses",
        ],
        translation:
          "Fiquei muito aliviado ao saber que a cirurgia terminou bem.",
        note: "V-て + verbo de emoção (安心する / びっくりする / がっかりする)",
      },
    ],
    askHint:
      "Preste atenção na forma て causal + emoção/resultado (聞いて安心した, 複雑でわからない) e no conector educado 〜ので.",
  },
  "mnn39-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Na prova de ontem, as questões estavam tão complicadas que não consegui terminar tudo dentro do tempo. Mas, como recebi o aviso de aprovação, respirei aliviado.",
    askHint:
      "Note o adjetivo-な causal (複雑で) levando a um resultado não volitivo, além do motivo suave com ので.",
  },
  "mnn39-speak-1": {
    cue: "Diga em voz alta: Peça desculpas com educação pelo atraso porque o ônibus não veio.",
    englishGloss: "Desculpe o atraso, é que o ônibus não passou.",
    askHint:
      "〜ので soa mais suave e objetivo do que から ao dar uma justificativa ou pedir desculpas.",
  },
  "mnn39-nuance-1": {
    prompt:
      "Você quer perguntar com educação ao seu chefe se pode sair mais cedo porque não está se sentindo bem. Qual frase está gramaticalmente correta e educada?",
    optionExplanations: [
      "A forma て de causa não pode ser seguida de ações voluntárias, pedidos ou pedidos de permissão.",
      "〜ので conecta o motivo a um pedido ou pedido de permissão com fluidez e polidez.",
      "悪い é um adjetivo-い, portanto liga-se direto a ので (悪いので); な é só para adj-な e substantivos.",
    ],
    askHint:
      "Forma て causal se restringe a sentimentos e resultados involuntários; use 〜ので para pedidos educados, justificativas e intenções.",
  },
  "mnn39-cloze-1": {
    cue: "Conecte o motivo com substantivo de forma educada usando 〜ので (“como hoje é feriado/folga”)",
    explanation:
      "Substantivos e adjetivos-な exigem な antes de ので: 休み + な + ので → 休みなので.",
    askHint: "Nunca diga 休みだので — troque sempre だ por な antes de ので!",
  },
  "mnn39-transform-1": {
    cue: "Junte usando a forma て de causa (“Fiquei surpreso ao ouvir aquela notícia”)",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Conecte o fato desencadeador diretamente à reação emocional usando V-て: 聞いてびっくりしました.",
    askHint:
      "Reações emocionais comuns depois de V-て: 安心しました, びっくりしました, がっかりしました, うれしかったです.",
  },
  "mnn39-produce-1": {
    cue: "Escreva uma frase educada dando um motivo para mudar de planos ou pedir um favor usando 〜ので.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "〜ので suaviza explicações e funciona naturalmente com justificativas, pedidos e frases educadas.",
    askHint: "Lembre-se: adj-い / verbo + ので; adj-な / substantivo + なので.",
  },

  // =========================================================================
  // mnn-40 (11 items)
  // =========================================================================
  "mnn40-cloze-kadouka": {
    cue: "Incorpore uma pergunta de sim/não (“se o tamanho serve ou não”)",
    explanation:
      "Perguntas subordinadas de sim/não anexam かどうか à forma simples (sem だ em substantivos e adj-な).",
    askHint: "Pergunta com pronome interrogativo → か; pergunta de sim/não → かどうか.",
  },
  "mnn40-nuance-drop-da": {
    prompt: "Qual frase incorpora corretamente “se essa história é verdade”?",
    optionExplanations: [
      "Antes de か e かどうか, substantivos e adjetivos-な perdem だ (本当かどうか, e não 本当だかどうか).",
      "Nunca coloque だ diretamente antes de か ou かどうか.",
    ],
    askHint: "Retire だ antes de か / かどうか: 必要かどうか, 便利かどうか, 本当かどうか.",
  },
  "mnn40-produce-temimasu": {
    cue: "Escreva 1 frase sobre algo novo que você experimentou ou quer experimentar fazer usando 〜てみます / 〜てみたいです.",
    explanation:
      "V-てみます significa “experimentar / tentar fazer X (para ver como fica)”.",
    askHint: "Combinações comuns: 食べてみます, 聞いてみます, 使ってみます, 行ってみます.",
  },
  "mnn40-speak-try-on": {
    cue: "Diga em voz alta: Pergunte se pode experimentar esta calça.",
    englishGloss: "Posso experimentar esta calça?",
    askHint: "Combina 〜てみます (L40) com a permissão 〜てもいいですか (L15).",
  },
  "mnn40-listen-1": {
    variants: [
      {
        question: "O que o cliente quer fazer?",
        correctAnswer: "Experimentar o casaco para ver se o tamanho serve",
        distractors: [
          "Devolver o casaco porque as mangas ficaram curtas demais",
          "Perguntar se o mesmo casaco existe na cor azul",
          "Comprar o casaco na hora sem experimentar",
        ],
        translation:
          "Posso experimentar este casaco rapidinho para ver se o tamanho serve?",
        note: "〜かどうか (se... ou não) + V-てみます (experimentar fazer)",
      },
      {
        question: "O que os falantes vão conferir no painel eletrônico?",
        correctAnswer: "De qual plataforma parte o próximo trem-bala",
        distractors: [
          "Se ainda há assentos livres no trem-bala",
          "Quanto custa a passagem para Osaka hoje",
          "A que horas chegou o último trem local",
        ],
        translation:
          "Vamos conferir no painel eletrônico de qual plataforma sai o próximo shinkansen.",
        note: "Palavra interrogativa ... forma simples + か — pergunta subordinada",
      },
    ],
    askHint:
      "Preste atenção nas perguntas subordinadas com interrogativo (〜か), perguntas de sim/não (〜かどうか) e em experimentar fazer algo (〜てみます).",
  },
  "mnn40-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Vamos pesar esta caixa na balança para ver quantos quilos ela tem. Depois, vou conferir nos correios se dá para enviá-la ao exterior.",
    askHint:
      "Contraste a pergunta subordinada com interrogativo (何キロあるか) com a de sim/não (送れるかどうか).",
  },
  "mnn40-speak-1": {
    cue: "Diga em voz alta: Diga que não sabe se o Sr. Tanaka vem à festa amanhã.",
    englishGloss: "Não sei se o Sr. Tanaka vem à festa amanhã.",
    askHint:
      "Forma simples + かどうか incorpora uma pergunta de sim/não sem pronome interrogativo.",
  },
  "mnn40-nuance-1": {
    prompt:
      "Você quer perguntar a um amigo: “Você sabe se aquele restaurante é silencioso?”. Qual pergunta subordinada está correta?",
    optionExplanations: [
      "Retire だ depois de adjetivos-な e substantivos antes de か ou かどうか!",
      "Adjetivos-な perdem だ antes de かどうか (静かかどうか), e o sujeito interno da oração recebe が.",
      "Orações subordinadas usam a forma simples (nunca です/ます) antes de かどうか.",
    ],
    askHint:
      "Regra para か / かどうか subordinados: forma simples, removendo だ em substantivos e adj-な (休みか / 静かかどうか).",
  },
  "mnn40-cloze-1": {
    cue: "Complete com V-てみます (“Vou perguntar para o professor para ver”)",
    explanation:
      "Anexe みます à forma て (聞く → 聞いて + みます) para expressar tentar/experimentar fazer algo.",
    askHint:
      "〜てみます escreve-se sempre em hiragana (みます), e não com kanji (見ます/観ます).",
  },
  "mnn40-transform-1": {
    cue: "Incorpore a pergunta dentro de 知っていますか (“Você sabe a que horas o trem chega?”)",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Passe o verbo interno para a forma simples (到着します → 到着する), mantenha か e troque は por が na oração subordinada.",
    askHint: "Estrutura: [Sujeito が] + [Interrogativo] + [Forma simples sem だ] + か + 知っていますか.",
  },
  "mnn40-produce-1": {
    cue: "Escreva uma frase sobre algo que você quer conferir ou de que não tem certeza usando 〜かどうか ou 〜てみます.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "Combine perguntas subordinadas com verbos como わかる, 調べる, 確かめる e 聞いてみる.",
    askHint: "Exemplos: 合うかどうか着てみます / 開いているかどうか電話で聞いてみます.",
  },

  // =========================================================================
  // mnn-41 (11 items)
  // =========================================================================
  "mnn41-cloze-kudasaimashita": {
    cue: "Use o verbo honorífico para “o professor gentilmente me explicou”",
    explanation:
      "V-てくださいます é a elevação honorífica de V-てくれます quando um professor ou superior faz algo por você.",
    askHint:
      "Atenção ao radical irregular de くださる em ます: くださいます → くださいました.",
  },
  "mnn41-nuance-itadaku-kudasaru": {
    prompt:
      "Qual frase expressa corretamente “Recebi um dicionário do meu professor”?",
    optionExplanations: [
      "Quando o falante é o sujeito (私は) recebendo de um superior (先生に), usa-se o verbo humilde いただきました.",
      "くださいます exige o superior como sujeito (先生が私にくださいました).",
    ],
    askHint: "Sujeito = 私 → いただきます; Sujeito = 先生/部長 → くださいます.",
  },
  "mnn41-transform-polite-favor": {
    cue: "Eleve para japonês respeitoso/honorífico (部長 como sujeito)",
    explanation:
      "Substitua くれました por くださいました para demonstrar o devido respeito ao gerente.",
    askHint: "くれました → くださいました.",
  },
  "mnn41-speak-help": {
    cue: "Diga em voz alta: Agradeça calorosamente a alguém cuja ajuda salvou você.",
    englishGloss: "Muito obrigado por me ajudar — salvou demais!",
    askHint:
      "V-ていただいて + 助かりました é uma expressão natural e grata no dia a dia de trabalho.",
  },
  "mnn41-listen-1": {
    variants: [
      {
        question: "Quem ajudou quem na mudança?",
        correctAnswer:
          "O chefe de seção teve a gentileza de levar as coisas do falante de carro",
        distractors: [
          "O falante levou os móveis do chefe de seção para uma casa nova",
          "O chefe de seção emprestou um caminhão de mudança para o irmão do falante",
          "O falante contratou uma transportadora indicada pelo chefe",
        ],
        translation:
          "Na minha mudança, o chefe de seção fez questão de transportar minhas coisas de carro para mim.",
        note: "Superior が + V-てくださいました — forma honorífica de 〜てくれました",
      },
      {
        question: "O que o falante recebeu do professor?",
        correctAnswer:
          "Um livro sobre história do Japão e orientação sobre como escrever o relatório",
        distractors: [
          "Um relatório corrigido com o pedido de reescrevê-lo",
          "Permissão para pegar emprestadas as anotações de história de um colega",
          "Um convite para dar uma palestra de história no mês que vem",
        ],
        translation:
          "Recebi do professor um livro sobre história do Japão e ele também me ensinou como redigir o relatório.",
        note: "Superior に + N をいただく / V-ていただく — forma humilde de もらう / 〜てもらう",
      },
    ],
    askHint:
      "Preste atenção em いただきました (receber de superior — linguagem humilde), くださいました (superior gentilmente dar/fazer — honorífica) e やりました (para plantas, animais ou pessoas mais novas).",
  },
  "mnn41-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "No meu aniversário, ganhei do gerente uma caneta-tinteiro linda. Além disso, no caminho de volta ele ainda fez a gentileza de me dar carona até a estação — sou muito grato.",
    askHint:
      "Repare na direção: 部長からいただきました (sujeito = eu, forma humilde) vs. 部長が送ってくださいました (sujeito = gerente, forma honorífica).",
  },
  "mnn41-speak-1": {
    cue: "Diga em voz alta: Peça com educação ao seu professor que dê uma olhada na sua redação.",
    englishGloss: "Professor, o senhor poderia dar uma olhada nesta redação?",
    askHint:
      "V-ていただけませんか é uma forma muito educada de pedir um favor a professores, chefes ou desconhecidos.",
  },
  "mnn41-nuance-1": {
    prompt:
      "Você quer contar a um colega que o presidente da empresa teve a gentileza de convidá-lo para jantar. Qual frase usa o sujeito e o verbo de dar/receber corretos?",
    optionExplanations: [
      "社長 é o sujeito que pratica a gentileza em relação a você, então o honorífico くださいました é exato.",
      "いただきました pede quem recebe (わたし) como sujeito e quem oferece com に (社長に呼んでいただきました).",
      "やります serve apenas para dar de cima para baixo (animais, plantas ou familiares mais novos) — nunca para um superior!",
    ],
    askHint:
      "Quem dá (superior) が 〜てくださいました vs. Quem recebe (eu) は Superior に 〜ていただきました.",
  },
  "mnn41-cloze-1": {
    cue: "Use o verbo apropriado para regar plantas (“Rego as flores todas as manhãs”)",
    explanation:
      "やる é usado ao dar algo (como água ou comida) a plantas, animais ou crianças mais novas.",
    askHint: "花に水をやる (regar as flores), 犬にえさをやる (dar comida ao cachorro).",
  },
  "mnn41-transform-1": {
    cue: "Eleve para linguagem honorífica (substitua くれました por くださいました)",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Troque くれました por くださいました (atenção: くださる perde o り na forma polida → くださいます!).",
    askHint: "Radical polido irregular de くださる: くださいます (e NÃO くださります).",
  },
  "mnn41-produce-1": {
    cue: "Escreva uma frase expressando gratidão por algo que um professor ou chefe lhe deu ou fez por você usando いただきました ou くださいました.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "Mantenha as partículas alinhadas: に com いただきました (eu recebi); が com くださいました (ele/ela gentilmente fez).",
    askHint: "Exemplos: 部長が親切にしてくださいました / 先生に辞書をいただきました.",
  },

  // =========================================================================
  // mnn-42 (11 items)
  // =========================================================================
  "mnn42-cloze-tameni": {
    cue: "Conecte uma finalidade com substantivo (“pela minha família”)",
    explanation:
      "Substantivos levam の antes de ために (家族のために, 健康のために); verbos usam a forma de dicionário + ために.",
    askHint: "V-辞書形 + ために; N + のために.",
  },
  "mnn42-nuance-tameni-vs-noni": {
    prompt:
      "Você quer dizer “Este pano é prático para embrulhar presentes”. Qual conector de finalidade combina com 便利です?",
    optionExplanations: [
      "V-辞書形 + のに combina com 便利です, いいです, 使います, 必要です e 時間がかかります.",
      "ために expressa o objetivo intencional de uma pessoa (“faço X para Y”), não a avaliação de utilidade de um objeto com 便利です.",
    ],
    askHint:
      "Lembre-se: 使う / 便利 / かかる / 必要 → のに; objetivo humano deliberado → ために.",
  },
  "mnn42-produce-purpose": {
    cue: "Escreva 1 frase apresentando um objetivo pessoal e o que você está fazendo para alcançá-lo usando 〜ために.",
    explanation:
      "Use ために quando ambas as orações têm o mesmo sujeito buscando uma meta intencional.",
    askHint: "Exemplos: 旅行のために貯金しています / 合格するために練習しています.",
  },
  "mnn42-speak-noni": {
    cue: "Diga em voz alta: Explique que este dicionário é prático para pesquisar kanjis.",
    englishGloss: "Este dicionário é ótimo para pesquisar kanjis.",
    askHint: "V-辞書形 (調べる) + のに + 便利です.",
  },
  "mnn42-listen-1": {
    variants: [
      {
        question:
          "Por que o falante está trabalhando e estudando em um restaurante agora?",
        correctAnswer: "Para abrir o próprio negócio no futuro",
        distractors: [
          "Para quitar o financiamento de um carro que comprou no ano passado",
          "Porque a universidade exige um estágio de verão obrigatório",
          "Para ajudar os pais a se aposentarem da padaria da família no mês que vem",
        ],
        translation:
          "Para abrir minha própria loja no futuro, agora estou estudando enquanto trabalho em um restaurante.",
        note: "V-dicionário + ために — objetivo pessoal deliberado",
      },
      {
        question: "Para que esta tesoura é especialmente prática?",
        correctAnswer: "Para cortar papel grosso",
        distractors: [
          "Para embrulhar presentes frágeis de vidro",
          "Para aparar tecidos finos de costura",
          "Para abrir latas de metal bem lacradas",
        ],
        translation:
          "Como esta tesoura é resistente e corta bem, é super prática para cortar papel grosso.",
        note: "V-dicionário + のに + 便利です — expressa utilidade/função",
      },
    ],
    askHint:
      "Preste atenção em 〜ために (objetivo deliberado: “para / em prol de”) vs. 〜のに (função, praticidade, tempo ou custo).",
  },
  "mnn42-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Pela saúde da família, faço sopa com legumes frescos todas as manhãs. Como esta panela conduz calor depressa, é muito prática para ferver água.",
    askHint:
      "Contraste N のために (beneficiário/finalidade: 家族の健康のために) com V-dicionário のに (ferramenta/avaliação: お湯を沸かすのに便利).",
  },
  "mnn42-speak-1": {
    cue: "Diga em voz alta: Explique que este aplicativo é útil para estudar japonês.",
    englishGloss: "Este aplicativo é muito prático para estudar japonês.",
    askHint:
      "V-dicionário + のに combina com 使う, 便利だ, いい, 役に立つ, 時間がかかる e 必要だ.",
  },
  "mnn42-nuance-1": {
    prompt:
      "Você quer dizer “Leva cerca de duas horas para fazer este pão”. Qual estrutura combina com 時間がかかります?",
    optionExplanations: [
      "〜ために serve para ações humanas intencionais, não para indicar tempo ou custo necessário.",
      "〜ように expressa um estado/resultado desejado (“para que”), não a duração exigida por uma tarefa.",
      "V-dicionário + のに é a estrutura padrão com 時間がかかります, お金がかかります e 必要です.",
    ],
    askHint:
      "Use V-dicionário + のに com 使う, 便利, いい, かかる (tempo/dinheiro) e 必要; use V-dicionário + ために para esforço voluntário.",
  },
  "mnn42-cloze-1": {
    cue: "Acrescente のために após o substantivo (“pelo meu futuro”)",
    explanation:
      "Substantivos se ligam a ために com の: 将来 + の + ために.",
    askHint: "V-dicionário + ために (sem の), mas Substantivo + の + ために.",
  },
  "mnn42-transform-1": {
    cue: "Combine em uma frase de uso de ferramenta com 〜のに使います (“Usamos este pano para embrulhar presentes”)",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Coloque a ferramenta como tópico (この布は) e conecte a função com V-dicionário + のに使います.",
    askHint: "Estrutura: [Objeto] は [V-dicionário] のに使います.",
  },
  "mnn42-produce-1": {
    cue: "Escreva uma frase sobre um objetivo pelo qual você está se esforçando usando 〜ために, OU um objeto útil usando 〜のに便利です.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "Mantenha o mesmo sujeito nas duas orações ao usar V-dicionário + ために.",
    askHint: "Exemplos: 健康のために走っています / この道具は野菜を切るのに便利です.",
  },

  // =========================================================================
  // mnn-43 (11 items)
  // =========================================================================
  "mnn43-cloze-sou-visual": {
    cue: "Use 〜そうです de aparência visual com o irregular いい (“Aquele filme novo parece bom”)",
    explanation:
      "Duas exceções fundamentais de 〜そうです visual: いい → よさそうです, ない → なさそうです.",
    askHint: "Lembre-se de inserir さ em いい (よさそう) e ない (なさそう)!",
  },
  "mnn43-nuance-visual-vs-hearsay": {
    prompt:
      "Você vê nuvens escuras no céu e sente o vento aumentar. Qual frase significa “Parece que vai chover a qualquer instante”?",
    optionExplanations: [
      "Radical de V-ます (降り) + そうです expressa algo prestes a acontecer com base no que você vê agora.",
      "Forma de dicionário (降る) + そうです indica boato/relato (“ouvi dizer que vai chover”), o que conflita com 今にも.",
    ],
    askHint:
      "Radical + そうです = parece (impressão visual); Forma simples + そうです = ouvi dizer que (relato, L47).",
  },
  "mnn43-transform-tekuru": {
    cue: "Diga que você vai dar uma saidinha para comprar café e já volta usando 〜てきます",
    explanation:
      "V-てきます expressa ir até algum lugar fazer algo e retornar ao ponto de partida.",
    askHint: "買う → 買って + きます.",
  },
  "mnn43-speak-sou": {
    cue: "Diga em voz alta: Avise alguém que o botão do casaco parece estar prestes a cair.",
    englishGloss: "O botão do seu casaco parece que vai cair!",
    askHint: "とれます (soltar-se/cair) → radical とれ + そうですよ.",
  },
  "mnn43-listen-1": {
    variants: [
      {
        question: "Por que o falante sugere levar guarda-chuva?",
        correctAnswer:
          "Porque o céu escureceu de repente e parece que vai chover a qualquer momento",
        distractors: [
          "Porque já está chovendo forte desde de manhã",
          "Porque a previsão do tempo anunciou neve para hoje à noite",
          "Porque quer devolver um guarda-chuva que pegou emprestado ontem",
        ],
        translation:
          "O céu escureceu de repente, né? Parece que vai chover a qualquer instante, então vamos levar guarda-chuva.",
        note: "今にも + radical de V-ます + そうです — parece prestes a acontecer agora mesmo",
      },
      {
        question: "O que o falante vai fazer antes da reunião?",
        correctAnswer:
          "Dar uma passada rápida na loja de conveniência/quiosque para comprar café e voltar",
        distractors: [
          "Ir para casa mais cedo porque a reunião atrasou dez minutos",
          "Pedir a um colega para trazer dez cafés para a sala",
          "Ficar no quiosque e participar da reunião online",
        ],
        translation:
          "Ainda faltam dez minutos para a reunião, né? Vou ali no quiosque comprar um café e já volto.",
        note: "V-てきます — ir fazer V e retornar ao lugar onde estava",
      },
    ],
    askHint:
      "Preste atenção em radical de V-ます / radical de adjetivo + そうです (parece que vai acontecer / aparenta ter uma qualidade) e V-てきます (ir fazer X e voltar).",
  },
  "mnn43-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Como o botão do meu casaco parecia prestes a soltar, fui comprar linha numa loja em frente à estação e voltei. Os croissants de uma padaria que encontrei no caminho pareciam deliciosos.",
    askHint:
      "Observe os três usos da Lição 43: 取れそう (prestes a acontecer), 買ってきました (ir e voltar) e おいしそう (aparência visual de adjetivo-い).",
  },
  "mnn43-speak-1": {
    cue: "Diga em voz alta: Avise alguém que a alça da bolsa parece prestes a arrebentar.",
    englishGloss: "A alça da sua bolsa parece que vai arrebentar!",
    askHint:
      "Radical de V-ます (切れ) + そうです expressa um indício visual iminente.",
  },
  "mnn43-nuance-1": {
    prompt:
      "Olhando o folheto de um hotel bem estruturado, você quer dizer “Este hotel parece muito bom”. Qual forma de いい + そうです está correta?",
    optionExplanations: [
      "いい é irregular antes de そうです — nunca tire o い diretamente formando いそう.",
      "Exceção irregular: いい → よさそう (e ない → なさそう) para aparência visual.",
      "Forma simples いい + そうです é relato da Lição 47 (“ouvi dizer que este hotel é bom”), não impressão visual!",
    ],
    askHint:
      "Memorize as duas exceções com さ para そうです visual: いい → よさそう, ない → なさそう.",
  },
  "mnn43-cloze-1": {
    cue: "Forme そうです visual (“parece que vai cair da prateleira a qualquer momento”)",
    explanation:
      "Anexe そう diretamente ao radical de ます de 落ちる (落ちます → 落ちそう).",
    askHint: "Radical de V-ます + そうです = parece que V está prestes a acontecer.",
  },
  "mnn43-transform-1": {
    cue: "Reescreva usando 〜てきます para dizer “Vou ali nos correios comprar selo e já volto”",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "V-てきます resume com naturalidade a ideia de “ir a um lugar, fazer V e voltar para cá”.",
    askHint:
      "Frases do dia a dia: ちょっとトイレに行ってきます / コーヒーを買ってきます.",
  },
  "mnn43-produce-1": {
    cue: "Descreva a aparência de algo (comida, tempo ou um objeto prestes a sofrer uma ação) usando 〜そうです.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "Tire い de adjetivos-い (甘い → 甘そう), use o radical de adj-な (元気そう) e o radical de ます de verbos (降りそう).",
    askHint:
      "Atenção: não use 〜そうです visual com cores como 赤い ou traços físicos simples que você já enxerga diretamente.",
  },

  // =========================================================================
  // mnn-44 (11 items)
  // =========================================================================
  "mnn44-cloze-yasui": {
    cue: "Diga “fácil de escrever” usando radical de V-ます + やすい",
    explanation:
      "Tire ます de 書きます e acrescente やすいです (oposto: 書きにくいです).",
    askHint: "〜やすい e 〜にくい conjugam exatamente como adjetivos-い.",
  },
  "mnn44-nuance-shimasu": {
    prompt:
      "No restaurante, o garçom pergunta o que você gostaria de pedir. Qual é o jeito mais natural de dizer “Vou querer comida japonesa”?",
    optionExplanations: [
      "N にします expressa uma escolha pessoal ou pedido consciente.",
      "〜になります indica uma mudança automática, não uma escolha sua no cardápio.",
    ],
    askHint: "Escolher/decidir: N にします (コーヒーにします, シングルにします).",
  },
  "mnn44-transform-sugimasu": {
    cue: "Junte em “Comi bolo demais” usando 〜すぎました",
    explanation:
      "Radical de V-ます (食べ) + すぎる expressa fazer algo em excesso.",
    askHint: "すぎる conjuga como verbo do Grupo II (すぎます / すぎました / すぎて).",
  },
  "mnn44-speak-kushimasu": {
    cue: "Diga em voz alta: Peça a alguém para abaixar um pouco o volume da televisão.",
    englishGloss: "Com licença, pode abaixar um pouquinho o som da TV?",
    askHint: "Adj-い (小さい) → 小さく + します = deixar menor / mais baixo.",
  },
  "mnn44-listen-1": {
    variants: [
      {
        question: "O que o cliente decide fazer?",
        correctAnswer:
          "Escolher um número menor porque esses sapatos estão grandes demais",
        distractors: [
          "Comprar esses sapatos na hora porque serviram perfeitamente",
          "Pedir um par mais pesado porque esses parecem leves demais",
          "Sair da loja sem comprar nada porque estão apertados demais",
        ],
        translation:
          "Estes sapatos são leves e confortáveis para andar, mas estão um pouco grandes demais. Vou ficar com um número menor.",
        note: "Radical de V-ます + やすい, radical de adj + すぎます, N にします (decisão)",
      },
      {
        question: "O que o falante está pedindo?",
        correctAnswer: "Para abaixar um pouco o volume da TV",
        distractors: [
          "Para desligar completamente a TV durante o jantar",
          "Para aumentar o volume da TV porque está difícil de ouvir",
          "Para mudar de canal para o jornal da noite",
        ],
        translation:
          "Com licença, o volume da TV está alto demais; você poderia abaixar um pouquinho, por favor?",
        note: "Adj-い く + します — tornar algo mais [adj] (小さくする)",
      },
    ],
    askHint:
      "Preste atenção em 〜すぎます (demais), 〜やすい / にくい (fácil/difícil de), 〜く/にします (deixar X) e 〜にします (escolher/decidir por).",
  },
  "mnn44-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Ontem à noite acabei comendo doces demais, então hoje de manhã não estou com muita fome. No almoço de hoje vou querer uma salada leve e um chá quente.",
    askHint:
      "Note radical de V-ます + すぎます (食べすぎて) e N にします (お茶にします) para escolher uma opção de refeição.",
  },
  "mnn44-speak-1": {
    cue: "Diga em voz alta: Comente que esta estação é limpa e fácil de usar.",
    englishGloss: "Esta estação é limpa e prática de usar, né?",
    askHint:
      "Radical de V-ます + やすい (fácil de) / にくい (difícil de) conjuga igual a um adjetivo-い!",
  },
  "mnn44-nuance-1": {
    prompt:
      "No salão de beleza, você quer pedir ao cabeleireiro para deixar seu cabelo mais curto. Qual frase significa “deixe mais curto” (mudança intencional feita por alguém)?",
    optionExplanations: [
      "短くなります descreve uma mudança intransitiva (“fica curto”), sem pedir que o cabeleireiro encurte.",
      "Adj-い (sem い) + く + します expressa tornar algo mais [adj] deliberadamente (短くしてください).",
      "すぎる significa “em excesso / demais” e nunca serve para fazer um pedido positivo.",
    ],
    askHint:
      "Mudança intransitiva: 〜くなる / になる (ficar X). Mudança intencional: 〜くする / にする (deixar X).",
  },
  "mnn44-cloze-1": {
    cue: "Anexe 〜にくい para expressar “difícil de ler”",
    explanation:
      "Junte にくい ao radical de ます: 読みます → 読みにくい (“difícil de ler”).",
    askHint: "Radical de V-ます + やすい (fácil de V) vs. radical de V-ます + にくい (difícil de V).",
  },
  "mnn44-transform-1": {
    cue: "Reescreva usando 〜すぎます (“Aquela mala é pesada demais para carregar”)",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Tire い de 重い e acrescente すぎる (重すぎる → 重すぎて / 重すぎます). Lembre que すぎる é verbo do Grupo II!",
    askHint: "Radical de adj-い + すぎます (高い → 高すぎます; いい → よすぎます).",
  },
  "mnn44-produce-1": {
    cue: "Escreva uma frase avaliando um objeto ou lugar do cotidiano (caneta, sapato, aplicativo, bairro) usando 〜やすい ou 〜にくい.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "〜やすい e 〜にくい descrevem a facilidade ou dificuldade inerente de fazer uma ação com certo objeto ou em certo lugar.",
    askHint:
      "Exemplos: 書きやすいペン, 割れにくいコップ, わかりやすい説明, 住みやすい町.",
  },

  // =========================================================================
  // mnn-45 (11 items)
  // =========================================================================
  "mnn45-cloze-noni": {
    cue: "Expresse um contraste inesperado com substantivo (“Mesmo hoje sendo domingo, preciso ir trabalhar”)",
    explanation:
      "Substantivos e adjetivos-な levam な antes de のに (日曜日なのに, 静かなのに).",
    askHint: "Atenção: nunca diga 日曜日のに — insira sempre な!",
  },
  "mnn45-nuance-baai-vs-noni": {
    prompt:
      "Qual frase dá corretamente uma instrução de emergência (“Em caso de incêndio, não use o elevador”)?",
    optionExplanations: [
      "N の場合は trata de contingências formais e combina naturalmente com instruções e regras.",
      "のに expressa frustração ou contraste (“apesar de / mesmo que”) e não pode anteceder ordens.",
    ],
    askHint:
      "Regras formais de contingência = 〜場合は; contraste com decepção = 〜のに.",
  },
  "mnn45-produce-noni": {
    cue: "Escreva 1 frase expressando um contraste surpreendente ou frustrante usando 〜のに.",
    explanation:
      "〜のに destaca surpresa ou leve frustração quando o resultado contraria o esperado.",
    askHint:
      "Lembre de pôr な antes de のに em adjetivos-な e substantivos (静かなのに, 休みなのに).",
  },
  "mnn45-speak-baai": {
    cue: "Diga em voz alta: Peça para entrarem em contato até a véspera caso cancelem uma reserva.",
    englishGloss:
      "Em caso de cancelamento da reserva, entre em contato até o dia anterior.",
    askHint: "V-辞書形 + 場合は estabelece uma condição clara de política/regra.",
  },
  "mnn45-listen-1": {
    variants: [
      {
        question:
          "Até quando é preciso avisar o escritório em caso de cancelamento?",
        correctAnswer: "Até as 17h do dia anterior",
        distractors: [
          "Pelo menos cinco horas antes do horário no mesmo dia",
          "Somente depois que o horário da reserva já tiver passado",
          "Até as 17h com uma semana inteira de antecedência",
        ],
        translation:
          "Caso surja algum imprevisto e você precise cancelar a reserva, entre em contato até as 17h do dia anterior.",
        note: "V-simples + 場合は — contingência formal (“em caso de...”)",
      },
      {
        question: "Por que o falante está insatisfeito?",
        correctAnswer:
          "Precisa ir trabalhar no domingo mesmo devendo ser dia de folga",
        distractors: [
          "Esqueceu de terminar o relatório de sexta-feira antes de sair",
          "O escritório está fechado no domingo mesmo ele querendo trabalhar",
          "O colega cancelou o almoço de domingo em cima da hora",
        ],
        translation:
          "Mesmo domingo devendo ser folga, surgiu um trabalho urgente e acabei tendo que ir para a empresa.",
        note: "N な + のに — contraste inesperado ou frustrante (“mesmo que / apesar de”)",
      },
    ],
    askHint:
      "Preste atenção em 〜場合は (em caso de...) e 〜のに (mesmo que / apesar de — expressando surpresa ou frustração).",
  },
  "mnn45-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Em caso de terremoto ou incêndio, não use o elevador e evacue pelas escadas. Mesmo tendo nos dado ao trabalho de preparar tudo cedo, o treinamento de evacuação de hoje foi cancelado por causa da chuva forte.",
    askHint:
      "Compare N の場合は (regra oficial de contingência) com せっかく〜たのに (decepção quando o esforço não compensa).",
  },
  "mnn45-speak-1": {
    cue: "Diga em voz alta: Explique que, caso se atrase para a reunião, você com certeza avisará.",
    englishGloss:
      "Caso eu me atrase para a reunião, com certeza entrarei em contato.",
    askHint:
      "V-simples / N の + 場合は é mais claro e formal que たら para regras, emergências e situações de trabalho.",
  },
  "mnn45-nuance-1": {
    prompt:
      "Você esperou uma hora por um amigo que prometeu vir, e ele não apareceu. Qual frase expressa com precisão sua frustração e está gramaticalmente correta?",
    optionExplanations: [
      "V-た + のに transmite expectativa frustrada, surpresa ou chateação (“mesmo tendo prometido...”).",
      "〜のに não pode ser seguido de ordens, pedidos ou convites (nesses casos, use が ou けれど).",
      "〜場合は expressa uma regra hipotética (“caso aconteça...”), não uma frustração sobre algo que de fato ocorreu.",
    ],
    askHint:
      "Restrição essencial de 〜のに contrastivo: a segunda oração traz um fato/resultado inesperado, nunca uma ordem ou pedido.",
  },
  "mnn45-cloze-1": {
    cue: "Conecte o adjetivo-な com 〜のに (“mesmo sendo silencioso”)",
    explanation:
      "Adjetivos-な e substantivos exigem な antes de のに contrastivo: 静か + な + のに.",
    askHint: "Contraste: N の場合は (usa の), mas N なのに (usa な)!",
  },
  "mnn45-transform-1": {
    cue: "Junte em uma só frase usando 〜のに (“Mesmo tendo pedido desculpas várias vezes, não me perdoou”)",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Passe 謝りました para o passado simples 謝った e conecte diretamente com のに para realçar o contraste inesperado.",
    askHint: "Forma simples + のに (retire でも ao unir as frases!).",
  },
  "mnn45-produce-1": {
    cue: "Escreva uma regra de contingência usando 〜場合は, OU uma frase de contraste inesperado usando 〜のに.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "Use 場合は para instruções de “em caso de” e のに para contrastes surpreendentes ou frustrantes da vida real.",
    askHint: "Exemplos: 雨の場合は中止です / 目覚ましをかけたのに寝坊しました.",
  },

  // =========================================================================
  // mnn-46 (11 items)
  // =========================================================================
  "mnn46-cloze-tokoro": {
    cue: "Expresse “acabou de sair agora mesmo” usando たった今 + V-たところです",
    explanation:
      "たった今 combina sempre com V-たところです para marcar uma ação concluída há instantes.",
    askHint:
      "V-辞書形 ところ = prestes a; V-ている ところ = bem no meio de; V-た ところ = acabou de fazer.",
  },
  "mnn46-nuance-tokoro-vs-bakari": {
    prompt:
      "Você se mudou para o Japão há dois meses e ainda sente que acabou de chegar. Qual expressão serve para “Acabei de vir para o Japão há dois meses”?",
    optionExplanations: [
      "〜たばかりです expressa uma sensação subjetiva de algo recente — funciona para dias, semanas ou até meses atrás!",
      "〜たところです vale estritamente para ações terminadas literalmente há segundos ou poucos minutos.",
    ],
    askHint:
      "Há instantes → 〜たところです; parece recente (dias/meses) → 〜たばかりです.",
  },
  "mnn46-transform-hazu": {
    cue: "Expresse expectativa lógica (“Ela morou em Paris por 5 anos, então deve falar francês muito bem”)",
    explanation:
      "Adjetivos-な levam な antes de はずです (上手なはずです); substantivos levam の (休みのはずです).",
    askHint: "Lembre-se: 上手 é adjetivo-な → 上手なはずです.",
  },
  "mnn46-reading-delivery": {
    instruction: READING_INSTRUCTION,
    translation:
      "Agora há pouco o entregador ligou. Disse que está prestes a sair para vir para cá. Deve chegar dentro de trinta minutos.",
    askHint:
      "Combina 〜ところです (prestes a) e 〜はずです (deve / é esperado que) da Lição 46.",
  },
  "mnn46-listen-1": {
    variants: [
      {
        question: "Onde o falante está neste momento?",
        correctAnswer:
          "Acabou de chegar à estação e deve alcançar o local do encontro em cinco minutos",
        distractors: [
          "Ainda está em casa prestes a sair para a estação",
          "Chegou ao restaurante há cinco minutos e já está fazendo o pedido",
          "Perdeu o trem e só vai conseguir chegar daqui a uma hora",
        ],
        translation:
          "Ah, Sr. Yamada? Acabei de chegar na estação agora mesmo. Devo chegar aí em cinco minutos.",
        note: "V-たところです (acabou de acontecer neste instante) + 〜はずです (expectativa lógica)",
      },
      {
        question: "O que aconteceu com o computador do falante?",
        correctAnswer:
          "Parou de funcionar de repente mesmo tendo sido comprado no mês passado",
        distractors: [
          "Funciona perfeitamente há mais de cinco anos sem nenhum defeito",
          "Ele deixou cair sem querer assim que saiu da loja hoje",
          "Ele está bem no meio da compra de um computador novinho agora",
        ],
        translation:
          "Mesmo sendo um computador que comprei só no mês passado, ontem parou de funcionar de repente.",
        note: "V-たばかり — sensação subjetiva de “recém-feito” (funciona até para semanas ou meses atrás!)",
      },
    ],
    askHint:
      "Preste atenção nas nuances temporais: V-dicionário ところです (prestes a), V-ている ところです (bem no meio de), V-た ところです (acabou de), V-たばかり (parece recente) e 〜はずです (deve ser / é esperado que).",
  },
  "mnn46-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "O pão quentinho acabou de sair do forno agora mesmo. A encomenda que mandei ontem também já deve estar chegando na casa dos meus pais.",
    askHint:
      "Repare em たった今〜たところです (conclusão imediata exata) e そろそろ〜はずです (expectativa lógica confiante).",
  },
  "mnn46-speak-1": {
    cue: "Diga em voz alta: Avise quem ligou que você está bem no meio da conferência dos documentos agora.",
    englishGloss: "Estou justamente conferindo os documentos agora.",
    askHint:
      "V-ている + ところです destaca que a ação está acontecendo exatamente neste instante.",
  },
  "mnn46-nuance-1": {
    prompt:
      "Você se mudou para Tóquio há três meses e tudo ainda parece novíssimo. Qual frase expressa naturalmente “Acabei de vir para Tóquio há três meses”?",
    optionExplanations: [
      "〜たところです restringe-se literalmente a segundos ou minutos atrás (たった今).",
      "〜たばかり expressa a sensação subjetiva do falante de que algo aconteceu há pouco tempo — mesmo há meses.",
      "〜はずです expressa expectativa lógica (“deve / espera-se que”), não uma ação recém-concluída.",
    ],
    askHint:
      "〜たところです = objetivamente há instantes. 〜たばかり = parece que foi ontem (dias, meses ou até um ano atrás!).",
  },
  "mnn46-cloze-1": {
    cue: "Expresse “estou justamente de saída agora” usando V-dicionário + ところです",
    explanation:
      "Forma de dicionário + ところ (muitas vezes com これから / ちょうど) significa “estar prestes a fazer V”.",
    askHint:
      "Três fases de ところ: 出かけるところ (prestes a sair) → 出かけているところ (no meio da ação) → 出かけたところ (acabou de sair).",
  },
  "mnn46-transform-1": {
    cue: "Reescreva usando 〜はずです para mostrar certeza lógica (“Tanaka deve estar no escritório hoje”)",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Use forma simples + はずです quando você tem uma base lógica sólida para esperar que algo seja verdade.",
    askHint: "Lembre-se: V / adj-い + はず; adj-な + なはず; Substantivo + のはず.",
  },
  "mnn46-produce-1": {
    cue: "Escreva uma frase indicando o momento exato de uma ação (〜ところです), algo recente (〜たばかり) ou uma expectativa lógica (〜はずです).",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "Repare que 〜たばかり comporta-se como um substantivo/adj-な: 買ったばかりの靴 / 食べたばかりなので.",
    askHint: "Exemplos: これから寝るところです / もうすぐ届くはずです.",
  },

  // =========================================================================
  // mnn-47 (11 items)
  // =========================================================================
  "mnn47-cloze-hearsay": {
    cue: "Relate informação obtida de uma previsão (“Segundo a previsão do tempo, amanhã vai fazer sol”)",
    explanation:
      "〜によると indica a fonte da informação relatada e combina com forma simples + そうです.",
    askHint: "Estrutura clássica da Lição 47: [Fonte] によると、[Forma simples] そうです.",
  },
  "mnn47-nuance-sou-vs-you": {
    prompt:
      "Você ouve sirenes lá fora e vê gente se reunindo. Qual frase expressa sua dedução sensorial (“Parece que houve um acidente”)?",
    optionExplanations: [
      "〜ようです expressa uma dedução baseada em pistas sensoriais diretas (visão, audição, olfato), frequentemente acompanhada de どうも.",
      "Forma simples + そうです relata algo ouvido de outra pessoa, não uma dedução sua pelos sentidos.",
    ],
    askHint:
      "Ouvido de uma fonte (によると) → そうです; deduzido por pistas sensoriais (どうも) → ようです.",
  },
  "mnn47-transform-hearsay": {
    cue: "Transforme esta notícia em relato de terceiros começando com 「ニュースによると、」",
    explanation:
      "Passe o verbo para a forma simples (オープンする) e acrescente そうです.",
    askHint:
      "Lembre-se: mantenha だ em substantivos e adjetivos-な antes de そうです de relato (休みだそうです).",
  },
  "mnn47-speak-smell": {
    cue: "Diga em voz alta: Comente que está vindo um cheiro delicioso da cozinha.",
    englishGloss: "Está vindo um cheiro muito bom da cozinha, né?",
    askHint: "Padrão de percepção sensorial: 音・声・におい・味 + がします.",
  },
  "mnn47-listen-1": {
    variants: [
      {
        question: "O que a previsão do tempo disse sobre amanhã?",
        correctAnswer: "Que vai fazer sol e esquentar em todo o país",
        distractors: [
          "Que uma frente fria vai trazer chuva forte pelo país todo",
          "Que apenas as regiões do norte terão céu limpo amanhã",
          "Que ventos fortes vão atrasar voos à tarde",
        ],
        translation:
          "Segundo a previsão do tempo desta manhã, amanhã vai fazer sol e esquentar em todo o país.",
        note: "Fonte によると + Forma simples + そうです — relato de terceiros",
      },
      {
        question: "Por que o falante acha que alguém está passando café?",
        correctAnswer: "Porque está vindo um cheiro gostoso do corredor",
        distractors: [
          "Porque um colega avisou que o café estava pronto na copa",
          "Porque viu uma cafeteira vazia sobre a mesa",
          "Porque ele mesmo acabou de passar café fresco",
        ],
        translation:
          "Nossa, está vindo um cheirinho bom do corredor, né? Parece que alguém está passando café.",
        note: "Pista sensorial (においがする) + 〜ようです — dedução pessoal",
      },
    ],
    askHint:
      "Preste atenção em 〜によると…そうです (relato: “segundo..., dizem que...”) vs. 〜ようです (dedução a partir de pistas que você vê, ouve ou sente).",
  },
  "mnn47-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Segundo o jornal, vai inaugurar um novo museu de arte em frente à estação no mês que vem. Como o barulho da obra parou, parece que o prédio já ficou pronto.",
    askHint:
      "Contraste relato de fonte (新聞によると〜できるそうです) com dedução por evidência sensorial direta (音がしなくなったので〜完成したようです).",
  },
  "mnn47-speak-1": {
    cue: "Diga em voz alta: Relate que, segundo o noticiário, muita gente compareceu ao festival.",
    englishGloss: "Segundo as notícias, muita gente se reuniu no festival.",
    askHint:
      "そうです de relato segue sempre uma forma simples completa (集まった + そうです; だ permanece em substantivos e adj-な!).",
  },
  "mnn47-nuance-1": {
    prompt:
      "Você ouviu de um amigo que um restaurante italiano novo é delicioso, mas ainda não viu nem comeu lá. Qual frase relata corretamente o que você ouviu dizer?",
    optionExplanations: [
      "Radical de adjetivo + そうです (おいしそう) é a impressão visual da Lição 43, olhando a comida você mesmo.",
      "Forma simples completa (おいしい) + そうです relata uma informação que você ouviu de outra fonte.",
      "〜はずです expressa dedução lógica, e não o relato do que alguém contou.",
    ],
    askHint:
      "Compare: おいしそう (parece gostoso — L43) vs. おいしいそう (ouvi dizer que é gostoso — L47)!",
  },
  "mnn47-cloze-1": {
    cue: "Conecte o substantivo a そうです de relato (“Ouvi dizer que a terra natal do Sr. Tanaka é Hokkaido”)",
    explanation:
      "Diferente de ようです (北海道のようです), o そうです de relato mantém だ após substantivos e adj-な: 北海道だそうです.",
    askHint:
      "そうです de relato = Forma simples COM だ (休みだそうです / 静かだそうです).",
  },
  "mnn47-transform-1": {
    cue: "Reescreva como dedução sensorial usando 〜ようです (“As luzes estão apagadas, então parece que não há ninguém”)",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Substitua と思います por ようです para basear sua dedução em pistas observáveis (電気が消えている).",
    askHint:
      "Formas antes de ようです: V / adj-い simples + ようです; adj-な + なようです; Substantivo + のようです.",
  },
  "mnn47-produce-1": {
    cue: "Escreva uma frase de relato com 〜によると〜そうです, OU uma dedução sensorial com 〜ようです.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "Mantenha a diferença bem clara: そうです (L47) = ouvido/lido de uma fonte; ようです = deduzido pelos seus próprios sentidos.",
    askHint:
      "Expressões sensoriais da Lição 47: 音がする, 声がする, においがする, 味がする.",
  },

  // =========================================================================
  // mnn-48 (11 items)
  // =========================================================================
  "mnn48-cloze-causative-perm": {
    cue: "Peça permissão educadamente para sair mais cedo (“Você poderia me deixar sair mais cedo hoje?”)",
    explanation:
      "Forma て do causativo (させる → させて) + いただけませんか é o modo mais cortês de pedir permissão.",
    askHint: "Estrutura: forma て causativa + いただけませんか.",
  },
  "mnn48-nuance-wo-vs-ni": {
    prompt:
      "Qual partícula marca a criança em “A mãe faz o filho comer legumes” (quando 食べる já tem um objeto com を)?",
    optionExplanations: [
      "Com verbos transitivos (que já usam を para o objeto), a pessoa levada/autorizada a agir recebe に.",
      "Evite dois を na mesma oração — use に para o agente da ação em verbos transitivos.",
    ],
    askHint:
      "Verbo intransitivo → Pessoa を (娘を留学させる); Verbo transitivo → Pessoa に + Objeto を.",
  },
  "mnn48-transform-causative": {
    cue: "Reescreva usando a forma causativa (“O professor deixou os alunos expressarem suas opiniões livremente”)",
    explanation:
      "No Grupo I, 言う muda う → わ + せる (言わせる → 言わせました).",
    askHint: "Atenção à regra う → わ: 言う → 言わせる, 買う → 買わせる.",
  },
  "mnn48-speak-permission": {
    cue: "Diga em voz alta: Peça educadamente ao gerente permissão para tirar três dias de folga na semana que vem.",
    englishGloss:
      "O senhor poderia me autorizar a tirar três dias de folga na semana que vem?",
    askHint: "休む → 休ませる → 休ませていただけませんか.",
  },
  "mnn48-listen-1": {
    variants: [
      {
        question: "O que o falante está pedindo educadamente?",
        correctAnswer:
          "Permissão para ir para casa mais cedo hoje porque não está se sentindo bem",
        distractors: [
          "Que um colega o leve de carro ao hospital agora mesmo",
          "Para transferir o turno da manhã de amanhã para a tarde",
          "Para ficar até mais tarde no escritório terminando um relatório",
        ],
        translation:
          "Com licença, não estou me sentindo muito bem, então o senhor poderia me deixar ir para casa mais cedo hoje?",
        note: "V-causativo て + いただけませんか — pedido muito educado de permissão (“poderia me deixar...?”)",
      },
      {
        question: "Qual regra a mãe do falante impunha na infância?",
        correctAnswer:
          "Não deixá-lo ver TV até terminar a lição de casa",
        distractors: [
          "Fazê-lo assistir a programas educativos toda noite antes do jantar",
          "Deixá-lo pular a lição sempre que passava um programa favorito",
          "Mandá-lo para o cursinho todos os fins de semana",
        ],
        translation:
          "Minha mãe era rigorosa e, quando eu era criança, não me deixava ver TV de jeito nenhum antes de terminar a lição de casa.",
        note: "V-causativo て + くれる — deixar/permitir que alguém faça (na negativa: não deixava)",
      },
    ],
    askHint:
      "Preste atenção nos verbos causativos (〜せる / 〜させる = fazer ou deixar alguém fazer) e nos pedidos educados de permissão (〜させていただけませんか).",
  },
  "mnn48-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "O gerente deixa até os funcionários recém-contratados darem suas opiniões livremente. Na reunião da semana que vem, seria possível me deixar fazer uma apresentação também?",
    askHint:
      "Note o causativo + てくれます (permite gentilmente) e o causativo + ていただけませんか (pedir permissão / se oferecer com cortesia).",
  },
  "mnn48-speak-1": {
    cue: "Diga em voz alta: Peça educadamente ao professor permissão para gravar a aula.",
    englishGloss: "Professor, o senhor me deixaria gravar a aula, por favor?",
    askHint: "Causativo do Grupo III: する → させる → させていただけませんか.",
  },
  "mnn48-nuance-1": {
    prompt:
      "Você quer dizer “Fiz meu irmão mais novo comprar leite” (usando o transitivo 買う + 牛乳を). Qual partícula marca 弟?",
    optionExplanations: [
      "Dois を (弟を牛乳を) são agramaticais em japonês; com verbo transitivo, marque a pessoa com に.",
      "Quando o verbo já possui objeto direto (牛乳を), quem realiza a ação recebe に (弟に).",
      "買られました é voz passiva (“tive leite comprado pelo meu irmão”), não causativa (“fiz ele comprar”).",
    ],
    askHint:
      "Regra de partículas no causativo: V transitivo → Pessoa に + Objeto を + V-causativo; V intransitivo → Pessoa を (obrigar) / に (permitir) + V-causativo.",
  },
  "mnn48-cloze-1": {
    cue: "Forme o causativo + ていただけませんか (“poderia me deixar descansar um pouco?”)",
    explanation:
      "Grupo I 休む (u→a + せる) → 休ませる, e depois forma て do Grupo II → 休ませて.",
    askHint:
      "Todo verbo causativo passa a conjugar como Grupo II depois de formado (休ませる → 休ませて).",
  },
  "mnn48-transform-1": {
    cue: "Reescreva como um pedido educado de permissão usando 〜させていただけませんか (“Posso tirar folga amanhã?”)",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Elevar 〜てもいいですか para o causativo 〜させていただけませんか torna pedidos no trabalho muito mais respeitosos.",
    askHint: "休む → 休ませる → 休ませていただけませんか.",
  },
  "mnn48-produce-1": {
    cue: "Escreva uma frase pedindo permissão com cortesia usando 〜させていただけませんか, OU descrevendo o que pais/professores fazem ou deixam alguém fazer.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "Lembre-se: Grupo I u→a + せる (行く→行かせる, 買う→買わせる); Grupo II る→させる; 来る→来させる; する→させる.",
    askHint: "Exemplos: 子供に野菜を食べさせます / 少し考えさせていただけませんか.",
  },

  // =========================================================================
  // mnn-49 (11 items)
  // =========================================================================
  "mnn49-cloze-sonkeigo": {
    cue: "Use o verbo honorífico especial para “dizer” (“O professor disse que amanhã há prova”)",
    explanation:
      "言う → おっしゃる (forma ます irregular: おっしゃいます → おっしゃいました).",
    askHint:
      "Principais verbos de linguagem honorífica (尊敬語): いる/行く/来る→いらっしゃる, 食べる/飲む→召し上がる, 言う→おっしゃる, する→なさる.",
  },
  "mnn49-nuance-sonkeigo-subject": {
    prompt:
      "Você está servindo chá a um visitante. Qual frase em linguagem honorífica está correta?",
    optionExplanations: [
      "召し上がる eleva com respeito a ação de comer ou beber do convidado.",
      "いただく pertence à linguagem humilde (謙譲語) — nunca use um verbo humilde para a ação de um convidado!",
    ],
    askHint:
      "Convidado/professor come ou bebe → 召し上がる (honorífico); eu como ou bebo → いただく (humilde).",
  },
  "mnn49-transform-oninaru": {
    cue: "Eleve para お + radical de V-ます + になりました (“O gerente já foi embora”)",
    explanation: "帰ります → radical 帰り → お帰りになりました.",
    askHint: "Estrutura honorífica: お + [radical de V-ます] + になります.",
  },
  "mnn49-speak-seat": {
    cue: "Diga em voz alta: Convide um visitante com respeito a sentar-se nesta cadeira.",
    englishGloss: "Por favor, sente-se nesta cadeira.",
    askHint: "Convite honorífico: お + radical de V-ます (掛け) + ください.",
  },
  "mnn49-listen-1": {
    variants: [
      {
        question: "Onde está o presidente da empresa agora?",
        correctAnswer:
          "Já foi para casa e voltará amanhã às 9h da manhã",
        distractors: [
          "Ainda está na sala de reunião esperando um visitante das 9h",
          "Está em viagem de negócios até a semana que vem às 9h",
          "Acabou de chegar ao escritório depois de passar a manhã fora",
        ],
        translation:
          "O presidente acabou de ir embora agora há pouco, mas disseram que ele volta amanhã às nove da manhã.",
        note: "お帰りになりました (foi embora) e いらっしゃる (ir/vir/estar — linguagem honorífica)",
      },
      {
        question: "O que o anfitrião está perguntando ao convidado?",
        correctAnswer: "Qual bebida ele gostaria de tomar, café ou chá preto",
        distractors: [
          "Se ele trouxe o próprio café ou chá para a reunião",
          "Quantos cubos de açúcar ele costuma colocar no café",
          "Se prefere almoçar agora ou depois da visita",
        ],
        translation:
          "O que o senhor gostaria de beber? Prefere café ou chá preto?",
        note: "なさる (する honorífico) e 召し上がる (食べる・飲む honorífico)",
      },
    ],
    askHint:
      "Preste atenção nos verbos especiais de linguagem honorífica (尊敬語: いらっしゃる, 召し上がる, おっしゃる, ご覧になる, なさる, ご存じ) e em お + radical de V-ます + になります.",
  },
  "mnn49-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Ouvi dizer que o professor Yamada vai a Quioto para o congresso da semana que vem. Você já deu uma olhada no livro novo que o professor escreveu no mês passado?",
    askHint:
      "Identifique as três formas honoríficas: いらっしゃる (行く), お書きになった (書いた) e ご覧になりました (見ました).",
  },
  "mnn49-speak-1": {
    cue: "Diga em voz alta: Convide um visitante com respeito a sentar-se aqui.",
    englishGloss: "Por favor, pode se sentar bem aqui.",
    askHint:
      "お + radical de V-ます + ください é um convite ou orientação em linguagem honorífica (かける = sentar-se).",
  },
  "mnn49-nuance-1": {
    prompt:
      "Um cliente pergunta se você conhece a saída da estação. Lembre-se: a linguagem honorífica (尊敬語) eleva as ações da OUTRA pessoa, NUNCA as suas! Qual frase usa 尊敬語 corretamente?",
    optionExplanations: [
      "Nunca use o honorífico ご存じです para si mesmo! Para falar de si, diga 知っています ou 存じております.",
      "ご存じですか pergunta com respeito se o professor sabe onde fica o lugar.",
      "いらっしゃる é honorífico e não pode ser usado para o seu próprio deslocamento (use o humilde 参りました ou 伺いました).",
    ],
    askHint:
      "Regra de ouro da linguagem honorífica (尊敬語): use-a APENAS para as ações da pessoa respeitada, nunca para você mesmo ou seu grupo!",
  },
  "mnn49-cloze-1": {
    cue: "Use o verbo honorífico especial para 言う (“o que o professor disse?”)",
    explanation:
      "O verbo honorífico especial para 言う é おっしゃる; na forma polida, perde o り → おっしゃいます.",
    askHint:
      "Cinco verbos honoríficos irregulares em -る perdem o り antes de ます: いらっしゃいます, おっしゃいます, なさいます, くださいます e ござる→ございます.",
  },
  "mnn49-transform-1": {
    cue: "Reescreva usando o padrão honorífico お + radical de V-ます + になります (“O gerente lê o jornal todas as manhãs”)",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Envolva o radical de ます (読み) em お〜になります: 読みます → お読みになります.",
    askHint:
      "Atenção: お〜になります não se usa com radicais de uma só mora (見る/寝る) nem com verbos que já têm forma honorífica própria.",
  },
  "mnn49-produce-1": {
    cue: "Escreva uma frase em linguagem honorífica (尊敬語) descrevendo ou perguntando sobre a ação de um professor, chefe ou convidado.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "Escolha a forma honorífica adequada ao verbo: dê preferência aos verbos honoríficos próprios; caso não existam, use お + radical + になります ou a forma られます.",
    askHint: "Exemplos: 部長はもうお帰りになりました / こちらをご覧になりましたか.",
  },

  // =========================================================================
  // mnn-50 (12 items)
  // =========================================================================
  "mnn50-cloze-kenjougo": {
    cue: "Use o verbo humilde especial para “ler / olhar” (“Li hoje de manhã o e-mail que o senhor me enviou ontem”)",
    explanation:
      "拝見します é o equivalente em linguagem humilde (謙譲語) de 見ます ao ler ou ver algo pertencente ou enviado por alguém a quem você deve respeito.",
    askHint:
      "Compare: ご覧になります (honorífico — a outra pessoa vê) vs. 拝見します (humilde — eu vejo).",
  },
  "mnn50-nuance-sonkei-vs-kenjou": {
    prompt:
      "Você quer avisar um cliente: “Irei ao seu escritório amanhã às 10h”. Qual verbo de keigo é adequado para a SUA própria ação?",
    optionExplanations: [
      "参ります pertence à linguagem humilde (謙譲語) e rebaixa corretamente o seu próprio deslocamento em sinal de respeito ao cliente.",
      "いらっしゃいます pertence à linguagem honorífica (尊敬語) — usá-lo para si mesmo coloca você acima do ouvinte!",
    ],
    askHint:
      "Nunca use linguagem honorífica (いらっしゃる・おっしゃる) para si mesmo; use linguagem humilde (参る・申す・伺う).",
  },
  "mnn50-produce-keigo-email": {
    cue: "Escreva 1 frase formal de trabalho oferecendo enviar documentos ou acompanhar um visitante usando お〜します / ご〜いたします.",
    explanation:
      "お + radical de V-ます + します/いたします e ご + substantivo de する + します/いたします oferecem humildemente sua ação a um convidado ou superior.",
    askHint: "Exemplos: ご案内いたします, お持ちします, お送りいたします, ご連絡いたします.",
  },
  "mnn50-reading-letter": {
    instruction:
      "Leia esta carta formal de agradecimento — toque em qualquer palavra sublinhada para ver a leitura.",
    translation:
      "Prezado Professor, como o senhor tem passado? Agradeço de coração toda a sua atenção e gentileza outro dia. Aguardo com alegria a oportunidade de revê-lo. Atenciosamente.",
    askHint:
      "Observe a linguagem honorífica para o professor (お元気でいらっしゃいますか) e a linguagem humilde para si mesmo (感謝いたします, お目にかかる, おります).",
  },
  "mnn50-speak-intro": {
    cue: "Diga em voz alta: Apresente-se formalmente e ofereça-se para acompanhar o visitante.",
    englishGloss: "Meu nome é Tanaka. Eu mesmo irei acompanhá-lo.",
    askHint: "申します (言う humilde) + ご案内いたします (案内する humilde).",
  },
  "mnn50-listen-1": {
    variants: [
      {
        question: "O que o falante está fazendo?",
        correctAnswer:
          "Apresentando-se em linguagem humilde como Tanaka, da Sakura Trading, e agradecendo ao anfitrião pelo tempo",
        distractors: [
          "Pedindo a alguém chamado Tanaka para remarcar a reunião de hoje",
          "Pedindo desculpas por chegar atrasado ao escritório da Sakura Trading",
          "Despedindo-se ao final de uma palestra em congresso",
        ],
        translation:
          "Muito prazer, sou Tanaka, da Sakura Trading. Agradeço por nos receber hoje em meio à sua agenda tão corrida.",
        note: "〜と申します — apresentação pessoal padrão em linguagem humilde (“chamo-me...”)",
      },
      {
        question: "O que o falante fará amanhã?",
        correctAnswer:
          "Ligar novamente para perguntar sobre detalhes dos documentos que leu",
        distractors: [
          "Enviar um novo conjunto de documentos por transportadora",
          "Pedir ao cliente que leia os documentos antes da ligação de amanhã",
          "Ir ao escritório do cliente sem avisar para retirar a pasta",
        ],
        translation:
          "Já li os documentos que o senhor me enviou. Amanhã ligo novamente para tirar dúvidas sobre os detalhes.",
        note: "拝見いたしました (見る humilde) e お伺いします (聞く humilde)",
      },
    ],
    askHint:
      "Preste atenção nos verbos de linguagem humilde (謙譲語: 参る, 申す, 拝見する, 伺う, いたす, お目にかかる) e em お/ご + radical + します (rebaixando suas próprias ações).",
  },
  "mnn50-reading-1": {
    instruction: READING_INSTRUCTION,
    translation:
      "Que bagagem pesada — deixe que eu a carrego para o senhor. Vou acompanhá-lo até a recepção, então, por favor, siga por aqui.",
    askHint:
      "Observe os dois moldes centrais da linguagem humilde: お + radical de verbo nativo + します (お持ちします) e ご + substantivo sino-japonês de する + いたします (ご案内いたします).",
  },
  "mnn50-speak-1": {
    cue: "Diga em voz alta: Avise um cliente em linguagem humilde que você entrará em contato novamente amanhã.",
    englishGloss: "Entrarei em contato novamente amanhã.",
    askHint:
      "ご + substantivo de する + します / いたします expressa com humildade uma ação sua direcionada a alguém que você respeita.",
  },
  "mnn50-nuance-1": {
    prompt:
      "Você está se oferecendo para apresentar o escritório a um visitante. Qual frase usa corretamente a linguagem humilde (謙譲語) para a SUA própria ação?",
    optionExplanations: [
      "〜になります é linguagem honorífica (尊敬語) e eleva o sujeito — nunca use para a sua própria ação!",
      "ご + 案内 + いたします rebaixa humildemente a sua própria ação realizada para o visitante.",
      "参る pertence à linguagem humilde (謙譲語) e jamais deve ser usado para o deslocamento de um visitante (use いらっしゃいました).",
    ],
    askHint:
      "Par espelhado: ação do visitante = linguagem honorífica (いらっしゃる / ご覧になる / お〜になる). Minha ação = linguagem humilde (参る / 拝見する / お〜します).",
  },
  "mnn50-cloze-1": {
    cue: "Use o verbo humilde especial para 会う (“Aguardo com alegria a oportunidade de vê-lo novamente”)",
    explanation:
      "O equivalente humilde de 会う (encontrar alguém a quem você respeita) é お目にかかる.",
    askHint:
      "Cumprimento formal: はじめてお目にかかります (“É uma honra conhecê-lo pela primeira vez”).",
  },
  "mnn50-transform-1": {
    cue: "Reescreva usando linguagem humilde 謙譲語 (“Irei ao seu escritório amanhã às 14h”)",
    placeholder: TRANSFORM_PLACEHOLDER,
    explanation:
      "Troque 行きます pelo verbo humilde 伺います (visitar o local de alguém) ou 参ります (ir/vir humilde).",
    askHint:
      "伺う transmite humildade especificamente em relação à pessoa visitada; 参る é a forma humilde geral de ir/vir.",
  },
  "mnn50-produce-1": {
    cue: "Escreva uma frase em linguagem humilde (謙譲語) oferecendo ajuda ou relatando uma ação sua a um professor ou cliente.",
    placeholder: PRODUCE_PLACEHOLDER,
    explanation:
      "Use linguagem humilde (謙譲語) estritamente para ações suas (ou da sua empresa/família) ao falar com alguém de fora ou superior.",
    askHint: "Exemplos: 私がお持ちします / 駅までお送りします / 明日また伺います.",
  },
};
