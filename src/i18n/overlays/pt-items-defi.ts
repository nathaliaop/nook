import type { StudyItemPtOverlay } from "../types";

const READING_INSTRUCTION_PT =
  "Leia o trecho em voz alta ou em silêncio e depois revele a tradução.";
const TRANSFORM_PLACEHOLDER_PT = "Digite a frase reescrita em francês...";
const PRODUCE_PLACEHOLDER_PT = "Escreva sua própria frase em francês...";

/**
 * Direct FR -> PT-BR overlays for all 191 French StudyItems in SEED_STUDY_ITEMS
 * (Défi 2 U1–U8, Défi 3 U1–U9, and FR Class Notes).
 */
export const PT_DEFI_ITEM_OVERLAYS: Record<string, StudyItemPtOverlay> = {
  // ── Chunk 1: Core Défi 3 & Listening ────────────────────────────────────────
  "defi36-nuance-tv": {
    prompt:
      "Escolha a frase natural em francês para “Eu nunca assisto ao noticiário na TV”:",
    optionExplanations: [
      "Em francês, ne ... jamais deve envolver o verbo conjugado, e para TV/rádio usa-se a preposição à (à la télé / à la radio), nunca dans.",
      "Correto! Posição exata de ne ... jamais envolvendo o verbo conjugado e uso natural da preposição à la télé.",
    ],
    askHint:
      "Use sempre à la télé / à la radio (nunca dans la télé) e envolva o verbo conjugado com ne ... jamais.",
  },
  "defi36-transform-passive": {
    cue: "Destaque a notícia usando a voz passiva",
    explanation:
      "Voz passiva no passé composé: être no passé composé (a été) + particípio passado concordando com o sujeito feminino (vérifiée).",
    askHint:
      "Não se esqueça da concordância no feminino em vérifiée, pois cette information é feminino.",
  },
  "defi35-transform-bienque": {
    cue: "Una as frases com uma concessão usando “bien que”",
    explanation:
      "bien que exige sempre o subjuntivo (être → soit), assim como “embora” em português. Já même si pede o indicativo.",
    askHint:
      "Lembre-se: bien que / quoique + subjonctif. Malgré + substantivo. Même si + indicatif.",
  },
  "defi35-produce-subjpasse": {
    cue: "Me surpreende que ele já tenha saído do trabalho.",
    explanation:
      "Use o subjonctif présent de avoir/être + particípio passado quando o fato ocorreu antes do sentimento de surpresa (equivalente a “que ele tenha...” em português).",
    askHint:
      "Exemplos: « Ça m’étonne qu’il soit venu » (Me espanta que ele tenha vindo), « C’est scandaleux qu’ils aient interdit ça ».",
  },
  "defi35-cloze-prendre": {
    cue: "Conjugue no subjonctif présent",
    explanation:
      "Pegue o radical da forma de ils no presente (ils prennent → prenn-) + terminação -e → qu’il prenne (“para que ele tome”).",
    askHint:
      "Subjuntivo de prendre: que je prenne, tu prennes, il prenne, nous prenions, vous preniez, ils prennent.",
  },
  "defi34-cloze-dont": {
    cue: "Escolha o pronome relativo adequado (que / dont)",
    explanation:
      "avoir peur DE quelque chose (“ter medo de algo”) → o complemento com de é substituído por dont.",
    askHint:
      "Qualquer verbo ou adjetivo regido por de (parler de, être fier de, avoir besoin de, avoir peur de) usa dont.",
  },
  "defi37-listen-1": {
    askHint:
      "Preste atenção aos conectores de contraste e consequência: pourtant, alors que, donc, c’est pourquoi.",
    variants: [
      {
        question: "O que surpreendeu quem fala sobre o tempo?",
        correctAnswer:
          "A previsão era de chuva o dia todo, mas o sol acabou de sair",
        distractors: [
          "Ficou ensolarado a manhã inteira até cair uma tempestade à tarde",
          "A previsão prometia sol, mas choveu sem parar",
          "A chuva só parou bem tarde da noite",
        ],
        translation:
          "Tinham previsto chuva o dia inteiro, no entanto o sol acabou de sair.",
        note: "pourtant: no entanto / contudo (contraste inesperado)",
      },
      {
        question: "Como quem fala e o irmão diferem?",
        correctAnswer:
          "O irmão adora cidades grandes e agitadas, enquanto quem fala prefere vilarejos pequenos e tranquilos",
        distractors: [
          "Os dois se mudaram recentemente de um vilarejo para uma cidade grande",
          "Quem fala prefere cidades agitadas, enquanto o irmão gosta de vilarejos calmos",
          "Nenhum dos dois gosta de morar em bairros movimentados",
        ],
        translation:
          "Meu irmão adora cidades grandes e animadas, enquanto eu prefiro claramente vilarejos pequenos e calmos.",
        note: "alors que: enquanto / ao passo que (contraste direto)",
      },
    ],
  },
  "defi36-listen-1": {
    askHint:
      "Repare na voz passiva (est fabriqué / a été transformée) e no discurso indireto no passado (elle m’a dit que...).",
    variants: [
      {
        question: "Como esse queijo é produzido?",
        correctAnswer:
          "Ainda é feito à mão por uma pequena cooperativa nas montanhas",
        distractors: [
          "É importado do litoral por uma grande rede de supermercados",
          "Deixou de ser produzido desde que a cooperativa da montanha fechou",
          "É fabricado em uma indústria moderna com uma receita antiga da serra",
        ],
        translation:
          "Esse queijo ainda é fabricado à mão por uma pequena cooperativa nas montanhas.",
        note: "voz passiva: être + particípio passado (+ par)",
      },
      {
        question: "Por que Claire vai chegar mais tarde?",
        correctAnswer: "O trem dela estava com vinte minutos de atraso",
        distractors: [
          "Ela perdeu o trem e precisou pegar um ônibus",
          "Ela pediu para adiar o jantar em duas horas",
          "Ela chegou vinte minutos adiantada na estação errada",
        ],
        translation:
          "Claire me disse que chegaria um pouco mais tarde porque o trem dela estava vinte minutos atrasado.",
        note: "discurso indireto no passado: futur → conditionnel, présent → imparfait",
      },
      {
        question: "O que aconteceu com a antiga biblioteca do bairro?",
        correctAnswer:
          "Ela foi transformada em uma livraria-café no ano passado",
        distractors: [
          "Ela fechou definitivamente no ano passado para dar lugar a apartamentos",
          "Um café foi transformado em uma biblioteca pública maior",
          "Ela será reformada para virar um café no ano que vem",
        ],
        translation:
          "A antiga biblioteca do bairro foi transformada em livraria-café no ano passado.",
        note: "voz passiva no passé composé: a été transformée",
      },
    ],
  },
  "defi35-listen-1": {
    askHint:
      "Atente-se a bien que + subjuntivo, malgré + substantivo e expressões de concessão.",
    variants: [
      {
        question: "O que eles ainda conseguem fazer?",
        correctAnswer: "Pegar o último metrô se saírem agora mesmo",
        distractors: [
          "Esperar o trem da manhã porque o metrô já fechou",
          "Ficar mais uma hora e voltar para casa a pé sem pressa",
          "Pegar um táxi, já que o último metrô passou há dez minutos",
        ],
        translation:
          "Embora já esteja tarde, ainda dá para pegar o último metrô se sairmos agora.",
        note: "bien que + subjonctif (soit)",
      },
      {
        question: "Como quem fala descreve o café?",
        correctAnswer: "Bem pequeno, mas com um ambiente bem calmo para ler",
        distractors: [
          "Espaçoso, porém barulhento demais para se concentrar",
          "Fechado nos fins de semana apesar de ser muito popular",
          "Ideal para grupos grandes que querem conversar alto",
        ],
        translation:
          "Embora esse café seja bem pequenininho, o ambiente lá é muito calmo para ler.",
        note: "bien que + subjonctif (concessão)",
      },
      {
        question: "O que a pessoa conseguiu fazer?",
        correctAnswer:
          "Terminar o livro antes de domingo à noite apesar do cansaço da semana",
        distractors: [
          "Deixar o livro de lado a semana toda por estar exausto",
          "Começar um livro novo no domingo de manhã depois de descansar",
          "Ler apenas um capítulo antes de pegar no sono",
        ],
        translation:
          "Apesar do cansaço da semana, consegui terminar meu livro antes de domingo à noite.",
        note: "malgré + substantivo (nunca seguido de que)",
      },
    ],
  },
  "defi34-listen-1": {
    askHint:
      "Preste atenção a en + gérondif (meio ou simultaneidade), plus-que-parfait (ação anterior a outro passado) e ao pronome dont.",
    variants: [
      {
        question: "Como a pessoa evoluiu bastante?",
        correctAnswer: "Ouvindo podcasts durante seus trajetos matinais",
        distractors: [
          "Gravando o próprio podcast todas as noites",
          "Lendo livros de gramática antes de dormir",
          "Fazendo um curso intensivo à noite perto da estação",
        ],
        translation:
          "Eu progredi muito ouvindo podcasts durante os meus trajetos da manhã.",
        note: "en + gérondif: modo / ação simultânea (equivale ao gerúndio em PT-BR)",
      },
      {
        question: "O que aconteceu quando eles chegaram à padaria?",
        correctAnswer: "Todas as baguetes quentinhas já tinham sido vendidas",
        distractors: [
          "O padeiro estava acabando de tirar baguetes frescas do forno",
          "A padaria estava fechada para o intervalo da tarde",
          "Eles compraram as duas últimas baguetes quentes da prateleira",
        ],
        translation:
          "Quando chegamos à padaria, eles já tinham vendido todas as baguetes quentes.",
        note: "plus-que-parfait: ação concluída antes de outro fato no passado",
      },
      {
        question: "O que a pessoa está mostrando?",
        correctAnswer:
          "O romance japonês de que tinha falado na semana passada",
        distractors: [
          "Um romance recém-lançado de que ainda não falou para ninguém",
          "A adaptação para o cinema que viram juntos ontem",
          "Uma biografia francesa que um amigo emprestou na semana passada",
        ],
        translation:
          "Aqui está o romance japonês de que eu tinha te falado na semana passada.",
        note: "dont (parler DE) + plus-que-parfait",
      },
    ],
  },
  "defi33-listen-1": {
    askHint:
      "Ouça a estrutura si + imparfait → conditionnel présent para hipóteses no presente/futuro.",
    variants: [
      {
        question: "O que a pessoa faria se tivesse um mês livre?",
        correctAnswer:
          "Viajaria de trem para visitar pequenas livrarias na Europa",
        distractors: [
          "Voaria direto para uma cidade grande e ficaria na praia",
          "Passaria o mês inteiro trabalhando remotamente de casa",
          "Abriria uma pequena livraria de bairro com amigos",
        ],
        translation:
          "Se eu tivesse um mês de férias livre, viajaria de trem para visitar pequenas livrarias na Europa.",
        note: "si + imparfait → conditionnel présent (em PT: se eu tivesse... viajaria)",
      },
      {
        question:
          "Segundo quem fala, o que aconteceria se houvesse mais ciclovias?",
        correctAnswer: "Muito mais gente deixaria o carro na garagem",
        distractors: [
          "O trânsito pioraria porque as ruas são estreitas",
          "Menos pessoas iriam a pé ao comércio local",
          "As pessoas já andam de bicicleta por toda parte nesse bairro",
        ],
        translation:
          "Se houvesse mais ciclovias nesse bairro, muito mais gente deixaria o carro na garagem.",
        note: "si + imparfait (y avait) → conditionnel (laisseraient)",
      },
    ],
  },
  "defi32-listen-1": {
    askHint:
      "Identifique a mise en relief (ce que j’apprécie, c’est... / c’est ... qui) para perceber o que quem fala destaca.",
    variants: [
      {
        question: "O que quem fala mais aprecia no parque?",
        correctAnswer: "O fato de quase não se ouvir o barulho dos carros",
        distractors: [
          "Ter um parquinho enorme e quadras esportivas",
          "Ser fácil estacionar o carro bem ao lado da entrada",
          "Ter música ao vivo tocando todas as tardes",
        ],
        translation:
          "O que eu mais aprecio nesse parque é que mal se ouve o barulho dos carros.",
        note: "mise en relief: ce que ..., c’est ...",
      },
      {
        question: "Segundo quem fala, o que deixa o dia tão difícil?",
        correctAnswer:
          "Sobretudo a falta de sono, e não o trabalho em si",
        distractors: [
          "Uma carga de trabalho incomum no escritório",
          "Dormir demais e se sentir lento durante o dia",
          "Ter de enfrentar o transporte logo depois do expediente",
        ],
        translation:
          "É principalmente a falta de sono que torna o dia tão difícil, não exatamente o trabalho.",
        note: "mise en relief: c’est ... qui",
      },
    ],
  },
  "defi31-listen-1": {
    askHint:
      "Compare imparfait (cenário de fundo ou hábito no passado) com passé composé (evento pontual que interrompe ou muda a rotina).",
    variants: [
      {
        question:
          "O que aconteceu enquanto a pessoa caminhava até a estação?",
        correctAnswer: "Encontrou uma ex-colega por acaso",
        distractors: [
          "Encontrou uma ex-colega com quem tinha marcado lá",
          "Percebeu que estava indo para a estação errada",
          "Teve de correr com uma colega para não perder o trem",
        ],
        translation:
          "Eu caminhava tranquilo em direção à estação quando encontrei uma ex-colega por acaso.",
        note: "imparfait (cenário) + quand + passé composé (fato pontual)",
      },
      {
        question: "O que mudou na rotina de quem fala?",
        correctAnswer:
          "Antes tomava três cafés por dia e no mês passado decidiu trocar pelo chá verde",
        distractors: [
          "Parou de tomar chá e passou a tomar três cafés por dia",
          "Continua tomando três cafés toda manhã antes do chá verde",
          "Cortou todas as bebidas quentes no início desta semana",
        ],
        translation:
          "Antes eu tomava três cafés por dia, mas no mês passado decidi passar para o chá verde.",
        note: "imparfait (hábito passado) vs. passé composé (decisão pontual)",
      },
    ],
  },
  "defi28-listen-1": {
    askHint:
      "Ouça os verbos no futur simple usados para expressar planos e previsões.",
    variants: [
      {
        question: "Quais são os planos deles para o verão?",
        correctAnswer:
          "Alugar uma casa pequena perto do mar e cozinhar todas as noites",
        distractors: [
          "Ficar num hotel na montanha e jantar fora toda noite",
          "Comprar um apartamento à beira-mar neste inverno",
          "Receber amigos em casa em vez de viajar neste verão",
        ],
        translation:
          "Neste verão, vamos alugar uma casinha perto do mar e cozinharemos todas as noites.",
        note: "futur simple: louerons, cuisinerons",
      },
      {
        question: "Quando eles vão comemorar?",
        correctAnswer: "Assim que o interlocutor terminar esse projeto",
        distractors: [
          "Hoje à noite, antes de começar o novo projeto",
          "No próximo fim de semana, mesmo que o projeto não esteja pronto",
          "Em casa, logo depois de enviar o primeiro rascunho",
        ],
        translation:
          "Assim que você terminar esse projeto, vamos comemorar no nosso restaurante preferido.",
        note: "dès que + futur antérieur → futur simple (em PT: assim que você terminar...)",
      },
    ],
  },
  "defi26-listen-1": {
    askHint:
      "Preste atenção a y (lugares / preposição à), en (quantidades / preposição de) e aos pronomes diretos/indiretos.",
    variants: [
      {
        question: "O que quem fala diz sobre Lyon?",
        correctAnswer:
          "Já foi lá duas vezes e guarda uma ótima lembrança da cidade",
        distractors: [
          "Nunca visitou Lyon, mas planeja ir duas vezes no ano que vem",
          "Foi uma vez só e não gostou muito da viagem",
          "Morou em Lyon por dois anos quando era estudante",
        ],
        translation:
          "Lyon? Sim, já fui lá duas vezes e guardo uma excelente lembrança de lá.",
        note: "y (aller À Lyon), en (garder un souvenir DE Lyon)",
      },
      {
        question: "O que sobrou na cozinha?",
        correctAnswer: "Quatro maçãs, que o interlocutor pode pegar",
        distractors: [
          "Nenhuma maçã: alguém já comeu as quatro",
          "Quatro peras reservadas para fazer uma torta",
          "Uma cesta cheia de maçãs na varanda",
        ],
        translation:
          "Você quer maçãs? Ainda restam quatro na cozinha, pode pegá-las.",
        note: "en (quantidade de maçãs), les (objeto direto)",
      },
    ],
  },
  "defi24-listen-1": {
    askHint:
      "Atente-se às estruturas comparativas e superlativas: plus... que, moins... que, aussi... que, le plus...",
    variants: [
      {
        question: "Como o trem regional se compara ao TGV?",
        correctAnswer: "É um pouco mais lento, mas custa muito mais barato",
        distractors: [
          "É mais rápido que o TGV e tem preço parecido",
          "É mais caro porque para em menos estações",
          "Tem quase o mesmo preço, embora seja duas vezes mais lento",
        ],
        translation:
          "O trem regional é um pouco mais lento que o TGV, mas custa muito mais barato.",
        note: "plus ... que / beaucoup moins cher",
      },
      {
        question: "O que quem fala achou do filme?",
        correctAnswer:
          "Foi o que mais o emocionou entre todos os filmes vistos este ano",
        distractors: [
          "Foi o filme menos marcante que assistiu no ano inteiro",
          "Ainda não viu filmes suficientes este ano para comparar",
          "Foi engraçado, mas menos emocionante que o favorito do ano passado",
        ],
        translation:
          "Entre todos os filmes que vimos este ano, é sem dúvida o que mais me emocionou.",
        note: "superlativo: le plus touché",
      },
    ],
  },
  "defi39-cloze-cond-passe": {
    cue: "Expresse uma cobrança no passado usando devoir no conditionnel passé (tu)",
    explanation:
      "O conditionnel passé de devoir (aurais dû = “deveria ter”) expressa censura ou arrependimento por algo que não foi feito no passado.",
    askHint:
      "Atenção ao acento circunflexo em dû (masculino singular de devoir).",
  },
  "defi39-transform-hypothese-passe": {
    cue: "Transforme esses fatos passados em uma hipótese irreal no passado.",
    placeholder: "Digite a frase reescrita em francês...",
    explanation:
      "Hipóteses não realizadas no passado sempre combinam si + plus-que-parfait com conditionnel passé (em português: “Se ela tivesse obtido..., a empresa a teria contratado”). Nunca use conditionnel logo após si!",
    askHint:
      "Não esqueça a concordância feminina em embauchée, pois o objeto direto l’ (la) vem antes de avoir.",
  },
  "defi39-nuance-avant-apres": {
    prompt:
      "Qual frase emprega corretamente o modo verbal depois de “avant que” e “après que”?",
    optionExplanations: [
      "Correto! avant que exige o subjonctif (soit), enquanto après que pede o indicatif (a été) por tratar de um fato já consumado.",
      "Os modos estão trocados: avant que pede subjonctif porque a ação ainda não ocorreu. Après que remete a um fato realizado e exige indicatif.",
    ],
    askHint:
      "Regra prática: antes de acontecer (avant que) = incerto → subjonctif, depois de acontecer (après que / une fois que) = fato → indicatif.",
  },
  "defi39-nuance-nimporte": {
    prompt:
      "Escolha a expressão natural em francês para “Qualquer pessoa pode participar do coletivo, mas não se deve falar bobagem”:",
    optionExplanations: [
      "Correto! n’importe qui = qualquer pessoa, dire n’importe quoi = falar qualquer besteira / bobagem.",
      "qui se refere a pessoas (qualquer um). Quoi se refere a coisas ou falas (qualquer coisa / besteira).",
    ],
    askHint:
      "n’importe + qui (pessoa) / quoi (coisa) / où (lugar) / quand (tempo) / comment (modo).",
  },
  "defi39-produce-necessite": {
    cue: "É essencial que os políticos cumpram suas promessas sobre a paridade.",
    explanation:
      "Expressões impessoais de necessidade seguidas de que + sujeito específico sempre exigem o subjuntivo (como em PT: “É essencial que os deputados...”). Sem sujeito determinado, usa-se de + infinitif.",
    askHint:
      "Experimente verbos como tenir (tiennent), agir (agissent), respecter (respectent) ou être (soient).",
  },
  "defi39-speak-regret-hypothese": {
    cue: "Diga em voz alta: Expresse um arrependimento no passado e solidariedade usando o conditionnel passé.",
    englishGloss:
      "Eu teria adorado tanto participar desse projeto solidário.",
    askHint:
      "Conditionnel passé de adorer: j’aurais adoré + infinitif.",
  },
  "defi38-cloze-mise-en-relief": {
    cue: "Escolha a abertura da mise en relief (ce qui / ce que / ce dont)",
    explanation:
      "Como se plaindre exige a preposição DE (se plaindre de quelque chose = “reclamar de algo”), o início da estrutura de ênfase deve ser Ce dont (“Aquilo de que...”).",
    askHint:
      "Teste a regência do verbo: sujeito → Ce qui, objeto direto → Ce que, regido por de → Ce dont.",
  },
  "defi38-cloze-volonte-subj": {
    cue: "Conjugue atteindre no subjonctif présent",
    explanation:
      "exiger que exige o subjonctif (assim como “exigir que” em português): ils atteignent → qu’elles atteignent.",
    askHint:
      "Todos os verbos de vontade ou exigência (vouloir, souhaiter, réclamer, exiger, ordonner) + que pedem subjuntivo.",
  },
  "defi38-transform-participe-compose": {
    cue: "Reescreva em tom formal usando o participe présent composé para indicar causa anterior.",
    placeholder: "Digite a frase reescrita em francês...",
    explanation:
      "O participe présent composé (ayant/étant + particípio passado) expressa formalmente uma causa anterior à ação principal quando as duas orações têm o mesmo sujeito (“Não tendo constatado...”).",
    askHint:
      "A negação envolve ayant: N’ayant constaté aucune diminution...",
  },
  "defi38-nuance-idiomes-colere": {
    prompt:
      "O que significa a expressão idiomática « ne rien lâcher » no contexto de mobilização social?",
    optionExplanations: [
      "Correto! « On lâche rien ! » / « ne rien lâcher » significa não abrir mão, persistir e não desistir das reivindicações.",
      "broyer du noir significa ficar cabisbaixo, pessimista ou deprimido, não perseverar.",
      "se faire marcher dessus significa deixar que pisem em você sem reagir. Exatamente o oposto de ne rien lâcher!",
    ],
    askHint:
      "Expressões-chave da U8: ne rien lâcher (não desistir), broyer du noir (ficar melancólico), avoir le sang chaud (ter sangue quente).",
  },
  "defi38-produce-revendication": {
    cue: "Por uma sociedade mais justa, reivindicamos que o transporte público seja gratuito.",
    explanation:
      "Verbos de reivindicação (réclamer, exiger, souhaiter, demander) exigem que + subjuntivo sempre que os sujeitos das duas orações forem diferentes.",
    askHint:
      "Escala de firmeza: souhaiter → demander → réclamer → exiger → ordonner.",
  },
  "defi38-speak-mise-en-relief": {
    cue: "Diga em voz alta: Expresse o que irrita você no dia a dia urbano usando Ce qui ... ce sont ...",
    englishGloss:
      "O que me faz reclamar são as faltas de educação no transporte público.",
    askHint:
      "Use ce sont (plural) ao destacar um substantivo no plural como les incivilités.",
  },
  "defi37-cloze-condition": {
    cue: "Use à condition que (“contanto que todos ajam”)",
    explanation:
      "à condition que exige sempre o subjuntivo (agir → ils agissent → qu’il/elle agisse, equivalente a “contanto que aja”).",
    askHint:
      "Outras conjunções condicionais com subjuntivo: pourvu que (tomara que / desde que), à moins que (a menos que).",
  },
  "defi37-nuance-hypothese": {
    prompt:
      "Escolha a hipótese gramaticalmente correta com “si” (“Se pegássemos o trem com mais frequência, poluiríamos menos”):",
    optionExplanations: [
      "Correto! Em francês, a hipótese usa Si + imparfait → conditionnel présent (nunca si + conditionnel!).",
      "Nunca use o conditionnel diretamente depois de si. Use o imparfait (si nous prenions), paralelo ao “se pegássemos” em português.",
      "Si + présent combina com présent ou futur simple, não com o conditionnel.",
    ],
    askHint:
      "Regra clássica do francês: « les si n’aiment pas les -rais », nunca coloque o conditionnel logo após si.",
  },
  "defi36-speak-slownews": {
    cue: "Diga em voz alta: Explique que você nunca acompanha o noticiário na TV para evitar excesso de informação.",
    englishGloss:
      "Eu nunca acompanho o noticiário na TV para evitar a sobrecarga de informações.",
    askHint:
      "Atenção à negação (ne ... jamais) e à preposição à la télé.",
  },
  "defi36-cloze-passif": {
    cue: "Complete a voz passiva",
    explanation:
      "Com être na voz passiva, o particípio passado concorda com o sujeito em gênero e número (ces sources → fem. pl. → vérifiées).",
    askHint:
      "O sujeito « ces sources » é feminino plural.",
  },
  "defi35-speak-bienque": {
    cue: "Diga em voz alta: Faça uma concessão usando bien que.",
    englishGloss:
      "Embora eu passe tempo conectado, também gosto de me desconectar.",
    askHint:
      "Repare em passer du temps (nunca dépenser du temps) + bien que + subjonctif.",
  },
  "defi35-cloze-bienque-etre": {
    cue: "Conjugue être no subjonctif présent",
    explanation:
      "bien que exige sempre o subjuntivo (être → qu’il/elle soit, como “embora esteja”).",
    askHint:
      "Compare même si + indicatif com bien que + subjonctif.",
  },
  "defi34-speak-dont": {
    cue: "Diga em voz alta: Descreva um filme cuja história emocionou você de verdade usando dont.",
    englishGloss:
      "É um filme cuja história realmente me emocionou.",
    askHint:
      "dont substitui de + substantivo (l’histoire de ce film → un film dont l’histoire..., equivalente a “cuja história”).",
  },

  // ── Chunk 2: Défi 2 quick drills ────────────────────────────────────────────
  "defi26-cloze-conditionnel": {
    cue: "Dê um conselho delicado de saúde usando devoir no conditionnel présent (vous)",
    explanation:
      "devoir no conditionnel présent (tu devrais / vous devriez = “você deveria / vocês deveriam”) é a forma padrão de dar conselhos com delicadeza.",
    askHint:
      "Radical do futuro devr- + terminação do imparfait -iez → devriez.",
  },
  "defi24-cloze-plusqueparfait": {
    cue: "Use o plus-que-parfait (ação concluída antes de outro fato no passado)",
    explanation:
      "partir usa o auxiliar être nos tempos compostos: imparfait de être (étaient) + particípio passado concordando com ils (partis), “eles já tinham partido”.",
    askHint:
      "Plus-que-parfait = avoir/être no imparfait + particípio passado.",
  },
  "defi23-nuance-comparatif": {
    prompt:
      "Escolha o comparativo natural em francês (“Este apartamento é melhor do que o antigo”):",
    optionExplanations: [
      "Correto! O comparativo do adjetivo bon é meilleur (nunca « plus bon »), assim como “bom → melhor” em português.",
      "« mieux » é advérbio (comparativo de bien). Para qualificar um substantivo como appartement, use o adjetivo « meilleur ».",
      "« plus bon » é incorreto em francês: use sempre « meilleur ».",
    ],
    askHint:
      "bon → meilleur (adjetivo), bien → mieux (advérbio).",
  },
  "defi21-cloze-futur-simple": {
    cue: "Conjugue o verbo irregular faire no futur simple (nous)",
    explanation:
      "faire tem o radical irregular fer- no futuro → je ferai, nous ferons (“faremos”).",
    askHint:
      "Fique atento aos radicais irregulares do futuro: être (ser-), avoir (aur-), aller (ir-), faire (fer-).",
  },

  // ── Chunk 3: Défi 2 U1–U2 ──────────────────────────────────────────────────
  "defi21-listen-1": {
    askHint:
      "Preste atenção aos advérbios de frequência (souvent, parfois, rarement, jamais) e aos verbos com mudança de acento no radical (acheter, préférer, payer).",
    variants: [
      {
        question: "Por que a pessoa raramente compra roupas pela internet?",
        correctAnswer:
          "Ele prefere sentir os tecidos e apoiar as pequenas lojas do bairro",
        distractors: [
          "As entregas online demoram demais no bairro dele",
          "Ele nunca mais compra roupas em lojas físicas",
          "As lojinhas locais são sempre mais baratas do que os sites",
        ],
        translation:
          "Eu raramente compro roupas pela internet porque prefiro tocar os tecidos e apoiar as pequenas lojas do bairro.",
        note: "j’achète, je préfère (acento grave è), rarement",
      },
      {
        question: "Como mudaram os hábitos de compra deles?",
        correctAnswer:
          "Antes pediam encomendas demais pela internet e agora compram produtos secos a granel presencialmente",
        distractors: [
          "Passaram a pedir compras a granel online toda semana",
          "Continuam pedindo a maioria das compras pela internet e pagando na entrega",
          "Pararam de comprar produtos secos porque as embalagens ficaram caras demais",
        ],
        translation:
          "Antes, a gente pedia encomendas demais pela internet, mas agora compramos nossos produtos secos a granel e pagamos sempre na loja.",
        note: "trop de + substantivo, nous achetons (sem acento), nous payons",
      },
    ],
  },
  "defi21-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Hoje em dia, muitos consumidores comparam preços na internet antes de comprar. Pessoalmente, às vezes compro livros usados online, mas nunca peço alimentos frescos. Preferimos comprar nossos legumes na feira para evitar excesso de embalagens.",
    askHint:
      "Compare j’achète (acento grave è) com nous achetons (e sem acento), e repare em trop d’emballages.",
  },
  "defi21-speak-1": {
    cue: "Diga em voz alta: Explique por que você raramente compra online usando acheter e préférer.",
    englishGloss:
      "Eu raramente compro pela internet porque prefiro ver os produtos na loja.",
    askHint:
      "Atenção ao som aberto /ɛ/ em j’achète e je préfère, e à expressão idiomática en ligne (online / pela internet).",
  },
  "defi21-nuance-1": {
    prompt:
      "Escolha a frase com os acentos corretos nos verbos com alternância de radical (“Compramos localmente e eles preferem a feira”):",
    optionExplanations: [
      "As formas de nous e vous mantêm o radical do infinitivo sem acento grave: nous achetons.",
      "Antes da terminação muda -ent, préférer muda é → è: ils préfèrent.",
      "Correto! Regra da “bota”: je/tu/il/ils levam acento grave è (achète, préfèrent), enquanto nous/vous mantêm e/é (achetons, préférons).",
    ],
    askHint:
      "Verbos com alternância (acheter, préférer, répéter): o acento grave è só aparece quando a terminação é muda.",
  },
  "defi21-transform-1": {
    cue: "Reescreva este hábito de consumo trocando “nous” por “je”",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Com je, os dois verbos ganham acento grave è (j’achète, je préfère), e o possessivo nos vira mes.",
    askHint:
      "Não se esqueça de trocar nos → mes além dos acentos em achète e préfère.",
  },
  "defi21-produce-1": {
    cue: "Às vezes peço livros pela internet, mas prefiro comprar minhas roupas em loja física.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Em tempos simples, advérbios de frequência (souvent, parfois, rarement) vão logo depois do verbo conjugado.",
    askHint:
      "Expressões úteis: en ligne, en magasin, au marché, trop de, assez de.",
  },
  "defi22-listen-1": {
    askHint:
      "Diferencie bem os pronomes COD (le, la, l’, les) dos COI (lui, leur) e observe onde eles ficam na frase.",
    variants: [
      {
        question: "O que aconteceu com o romance policial?",
        correctAnswer:
          "Quem fala emprestou o livro à irmã na semana passada, e ela o lê toda noite",
        distractors: [
          "A irmã emprestou o livro a quem fala, que ainda não começou a ler",
          "Quem fala perdeu o livro no trem na semana passada",
          "A irmã terminou de ler o livro em uma única tarde",
        ],
        translation:
          "Aquele romance policial? Eu emprestei para a minha irmã na semana passada, e ela o lê toda noite antes de dormir.",
        note: "je l’ai prêté (COD antes do auxiliar), elle le lit (COD antes do verbo)",
      },
      {
        question: "Como a pessoa mantém contato com os avós?",
        correctAnswer:
          "Ligando para eles todo domingo e enviando fotos do jardim",
        distractors: [
          "Visitando os avós no Sul todos os domingos",
          "Escrevendo cartas longas uma vez por mês sem ligar",
          "Recebendo fotos semanais do jardim dos avós",
        ],
        translation:
          "Meus avós moram no Sul, então ligo para eles todos os domingos e mando fotos do meu jardim.",
        note: "téléphoner À / envoyer À → COI no plural: leur",
      },
    ],
  },
  "defi22-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Amélie é minha amiga de infância. Mesmo não morando mais na mesma cidade, eu a vejo pelo menos três vezes por ano e escrevo para ela quase toda semana. Quando os filhos dela vêm a Paris, sempre os levamos ao Jardin des Plantes.",
    askHint:
      "Repare em voir quelqu’un (COD → je la vois) vs. écrire à quelqu’un (COI → je lui écris).",
  },
  "defi22-speak-1": {
    cue: "Diga em voz alta: Explique que sua irmã mora longe, mas você liga e escreve para ela com frequência.",
    englishGloss:
      "Minha irmã mora longe, mas eu ligo para ela e escrevo para ela com frequência.",
    askHint:
      "Tanto téléphoner à quanto écrire à usam o COI lui (que serve tanto para “ele” quanto para “ela”, igual a “lhe” em português!).",
  },
  "defi22-cloze-1": {
    cue: "Insira o pronome objeto indireto (COI) que substitui “à mon frère” logo antes do infinitivo",
    explanation:
      "offrir quelque chose À quelqu’un pede o pronome COI lui, posicionado logo antes do infinitivo offrir.",
    askHint:
      "Com dois verbos (aller + infinitif), o pronome objeto fica imediatamente antes do infinitivo: je vais lui offrir.",
  },
  "defi22-transform-1": {
    cue: "Substitua os substantivos repetidos pelos pronomes COD e COI corretos.",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "voir quelqu’un é transitivo direto (COD → les), enquanto parler À quelqu’un é indireto (COI → leur).",
    askHint:
      "Confira sempre se o verbo pede preposição à: voir Ø → les, parler à → leur.",
  },

  // ── Chunk 4: Défi 2 U2–U8 + Défi 3 U1 Reading ──────────────────────────────
  "defi22-produce-1": {
    cue: "Minha mãe mora no exterior, então ligo para ela aos domingos e mando fotos para ela.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Pronomes COD (le, la, l’, les) substituem objetos diretos. Pronomes COI (lui, leur) substituem pessoas regidas pela preposição à.",
    askHint:
      "Atenção ao par clássico: appeler quelqu’un (COD: je l’appelle) vs. téléphoner à quelqu’un (COI: je lui téléphone).",
  },
  "defi23-listen-1": {
    askHint:
      "Preste atenção aos comparativos (plus/moins/aussi ... que, mieux) e aos superlativos (le/la plus ... de).",
    variants: [
      {
        question: "Como o novo apartamento se compara ao antigo?",
        correctAnswer:
          "É um pouco menor, mas muito mais iluminado e com melhor isolamento acústico",
        distractors: [
          "É maior e mais barato, porém mais escuro e barulhento",
          "Tem exatamente o mesmo tamanho do antigo, com uma varanda enorme",
          "É mais escuro no inverno, mas fica bem ao lado da estação de trem",
        ],
        translation:
          "Nosso novo apartamento é um pouco menor que o antigo, mas é muito mais claro e sobretudo mais bem isolado contra o barulho.",
        note: "moins grand que, plus lumineux, mieux isolé (bien → mieux)",
      },
      {
        question: "Por que quem fala gosta do bairro da Croix-Rousse?",
        correctAnswer:
          "Tem menos trânsito do que o centro e a mesma quantidade de pequenos cafés",
        distractors: [
          "Tem os arranha-céus mais novos e as avenidas mais largas de Lyon",
          "Tem menos cafés do que o centro, o que o deixa completamente vazio",
          "É o bairro mais barato fora da cidade",
        ],
        translation:
          "Para mim, a Croix-Rousse é o bairro mais agradável de Lyon: tem menos trânsito do que no centro e tantos pequenos cafés quanto lá.",
        note: "le plus agréable de, moins de + substantivo, autant de + substantivo",
      },
    ],
  },
  "defi23-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Nós nos mudamos no mês passado para um prédio antigo no quarto andar. A sala é mais espaçosa do que a nossa antiga sala de estar e a cozinha dá para um pátio muito calmo. É sem dúvida o imóvel mais confortável que encontramos neste bairro.",
    askHint:
      "Observe o comparativo (plus spacieux que), a expressão de moradia (donner sur = dar vista para) e o superlativo (le plus confortable).",
  },
  "defi23-speak-1": {
    cue: "Diga em voz alta: Compare um apartamento claro e um pouco menor com o seu anterior.",
    englishGloss:
      "Este apartamento é mais iluminado, mas um pouco menor do que o antigo.",
    askHint:
      "Lembre-se da estrutura comparativa: plus / moins / aussi + [adjetivo] + que.",
  },
  "defi23-cloze-1": {
    cue: "Use o comparativo irregular do advérbio bien (“melhor”)",
    explanation:
      "O comparativo do advérbio bien é mieux (nunca « plus bien »). Aqui ele modifica o verbo dormir (“durmo muito melhor”).",
    askHint:
      "Adjetivo bon → meilleur(e)(s), advérbio bien → mieux.",
  },
  "defi23-transform-1": {
    cue: "Una estas duas observações em uma única comparação usando “plus ... que”",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Use plus + adjetivo + que para comparar uma característica entre dois elementos.",
    askHint:
      "Confira a estrutura: [A] est plus [adjetivo] que [B].",
  },
  "defi23-produce-1": {
    cue: "Meu quarto é menor do que a sala, mas é o cômodo mais iluminado do apartamento.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Depois de um superlativo, use de (nunca dans) para indicar o conjunto ou lugar: le plus calme de la ville (“o mais calmo da cidade”).",
    askHint:
      "Fique atento à concordância do adjetivo em comparativos e superlativos (la pièce la plus lumineuse).",
  },
  "defi24-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "No sábado de manhã, minhas duas irmãs saíram bem cedo para o litoral e se encontraram em frente à pequena estação de Dinard. A caminhada que fizeram pela praia durou três horas. À noite, elas me mandaram as fotos que tinham tirado no pôr do sol.",
    askHint:
      "Acompanhe todas as concordâncias: sont parties (être + f.pl.), se sont retrouvées (pronominal + f.pl.), qu’elles ont faite (COD anterior la balade) e qu’elles avaient prises (COD anterior les photos).",
  },
  "defi24-speak-1": {
    cue: "Diga em voz alta: Conte que duas amigas saíram cedo e se encontraram na estação.",
    englishGloss:
      "Elas saíram bem cedo e se encontraram em frente à estação.",
    askHint:
      "Tanto partir quanto o pronominal se retrouver usam être no passé composé e concordam com elles (-es).",
  },
  "defi24-nuance-1": {
    prompt:
      "Escolha a frase com a concordância correta do particípio passado (“As fotos que eu tirei estão magníficas”):",
    optionExplanations: [
      "Com avoir, quando o objeto direto (les photos, fem. pl.) aparece ANTES do verbo, o particípio passado precisa concordar → prises.",
      "Correto! « que » retoma « les photos » (feminino plural) antes de « ai prises », exigindo -es.",
      "prendre usa sempre o auxiliar avoir (j’ai prises), nunca être.",
    ],
    askHint:
      "Regra com avoir: sem concordância se o COD vem depois (« J’ai pris des photos »). COM concordância se o COD vem antes (« Les photos que j’ai prises »).",
  },
  "defi24-transform-1": {
    cue: "Reescreva começando com “Voici la lettre que...”",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Como o feminino « la lettre » agora vem antes de « ai écrit », acrescenta-se -e → écrite (e o /t/ final passa a ser pronunciado!).",
    askHint:
      "Compare: J’ai écrit la lettre (sem -e) vs. La lettre que j’ai écrite (-e porque o COD vem antes).",
  },
  "defi24-produce-1": {
    cue: "No domingo, passeamos na beira do lago e voltamos para casa na chuva.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Todos os verbos pronominais e os verbos de deslocamento/mudança de estado usam être. Confira gênero e número no particípio.",
    askHint:
      "Atenção à exceção das partes do corpo: Elle s’est lavé les mains (sem concordância porque « les mains » é COD após o verbo).",
  },
  "defi25-listen-1": {
    askHint:
      "Repare nos pronomes relativos (qui, que, où) e nos verbos no futur simple (radicais regulares e irregulares).",
    variants: [
      {
        question: "Quais são os planos de quem fala para junho do ano que vem?",
        correctAnswer:
          "Terminar o mestrado e procurar uma vaga em uma associação de transição ecológica",
        distractors: [
          "Começar um novo mestrado em ecologia em setembro próximo",
          "Sair do emprego na associação para voltar à universidade",
          "Abrir o próprio escritório de arquitetura logo após a formatura",
        ],
        translation:
          "Em junho do ano que vem, vou terminar meu mestrado e procurarei uma vaga em uma associação que trabalha com transição ecológica.",
        note: "terminerai, chercherai (futur simple), qui + verbo",
      },
      {
        question: "O que quem fala diz sobre o estágio?",
        correctAnswer:
          "O ateliê é muito iluminado e os projetos confiados pela equipe vão ajudá-lo a aprender rápido",
        distractors: [
          "O ateliê é escuro, embora a equipe seja simpática e descontraída",
          "Ele ainda não recebeu nenhum projeto real para fazer",
          "Ele pensa em deixar o estágio porque o ritmo é lento demais",
        ],
        translation:
          "O ateliê onde faço meu estágio é muito claro, e os projetos que a equipe me confia vão me permitir aprender rápido.",
        note: "où (lugar), que (objeto direto), permettront (futur simple)",
      },
    ],
  },
  "defi25-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "No ano que vem, passarei seis meses em Montreal em um intercâmbio universitário. Farei disciplinas que misturam design e urbanismo, e morarei perto do campus onde fica a biblioteca. É uma experiência que venho preparando há muito tempo.",
    askHint:
      "Identifique os três pronomes relativos (qui mélangent, où se trouve, que je prépare) junto aos verbos no futur simple (partirai, suivrai, habiterai).",
  },
  "defi25-speak-1": {
    cue: "Diga em voz alta: Conte seu plano para o ano que vem usando o futur simple e “qui”.",
    englishGloss:
      "No ano que vem, vou falar francês melhor e procurar um trabalho que me apaixone.",
    askHint:
      "Nos verbos em -er, mantenha o infinitivo inteiro + -ai: je parlerai, je chercherai.",
  },
  "defi25-nuance-1": {
    prompt:
      "Escolha a frase que usa “où” e “qui” corretamente (“Essa é a empresa onde farei meu estágio, e é uma profissão que exige paciência”):",
    optionExplanations: [
      "Faz-se estágio EM uma empresa (dans une entreprise → lugar), portanto use où, e não que.",
      "Correto! où substitui um lugar (dans l’entreprise), e qui funciona como sujeito logo antes do verbo demande.",
      "Quando o pronome relativo vem seguido diretamente de verbo (demande), ele é sujeito → use sempre qui.",
    ],
    askHint:
      "Checagem rápida: qui + verbo, que + sujeito + verbo, où = lugar ou tempo.",
  },
  "defi25-transform-1": {
    cue: "Una as duas frases com “où” e passe o segundo verbo para o futur simple",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Substitua « dans cette université » por où, e forme o futur simple de étudier: infinitivo + -ai → j’étudierai.",
    askHint:
      "Lembre-se: où substitui toda a expressão de lugar « dans cette université ».",
  },
  "defi25-produce-1": {
    cue: "Daqui a dois anos, vou trabalhar em uma área que une línguas e design.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Combine as terminações do futur simple (-ai, -as, -a, -ons, -ez, -ont) com qui/que/où para construir frases fluidas.",
    askHint:
      "Radicais irregulares úteis no futuro: j’irai (aller), je ferai (faire), je serai (être), j’aurai (avoir), je pourrai (pouvoir).",
  },
  "defi26-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Você está trabalhando demais ultimamente e parece exausto. No seu lugar, eu faria uma pausa de verdade neste fim de semana e iria caminhar ao ar livre. Descanse bem hoje à noite, desligue o celular cedo e não vá dormir depois da meia-noite!",
    askHint:
      "Repare nos conselhos no conditionnel (à ta place, je prendrais / j’irais) e no imperativo afirmativo vs. negativo com pronome (Repose-toi vs. ne te couche pas).",
  },
  "defi26-speak-1": {
    cue: "Diga em voz alta: Dê um conselho gentil de bem-estar usando tu devrais e um imperativo pronominal negativo.",
    englishGloss:
      "Você parece cansado: deveria descansar um pouco, e não vá dormir tarde demais.",
    askHint:
      "Repare na inversão do pronome: afirmativo = Repose-toi ! / negativo = Ne te couche pas !",
  },
  "defi26-nuance-1": {
    prompt:
      "Escolha a frase com a posição correta do pronome no imperativo afirmativo e negativo (“Descanse bem hoje à noite e não se preocupe com amanhã!”):",
    optionExplanations: [
      "Correto! No imperativo afirmativo, o pronome vai DEPOIS do verbo com hífen (te → toi). No negativo, volta para ANTES do verbo (ne t’inquiète pas).",
      "No imperativo afirmativo, o pronome sempre vai DEPOIS do verbo com hífen: Repose-toi !",
      "No imperativo negativo, nunca coloque -toi depois do verbo. Volte à ordem padrão antes do verbo: ne t’inquiète pas.",
    ],
    askHint:
      "Imperativo afirmativo: Verbo + -moi/-toi/-le/-la! / Imperativo negativo: Ne + me/te/le/la + Verbo + pas!",
  },
  "defi26-transform-1": {
    cue: "Suavize esta ordem direta transformando-a em um conselho gentil.",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "tu devrais + infinitivo (faire, boire) transforma uma ordem seca em um conselho acolhedor e natural (“você deveria fazer... e beber...”).",
    askHint:
      "Lembre-se de voltar os dois imperativos ao infinitivo depois de tu devrais: fais → faire, bois → boire.",
  },
  "defi26-produce-1": {
    cue: "Você deveria caminhar trinta minutos por dia e ir dormir um pouco mais cedo.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "O conditionnel présent suaviza conselhos com elegância, enquanto imperativos com pronome funcionam muito bem entre amigos.",
    askHint:
      "Conditionnel = radical do futur + terminações do imparfait (-ais, -ais, -ait, -ions, -iez, -aient).",
  },
  "defi27-listen-1": {
    askHint:
      "Ouça os hábitos no imparfait (-ais/-ait/-ions/-aient) e as negações compostas (ne...plus, ne...jamais, ne...que).",
    variants: [
      {
        question: "Quais eram os hábitos culturais da infância de quem fala?",
        correctAnswer:
          "Ir ao teatro todo inverno e ouvir a avó tocar piano nas tardes de domingo",
        distractors: [
          "Fazer aulas de piano todo inverno e visitar museus aos domingos",
          "Atuar em um teatro infantil todas as tardes de domingo",
          "Ir a concertos todo verão com a avó",
        ],
        translation:
          "Quando eu era criança, íamos ao teatro todo inverno e minha avó tocava piano todas as tardes de domingo.",
        note: "imparfait para hábitos repetidos no passado: étais, allions, jouait",
      },
      {
        question: "Como quem fala acompanha cultura hoje em dia?",
        correctAnswer:
          "Não compra mais revistas culturais e só ouve programas de rádio sobre cinema",
        distractors: [
          "Compra mais revistas culturais do que nunca",
          "Nunca mais ouve rádio e só lê revistas",
          "Parou completamente de acompanhar cinema este ano",
        ],
        translation:
          "Antes eu comprava várias revistas culturais por mês, mas hoje não compro mais nenhuma: só ouço programas de rádio sobre cinema.",
        note: "ne ... plus (não mais), ne ... que (só / apenas)",
      },
    ],
  },
  "defi27-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Quando adolescente, eu passava todas as quartas-feiras na midiateca do bairro. Sempre escolhia três histórias em quadrinhos e um disco de jazz que ouvia sem parar. Hoje não vou mais tanto lá, mas nunca perco o festival de cinema da minha cidade.",
    askHint:
      "Repare nos verbos habituais no imparfait (passais, choisissais, écoutais) e nas negações compostas (ne ... plus, ne ... jamais).",
  },
  "defi27-speak-1": {
    cue: "Diga em voz alta: Compartilhe um hábito de leitura da infância usando o imparfait.",
    englishGloss:
      "Quando eu era pequena, lia histórias em quadrinhos todas as noites antes de dormir.",
    askHint:
      "Note o único radical irregular do imparfait (être → ét-) ao lado de lire (nous lisons → je lisais).",
  },
  "defi27-nuance-1": {
    prompt:
      "Escolha a frase que forma as negações compostas corretamente (“Nesta galeria silenciosa, não vi ninguém e não quero mais sair”):",
    optionExplanations: [
      "Nunca combine « pas » com « personne », personne substitui completamente o pas.",
      "“Não mais” em francês é simplesmente ne ... plus (nunca ne ... pas plus).",
      "Correto! Termos negativos específicos (personne, rien, jamais, plus) substituem o pas em vez de se acumularem com ele.",
    ],
    askHint:
      "Observe também a ordem no passé composé: personne vai DEPOIS do particípio passado (je n’ai vu personne).",
  },
  "defi27-cloze-1": {
    cue: "Conjugue choisir no imparfait (nous) para indicar um hábito passado",
    explanation:
      "Pegue o presente de nous (nous choisissons), retire -ons → radical choisiss-, e acrescente -ions → choisissions (“nós escolhíamos”).",
    askHint:
      "Verbos regulares em -ir como finir e choisir mantêm o infixo -iss- em todo o imparfait!",
  },
  "defi27-produce-1": {
    cue: "Antes, eu assistia bastante a séries à noite, mas agora só leio romances.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Contrastar avant + imparfait com maintenant + ne...plus / ne...que é um recurso clássico e muito natural para narrar mudanças de hábito.",
    askHint:
      "Lembre-se: radical do imparfait = forma de nous no presente sem -ons (exceto être → ét-).",
  },
  "defi28-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "No outono passado, conhecemos o Vale do Loire de bicicleta. Pedalávamos calmamente ao longo do rio admirando os vilarejos e os vinhedos. É uma região magnífica: com certeza voltaremos lá e ainda falamos dela para todos os nossos amigos.",
    askHint:
      "Identifique as três ferramentas da U8: advérbios em -ment (tranquillement, sûrement), gérondif (en admirant = “admirando”) e pronomes y / en (y retournerons, en parlons).",
  },
  "defi28-speak-1": {
    cue: "Diga em voz alta: Fale de uma região que você visitou usando y (lá) e en (dela).",
    englishGloss:
      "A Bretanha? Fui lá no verão passado e guardo uma lembrança maravilhosa de lá.",
    askHint:
      "aller en Bretagne (lugar) → j’y suis allé, garder un souvenir de la Bretagne (de + substantivo) → j’en garde.",
  },
  "defi28-nuance-1": {
    prompt:
      "Alguém pergunta « Tu penses encore à ton voyage en Corse ? » Escolha a resposta natural (“Sim, penso nisso com frequência e falo disso para meus amigos”):",
    optionExplanations: [
      "Os dois pronomes estão invertidos: penser À pede y, enquanto parler DE pede en.",
      "j’y pense está correto (penser à), mas parler DE quelque chose exige en → j’en parle.",
      "Correto! penser À + coisa → y (j’y pense), parler DE + coisa → en (j’en parle).",
    ],
    askHint:
      "Verifique sempre a preposição do verbo: à → y, de → en.",
  },
  "defi28-transform-1": {
    cue: "Una estas duas ações simultâneas usando o gérondif.",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Forme o gérondif a partir de nous marchons → tire -ons → acrescente -ant com en: en marchant (“caminhando”).",
    askHint:
      "Você pode colocar o gérondif tanto no início (« En marchant..., nous admirons... ») quanto no final da frase.",
  },
  "defi28-produce-1": {
    cue: "Annecy? Fui para lá na primavera e caminhei tranquilamente ao redor do lago.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "A maioria dos advérbios em -ment vem do adjetivo no feminino + -ment (douce → doucement, tranquille → tranquillement), assim como os advérbios em “-mente” do português.",
    askHint:
      "Adjetivos terminados em vogal recebem -ment direto no masculino: vrai → vraiment, facile → facilement.",
  },
  "defi31-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Antes de me mudar para Lyon, eu morava em um estúdio minúsculo e pegava o metrô por uma hora toda manhã. Um dia, recebi uma proposta inesperada e decidi mudar de vida. Hoje estou felicíssima por ter dado esse passo, mesmo que meus pais tivessem medo de que eu me sentisse sozinha no começo.",
    askHint:
      "Repare no imparfait para hábitos passados (vivais, prenais, avaient peur), no passé composé para pontos de virada (ai reçu, ai décidé), em être ravi de + infinitif e em avoir peur que + subjonctif (me sente).",
  },

  // ── Chunk 5: Défi 3 U1–U9 core exercises ───────────────────────────────────
  "defi31-speak-1": {
    cue: "Diga em voz alta: Expresse que você está muito feliz que seu amigo possa vir neste fim de semana.",
    englishGloss:
      "Estou muito feliz que você possa vir neste fim de semana.",
    askHint:
      "Dois sujeitos diferentes (je / tu) depois de um sentimento pedem que + subjonctif (pouvoir → que tu puisses), igual ao subjuntivo em português.",
  },
  "defi31-cloze-1": {
    cue: "Conjugue être no subjonctif présent",
    explanation:
      "Depois de être heureux/heureuse que com outro sujeito (ses amis), usa-se o subjonctif présent: être → qu’ils soient (“que seus amigos estejam”).",
    askHint:
      "Mesmo sujeito = être heureux de + infinitif, sujeitos diferentes = être heureux que + subjonctif.",
  },
  "defi31-transform-1": {
    cue: "Una estas duas ideias em uma narrativa no passado usando o imparfait para o cenário e o passé composé para a interrupção",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Use quand (ou lorsque) para ligar a cena em andamento no imparfait (dînions = “jantávamos”) ao evento repentino no passé composé (a éclaté = “caiu / estourou”).",
    askHint:
      "Imparfait (cena de fundo) + quand + passé composé (fato súbito).",
  },
  "defi31-produce-1": {
    cue: "Antes, eu trabalhava até tarde todas as noites, mas no ano passado mudei de ritmo.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Use o imparfait para a rotina repetida no passado e o passé composé para o ponto de virada concreto.",
    askHint:
      "Bons começos: « Avant, j’habitais... », « Avant, je ne faisais jamais... mais un jour j’ai décidé de... ».",
  },
  "defi32-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "No meu vilarejo, organiza-se todo inverno um encontro noturno onde os mais velhos contam lendas locais. O que mais me emociona nessa tradição é a forma como as crianças escutam em silêncio ao redor do fogo. É fundamental que continuemos a transmitir essas histórias às novas gerações.",
    askHint:
      "Identifique a mise en relief (Ce qui me touche..., c’est...) e il faut que + subjonctif présent (que nous continuions).",
  },
  "defi32-speak-1": {
    cue: "Diga em voz alta: Destaque o que você mais gosta nos contos tradicionais usando ce que ... c’est.",
    englishGloss:
      "O que eu amo nos contos é que eles atravessam gerações.",
    askHint:
      "Use ce que (objeto direto de aimer) + ..., c’est ... para dar destaque ao seu argumento principal.",
  },
  "defi32-nuance-1": {
    prompt:
      "Qual frase usa corretamente a mise en relief para destacar o sujeito (“O que me fascina nessa lenda é o final dela”)?",
    optionExplanations: [
      "Correto! Usa-se Ce qui quando o elemento destacado atua como sujeito do verbo seguinte (fascine).",
      "Ce que introduz um objeto direto (seguido de sujeito + verbo), não um sujeito seguido diretamente de verbo.",
      "Para dizer “o que me fascina”, use o pronome objeto me antes de fascine (Ce qui me fascine), e não o sujeito je.",
    ],
    askHint:
      "Checagem rápida: verbo logo em seguida → ce qui, sujeito + verbo em seguida → ce que.",
  },
  "defi32-transform-1": {
    cue: "Destaque “les grands-parents” usando ce sont / c’est ... qui",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Use ce sont + substantivo no plural + qui (sujeito) para enfatizar quem realiza a ação (“São os avós que mantêm vivas...”, na fala informal também se ouve c’est, mas ce sont é a forma padrão).",
    askHint:
      "Para destacar um sujeito → C’est / Ce sont [elemento] qui + verbo.",
  },
  "defi32-produce-1": {
    cue: "Precisamos reservar um tempo para contar nossas histórias aos mais jovens.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Il faut que exige sempre o subjonctif présent (por exemplo: que nous prenions, que l’on protège, qu’ils apprennent).",
    askHint:
      "Lembre-se de que o subjuntivo de nous/vous termina em -ions/-iez (prenions, fassions, soyons).",
  },
  "defi33-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "O francês toma emprestadas centenas de palavras de outras línguas, um assunto pelo qual muitos linguistas se interessam hoje. Alguns puristas se preocupam com isso, mas a maioria dos falantes acha essas trocas naturais e vivas. Se as línguas nunca se enriquecessem no contato com as outras, nosso vocabulário seria muito mais pobre.",
    askHint:
      "Repare em auquel (s’intéresser à un sujet → m.s.), nos indefinidos (certains, la plupart) e em si + imparfait → conditionnel présent.",
  },
  "defi33-speak-1": {
    cue: "Diga em voz alta: Cite uma língua estrangeira pela qual você se interessa usando à laquelle.",
    englishGloss:
      "O japonês é uma língua pela qual eu me interesso muito.",
    askHint:
      "s’intéresser à + une langue (feminino singular) → à laquelle (sem contração no feminino singular).",
  },
  "defi33-nuance-1": {
    prompt:
      "Escolha o pronome relativo composto correto para “as expressões nas quais estou pensando” (penser à + les expressions, fem. pl.):",
    optionExplanations: [
      "Correto! penser à + feminino plural (les expressions) contrai-se em auxquelles.",
      "auxquels é masculino plural, mas une expression é feminino (les expressions → auxquelles).",
      "dont substitui a preposição de, não à. Com penser à, use auquel / à laquelle / auxquels / auxquelles.",
    ],
    askHint:
      "Verifique o gênero e o número do substantivo além da preposição do verbo (à → auquel / à laquelle / auxquels / auxquelles).",
  },
  "defi33-produce-1": {
    cue: "Se eu dominasse melhor o italiano, leria romances em Roma o verão inteiro.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Nunca coloque o conditionnel logo após si: use o imparfait na oração com si e o conditionnel présent na consequência (em PT: “Se eu dominasse..., leria...”).",
    askHint:
      "Exemplos: « Si j’avais le temps, j’apprendrais... », « Si je vivais à Montréal, je parlerais... ».",
  },
  "defi34-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Ontem à noite, fomos assistir à peça de que a imprensa falava há semanas. Felizmente, tínhamos reservado nossos ingressos com antecedência, pois o teatro estava lotado. Os atores conquistaram o público improvisando uma cena final cheia de humor.",
    askHint:
      "Os três pilares da U4 aparecem juntos: dont (parler de), plus-que-parfait (avions réservé) e gérondif (en improvisant = “improvisando”).",
  },
  "defi34-nuance-1": {
    prompt:
      "Você quer dizer “Ensaiando todas as noites, ela ganhou confiança no palco”. Qual frase usa o gérondif corretamente?",
    optionExplanations: [
      "Correto! en + participe présent (nous répétons → répétant) expressa o meio (“ensaiando”) com o mesmo sujeito nas duas orações.",
      "Nunca use o infinitivo depois de en: o gérondif exige sempre a forma em -ant (en répétant).",
      "O gérondif precisa ter o mesmo sujeito do verbo principal. Aqui a frase dá a entender que era o público quem ensaiava.",
    ],
    askHint:
      "Regra do gérondif: en + [radical de nous no presente] + -ant, e as duas orações devem compartilhar o mesmo sujeito.",
  },
  "defi34-transform-1": {
    cue: "Una as duas frases usando o pronome relativo dont",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "dont substitui « de cette actrice » (posse: “cujo último espetáculo eu vi”), e o substantivo mantém o artigo definido (le dernier spectacle).",
    askHint:
      "Ao usar dont com valor de posse, mantenha le/la/les (nunca son/sa/ses): « l’actrice dont j’ai vu le spectacle ».",
  },
  "defi34-produce-1": {
    cue: "Quando cheguei ao teatro, a cortina já tinha subido.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "O plus-que-parfait (imparfait de avoir/être + particípio passado) marca um fato concluído antes de outro momento no passado (igual ao “já tinha acontecido” em português).",
    askHint:
      "Marcadores úteis: déjà, encore jamais, à peine (ex.: « le concert avait déjà commencé »).",
  },
  "defi35-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Embora o meu smartphone seja muito útil no dia a dia, decidi desativar as notificações depois das vinte horas para recuperar um pouco de calma. Apesar das minhas dúvidas no começo, esse hábito melhorou muito o meu sono. Fico muito feliz que meus colegas tenham respeitado essa regra sem dificuldade.",
    askHint:
      "Repare em bien que + subjonctif présent (rende), pour + infinitif (mesmo sujeito), malgré + substantivo e subjonctif passé (aient respecté = “tenham respeitado”).",
  },
  "defi36-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Nesta pequena livraria de bairro, os livros usados são cuidadosamente selecionados por dois apaixonados por livros. A gerente me explicou que tinha lançado uma oficina de conserto de objetos para incentivar um consumo mais consciente. Ela me garantiu que cada vez mais clientes preferiam consertar em vez de jogar fora.",
    askHint:
      "Observe a voz passiva (sont triés par) e a concordância dos tempos no discurso indireto no passado (avait lancé = plus-que-parfait, préféraient = imparfait).",
  },
  "defi36-produce-1": {
    cue: "Minha amiga me explicou que agora compra suas roupas em brechó.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Após um verbo introdutório no passado (a dit, a expliqué), adapte o tempo verbal: présent → imparfait, passé composé → plus-que-parfait e futur simple → conditionnel présent.",
    askHint:
      "Exemplo: « Il m’a promis qu’il réduirait ses achats en ligne » (futur → conditionnel).",
  },
  "defi37-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Graças à criação de hortas comunitárias, nosso bairro ficou muito mais fresco no verão, tanto que os vizinhos se reúnem lá quase toda noite. A prefeitura financiará outros espaços verdes contanto que os moradores participem da manutenção. Não se esqueça de trazer luvas caso a gente plante novas árvores amanhã.",
    askHint:
      "Repare em grâce à (causa positiva), si bien que (consequência), à condition que + subjonctif (participent) e au cas où + conditionnel (planterions).",
  },
  "defi37-speak-1": {
    cue: "Diga em voz alta: Aconselhe alguém a levar uma garrafinha reutilizável caso faça muito calor hoje à tarde.",
    englishGloss:
      "Leve uma garrafinha caso faça muito calor hoje à tarde.",
    askHint:
      "Diferente do português (“caso faça” no subjuntivo), em francês au cas où é sempre seguido de conditionnel (il ferait).",
  },
  "defi37-transform-1": {
    cue: "Reescreva usando grâce à + substantivo (causa positiva) em vez de parce que",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "grâce à introduz uma causa positiva seguida de substantivo (nunca verbo conjugado): grâce au développement / grâce aux pistes cyclables.",
    askHint:
      "Nominalize o verbo ou aponte direto para o substantivo: grâce au développement des... ou grâce aux pistes cyclables.",
  },
  "defi37-produce-1": {
    cue: "A reciclagem funciona bem no nosso prédio, de modo que nosso lixo caiu pela metade.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Use à condition que + subjonctif para uma condição indispensável, ou si bien que + indicatif para destacar uma consequência concreta.",
    askHint:
      "Exemplo: « On réduira notre empreinte carbone à condition que les transports publics soient plus fiables. »",
  },
  "defi38-listen-1": {
    askHint:
      "Observe os conectores de oposição no trabalho (alors que, en revanche) e a diferença entre opinião afirmativa (je trouve que + indicatif) e negativa (je ne pense pas que + subjonctif).",
    variants: [
      {
        question:
          "Como se comparam as preferências de trabalho de Marc e Sophie?",
        correctAnswer:
          "Marc adora trabalhar presencialmente todos os dias, enquanto Sophie prefere organizar suas demandas em trabalho remoto",
        distractors: [
          "Tanto Marc quanto Sophie migraram recentemente para o trabalho remoto integral",
          "Sophie faz questão de ir ao escritório todos os dias enquanto Marc trabalha de casa",
          "Nenhum dos dois tem permissão para fazer trabalho remoto nessa equipe",
        ],
        translation:
          "Na nossa equipe, Marc adora trabalhar presencialmente todos os dias, enquanto Sophie prefere organizar seus projetos em trabalho remoto.",
        note: "alors que + indicatif: oposição direta entre dois fatos",
      },
      {
        question: "Qual é a ressalva de quem fala sobre a oferta de emprego?",
        correctAnswer:
          "Acha a vaga muito interessante, mas não acredita que o salário esteja à altura do cargo",
        distractors: [
          "Acha o salário generoso, embora a função pareça entediante",
          "Tem certeza de que a empresa aumentará o salário no mês que vem",
          "Já recusou a oferta por causa do deslocamento longo",
        ],
        translation:
          "Acho essa oferta de emprego realmente interessante, mas não acho que o salário esteja à altura do cargo.",
        note: "je trouve que + indicatif (est) vs. je ne pense pas que + subjonctif (soit)",
      },
      {
        question: "Qual vantagem quem fala destaca no novo emprego?",
        correctAnswer:
          "Tem muito mais autonomia nos projetos, compensando a jornada um pouco mais longa",
        distractors: [
          "Trabalha bem menos horas, mesmo tendo menos liberdade",
          "Tem jornada mais curta e o dobro de dias de férias",
          "Não tem autonomia nenhuma e pensa em pedir demissão em breve",
        ],
        translation:
          "Esse novo emprego exige horários um pouco mais longos. Em compensação, tenho muito mais autonomia nos meus projetos.",
        note: "en revanche: em compensação / por outro lado (contraste equilibrado)",
      },
    ],
  },
  "defi38-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Desde a semana de quatro dias, as reuniões estão mais curtas, enquanto a concentração no escritório melhorou nitidamente. Acho que esse modelo combina bem com pequenas empresas. Em compensação, não acredito que ele possa se aplicar facilmente a todos os setores. Espero, ainda assim, que a nossa diretoria prorrogue a experiência depois do verão.",
    askHint:
      "Observe as mudanças de modo: je pense que + indicatif (convient), je ne crois pas que + subjonctif (puisse) e j’espère que + indicatif/futur (prolongera, atenção: em português usamos subjuntivo em “espero que prorrogue”, mas em francês espérer que pede indicativo!).",
  },
  "defi38-speak-1": {
    cue: "Diga em voz alta: Expresse dúvida com delicadeza sobre terminar um relatório antes de sexta-feira usando je ne pense pas que.",
    englishGloss:
      "Não acho que consigamos terminar este dossiê antes de sexta-feira.",
    askHint:
      "penser que na negativa expressa dúvida e pede subjonctif (pouvoir → que nous puissions).",
  },
  "defi38-nuance-1": {
    prompt:
      "Qual frase emprega corretamente indicativo e subjuntivo com espérer que e ne pas penser que?",
    optionExplanations: [
      "Correto! Em francês, espérer que exige indicativo (futur simple: se passera), enquanto je ne pense pas que na negativa exige subjonctif (répondent).",
      "Depois da negativa je ne pense pas que, a dúvida exige o subjonctif (répondent), e não o futuro do indicativo.",
      "Os dois modos estão invertidos: espérer que pede indicativo, e je pense que na afirmativa também pede indicativo (qu’il faut).",
    ],
    askHint:
      "Armadilha clássica para falantes de português: em PT dizemos “espero que dê certo” (subjuntivo), mas em francês espérer que pede SEMPRE indicativo (diferente de souhaiter que + subjonctif).",
  },
  "defi38-cloze-1": {
    cue: "Conjugue être no modo verbal correto",
    explanation:
      "croire que na negativa expressa dúvida e exige o subjonctif présent: être → qu’il soit (“não acredito que esse prazo seja suficiente”).",
    askHint:
      "Afirmativa: je crois que c’est suffisant (indicatif). Negativa: je ne crois pas que ce soit suffisant (subjonctif).",
  },
  "defi38-transform-1": {
    cue: "Passe esta opinião afirmativa para a negativa, mudando do indicatif para o subjonctif",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Ao negar penser que, a oração subordinada muda do indicativo (est) para o subjonctif présent (soit).",
    askHint:
      "Je pense que + indicatif (est) → Je ne pense pas que + subjonctif (soit).",
  },
  "defi38-produce-1": {
    cue: "Sou muito produtivo de manhã cedo, enquanto meus colegas preferem trabalhar à tarde.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "alors que e tandis que usam o indicativo para contrapor dois fatos paralelos. En revanche equilibra um ponto negativo com uma vantagem (ou vice-versa).",
    askHint:
      "Diferente de bien que (+ subjonctif), alors que e tandis que usam sempre o indicativo.",
  },
  "defi39-listen-1": {
    askHint:
      "Preste atenção ao futur antérieur (dès que + aura + particípio passado) e aos articuladores argumentativos (certes... mais, d’une part... d’autre part, en somme).",
    variants: [
      {
        question: "Quando a associação vai lançar as aulas gratuitas?",
        correctAnswer: "Assim que reunir voluntários suficientes",
        distractors: [
          "Imediatamente, mesmo antes de recrutar voluntários",
          "Só depois que o bairro terminar de construir uma escola nova",
          "No mês passado, assim que os voluntários concluíram a formação",
        ],
        translation:
          "Assim que nossa associação tiver reunido voluntários suficientes, lançaremos as aulas gratuitas no bairro.",
        note: "dès que + futur antérieur (aura réuni) → futur simple (lancerons)",
      },
      {
        question: "Qual é a visão de quem fala sobre o trabalho voluntário?",
        correctAnswer:
          "Exige um pouco de tempo toda semana, mas traz um verdadeiro senso de utilidade",
        distractors: [
          "Exige tempo demais para valer a pena",
          "Quase não toma tempo e ainda oferece retorno financeiro",
          "Só faz sentido para quem não tem um emprego em tempo integral",
        ],
        translation:
          "É verdade que se engajar como voluntário toma um pouco de tempo toda semana, mas isso traz um verdadeiro sentimento de utilidade.",
        note: "certes ..., mais ... concessão equilibrada na argumentação",
      },
      {
        question: "Como quem fala resume essa iniciativa?",
        correctAnswer:
          "Reduz o desperdício de alimentos e ajuda estudantes a se alimentarem bem, então todo mundo sai ganhando",
        distractors: [
          "Diminui o desperdício de comida, mas os estudantes continuam sem conseguir pagar pelas refeições",
          "Ajuda os estudantes a economizar, porém aumenta o desperdício no campus",
          "Beneficia apenas os supermercados locais, e não os estudantes",
        ],
        translation:
          "Por um lado, essa iniciativa reduz o desperdício de alimentos. Por outro, ajuda os estudantes a ter uma alimentação equilibrada. Em suma, todo mundo sai ganhando.",
        note: "d’une part ... d’autre part ... en somme: argumentação estruturada",
      },
    ],
  },
  "defi39-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "É certo que uma ação cidadã local não resolve todos os desafios globais, mas cria laços concretos entre vizinhos. Por um lado, cada um compartilha suas habilidades. Por outro, os projetos coletivos devolvem a confiança no futuro. Quando tivermos multiplicado essas iniciativas em cada bairro, a cidade será muito mais solidária.",
    askHint:
      "Repare na arquitetura argumentativa de nível B1/B2: certes... mais, d’une part... d’autre part, e quand + futur antérieur (aurons multiplié) → futur simple (sera).",
  },
  "defi39-speak-1": {
    cue: "Diga em voz alta: Enuncie um marco futuro usando quand + futur antérieur seguido de futur simple.",
    englishGloss:
      "Quando tivermos terminado este projeto, organizaremos uma grande festa.",
    askHint:
      "Depois de quand ou dès que indicando uma ação futura concluída antes de outra, o francês exige o futur antérieur (aurons terminé), equivalente ao nosso futuro do subjuntivo (“quando terminarmos / tivermos terminado”).",
  },
  "defi39-nuance-1": {
    prompt:
      "Qual conector introduz melhor uma frase de fechamento concisa ao final de um debate ou redação (“Em suma, o engajamento cidadão beneficia toda a sociedade”)?",
    optionExplanations: [
      "Correto! En somme (“em suma / em resumo”) sintetiza o argumento com clareza na conclusão.",
      "D’une part abre o primeiro lado de um argumento em duas partes (em par com d’autre part), não uma conclusão final.",
      "Certes introduz uma concessão que pede um contraste em seguida (mais / cependant), não um encerramento.",
    ],
    askHint:
      "Mapa de conectores: d’une part / d’autre part (dois lados), certes / mais (concessão), en somme / en bref (conclusão).",
  },

  // ── Chunk 6: Défi 3 U9 finish, FR Class Notes & final unit drills ──────────
  "defi39-cloze-1": {
    cue: "Conjugue finir no futur antérieur (tu) para indicar conclusão antes de outra ação futura",
    explanation:
      "Futur antérieur = auxiliar avoir/être no futur simple (tu auras) + particípio passado (fini).",
    askHint:
      "Em português usamos o futuro do subjuntivo (“assim que você terminar”), enquanto o francês exige o futur antérieur (dès que tu auras fini).",
  },
  "defi39-transform-1": {
    cue: "Una estes dois eventos futuros usando quand + futur antérieur para a ação anterior",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Coloque a ação concluída primeiro no futur antérieur (auront nettoyé = “tiverem limpado”) após quand / dès que, e mantenha a ação seguinte no futur simple (trieront).",
    askHint:
      "Futur antérieur = futur simple de avoir/être (auront) + particípio passado (nettoyé).",
  },
  "defi39-produce-1": {
    cue: "É verdade que mudar nossos hábitos exige um esforço coletivo, mas é a única forma de proteger o futuro.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Combinar certes com mais reconhece um contra-argumento antes de firmar a sua tese. Marca registrada da argumentação persuasiva em francês B1/B2.",
    askHint:
      "Você também pode fechar com « En somme, ... » para amarrar os dois argumentos.",
  },
  "notes-fr-nuance-passer": {
    prompt:
      "Qual frase traduz naturalmente “Eu passo duas horas por dia no meu celular”?",
    optionExplanations: [
      "dépenser serve para dinheiro ou energia (dépenser de l’argent / de l’énergie), não para tempo. Evite traduzir “gastar tempo” por dépenser.",
      "Correto! Em francês, usa-se sempre passer du temps (à + infinitif / sur + substantivo) para falar de tempo dedicado a algo.",
    ],
    askHint:
      "Regra prática: dépenser de l’argent (gastar dinheiro), passer du temps (passar tempo).",
  },
  "notes-fr-nuance-atteindre": {
    prompt:
      "Escolha o verbo que significa “alcançar o maior número de pessoas”:",
    optionExplanations: [
      "Correto! atteindre = alcançar / atingir uma meta ou um público.",
      "attendre significa “esperar” (falso cognato com “atender”, e não pede preposição em francês).",
    ],
    askHint:
      "atteindre (alcançar, particípio atteint) vs. attendre (esperar, particípio attendu).",
  },
  "notes-fr-nuance-concession": {
    prompt:
      "Qual estrutura de concessão está gramaticalmente correta antes de um substantivo?",
    optionExplanations: [
      "Correto! malgré (“apesar de”) é sempre seguido diretamente de substantivo (nunca de que + oração).",
      "Evite malgré que: antes de uma oração com verbo conjugado, use bien que + subjonctif ou même si + indicatif.",
    ],
    askHint:
      "Três caminhos seguros para concessão: malgré + substantivo, bien que / quoique + subjonctif, même si + indicatif.",
  },
  "notes-fr-cloze-apres-avoir": {
    cue: "Use o infinitif passé (“Depois de terminar meus estudos”)",
    explanation:
      "Après + avoir/être + particípio passado expressa uma ação concluída antes do verbo principal (“depois de ter terminado / depois de terminar”).",
    askHint:
      "Com verbos pronominais, use s’être: « Après s’être reposés, ils sont repartis ».",
  },
  "notes-fr-cloze-laquelle": {
    cue: "Complete com o pronome relativo composto (à + lequel, feminino singular)",
    explanation:
      "une langue é feminino singular + s’intéresser à → à laquelle (“uma língua pela qual você realmente se interessa”).",
    askHint:
      "Concordância: auquel (m.s.), à laquelle (f.s.), auxquels (m.p.), auxquelles (f.p.).",
  },
  "notes-fr-transform-si-passe": {
    cue: "Reescreva como hipótese irreal no passado.",
    placeholder: "Digite a frase reescrita em francês...",
    explanation:
      "Condições irreais no passado seguem sempre: Si + plus-que-parfait, conditionnel passé (“Se eu tivesse conhecido..., teria participado”).",
    askHint:
      "Irreal no presente: Si + imparfait → conditionnel présent. Irreal no passado: Si + plus-que-parfait → conditionnel passé.",
  },
  "defi32-cloze-savoir-subj": {
    cue: "Conjugue o verbo irregular savoir no subjonctif présent",
    explanation:
      "savoir usa o radical irregular sach- no subjuntivo → que vous sachiez (“que vocês saibam”).",
    askHint:
      "Radicais irregulares essenciais do subjuntivo: fass- (faire), puiss- (pouvoir), sach- (savoir), aill- (aller).",
  },
  "defi31-nuance-imp-pc": {
    prompt:
      "Escolha a frase que contrasta corretamente uma ação de fundo com um evento súbito:",
    optionExplanations: [
      "Correto! O imparfait (lisais = “eu lia / estava lendo”) constrói a cena em andamento. O passé composé (a sonné = “tocou”) a interrompe.",
      "Aqui os tempos estão invertidos: a ação de fundo contínua precisa do imparfait.",
    ],
    askHint:
      "Essência do Défi 3 U1: imparfait = cenário/hábito, passé composé = acontecimento pontual.",
  },
  "defi28-cloze-y-en": {
    cue: "Substitua “de la piscine” pelo pronome correto (y / en)",
    explanation:
      "en substitui de + lugar ou coisa (venir de la piscine → j’en viens = “acabei de vir de lá”).",
    askHint:
      "Use y para à/dans/en + lugar (J’y vais). Use en para de + lugar ou quantidade (J’en viens).",
  },
  "defi27-transform-neque": {
    cue: "Reescreva “apenas / somente” usando a estrutura restritiva ne ... que",
    explanation:
      "Coloque ne antes do verbo e que imediatamente antes do elemento restringido (“Só leio dois capítulos...”).",
    askHint:
      "ne ... que indica restrição (“apenas / só”), não negação, e soa mais natural em francês do que seulement.",
  },
  "defi25-cloze-relatifs": {
    cue: "Escolha qui / que / où para um objeto direto",
    explanation:
      "nous cherchions [le restaurant] → objeto direto, portanto use que.",
    askHint:
      "qui = sujeito (seguido de verbo), que = objeto direto (seguido de sujeito + verbo), où = lugar ou tempo.",
  },
  "defi22-nuance-cod-coi": {
    prompt:
      "Substitua “à mes parents” em « Je téléphone à mes parents chaque dimanche »:",
    optionExplanations: [
      "Correto! téléphoner À quelqu’un exige um pronome objeto indireto (lui / leur).",
      "les é objeto direto (COD), mas téléphoner exige a preposição à (téléphoner à alguém → leur).",
    ],
    askHint:
      "téléphoner à, parler à, écrire à, répondre à → sempre COI (lui / leur).",
  },
  // ==================== Focused French Conjugation Cloze Pack (25 cards) ====================
  "defi21-conj-savoir": {
    cue: "Conjugue savoir no presente do indicativo (ils)",
    explanation: "Presente de savoir (saber): je sais, tu sais, il sait, nous savons, vous savez, ils savent.",
    askHint: "O radical do plural de savoir é sav- (savons, savez, savent).",
  },
  "defi22-conj-mettre": {
    cue: "Conjugue mettre no passé composé (elle)",
    explanation: "Mettre usa o auxiliar avoir e tem o particípio irregular mis (elle a mis, ela levou três dias).",
    askHint: "Mesma família de particípio em -is: promettre → promis, permettre → permis, comprendre → compris.",
  },
  "defi23-conj-voir": {
    cue: "Conjugue voir no futur simple (nous)",
    explanation: "Voir tem radical irregular com dois r no futuro: verr- → nous verrons (veremos).",
    askHint: "Futuros com dois r: voir → verr-, pouvoir → pourr-, courir → courr-, envoyer → enverr-.",
  },
  "defi24-conj-naitre-pc": {
    cue: "Conjugue naître no passé composé (ma grand-mère)",
    explanation: "Naître usa être no passé composé com o particípio irregular né → est née (concordância feminina).",
    askHint: "Par clássico com être: naître (est né/née) e mourir (est mort/morte).",
  },
  "defi25-conj-pouvoir-futur": {
    cue: "Conjugue pouvoir no futur simple (tu)",
    explanation: "Pouvoir usa o radical irregular com dois r (pourr-) no futuro simples: je pourrai, tu pourras, il pourra.",
    askHint: "As terminações do futuro (-ai, -as, -a, -ons, -ez, -ont) se juntam ao radical irregular pourr-.",
  },
  "defi26-conj-venir-cond": {
    cue: "Conjugue venir no conditionnel présent (je, futuro do pretérito)",
    explanation: "Venir usa o radical viendr- + terminações do imperfeito no condicional: je viendrais (eu viria).",
    askHint: "Mesmo padrão de radical no futuro/condicional: venir → viendr-, tenir → tiendr-.",
  },
  "defi27-conj-etre-imp": {
    cue: "Conjugue être no imparfait (nous, pretérito imperfeito)",
    explanation: "Être é o ÚNICO verbo com radical irregular no imparfait: ét- → j’étais, nous étions (éramos), vous étiez.",
    askHint: "Atenção ao acento agudo em étions (sem duplo i).",
  },
  "defi28-conj-savoir-gerondif": {
    cue: "Forme o gérondif de savoir (irregular!)",
    explanation: "Apenas três verbos franceses têm gerúndio/particípio presente irregular: être (en étant), avoir (en ayant) e savoir (en sachant, sabendo).",
    askHint: "Nunca *en savant: savoir usa o radical sach- (o mesmo do subjuntivo).",
  },
  "defi31-conj-devoir-imp": {
    cue: "Conjugue devoir no imparfait (je, hábito no passado)",
    explanation: "Devoir no imparfait usa o radical de nous no presente (dev-) + -ais: je devais (eu tinha que / precisava).",
    askHint: "Compare imparfait je devais (hábito passado) vs. passé composé j’ai dû (precisei uma vez).",
  },
  "defi32-conj-faire-subj": {
    cue: "Conjugue faire no subjonctif présent (nous, presente do subjuntivo)",
    explanation: "Faire tem um único radical irregular fass- no subjuntivo para todas as pessoas: que je fasse, que nous fassions (que façamos).",
    askHint: "Todas as seis formas de faire no subjuntivo usam o radical fass-.",
  },
  "defi33-conj-pouvoir-cond": {
    cue: "Conjugue pouvoir no conditionnel présent (nous, si + imparfait)",
    explanation: "Si + imparfait pede conditionnel présent (como “se fizéssemos..., poderíamos...”): pouvoir → radical pourr- + -ions = pourrions.",
    askHint: "Condicional = radical do futuro (pourr-) + terminação do imperfeito (-ions).",
  },
  "defi34-conj-partir-pqp": {
    cue: "Conjugue partir no plus-que-parfait (elle, mais-que-perfeito)",
    explanation: "Plus-que-parfait de partir usa être no imparfait (était) + particípio concordando com la troupe (fem. sing.): était partie (já tinha partido).",
    askHint: "O plus-que-parfait equivale ao nosso mais-que-perfeito composto (“tinha partido”).",
  },
  "defi35-conj-voir-subjpasse": {
    cue: "Conjugue voir no subjonctif passé negativo (tu)",
    explanation: "Subjonctif passé = avoir/être no subjuntivo presente + particípio passado: que tu n’aies pas vu (“que você não tenha visto”). Na negativa, ne...pas envolve o auxiliar.",
    askHint: "Atenção à grafia de tu aies (com s!) e coloque pas entre aies e vu.",
  },
  "defi36-conj-pouvoir-discours": {
    cue: "Passe para o discurso indireto no passado.",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "No discurso indireto após verbo no passado (a expliqué que), o presente passa ao imparfait: on peut → qu’on pouvait.",
    askHint: "Concordância de tempos no discurso indireto no passado: présent → imparfait.",
  },
  "defi37-conj-aller-subj": {
    cue: "Conjugue aller no subjonctif présent (nous)",
    explanation: "Aller tem DOIS radicais no subjuntivo: aill- (que j’aille, qu’ils aillent) vs. all- para nous/vous (que nous allions, “antes que vamos”).",
    askHint: "Pegadinha clássica: que j’aille, mas que nous allions (NÃO *aillions).",
  },
  "defi38-conj-vouloir-subj": {
    cue: "Conjugue vouloir no subjonctif présent (ils)",
    explanation: "Vouloir usa o radical irregular veuill- em je/tu/il/ils (qu’ils veuillent, “que queiram”) e voul- em nous/vous (que nous voulions).",
    askHint: "Mesmo padrão de dois radicais de aller: qu’ils veuillent vs. que nous voulions.",
  },
  "defi39-conj-savoir-condpasse": {
    cue: "Conjugue savoir no conditionnel passé (j’, hipótese irreal no passado)",
    explanation: "Si + plus-que-parfait pede conditionnel passé (“se eu tivesse lido..., teria sabido”): j’aurais su.",
    askHint: "Particípio passado de savoir é su → j’aurais su.",
  },
  // ==================== Défi 2 U1-U8 Grammar Expansion (32 cards) ====================
  "defi21-cloze-2": {
    cue: "Conjugue jeter no presente do indicativo (je), dobrando o t no radical",
    explanation:
      "jeter dobra o t antes de terminações mudas (je jette, tu jettes, il jette, ils jettent), enquanto nous jetons e vous jetez mantêm apenas um t.",
    askHint:
      "Mesmo padrão de appeler: dobra a consoante em je/tu/il/ils (jette) e mantém simples em nous/vous (jetons).",
  },
  "defi21-nuance-2": {
    prompt:
      "Escolha a frase que usa corretamente o pronome demonstrativo (“Essas invenções são úteis, especialmente as que reduzem o desperdício”):",
    optionExplanations: [
      "une invention é feminino, então o pronome demonstrativo no plural precisa ser feminino: celles (e não o masculino plural ceux).",
      "Correto! celles concorda com o feminino plural ces inventions e se liga naturalmente à oração relativa qui réduisent.",
      "Nunca junte um artigo definido diretamente com qui: use sempre um pronome demonstrativo (celui, celle, ceux, celles) + qui / que / de.",
    ],
    askHint:
      "Os quatro pronomes demonstrativos: celui (m.s.), celle (f.s.), ceux (m.p.) e celles (f.p.).",
  },
  "defi21-transform-2": {
    cue: "Una as duas frases em uma só usando o pronome relativo qui",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Como “cette application” é o sujeito de aide, substitua-a por qui logo antes do verbo.",
    askHint:
      "Resumo rápido: qui + verbo (sujeito), que + sujeito + verbo (objeto direto), où = lugar ou tempo.",
  },
  "defi21-produce-2": {
    cue: "Este caderno reutilizável é melhor do que aquele que eu comprei no ano passado.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Combine o comparativo irregular meilleur(e) com um pronome demonstrativo (celui/celle) + relativo que para evitar repetir o substantivo.",
    askHint:
      "Lembre-se: bon → meilleur(e) (nunca plus bon), e concorde celui/celle com o gênero do substantivo.",
  },
  "defi22-cloze-2": {
    cue: "Insira a contração correta para avoir mal à + “le dos” (masculino singular)",
    explanation:
      "Com avoir mal à, à + le sempre se contrai em au (j’ai mal au dos, au ventre, au genou).",
    askHint:
      "Quatro formas: au (m.s.), à la (f.s.), à l’ (vogal ou h mudo) e aux (plural: aux yeux, aux dents).",
  },
  "defi22-nuance-2": {
    prompt:
      "Escolha a frase que forma o superlativo corretamente (“Dormir é o melhor remédio contra o cansaço, e é a solução mais simples de todas”):",
    optionExplanations: [
      "Nunca diga le plus bon: o superlativo de bon é irregular → le meilleur / la meilleure.",
      "Correto! Usa le meilleur (superlativo irregular de bon) e repete o artigo definido (la solution la plus simple) antes de de.",
      "Quando o adjetivo vem depois do substantivo, repita o artigo (la solution LA plus simple), e use de (nunca dans) para introduzir o conjunto.",
    ],
    askHint:
      "Atenção às duas pegadinhas: bon → le meilleur, e o superlativo depois do substantivo repete o artigo (la maladie la plus fréquente).",
  },
  "defi22-transform-2": {
    cue: "Reescreva esta pergunta médica usando inversão formal entre sujeito e verbo (tire o est-ce que)",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Para fazer uma pergunta formal, retire est-ce que e inverta o verbo e o pronome sujeito ligados por hífen: avez-vous.",
    askHint:
      "Mantenha a expressão interrogativa (Depuis quand) no início e depois inverta verbo + hífen + pronome sujeito.",
  },
  "defi22-produce-2": {
    cue: "Minha amiga está com dor de garganta e febre, então o médico receitou repouso para ela.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Combine expressões de sintomas (avoir mal au/à la/aux, avoir de la fièvre) com pronomes COI (lui/leur) para prescrire à ou conseiller à.",
    askHint:
      "Lembre-se: lui serve tanto para ele quanto para ela com verbos indiretos como prescrire à e conseiller à.",
  },
  "defi23-cloze-2": {
    cue: "Insira o pronome interrogativo concordando com o feminino singular “une recette” (qual?)",
    explanation:
      "Como une recette é feminino singular, “qual?” toma a forma feminina singular laquelle.",
    askHint:
      "Quatro formas: lequel (m.s.), laquelle (f.s.), lesquels (m.p.) e lesquelles (f.p.).",
  },
  "defi23-nuance-2": {
    prompt:
      "Escolha a frase com a posição e a grafia corretas dos pronomes no imperativo afirmativo e negativo (“Prove um pouco desse molho e não o deixe cozinhar demais!”):",
    optionExplanations: [
      "Antes de en ou y, o imperativo em tu de verbos em -er recupera o -s final para fazer a ligação sonora: Goûtes-en !",
      "Correto! Mantém o -s antes de en no imperativo afirmativo (Goûtes-en !) e coloca o pronome antes do verbo no negativo (ne la fais pas).",
      "As duas posições estão trocadas: o imperativo afirmativo coloca o pronome DEPOIS (Goûtes-en !), e o negativo coloca ANTES (ne la fais pas).",
    ],
    askHint:
      "Regra especial do imperativo em -er: tira o -s normalmente (Goûte !), mas mantém o -s antes de en ou y (Goûtes-en ! Manges-en !).",
  },
  "defi23-transform-2": {
    cue: "Substitua “des plats faits maison” pelo pronome en e acrescente “de plus en plus”",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "en substitui des + substantivo (des plats faits maison) logo antes do verbo, e de plus en plus indica um aumento progressivo (“cada vez mais”).",
    askHint:
      "Comece com J’en prépare... e coloque de plus en plus logo depois do verbo.",
  },
  "defi23-produce-2": {
    cue: "Eu acho esse molho bem apimentado, mas realmente delicioso.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Na forma afirmativa, je trouve que e je pense que pedem o indicativo e combinam naturalmente com advérbios de intensidade (un peu, assez, vraiment, trop).",
    askHint:
      "Atenção à concordância de gênero nos adjetivos de sabor: cette sauce est épicée / délicieuse (f.).",
  },
  "defi24-cloze-2": {
    cue: "Conjugue courir no futur simple (je) para falar de uma corrida futura",
    explanation:
      "courir tem radical irregular com dois r no futuro (courr-) + a terminação -ai de je → je courrai.",
    askHint:
      "Atenção ao duplo r no radical do futuro de courir (je courrai), mourir (je mourrai) e pouvoir (je pourrai).",
  },
  "defi24-nuance-2": {
    prompt:
      "Escolha a frase que expressa corretamente causa positiva, consequência e finalidade (“Graças ao esporte por prescrição médica, ele dorme melhor, então treina para manter a forma”):",
    optionExplanations: [
      "à cause de introduz uma causa negativa. Para uma causa positiva (dormir melhor), use sempre grâce à.",
      "Correto! grâce à + substantivo expressa causa positiva, alors introduz a consequência e pour + infinitivo indica a finalidade.",
      "parce que precisa ser seguido de uma oração completa (sujeito + verbo), nunca de um substantivo sozinho.",
    ],
    askHint:
      "Divisão rápida: grâce à + substantivo positivo, parce que + oração completa, pour / afin de + infinitivo.",
  },
  "defi24-transform-2": {
    cue: "Reescreva usando a negação complexa (“não mais”) e um conselho suave.",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Troque encore por ne... plus para abandonar um hábito antigo e suavize a ordem usando tu devrais + infinitivo (marcher).",
    askHint:
      "Não se esqueça de voltar o imperativo marche para o infinitivo marcher depois de tu devrais.",
  },
  "defi24-produce-2": {
    cue: "No mês que vem, vou me inscrever em um clube de corrida para manter a forma, e você deveria vir comigo.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Combine o futur simple para planos concretos de treino, pour / afin de + infinitivo para finalidade e conditionnel présent para sugestões amigáveis.",
    askHint:
      "Verbos úteis: s’inscrire (je m’inscrirai), s’entraîner (je m’entraînerai), venir (tu devrais venir).",
  },
  "defi25-cloze-2": {
    cue: "Insira a preposição de duração para uma ação que começou no passado e continua até agora (há dois anos)",
    explanation:
      "Use depuis + presente para uma duração em andamento que continua até o momento atual.",
    askHint:
      "Compare: depuis (ainda acontece agora), pendant (período fechado/concluído), il y a (tempo decorrido no passado).",
  },
  "defi25-nuance-2": {
    prompt:
      "Escolha a frase que expressa corretamente uma condição realista com si (“Se você fizer esse curso online, vai melhorar rápido o seu currículo”):",
    optionExplanations: [
      "Nunca use o futur simple logo depois de si em uma condição: use sempre o presente do indicativo após si.",
      "Correto! Uma condição realista usa si + présent na oração condicional e futur simple no resultado.",
      "Misturar imparfait (suivais) com futur simple (amélioreras) quebra a concordância verbal: combine présent com futur simple.",
    ],
    askHint:
      "Regra de ouro: si + présent → futur simple (ou présent / impératif). Nunca coloque futur simple logo depois de si.",
  },
  "defi25-transform-2": {
    cue: "Reescreva usando venir de (acabar de fazer) e être en train de (estar fazendo agora)",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "venir de + infinitif expressa o passado recente (“acabei de”), enquanto être en train de + infinitif destaca uma ação em andamento agora mesmo.",
    askHint:
      "As duas expressões pedem infinitivo: je viens de terminer, je suis en train de réviser.",
  },
  "defi25-produce-2": {
    cue: "Espero ser aprovado no meu mestrado. Quando eu terminar meus estudos, vou trabalhar no exterior.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Diferente do português (“quando eu terminar”, futuro do subjuntivo), o francês usa o futur simple logo depois de quand sempre que ambas as ações estão no futuro.",
    askHint:
      "Observe o contraste: si + présent (nunca futuro), mas quand + futur simple para eventos futuros.",
  },
  "defi26-cloze-2": {
    cue: "Transforme a pergunta direta “Qu’est-ce que tu recherches ?” em uma pergunta indireta",
    explanation:
      "Nas perguntas indiretas, o direto « qu’est-ce que » vira ce que (e « qu’est-ce qui » vira ce qui).",
    askHint:
      "Perguntas de sim/não usam si, enquanto « qu’est-ce que » passa para ce que + sujeito + verbo.",
  },
  "defi26-nuance-2": {
    prompt:
      "Escolha a frase que expressa corretamente permissão e proibição no trabalho (“Aqui a gente tem o direito de escolher os horários, mas é proibido mandar e-mails no domingo”):",
    optionExplanations: [
      "As duas expressões exigem de (ou d’) antes de um infinitivo: avoir le droit DE + inf., il est interdit DE + inf.",
      "Correto! Tanto avoir le droit de quanto il est interdit de usam de/d’ antes de um verbo no infinitivo.",
      "Isso inverte o sentido: être obligé de expressa obrigação, e avoir le droit de expressa permissão.",
    ],
    askHint:
      "Atenção à preposição de antes do infinitivo: être obligé de, avoir le droit de, il est interdit de.",
  },
  "defi26-transform-2": {
    cue: "Passe esta pergunta direta do trabalho para o discurso indireto começando com “Le chef me demande...”",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Perguntas diretas de sim/não com est-ce que viram demander si no discurso indireto, e tu muda para je.",
    askHint:
      "Retire est-ce que e o ponto de interrogação, use si e ajuste o pronome sujeito (tu → je).",
  },
  "defi26-produce-2": {
    cue: "Eu me sinto muito mais tranquilo(a) desde que trabalho de casa, mas temos que participar da reunião de segunda.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Combine verbos de sentimento (se sentir + adjetivo, être ravi/stressé de) com marcadores de obrigação (devoir, il faut, être obligé de).",
    askHint:
      "Lembre-se da concordância do adjetivo com se sentir: je me sens serein (m.) / sereine (f.), épanoui(e).",
  },
  "defi27-cloze-2": {
    cue: "Insira a preposição de tempo que indica o prazo total levado para concluir uma ação (em três dias)",
    explanation:
      "Use en + duração para indicar quanto tempo levou para completar uma tarefa fechada (lire un roman en trois jours).",
    askHint:
      "Compare: en trois jours (tempo necessário para terminar), dès neuf heures (a partir das), jusqu’à vingt heures (até as).",
  },
  "defi27-nuance-2": {
    prompt:
      "Escolha a frase que usa corretamente dès, jusqu’à e ne... aucun(e) (“A biblioteca fica aberta a partir das 9h até as 19h, e não há nenhuma sala barulhenta”):",
    optionExplanations: [
      "Correto! dès marca o início exato, jusqu’à marca o limite de fechamento e aucun(e) concorda com o substantivo no singular sem pas.",
      "Nunca combine pas com aucun(e): aucun(e) já substitui pas completamente.",
      "Use dès (“a partir de”) para horário de abertura, não en, e mantenha aucun(e) + substantivo sempre no singular.",
    ],
    askHint:
      "ne ... aucun(e) sempre acompanha um substantivo no singular (aucun livre, aucune salle) e nunca leva pas.",
  },
  "defi27-transform-2": {
    cue: "Reescreva usando a restrição ne... que (“só/apenas”) e a negação total ne... aucun (“nenhum”)",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Substitua seulement por ne... que envolvendo o verbo, e troque pas de + substantivo no plural por aucun + substantivo no singular.",
    askHint:
      "Fique atento ao substantivo no singular após aucun: aucun magazine (nunca aucuns magazines).",
  },
  "defi27-produce-2": {
    cue: "No centro da praça fica uma midiateca bem iluminada, aberta das 9h até as 20h.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Marcadores espaciais (au centre, au fond, en face de, à gauche de) e limites de tempo (dès, jusqu’à) deixam descrições de espaços culturais vivas e precisas.",
    askHint:
      "Expressões úteis de localização: au premier plan (em primeiro plano), au fond (ao fundo), en face de (em frente a).",
  },
  "defi28-cloze-2": {
    cue: "Forme o advérbio em -ment a partir do adjetivo prudent (“com prudência”)",
    explanation:
      "Adjetivos terminados em -ent formam o advérbio em -emment (pronunciado /amɑ̃/): prudent → prudemment.",
    askHint:
      "Lembre-se da regra de -ant / -ent: courant → couramment, prudent → prudemment.",
  },
  "defi28-nuance-2": {
    prompt:
      "Escolha o relato de viagem que alterna corretamente imparfait e passé composé (“Fazia um sol maravilhoso quando descobrimos um pequeno vilarejo costeiro”):",
    optionExplanations: [
      "Os tempos estão invertidos: o clima de fundo pede imparfait (il faisait), e a descoberta pontual pede passé composé (nous avons découvert).",
      "Correto! O imparfait cria o cenário contínuo (il faisait), enquanto o passé composé marca o acontecimento pontual que faz a história avançar (nous avons découvert).",
      "Usar imparfait nos dois verbos faz a descoberta parecer um hábito repetido, em vez de um momento marcante da viagem.",
    ],
    askHint:
      "Em relatos de viagem: imparfait = cenário, clima, atmosfera. Passé composé = ações pontuais e descobertas.",
  },
  "defi28-transform-2": {
    cue: "Substitua o lugar repetido e o complemento com de pelos pronomes y e en",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "y substitui o destino (en Corse), e en substitui a expressão introduzida por de (de Corse), ambos colocados logo antes do auxiliar.",
    askHint:
      "No passé composé, tanto y quanto en ficam diretamente antes de avoir ou être: j’y suis allée, j’en ai rapporté.",
  },
  "defi28-produce-2": {
    cue: "Estava chovendo de leve quando chegamos a um pequeno vilarejo histórico.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Combine o cenário do tempo no imparfait com a chegada no passé composé, e coloque adjetivos curtos e frequentes (petit, vieux, beau) antes do substantivo.",
    askHint:
      "Atenção à posição dos adjetivos: un petit village historique (tamanho antes do substantivo, estilo ou nacionalidade depois).",
  },
  // ==================== Défi 3 U1-U9 Grammar Expansion (40 cards) ====================
  "defi31-cloze-2": {
    cue: "Forme o particípio passado de garder com avoir",
    explanation:
      "Com avoir, o particípio passado concorda quando o objeto direto (les lettres, feminino plural) aparece ANTES do verbo via que → gardées.",
    askHint:
      "Encontre o COD antes do verbo: que retoma « les lettres » (f.pl.), então acrescente -es.",
  },
  "defi31-nuance-1": {
    prompt:
      "Qual frase evita repetir « parcours » (masculino singular) corretamente usando um pronome possessivo (“O percurso dele é muito diferente do meu”)?",
    optionExplanations: [
      "Correto! différent de + le mien contrai de + le em du, formando « du mien ».",
      "Em francês, de + le sempre se contrai em du, inclusive antes de pronomes possessivos (du mien, du tien, du sien).",
      "un parcours é masculino singular, então o pronome possessivo precisa estar no masculino (du mien), e não no feminino (de la mienne).",
    ],
    askHint:
      "Lembre-se das contrações com pronomes possessivos: de + le mien → du mien, à + le mien → au mien.",
  },
  "defi31-transform-2": {
    cue: "Reescreva este plano de mudança usando envisager de + infinitif (“estar pensando em / cogitar fazer”)",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "envisager de + infinitif (ou avoir l’intention de + infinitif) expressa um projeto futuro concreto com mais precisão do que um simples penser + infinitif.",
    askHint:
      "Não se esqueça da preposição de depois de envisager: j’envisage de + infinitif.",
  },
  "defi31-produce-2": {
    cue: "A rotina da minha irmã é mais calma do que a minha: ela mora no interior, enquanto eu trabalho na cidade.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Combine um pronome possessivo (le mien / la mienne) para evitar repetição com alors que ou tandis que (+ indicatif) para contrastar dois estilos de vida.",
    askHint:
      "Concorde o pronome possessivo com o substantivo que ele substitui (la vie → la mienne, le rythme → le mien).",
  },
  "defi32-cloze-1": {
    cue: "Conjugue faire no subjonctif présent (nous)",
    explanation:
      "faire tem o radical irregular fass- no subjuntivo para todas as pessoas: que je fasse, que nous fassions, qu’ils fassent.",
    askHint:
      "Radical irregular de faire no subjonctif = fass- + -ions para nous.",
  },
  "defi32-nuance-subj-imp-1": {
    prompt:
      "Qual frase expressa corretamente “Tínhamos que fazer uma escolha rápido” depois de « il fallait que »?",
    optionExplanations: [
      "Correto! Mesmo quando o gatilho está no imparfait (il fallait que), o verbo seguinte continua no subjonctif présent: faire → fassions, e não no imparfait faisions.",
      "faisions é imparfait. Nos verbos regulares, nous/vous coincidem com o imparfait (parlions), por isso é fácil escorregar, mas faire usa o radical irregular fass-.",
      "faisons é présent de l’indicatif. Depois de il fallait que, o francês exige o subjonctif présent (fassions).",
    ],
    askHint:
      "Compare subjonctif présent e imparfait em nous/vous: verbos regulares coincidem (parlions), mas irregulares se separam (fassions vs faisions).",
  },
  "defi32-nuance-subj-imp-2": {
    prompt:
      "Qual frase combina corretamente o imparfait (hábito passado) na primeira parte com o subjonctif présent na segunda?",
    optionExplanations: [
      "Correto! pouvions está no imparfait para um hábito passado, e soyons é o subjonctif présent de être depois de il faut que.",
      "Invertido! puissions é subjonctif présent (não descreve um hábito passado simples), e étions é imparfait (não pode seguir il faut que).",
      "pouvions está certo para o hábito passado, mas il faut que exige o subjonctif présent soyons, nunca o imparfait étions.",
    ],
    askHint:
      "Observe os pares irregulares em nous: pouvions vs puissions, étions vs soyons, avions vs ayons, savions vs sachions.",
  },
  "defi32-cloze-subj-imp-1": {
    cue: "Complete com a forma adequada de pouvoir (nous)",
    explanation:
      "Depois de il fallait que, o francês mantém o subjonctif présent mesmo no passado: pouvoir → que nous puissions (nunca o imparfait pouvions).",
    askHint:
      "Subjonctif présent irregular de pouvoir: puiss- + -ions → puissions (vs imparfait pouvions).",
  },
  "defi32-cloze-subj-imp-2": {
    cue: "Complete com a forma adequada de savoir (nous)",
    explanation:
      "vouloir que exige o subjonctif présent mesmo quando vouloir está no imparfait (voulait que): savoir → que nous sachions (nunca o imparfait savions).",
    askHint:
      "Subjonctif présent irregular de savoir: sach- + -ions → sachions (vs imparfait savions).",
  },
  "defi32-cloze-subj-imp-3": {
    cue: "Complete com a forma adequada de avoir (nous)",
    explanation:
      "Note o contraste na mesma frase: nous avions (imparfait, fato de fundo) vs il était essentiel que nous ayons (subjonctif présent de avoir, nunca avions).",
    askHint:
      "O subjonctif présent de avoir para nous é ayons (sem i extra), enquanto o imparfait é avions.",
  },
  "defi32-nuance-2": {
    prompt:
      "Como substituir « aux enfants » (COI) e « de ces contes » (en) em « Le griot explique le sens de ces contes aux enfants »?",
    optionExplanations: [
      "Correto! O pronome COI (lui / leur) sempre vem antes de en (e de y), formando « leur en explique ».",
      "en sempre fica por último, logo antes do verbo, nunca antes de lui ou leur.",
      "Aqui « de ces contes » é introduzido por de, então é substituído por en, e não pelo COD les (além de não poder manter les junto com le sens).",
    ],
    askHint:
      "A ordem dos pronomes duplos em francês termina com: lui / leur → y → en → verbo.",
  },
  "defi32-transform-2": {
    cue: "Destaque « cette légende » (objeto direto) usando c’est ... que",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Para dar ênfase a um objeto direto (cette légende), enquadre-o com C’est + [elemento] + que + sujeito + verbo.",
    askHint:
      "Destacando um sujeito → c’est ... qui. Destacando um objeto direto → c’est ... que.",
  },
  "defi32-produce-2": {
    cue: "Quanto a ele, adora lendas antigas, e sem elas a gente esqueceria a nossa história.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Os pronomes tônicos (moi, toi, lui, elle, nous, vous, eux, elles) são usados depois de preposições (sans elles, avec eux) e no início da frase para dar ênfase.",
    askHint:
      "Nunca use il/ils depois de preposição: diga avec lui, sans elles, chez eux.",
  },
  "defi33-cloze-1": {
    cue: "Conjugue perdre no conditionnel présent (nous) para uma hipótese imaginária",
    explanation:
      "Em uma hipótese no presente (si + imparfait), a oração principal usa o conditionnel présent: radical do futuro perdr- + terminação do imperfeito -ions → perdrions.",
    askHint:
      "Regra: Si + imparfait (parlions) → conditionnel présent (perdrions).",
  },
  "defi33-cloze-2": {
    cue: "Conjugue être no subjonctif présent",
    explanation:
      "Opinião afirmativa (je crois que) usa o indicatif (aide), enquanto opinião negativa (je ne pense pas que) indica dúvida e pede o subjonctif (soit).",
    askHint:
      "penser/croire que na afirmativa → indicatif. Na negativa → subjonctif.",
  },
  "defi33-nuance-2": {
    prompt:
      "Escolha o pronome relativo composto correto para “o dicionário no qual encontrei essa palavra emprestada” (un dictionnaire, m.s.):",
    optionExplanations: [
      "Correto! Depois de uma preposição como dans referindo-se a uma coisa masculina singular (le dictionnaire), use dans lequel.",
      "auquel contrai à + lequel (usado com verbos regidos por à, como s’intéresser à), não para « dentro do dicionário » (dans lequel).",
      "Depois de preposição, qui é reservado para pessoas. Para objetos ou conceitos, use lequel / laquelle / lesquels / lesquelles.",
    ],
    askHint:
      "Preposição + coisa → lequel / laquelle / lesquels / lesquelles (concordando em gênero e número).",
  },
  "defi33-transform-1": {
    cue: "Una as duas frases usando um pronome relativo composto.",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Substitua « avec ce dictionnaire » (coisa no masculino singular) por avec lequel para ligar as duas frases de forma fluida.",
    askHint:
      "Mantenha a preposição (avec) e concorde lequel com un dictionnaire (m.s.).",
  },
  "defi33-produce-2": {
    cue: "Várias línguas regionais ainda sobrevivem, e certas palavras do dia a dia vêm do árabe.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Determinantes e pronomes indefinidos (plusieurs, quelques, certain(e)s, chacun) quantificam línguas e empréstimos de forma natural sem precisar de números exatos.",
    askHint:
      "Lembre-se da concordância verbal: plusieurs / certains → verbo no plural, chacun → verbo no singular.",
  },
  "defi33-nuance-3": {
    prompt:
      "Qual frase contrasta corretamente espérer que (présent de l’indicatif) com souhaiter que (subjonctif présent)?",
    optionExplanations: [
      "Correto! espérer que projeta uma expectativa confiante e pede indicatif présent (vas), enquanto souhaiter que expressa um desejo e pede subjonctif présent (puisses).",
      "Os dois modos estão invertidos: espérer que pede indicatif présent (vas, nunca subjonctif ailles), enquanto souhaiter que exige subjonctif présent (puisses).",
      "Ao contrário do português “espero que você vá bem” (subjuntivo), em francês espérer que pede indicatif présent (tu vas bien), e não subjonctif (ailles).",
    ],
    askHint:
      "Armadilha clássica para falantes de português: espérer que pede SEMPRE indicatif (présent ou futur), enquanto vouloir que e souhaiter que pedem subjonctif.",
  },
  "defi33-cloze-3": {
    cue: "Escolha o modo correto no presente (indicatif ou subjonctif)",
    explanation:
      "Em francês, espérer que trata a esperança como expectativa confiante e pede indicatif présent (tu vas bien), nunca subjonctif (ailles).",
    askHint:
      "espérer que + indicatif (présent ou futur), diferente de vouloir que ou souhaiter que (+ subjonctif).",
  },
  "defi34-cloze-1": {
    cue: "Conjugue commencer no plus-que-parfait (il) para indicar uma ação anterior no passado",
    explanation:
      "Plus-que-parfait = auxiliar avoir/être no imparfait (avait) + particípio passado (commencé) para um fato que aconteceu antes de outro momento passado (sont entrés).",
    askHint:
      "Imparfait de avoir (il avait) + particípio passado de commencer (commencé).",
  },
  "defi34-cloze-2": {
    cue: "Forme o participe présent (invariável em -ant sem en) de mêler para caracterizar um espetáculo",
    explanation:
      "O participe présent (nous mêlons → mêlant) é invariável e substitui « qui mêle » de forma concisa em críticas e programas culturais.",
    askHint:
      "Pegue a forma de nous no presente (nous mêlons), tire -ons e acrescente -ant.",
  },
  "defi34-nuance-2": {
    prompt:
      "Como dizer corretamente “Depois de agradecer ao público, os atores saíram do palco” usando après + infinitif passé?",
    optionExplanations: [
      "Correto! Diferente de avant de + infinitif présent, après exige sempre o infinitif passé (avoir / être + particípio passado).",
      "O francês nunca usa infinitivo simples depois de après: é obrigatório usar o infinitif passé (après avoir salué).",
      "après não leva de, e sempre vem acompanhado do infinitif passé (après avoir salué).",
    ],
    askHint:
      "Contraste: avant de + infinitif (avant de monter sur scène) vs. après + infinitif passé (après avoir salué).",
  },
  "defi34-transform-2": {
    cue: "Deixe esta frase de crítica cultural mais concisa trocando « qui propose » por um participe présent",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Retirar qui e transformar o verbo em seu participe présent invariável (proposant) dá às resenhas em francês um estilo natural e enxuto.",
    askHint:
      "Troque « qui propose » pela forma em -ant de proposer (proposant).",
  },
  "defi34-produce-2": {
    cue: "Antes de subir ao palco, a cantora respirou fundo enquanto o público aplaudia.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Combine avant de + infinitif (ou après + infinitif passé) com pendant que ou au moment où para sequenciar bem os acontecimentos no palco.",
    askHint:
      "Use o imparfait depois de pendant que para uma ação de fundo que acontece ao mesmo tempo.",
  },
  "defi35-cloze-1": {
    cue: "Conjugue comprendre no subjonctif présent",
    explanation:
      "Quando as duas orações têm sujeitos diferentes (ce professeur / ses élèves), expresse a finalidade com pour que + subjonctif présent (qu’ils comprennent).",
    askHint:
      "Mesmo sujeito → pour + infinitif. Sujeitos diferentes → pour que + subjonctif.",
  },
  "defi35-cloze-2": {
    cue: "Conjugue avoir no subjonctif passé para expressar surpresa diante de um resultado passado",
    explanation:
      "Subjonctif passé = auxiliar avoir ou être no subjonctif présent (qu’elle ait) + particípio passado (eu). Use-o quando o fato ocorreu antes do verbo principal.",
    askHint:
      "Avoir no subjonctif présent (qu’elle ait) + particípio passado de avoir (eu) = ait eu.",
  },
  "defi35-nuance-1": {
    prompt:
      "Qual frase expressa corretamente a concessão (“Embora os smartphones sejam práticos, prefiro ler no papel”)?",
    optionExplanations: [
      "Correto! Bien que introduz uma oração completa e exige sempre o subjonctif (soient).",
      "Evite « malgré que » no francês padrão: malgré deve ser seguido diretamente de um substantivo (malgré leur côté pratique), nunca de verbo conjugado.",
      "Bien que exige sempre o subjonctif (soient), e não o indicativo (sont).",
    ],
    askHint:
      "Regra prática: bien que / quoique + subjonctif (oração), malgré + substantivo (sem verbo).",
  },
  "defi35-transform-1": {
    cue: "Reescreva esta concessão usando bien que no lugar de malgré + substantivo",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Transforme o grupo nominal (la lenteur du réseau) em uma oração completa depois de bien que usando être no subjonctif présent (soit lent).",
    askHint:
      "Troque Malgré la lenteur du réseau por Bien que le réseau + [être no subjonctif] + lent.",
  },
  "defi35-produce-1": {
    cue: "Eu desligo o celular à noite para que a minha família possa conversar sem distrações.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Use pour que ou afin que + subjonctif quando quem pratica a primeira ação é diferente de quem realiza ou se beneficia do objetivo.",
    askHint:
      "Se as duas orações tiverem o mesmo sujeito, use pour / afin de + infinitif.",
  },
  "defi36-cloze-1": {
    cue: "Coloque partager na voz passiva no passé composé",
    explanation:
      "Voz passiva no passé composé = a été + particípio passado concordando com o sujeito feminino singular (cette fausse information → partagée).",
    askHint:
      "Conjugue être no passé composé (a été) e concorde partagée com cette fausse information.",
  },
  "defi36-cloze-2": {
    cue: "Conjugue dire no subjonctif présent",
    explanation:
      "douter que expressa incerteza e exige o subjonctif présent: ils disent → qu’elle dise.",
    askHint:
      "Certeza (je suis sûr que) → indicatif. Dúvida (je doute que) → subjonctif.",
  },
  "defi36-nuance-1": {
    prompt:
      "Qual frase contrasta corretamente certeza (indicatif) e dúvida (subjonctif) ao avaliar uma reportagem?",
    optionExplanations: [
      "Correto! il est évident que expressa certeza (+ indicatif: est), enquanto il est peu probable que expressa dúvida (+ subjonctif: réponde).",
      "Os dois modos estão trocados: il est évident que pede indicatif (est), e il est peu probable que pede subjonctif (réponde).",
      "il est peu probable que expressa dúvida, portanto exige o subjonctif (réponde) em vez do futuro do indicativo.",
    ],
    askHint:
      "Certeza (il est évident / certain que) → indicatif. Dúvida (il est peu probable / je doute que) → subjonctif.",
  },
  "defi36-transform-1": {
    cue: "Passe para o discurso indireto no passado.",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Com um verbo introdutor no passado (a promis), o futur simple (réduirons) passa para o conditionnel présent (réduirait), e os pronomes se ajustam (nous → elle, nos → ses).",
    askHint:
      "Concordância de tempos: futur simple → conditionnel présent (réduirons → elle réduirait).",
  },
  "defi36-transform-2": {
    cue: "Passe para o discurso indireto no passado.",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Após um verbo introdutor no passado (a affirmé que), o passé composé (ai ouvert) passa para o plus-que-parfait (avait ouvert), e je vira elle.",
    askHint:
      "Concordância de tempos: passé composé → plus-que-parfait (j’ai ouvert → qu’elle avait ouvert).",
  },
  "defi36-transform-3": {
    cue: "Passe para o discurso indireto no passado.",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "No discurso indireto, o imperativo (Éteignez !) vira de + infinitif (d’éteindre), e vos passa para leurs.",
    askHint:
      "Imperativo no discurso indireto sempre vira de + infinitivo: conseiller à quelqu’un de + infinitif.",
  },
  "defi36-transform-4": {
    cue: "Passe esta pergunta para o discurso indireto no passado.",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Uma pergunta de sim/não (est-ce que) é introduzida por demander si, e o présent (est) passa para o imparfait (était).",
    askHint:
      "Perguntas fechadas usam si (nunca est-ce que) no discurso indireto, além de présent → imparfait.",
  },
  "defi36-transform-5": {
    cue: "Passe para o discurso indireto no passado.",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Após um verbo introdutor no passado (a annoncé que), o futur proche (vais organiser) passa para aller no imparfait + infinitif (allait organiser), e je vira il.",
    askHint:
      "Concordância de tempos: futur proche (aller no presente + infinitif) → aller no imparfait + infinitif (je vais organiser → qu’il allait organiser).",
  },
  "defi36-cloze-time": {
    cue: "Adapte o marcador de tempo « demain » para o discurso indireto no passado",
    explanation:
      "No discurso indireto no passado (discours rapporté au passé), os marcadores de tempo mudam em relação ao momento passado: demain → le lendemain (e après-demain → le surlendemain).",
    askHint:
      "Mudanças de tempo essenciais: aujourd’hui → ce jour-là, hier → la veille, demain → le lendemain.",
  },
  "defi36-transform-6": {
    cue: "Passe esta pergunta para o discurso indireto no passado usando « vouloir savoir » (atenção a « qu’est-ce que » e ao marcador de tempo).",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "No discurso indireto no passado, vouloir savoir introduz perguntas com naturalidade, Qu’est-ce que vira ce que, o passé composé (ont appris) recua para o plus-que-parfait (avaient appris), e cette année vira cette année-là.",
    askHint:
      "Verbos para relatar perguntas: demander, se demander, vouloir savoir. Perguntas abertas: Qu’est-ce que → ce que, Qu’est-ce qui → ce qui.",
  },
  "defi36-nuance-2": {
    prompt:
      "Como relatar « Le président voudrait proposer une nouvelle loi ce mois-ci » no discurso indireto no passado?",
    optionExplanations: [
      "Correto! No discurso indireto no passado, o conditionnel présent (voudrait) permanece inalterado, enquanto ce mois-ci muda para ce mois-là.",
      "Não recue o conditionnel présent para imparfait (voulait muda o sentido de 'gostaria' para 'queria').",
      "O conditionnel présent nunca passa para conditionnel passé no discurso indireto, e ce mois-ci deve virar ce mois-là.",
    ],
    askHint:
      "Tempos que permanecem inalterados no discurso indireto no passado: imparfait, plus-que-parfait, conditionnel présent e subjonctif (présent e passé).",
  },
  "defi36-nuance-3": {
    prompt:
      "Em uma reportagem escrita formal (discurso indireto no passado), qual é a melhor forma de relatar « l’année prochaine » considerando o nível de formalidade entre « suivante » e « d’après »?",
    optionExplanations: [
      "Correto! Tanto l’année suivante quanto l’année d’après estão corretas, mas suivant(e) é mais formal e escrito (enquanto d’après é mais cotidiano/oral).",
      "« l’année d’après » está gramaticalmente correta, mas soa mais oral/cotidiana do que o tom formal de uma reportagem escrita (onde « l’année suivante » é preferido).",
      "No discurso indireto no passado, l’année prochaine precisa mudar para l’année suivante (mais formal/escrito) ou l’année d’après (mais oral).",
    ],
    askHint:
      "Nível de formalidade no discurso indireto no passado: suivant(e) é mais formal/escrito e concorda em gênero (le mois suivant, la semaine suivante). Já d’après é mais oral/cotidiano e invariável (le mois d’après, la semaine d’après).",
  },
  "defi36-nuance-4": {
    prompt:
      "Em uma reportagem escrita formal (discurso indireto no passado), qual é a melhor forma de relatar « la semaine dernière » considerando o nível de formalidade entre « précédente » e « d’avant »?",
    optionExplanations: [
      "Correto! Tanto la semaine précédente quanto la semaine d’avant são válidas, mas précédent(e) é mais formal e preferido na escrita (enquanto d’avant é mais cotidiano/oral).",
      "« la semaine d’avant » está gramaticalmente correta, mas soa mais oral/cotidiana do que o tom formal de uma reportagem escrita (onde « la semaine précédente » é preferido).",
      "No discurso indireto no passado, la semaine dernière precisa mudar para la semaine précédente (mais formal/escrito) ou la semaine d’avant (mais oral).",
    ],
    askHint:
      "Nível de formalidade no discurso indireto no passado: précédent(e) é mais formal/escrito e concorda em gênero (le mois précédent, la semaine précédente). Já d’avant é mais oral/cotidiano e invariável (le mois d’avant, la semaine d’avant).",
  },
  "defi36-nuance-5": {
    prompt:
      "Você quer dizer “A prefeita anunciou um novo projeto de reciclagem” (a pessoa, não a prefeitura). Qual frase está certa?",
    optionExplanations: [
      "Correto! Le maire / la maire é o prefeito / a prefeita (a pessoa). Já la mairie é a prefeitura (a instituição ou o prédio).",
      "La mairie significa a prefeitura (instituição/prédio, feminino singular), não a prefeita.",
      "La préfecture é o órgão administrativo departamental/regional do Estado francês, não a prefeita.",
    ],
    askHint:
      "Nuance de vocabulário: la mairie = a prefeitura (feminino singular, retoma com elle), enquanto le maire / la maire = o prefeito / a prefeita (a pessoa).",
  },
  "defi36-produce-2": {
    cue: "Esta oficina de consertos do bairro foi criada por voluntários e é apreciada por todos.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Use être + particípio passado concordando com o sujeito, com par para o agente da ação (créé par des bénévoles) e de para sentimento ou estado (apprécié de tous).",
    askHint:
      "Lembre-se: na voz passiva, o particípio passado sempre concorda com o sujeito gramatical.",
  },
  "defi37-cloze-1": {
    cue: "Conjugue détruire no subjonctif présent",
    explanation:
      "Depois de verbos de medo ou receio com outro sujeito (craindre que, avoir peur que), use o subjonctif présent: ils détruisent → qu’elle détruise (o « ne explétif » formal também é aceito).",
    askHint:
      "Mesmo sujeito = craindre de + infinitif. Sujeito diferente = craindre que + subjonctif.",
  },
  "defi37-nuance-1": {
    prompt:
      "Qual regra de reciclagem traduz exatamente “Todas as embalagens vão na lixeira amarela, incluindo as caixas de papelão, exceto o vidro”?",
    optionExplanations: [
      "Correto! y compris indica inclusão (“incluindo”) e sauf indica exclusão (“exceto / salvo”).",
      "Isso inverte a regra: exclui as caixas de papelão e inclui o vidro.",
      "Tanto excepté quanto à l’exception de indicam exclusão, então nenhum dos dois traduz “incluindo”.",
    ],
    askHint:
      "Inclusão: y compris / inclus. Exclusão: sauf / excepté / à l’exception de.",
  },
  "defi37-transform-2": {
    cue: "Reescreva usando faute de + substantivo (“por falta de”) no lugar de parce qu’il n’y avait pas",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "faute de + substantivo sem artigo expressa de forma direta uma causa por ausência (“por falta de financiamento”).",
    askHint:
      "Retire o artigo depois de faute de: faute de temps, faute de moyens, faute de financements.",
  },
  "defi37-produce-2": {
    cue: "Tenho medo de que os verões fiquem quentes demais na nossa região.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Expressar medo ou preocupação sobre outro sujeito (avoir peur que, craindre que) exige o subjonctif présent (deviennent, disparaissent, manquent).",
    askHint:
      "Atenção: o francês não tem futuro do subjuntivo, então use o subjonctif présent mesmo para receios sobre o futuro.",
  },
  "defi38-cloze-2": {
    cue: "Conjugue prendre no subjonctif présent",
    explanation:
      "Verbos de vontade ou exigência (exiger que, réclamer que, souhaiter que) com dois sujeitos diferentes pedem o subjonctif présent: ils prennent → qu’elle prenne.",
    askHint:
      "Pegue o radical de ils/elles no presente (prenn-) e acrescente -e para il/elle.",
  },
  "defi38-nuance-2": {
    prompt:
      "Escolha a mise en relief correta para “Do que os funcionários mais precisam é de reconhecimento verdadeiro” (avoir besoin de):",
    optionExplanations: [
      "Correto! Como avoir besoin pede a preposição de, a mise en relief usa ce dont (e repete de antes do substantivo).",
      "ce que substitui um objeto direto sem preposição, enquanto avoir besoin de exige ce dont.",
      "ce qui só é usado como sujeito logo antes de um verbo, não com avoir besoin de.",
    ],
    askHint:
      "Confira a preposição do verbo: verbo + de (avoir besoin de, être fier de, parler de) → ce dont ... c’est de.",
  },
  "defi38-transform-2": {
    cue: "Reescreva a oração de causa usando o participe présent composé.",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "O participe présent composé (ayant + particípio passado) expressa formalmente uma causa anterior quando as duas orações têm o mesmo sujeito. A negação envolve ayant (n’ayant reçu aucune).",
    askHint:
      "Tire comme + sujeito, transforme a reçu em ayant reçu e envolva ayant com n’... aucune.",
  },
  "defi38-produce-2": {
    cue: "Segundo esse estudo, quase metade dos funcionários preferiria uma semana de quatro dias.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "O francês jornalístico usa o conditionnel présent com selon ou d’après para relatar dados não confirmados ou resultados de pesquisas com cautela.",
    askHint:
      "Exemplo: « D’après ce rapport, trois salariés sur dix seraient prêts à changer de métier. »",
  },
  "defi39-cloze-2": {
    cue: "Conjugue devoir no conditionnel passé (nous) para expressar um arrependimento ou cobrança sobre o passado",
    explanation:
      "Use o conditionnel passé de devoir (avoir no conditionnel présent + dû) para expressar “deveríamos ter” no passado.",
    askHint:
      "Conditionnel présent de avoir (nous aurions) + particípio passado de devoir (dû).",
  },
  "defi39-nuance-2": {
    prompt:
      "Qual frase respeita a regra de modo verbal do francês para avant que (+ subjonctif) e après que (+ indicatif)?",
    optionExplanations: [
      "Correto! Avant que exige sempre o subjonctif (soit votée), enquanto après que usa o indicatif (est passée) porque o fato já aconteceu.",
      "Os dois modos estão invertidos: avant que pede subjonctif, enquanto après que pede indicatif.",
      "Na gramática padrão, après que pede indicatif (est passée), e não subjonctif, já que a ação é um fato consumado.",
    ],
    askHint:
      "Dica de memória: antes de acontecer (avant que) = incerto → subjonctif. Depois que aconteceu (après que) = fato → indicatif.",
  },
  "defi39-transform-2": {
    cue: "Reescreva como uma hipótese irreal no passado usando si + plus-que-parfait e conditionnel passé",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Para imaginar um resultado diferente no passado, combine si + plus-que-parfait (avait connu) com o conditionnel passé (se serait portée).",
    askHint:
      "Nunca coloque conditionnel logo depois de si: Si + plus-que-parfait, ... conditionnel passé.",
  },
  "defi39-produce-2": {
    cue: "É essencial que os cidadãos se mantenham informados e participem das decisões locais.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Expressões impessoais de necessidade com que (il est indispensable que, il est primordial que) exigem sempre o subjonctif présent.",
    askHint:
      "Use de + infinitif para uma regra geral, ou que + subjonctif quando especificar quem precisa agir.",
  },
};
