import type { StudyItemPtOverlay } from "../types";

const READING_INSTRUCTION_PT =
  "Leia o trecho em voz alta ou em silêncio e depois revele a tradução.";
const TRANSFORM_PLACEHOLDER_PT = "Digite a frase reescrita em francês...";
const PRODUCE_PLACEHOLDER_PT = "Escreva sua própria frase em francês...";

/**
 * Direct FR -> PT-BR overlays for all 191 French StudyItems in SEED_STUDY_ITEMS
 * (Défi 1 U1–U8, Défi 2 U1–U8, Défi 3 U1–U9, and FR Class Notes).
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
      "bien que exige sempre o subjuntivo (être → soit), assim como “embora” em português; já même si pede o indicativo.",
    askHint:
      "Lembre-se: bien que / quoique + subjonctif; malgré + substantivo; même si + indicatif.",
  },
  "defi35-produce-subjpasse": {
    cue: "Escreva 1 frase expressando surpresa sobre algo que já aconteceu (subjonctif passé).",
    explanation:
      "Use o subjonctif présent de avoir/être + particípio passado quando o fato ocorreu antes do sentimento de surpresa (equivalente a “que ele tenha...” em português).",
    askHint:
      "Exemplos: « Ça m’étonne qu’il soit venu » (Me espanta que ele tenha vindo), « C’est scandaleux qu’ils aient interdit ça ».",
  },
  "defi35-cloze-prendre": {
    cue: "Conjugue no subjonctif présent depois de “pour que”",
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
        question: "O que surpreendeu o falante sobre o tempo?",
        correctAnswer:
          "A previsão era de chuva o dia todo, mas o sol acabou de sair",
        distractors: [
          "Ficou ensolarado a manhã inteira até cair uma tempestade à tarde",
          "A previsão prometia sol, mas choveu sem parar",
          "A chuva só parou bem tarde da noite",
        ],
        translation:
          "Tinham previsto chuva o dia inteiro, no entanto o sol acabou de sair.",
        note: "pourtant — no entanto / contudo (contraste inesperado)",
      },
      {
        question: "Como o falante e o irmão dele diferem?",
        correctAnswer:
          "O irmão adora cidades grandes e agitadas, enquanto o falante prefere vilarejos pequenos e tranquilos",
        distractors: [
          "Os dois se mudaram recentemente de um vilarejo para uma cidade grande",
          "O falante prefere cidades agitadas, enquanto o irmão gosta de vilarejos calmos",
          "Nenhum dos dois gosta de morar em bairros movimentados",
        ],
        translation:
          "Meu irmão adora cidades grandes e animadas, enquanto eu prefiro claramente vilarejos pequenos e calmos.",
        note: "alors que — enquanto / ao passo que (contraste direto)",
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
        note: "voix passive — être + particípio passado (+ par)",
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
        note: "discurso indireto no passado — futur → conditionnel, présent → imparfait",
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
        note: "voz passiva no passé composé — a été transformée",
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
        question: "Como o falante descreve o café?",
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
        question: "O que o falante conseguiu fazer?",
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
        question: "Como o falante evoluiu bastante?",
        correctAnswer: "Ouvindo podcasts durante seus trajetos matinais",
        distractors: [
          "Gravando o próprio podcast todas as noites",
          "Lendo livros de gramática antes de dormir",
          "Fazendo um curso intensivo à noite perto da estação",
        ],
        translation:
          "Eu progredi muito ouvindo podcasts durante os meus trajetos da manhã.",
        note: "en + gérondif — modo / ação simultânea (equivale ao gerúndio em PT-BR)",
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
        note: "plus-que-parfait — ação concluída antes de outro fato no passado",
      },
      {
        question: "O que o falante está mostrando?",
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
        question: "O que o falante faria se tivesse um mês livre?",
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
          "Segundo o falante, o que aconteceria se houvesse mais ciclovias?",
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
      "Identifique a mise en relief (ce que j’apprécie, c’est... / c’est ... qui) para perceber o que o falante destaca.",
    variants: [
      {
        question: "O que o falante mais aprecia no parque?",
        correctAnswer: "O fato de quase não se ouvir o barulho dos carros",
        distractors: [
          "Ter um parquinho enorme e quadras esportivas",
          "Ser fácil estacionar o carro bem ao lado da entrada",
          "Ter música ao vivo tocando todas as tardes",
        ],
        translation:
          "O que eu mais aprecio nesse parque é que mal se ouve o barulho dos carros.",
        note: "mise en relief — ce que ..., c’est ...",
      },
      {
        question: "Segundo o falante, o que deixa o dia tão difícil?",
        correctAnswer:
          "Sobretudo a falta de sono, e não o trabalho em si",
        distractors: [
          "Uma carga de trabalho incomum no escritório",
          "Dormir demais e se sentir lento durante o dia",
          "Ter de enfrentar o transporte logo depois do expediente",
        ],
        translation:
          "É principalmente a falta de sono que torna o dia tão difícil, não exatamente o trabalho.",
        note: "mise en relief — c’est ... qui",
      },
    ],
  },
  "defi31-listen-1": {
    askHint:
      "Compare imparfait (cenário de fundo ou hábito no passado) com passé composé (evento pontual que interrompe ou muda a rotina).",
    variants: [
      {
        question:
          "O que aconteceu enquanto o falante caminhava até a estação?",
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
        question: "O que mudou na rotina do falante?",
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
        note: "futur simple — louerons, cuisinerons",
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
        question: "O que o falante diz sobre Lyon?",
        correctAnswer:
          "Já foi lá duas vezes e guarda uma ótima lembrança da cidade",
        distractors: [
          "Nunca visitou Lyon, mas planeja ir duas vezes no ano que vem",
          "Foi uma vez só e não gostou muito da viagem",
          "Morou em Lyon por dois anos quando era estudante",
        ],
        translation:
          "Lyon? Sim, já fui lá duas vezes e guardo uma excelente lembrança de lá.",
        note: "y (aller À Lyon) · en (garder un souvenir DE Lyon)",
      },
      {
        question: "O que sobrou na cozinha?",
        correctAnswer: "Quatro maçãs, que o interlocutor pode pegar",
        distractors: [
          "Nenhuma maçã — alguém já comeu as quatro",
          "Quatro peras reservadas para fazer uma torta",
          "Uma cesta cheia de maçãs na varanda",
        ],
        translation:
          "Você quer maçãs? Ainda restam quatro na cozinha, pode pegá-las.",
        note: "en (quantidade de maçãs) · les (objeto direto)",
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
        question: "O que o falante achou do filme?",
        correctAnswer:
          "Foi o que mais o emocionou entre todos os filmes vistos este ano",
        distractors: [
          "Foi o filme menos marcante que assistiu no ano inteiro",
          "Ainda não viu filmes suficientes este ano para comparar",
          "Foi engraçado, mas menos emocionante que o favorito do ano passado",
        ],
        translation:
          "Entre todos os filmes que vimos este ano, é sem dúvida o que mais me emocionou.",
        note: "superlativo — le plus touché",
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
    cue: "Transforme esses fatos passados em uma hipótese irreal no passado (si + plus-que-parfait → conditionnel passé)",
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
      "Os modos estão trocados: avant que pede subjonctif porque a ação ainda não ocorreu; après que remete a um fato realizado e exige indicatif.",
    ],
    askHint:
      "Regra prática: antes de acontecer (avant que) = incerto → subjonctif; depois de acontecer (après que / une fois que) = fato → indicatif.",
  },
  "defi39-nuance-nimporte": {
    prompt:
      "Escolha a expressão natural em francês para “Qualquer pessoa pode participar do coletivo, mas não se deve falar bobagem”:",
    optionExplanations: [
      "Correto! n’importe qui = qualquer pessoa; dire n’importe quoi = falar qualquer besteira / bobagem.",
      "qui se refere a pessoas (qualquer um); quoi se refere a coisas ou falas (qualquer coisa / besteira).",
    ],
    askHint:
      "n’importe + qui (pessoa) / quoi (coisa) / où (lugar) / quand (tempo) / comment (modo).",
  },
  "defi39-produce-necessite": {
    cue: "Escreva 1 frase expressando necessidade sobre paridade de gênero ou direitos humanos com « Il est essentiel / primordial / indispensable que + subjonctif ».",
    explanation:
      "Expressões impessoais de necessidade seguidas de que + sujeito específico sempre exigem o subjuntivo (como em PT: “É essencial que os deputados...”); sem sujeito determinado, usa-se de + infinitif.",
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
    cue: "Destaque um verbo regido por “de” (se plaindre de) usando ce qui / ce que / ce dont",
    explanation:
      "Como se plaindre exige a preposição DE (se plaindre de quelque chose = “reclamar de algo”), o início da estrutura de ênfase deve ser Ce dont (“Aquilo de que...”).",
    askHint:
      "Teste a regência do verbo: sujeito → Ce qui; objeto direto → Ce que; regido por de → Ce dont.",
  },
  "defi38-cloze-volonte-subj": {
    cue: "Conjugue atteindre no subjonctif présent depois de “exiger que”",
    explanation:
      "exiger que exige o subjonctif (assim como “exigir que” em português): ils atteignent → qu’elles atteignent.",
    askHint:
      "Todos os verbos de vontade ou exigência (vouloir, souhaiter, réclamer, exiger, ordonner) + que pedem subjuntivo.",
  },
  "defi38-transform-participe-compose": {
    cue: "Reescreva em registro formal usando o participe présent composé (ayant / étant + particípio passado) para indicar causa anterior",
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
      "broyer du noir significa ficar cabisbaixo, pessimista ou deprimido — não perseverar.",
      "se faire marcher dessus significa deixar que pisem em você sem reagir — exatamente o oposto de ne rien lâcher!",
    ],
    askHint:
      "Expressões-chave da U8: ne rien lâcher (não desistir) · broyer du noir (ficar melancólico) · avoir le sang chaud (ter sangue quente).",
  },
  "defi38-produce-revendication": {
    cue: "Escreva 1 reivindicação de manifesto cívico usando « Nous réclamons / exigeons que + subjonctif ».",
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
    cue: "Use à condition que + subjonctif (“contanto que todos ajam”)",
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
      "Nunca use o conditionnel diretamente depois de si — use o imparfait (si nous prenions), paralelo ao “se pegássemos” em português.",
      "Si + présent combina com présent ou futur simple, não com o conditionnel.",
    ],
    askHint:
      "Regra clássica do francês: « les si n’aiment pas les -rais » — nunca coloque o conditionnel logo após si.",
  },
  "defi36-speak-slownews": {
    cue: "Diga em voz alta: Explique que você nunca acompanha o noticiário na TV para evitar excesso de informação.",
    englishGloss:
      "Eu nunca acompanho o noticiário na TV para evitar a sobrecarga de informações.",
    askHint:
      "Atenção à negação (ne ... jamais) e à preposição à la télé.",
  },
  "defi36-cloze-passif": {
    cue: "Complete a voz passiva com concordância do particípio passado (fem. pl.)",
    explanation:
      "Com être na voz passiva, o particípio passado concorda com o sujeito em gênero e número (ces sources → fem. pl. → vérifiées).",
    askHint:
      "O sujeito « ces sources » é feminino plural.",
  },
  "defi35-speak-bienque": {
    cue: "Diga em voz alta: Faça uma concessão usando bien que + subjonctif.",
    englishGloss:
      "Embora eu passe tempo conectado, também gosto de me desconectar.",
    askHint:
      "Repare em passer du temps (nunca dépenser du temps) + bien que + subjonctif.",
  },
  "defi35-cloze-bienque-etre": {
    cue: "Conjugue être no subjonctif présent depois de bien que",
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

  // ── Chunk 2: Défi 2 quick drills + Défi 1 U1–U4 ─────────────────────────────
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
      "partir usa o auxiliar être nos tempos compostos: imparfait de être (étaient) + particípio passado concordando com ils (partis) — “eles já tinham partido”.",
    askHint:
      "Plus-que-parfait = avoir/être no imparfait + particípio passado.",
  },
  "defi23-nuance-comparatif": {
    prompt:
      "Escolha o comparativo natural em francês (“Este apartamento é melhor do que o antigo”):",
    optionExplanations: [
      "Correto! O comparativo do adjetivo bon é meilleur (nunca « plus bon »), assim como “bom → melhor” em português.",
      "« mieux » é advérbio (comparativo de bien); para qualificar um substantivo como appartement, use o adjetivo « meilleur ».",
      "« plus bon » é incorreto em francês — use sempre « meilleur ».",
    ],
    askHint:
      "bon → meilleur (adjetivo); bien → mieux (advérbio).",
  },
  "defi21-cloze-futur-simple": {
    cue: "Conjugue o verbo irregular faire no futur simple (nous)",
    explanation:
      "faire tem o radical irregular fer- no futuro → je ferai, nous ferons (“faremos”).",
    askHint:
      "Fique atento aos radicais irregulares do futuro: être (ser-), avoir (aur-), aller (ir-), faire (fer-).",
  },
  "defi17-cloze-cod": {
    cue: "Substitua “cette veste” pelo pronome objeto direto (le / la / les)",
    explanation:
      "cette veste é objeto direto feminino singular → substituído por « la », posicionado logo antes do verbo (je la prends = “eu a levo”).",
    askHint:
      "Os pronomes COD (le, la, l’, les) ficam imediatamente antes do verbo conjugado (ou do infinitivo).",
  },
  "defi16-cloze-pc-etre": {
    cue: "Conjugue aller no passé composé (elle)",
    explanation:
      "aller usa o auxiliar être no passé composé, e o particípio passado concorda com o sujeito feminino elle → est allée.",
    askHint:
      "Os verbos de movimento/mudança de estado (como aller, venir, partir, arriver) e todos os verbos pronominais usam être.",
  },
  "defi15-nuance-futur-proche": {
    prompt:
      "Escolha a negativa correta no futur proche (“Eu não vou sair hoje à noite”):",
    optionExplanations: [
      "Correto! No futur proche, ne ... pas envolve o verbo conjugado aller (« ne vais pas »), antes do infinitivo.",
      "Na negação padrão, ne ... pas envolve o auxiliar conjugado aller: « je ne vais pas sortir ».",
      "« pas » vem logo após o verbo conjugado « vais », e nunca depois do infinitivo.",
    ],
    askHint:
      "A negação em francês envolve o verbo conjugado: ne + [verbo conjugado] + pas + [infinitivo].",
  },
  "defi14-cloze-pronominal": {
    cue: "Conjugue se lever no présent (nous)",
    explanation:
      "Em verbos pronominais, a 1ª pessoa do plural repete o pronome: nous nous levons (“nós nos levantamos”).",
    askHint:
      "Pronomes reflexivos: je me, tu te, il/elle se, nous nous, vous vous, ils/elles se.",
  },
  "defi13-nuance-prepositions": {
    prompt:
      "Escolha a preposição correta para países e cidades (“Ela mora na França, em Lyon”):",
    optionExplanations: [
      "Correto! Países femininos usam « en » (en France) e cidades usam sempre « à » (à Lyon).",
      "France é feminino (« en France ») e cidades sempre pedem « à » (« à Lyon »).",
      "Nomes de países sem adjetivo usam en/au/aux, e não « dans ».",
    ],
    askHint:
      "Cidades → à; países femininos ou iniciados por vogal → en (en France, en Espagne); países masculinos iniciados por consoante → au (au Brésil, au Japon).",
  },
  "defi12-cloze-article-contracte": {
    cue: "Use o artigo contraído (à + le = au, à + les = aux) para “ao cinema”",
    explanation:
      "à + le SEMPRE se contrai em « au » (nunca « à le »), exatamente como “a + o = ao” em português.",
    askHint:
      "à + le → au, à + les → aux, de + le → du, de + les → des.",
  },
  "defi11-nuance-tu-vous": {
    prompt:
      "Escolha a apresentação formal correta com s’appeler (“Como o senhor / a senhora se chama?”):",
    optionExplanations: [
      "Correto! Inversão formal com vous e o verbo pronominal s’appeler.",
      "s’appeler é pronominal e precisa dos dois pronomes (sujeito e reflexivo): « vous vous appelez » ou « vous appelez-vous ».",
      "O possessivo antes de nom deve ser « votre » (formal: Quel est votre nom ?) ou « ton » (informal: Quel est ton nom ?).",
    ],
    askHint:
      "Informal: Comment tu t’appelles ? · Formal: Comment vous appelez-vous ?",
  },
  "defi11-listen-1": {
    askHint:
      "Repare no contraste entre être (nacionalidade, profissão) e avoir (idade, animais de estimação, posses).",
    variants: [
      {
        question: "O que ficamos sabendo sobre Léa?",
        correctAnswer:
          "Ela é designer gráfica de 27 anos em Nantes e tem um gato preto",
        distractors: [
          "Ela é estudante de 27 anos em Lyon e tem dois cachorros",
          "Ela é fotógrafa de 37 anos e mora perto de Nantes",
          "Ela é designer gráfica e quer adotar um gato no ano que vem",
        ],
        translation:
          "Olá! Eu me chamo Léa, sou designer gráfica em Nantes e tenho vinte e sete anos. Também tenho um gatinho preto.",
        note: "être + profissão (sem artigo) · avoir + idade (j’ai vingt-sept ans)",
      },
      {
        question: "Quem é Karim?",
        correctAnswer:
          "O vizinho marroquino de 32 anos, que dá aulas de música em uma escola do bairro",
        distractors: [
          "O irmão de 22 anos do falante, que estuda música no Marrocos",
          "Um professor de música francês que acabou de se mudar do bairro",
          "Um vizinho de 32 anos que só toca música nos fins de semana",
        ],
        translation:
          "Este é meu vizinho Karim: ele é marroquino, tem trinta e dois anos e é professor de música em uma escola do bairro.",
        note: "il est marocain (nacionalidade) · il a trente-deux ans (idade)",
      },
    ],
  },
  "defi11-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Eu me chamo Camille e tenho vinte e seis anos. Sou arquiteta em Bordeaux e tenho um irmão, Lucas, que tem vinte e dois anos. Somos apaixonados por cinema e temos uma grande coleção de livros de arte.",
    askHint:
      "Repare na ausência de artigo antes de profissões (je suis architecte) e no uso de avoir para idade (j’ai vingt-six ans), igual ao português.",
  },
  "defi11-speak-1": {
    cue: "Diga em voz alta: Apresente-se informando sua profissão, sua idade e algo que você tem.",
    englishGloss:
      "Eu sou estudante, tenho vinte e cinco anos e tenho um apartamento em Lille.",
    askHint:
      "Para idade em francês, use sempre avoir (j’ai ... ans), assim como “ter” em português — nunca être.",
  },
  "defi11-cloze-1": {
    cue: "Conjugue avoir no présent para indicar idade (mes deux cousins = ils)",
    explanation:
      "Idade em francês sempre usa avoir: ils ont vingt et un ans (atenção à liaison: ils‿ont).",
    askHint:
      "avoir: j’ai, tu as, il/elle a, nous avons, vous avez, ils/elles ont.",
  },
  "defi11-transform-1": {
    cue: "Reescreva esta apresentação na 3ª pessoa do singular (elle)",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Troque je suis → elle est e j’ai → elle a, mantendo a concordância no feminino em canadienne.",
    askHint:
      "Confira os dois verbos: être (elle est) e avoir (elle a).",
  },
  "defi11-produce-1": {
    cue: "Escreva 1 ou 2 frases apresentando você ou um amigo usando être (nacionalidade ou profissão) e avoir (idade ou posse).",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Combine être (sem artigo indefinido antes de profissão/nacionalidade simples) com avoir para idade ou bens.",
    askHint:
      "Não use un/une logo após être + profissão: Je suis médecin (e não un médecin).",
  },
  "defi12-listen-1": {
    askHint:
      "Observe as terminações dos verbos regulares em -er e a negação ne ... pas / ne ... jamais envolvendo o verbo.",
    variants: [
      {
        question: "O que o falante faz à noite?",
        correctAnswer: "Ouve podcasts e cozinha, sem assistir à TV",
        distractors: [
          "Assiste à TV enquanto prepara o jantar todas as noites",
          "Ouve podcasts apenas nos fins de semana quando não trabalha",
          "Vai a restaurantes porque não gosta de cozinhar",
        ],
        translation:
          "À noite, eu costumo ouvir podcasts e cozinho, mas nunca assisto à TV.",
        note: "écoute / cuisine (verbos em -er) · ne regarde jamais",
      },
      {
        question: "Em que o hobby do falante difere do dos amigos?",
        correctAnswer:
          "Os amigos adoram trilhas na montanha, enquanto o falante prefere desenhar em um parque",
        distractors: [
          "Tanto o falante quanto os amigos fazem trilhas todos os domingos",
          "O falante adora caminhadas longas e pinta paisagens de montanha",
          "Os amigos preferem desenhar no parque em vez de fazer trilha",
        ],
        translation:
          "Meus amigos adoram fazer trilha na montanha, mas eu prefiro desenhar tranquilamente em um parque. Não gosto muito de caminhar por muito tempo.",
        note: "adorer / préférer / ne pas aimer + infinitivo ou substantivo",
      },
    ],
  },
  "defi12-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Aos sábados de manhã, jogamos badminton em um pequeno ginásio perto do rio. Depois, almoçamos juntos e conversamos sobre nossos filmes preferidos. Em compensação, não gostamos de lugares barulhentos demais.",
    askHint:
      "Observe as terminações regulares de nous em -er (-ons: jouons, déjeunons, parlons, aimons) e a negação ne/n’ ... pas.",
  },
  "defi12-speak-1": {
    cue: "Diga em voz alta: Contraste uma atividade de lazer de que você gosta com algo a que você não assiste.",
    englishGloss:
      "No fim de semana, eu ouço música, mas não assisto à TV.",
    askHint:
      "Lembre-se de que ne ... pas envolve o verbo conjugado (je ne regarde pas).",
  },
  "defi12-nuance-1": {
    prompt:
      "Escolha a frase que trata corretamente os artigos na negativa (“Eu não tenho bicicleta e não gosto de futebol”):",
    optionExplanations: [
      "Depois de ne ... pas, o artigo indefinido un/une/des vira de (je n’ai pas de vélo).",
      "Correto! O indefinido un vira de na negativa, mas verbos de preferência (aimer, détester) mantêm sempre o artigo definido le/la/les.",
      "Verbos de gosto (aimer, adorer, détester) sempre mantêm le/la/les — nunca mudam para de na negativa.",
    ],
    askHint:
      "Indefinidos un/une/des → de após ne...pas; já os definidos le/la/les permanecem iguais.",
  },
  "defi12-transform-1": {
    cue: "Passe esta frase para a negativa (atenção ao que acontece com o artigo “une”)",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Mantenha « le » depois de ne pas aimer, e troque « une » por « de » depois de ne pas avoir.",
    askHint:
      "Use n’ antes de vogais: je n’aime pas ... je n’ai pas de ...",
  },
  "defi12-produce-1": {
    cue: "Escreva 1 ou 2 frases sobre um hobby de que você gosta (usando um verbo regular em -er) e uma atividade que você não faz (com ne ... pas).",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Verbos regulares em -er recebem -e com je, e ne (n’) ... pas envolve diretamente o verbo conjugado.",
    askHint:
      "Atenção à elisão: ne vira n’ antes de vogal ou h mudo (je n’écoute pas).",
  },
  "defi13-listen-1": {
    askHint:
      "Atente-se a il y a (“há / tem”), às preposições de lugar (en face de, à côté de, entre) e ao imperativo para dar direções.",
    variants: [
      {
        question: "Onde fica a livraria?",
        correctAnswer: "Entre a farmácia e os correios",
        distractors: [
          "Bem em frente à entrada do parque",
          "Dentro dos correios, ao lado da padaria",
          "Atrás do parque, longe da farmácia",
        ],
        translation:
          "No meu bairro, tem uma padaria excelente bem em frente ao parque e uma pequena livraria entre a farmácia e os correios.",
        note: "il y a · en face du (de + le) · entre X et Y",
      },
      {
        question: "Como se chega à estação de trem?",
        correctAnswer:
          "Siga reto até o semáforo e depois vire à esquerda",
        distractors: [
          "Vire à esquerda imediatamente e depois siga reto passando dois parques",
          "Siga reto passando o semáforo e vire à direita",
          "Pegue o ônibus bem em frente ao semáforo",
        ],
        translation:
          "Para ir à estação, é bem simples: continue reto até o semáforo e depois vire à esquerda. A estação fica bem na sua frente.",
        note: "imperativo (vous): continuez · tournez",
      },
    ],
  },
  "defi13-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Moro em uma rua tranquila perto do canal. Tem um café acolhedor na esquina e um mercado coberto atrás da prefeitura. Se passar por aqui, atravesse a pontezinha e faça uma parada na confeitaria!",
    askHint:
      "Repare nas preposições (près du, au coin de, derrière) e nas orientações no imperativo (traversez, arrêtez-vous).",
  },
  "defi13-speak-1": {
    cue: "Diga em voz alta: Dê direções claras a pé até a estação usando o imperativo.",
    englishGloss:
      "Vire à esquerda depois do parque e depois siga reto até a estação.",
    askHint:
      "Para dar orientações educadas a desconhecidos, use o imperativo de vous sem pronunciar « vous ».",
  },
  "defi13-cloze-1": {
    cue: "Dê uma orientação informal a um amigo usando o imperativo de tu do verbo continuer",
    explanation:
      "Nos verbos em -er, o imperativo de tu perde o -s final: tu continues → Continue !",
    askHint:
      "Apenas os verbos em -er (e aller → Va !) perdem o -s final no imperativo de tu.",
  },
  "defi13-transform-1": {
    cue: "Transforme estas afirmações em direções diretas usando o imperativo de vous",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Retire o pronome sujeito « vous » para formar o imperativo polido: Tournez ... et traversez !",
    askHint:
      "A forma verbal permanece idêntica ao presente de vous — basta eliminar « vous ».",
  },
  "defi13-produce-1": {
    cue: "Descreva dois lugares do seu bairro usando il y a e uma preposição de lugar (en face de, à côté de, près de, entre, derrière).",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Lembre-se das contrações com de: de + le → du (en face du parc), de + les → des.",
    askHint:
      "Confira o gênero do substantivo antes de contrair: en face de la gare / en face du parc.",
  },
  "defi14-listen-1": {
    askHint:
      "Ouça os verbos pronominais (se réveiller, se préparer, se coucher) e as expressões de hora (et quart, et demie, moins le quart).",
    variants: [
      {
        question:
          "A que horas o falante acorda e sai de casa durante a semana?",
        correctAnswer: "Acorda às 6h45 e sai às 7h30",
        distractors: [
          "Acorda às 7h15 e sai às 7h30",
          "Acorda às 6h45 e sai às 8h30",
          "Acorda às 7h30 e sai às 8h15",
        ],
        translation:
          "De segunda a sexta, eu acordo às quinze para as sete, me arrumo rápido e saio de casa às sete e meia.",
        note: "sept heures moins le quart = 6h45 · sept heures et demie = 7h30",
      },
      {
        question: "Qual é a rotina noturna deles?",
        correctAnswer:
          "Caminhar 20 minutos pelo bairro após o jantar, ler um pouco e ir dormir por volta das 22h30",
        distractors: [
          "Caminhar 20 minutos antes do jantar e ir dormir às 21h30",
          "Ler por uma hora logo depois do trabalho sem sair de casa",
          "Ir dormir às 22h imediatamente depois de terminar o jantar",
        ],
        translation:
          "À noite, depois do jantar, caminhamos vinte minutos pelo bairro, depois lemos um pouco antes de irmos dormir por volta das vinte e duas e meia.",
        note: "nous nous promenons · avant de nous coucher",
      },
    ],
  },
  "defi14-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Durante a semana, Thomas se levanta às seis e meia e toma banho na hora. Às dez para as oito, ele pega o bonde para ir ao escritório. No domingo, porém, não se levanta antes das dez e descansa a manhã inteira.",
    askHint:
      "Repare na ordem da negativa com verbo pronominal: il ne se lève pas (ne vem antes de se).",
  },
  "defi14-speak-1": {
    cue: "Diga em voz alta: Conte a que horas você se levanta e vai dormir durante a semana.",
    englishGloss:
      "Durante a semana, eu me levanto às sete e quinze e vou dormir cedo.",
    askHint:
      "Atenção ao acento grave em je me lève (pronunciado /lɛv/) e ao pronome reflexivo me.",
  },
  "defi14-nuance-1": {
    prompt:
      "Escolha a frase negativa correta com verbo pronominal (“Aos domingos, ela não acorda cedo”):",
    optionExplanations: [
      "ne vem sempre ANTES do pronome reflexivo, nunca entre se e o verbo.",
      "Sem « se », réveiller significa acordar outra pessoa — para “acordar-se”, é preciso usar se réveiller.",
      "Correto! A negação envolve todo o bloco [pronome + verbo]: ne se réveille pas.",
    ],
    askHint:
      "Fórmula da negativa pronominal: sujeito + ne + [me/te/se/nous/vous] + verbo + pas.",
  },
  "defi14-transform-1": {
    cue: "Reescreva esta rotina na negativa (mantenha ambos os pronomes reflexivos no lugar certo)",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Coloque ne logo antes de me e pas logo depois do verbo: je ne me réveille pas / je ne me dépêche pas.",
    askHint:
      "Mantenha o bloco [me + verbo] unido dentro de ne ... pas.",
  },
  "defi14-produce-1": {
    cue: "Escreva 1 ou 2 frases descrevendo parte da sua rotina matinal ou noturna usando um verbo pronominal e um horário.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Verbos pronominais expressam ações rotineiras voltadas para si mesmo; combine-os com le matin / le soir para hábitos.",
    askHint:
      "Lembre-se: le matin = todas as manhãs / de manhã (hábito).",
  },

  // ── Chunk 3: Défi 1 U5–U8 + Défi 2 U1–U2 ───────────────────────────────────
  "defi15-listen-1": {
    askHint:
      "Preste atenção ao futur proche (aller + infinitif) e aos verbos modais (pouvoir, vouloir, devoir).",
    variants: [
      {
        question: "Quais são os planos deles para este fim de semana?",
        correctAnswer:
          "Visitar o novo museu de arte contemporânea e depois comer crepes perto do porto",
        distractors: [
          "Ir a um show no porto antes de visitar um castelo antigo",
          "Fazer crepes em casa porque o museu de arte está fechado",
          "Fazer um passeio de barco pelo porto o fim de semana inteiro",
        ],
        translation:
          "Neste fim de semana, vamos visitar o novo museu de arte contemporânea e depois vamos comer crepes perto do porto.",
        note: "futur proche — nous allons + infinitivo",
      },
      {
        question: "Por que ela não pode ir ao cinema às 19h?",
        correctAnswer:
          "Ela precisa terminar um relatório no escritório, mas topa se encontrar para jantar por volta das 21h",
        distractors: [
          "Ela já assistiu ao filme e prefere ir para casa cedo",
          "Ela precisa encontrar a família às 21h depois do cinema",
          "Ela também não pode ir ao jantar porque vai trabalhar a noite toda",
        ],
        translation:
          "Você pode vir ao cinema às sete da noite? Desculpa, preciso terminar um dossiê no escritório, mas topo te encontrar para jantar por volta das nove.",
        note: "tu peux · je dois · je veux bien (com prazer / eu topo)",
      },
    ],
  },
  "defi15-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "No sábado que vem, Clara vai comemorar o aniversário em um pequeno bistrô. Preciso comprar um presente na sexta à tarde, mas não vou chegar atrasado. Se você quiser, podemos ir juntos de metrô.",
    askHint:
      "Identifique o futur proche (va fêter, ne vais pas arriver) e os três verbos modais (dois, veux, pouvons).",
  },
  "defi15-speak-1": {
    cue: "Diga em voz alta: Conte um plano para sábado à noite junto com uma obrigação antes.",
    englishGloss:
      "No sábado à noite, vamos jantar no centro, mas preciso terminar meu trabalho antes.",
    askHint:
      "Tanto aller (futur proche) quanto devoir são seguidos diretamente pelo infinitivo, sem preposição no meio.",
  },
  "defi15-cloze-1": {
    cue: "Conjugue pouvoir no présent (ils) para indicar disponibilidade",
    explanation:
      "pouvoir tem forma irregular em ils/elles: ils peuvent (assim como ils veulent e ils doivent).",
    askHint:
      "pouvoir: peux · peux · peut · pouvons · pouvez · peuvent.",
  },
  "defi15-transform-1": {
    cue: "Transforme estas ações no presente em planos próximos usando o futur proche (aller + infinitif)",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Conjugue aller (nous allons) e volte cada verbo principal para o infinitivo (visiter, prendre).",
    askHint:
      "Lembre-se: no futur proche, só aller é conjugado; o segundo verbo fica no infinitivo.",
  },
  "defi15-produce-1": {
    cue: "Escreva 1 ou 2 frases sobre um plano para este fim de semana usando o futur proche (aller + infinitif) e um modal (pouvoir, vouloir ou devoir).",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Combinar o futur proche com modais permite expressar planos e compromissos com naturalidade.",
    askHint:
      "Não use preposição depois de pouvoir/vouloir/devoir: je veux sortir (nunca je veux de sortir).",
  },
  "defi16-listen-1": {
    askHint:
      "Repare na escolha do auxiliar no passé composé (avoir vs. être) e nos particípios irregulares (vu, pris, fait, découvert).",
    variants: [
      {
        question: "O que o falante fez ontem à noite?",
        correctAnswer:
          "Fez uma torta de legumes, assistiu a um documentário e foi dormir por volta da meia-noite",
        distractors: [
          "Comprou uma torta na padaria e saiu para ir ao cinema",
          "Pulou o jantar e foi dormir cedo porque estava cansado",
          "Leu um livro sobre legumes antes da meia-noite",
        ],
        translation:
          "Ontem à noite, preparei uma torta de legumes, depois assisti a um documentário fascinante e fui dormir por volta da meia-noite.",
        note: "j’ai préparé · j’ai vu (voir) · je suis allé (être)",
      },
      {
        question: "O que aconteceu com Nadia em Toulouse?",
        correctAnswer:
          "Ela chegou em 2020 para estudar, explorou a cidade de bicicleta e conseguiu o primeiro emprego dois anos depois",
        distractors: [
          "Ela deixou Toulouse em 2020 logo após terminar o primeiro emprego",
          "Ela comprou um carro em 2020 e se mudou para outra cidade a trabalho",
          "Ela chegou em 2022 e começou a estudar lá imediatamente",
        ],
        translation:
          "Em 2020, Nadia chegou a Toulouse para estudar. Ela conheceu a cidade de bicicleta e encontrou seu primeiro emprego dois anos depois.",
        note: "est arrivée (être + concordância feminina) · a découvert (découvrir)",
      },
    ],
  },
  "defi16-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "No fim de semana passado, partimos no sábado de manhã para visitar Saint-Malo. Caminhamos bastante pelas muralhas e tiramos muitas fotos. No domingo à noite, voltamos para casa cansados, mas muito felizes.",
    askHint:
      "Observe a alternância entre être (sommes partis, sommes rentrés) e avoir (avons marché, avons pris).",
  },
  "defi16-speak-1": {
    cue: "Diga em voz alta: Conte a alguém o que você fez ontem usando avoir e être no passé composé.",
    englishGloss:
      "Ontem eu visitei uma exposição e voltei tarde para casa.",
    askHint:
      "visiter usa avoir (j’ai visité), enquanto rentrer (voltar para casa) usa être (je suis rentré·e).",
  },
  "defi16-nuance-1": {
    prompt:
      "Escolha a frase correta no passé composé (“No verão passado, ela ficou duas semanas na Bretanha”):",
    optionExplanations: [
      "Correto! rester usa o auxiliar être e o particípio passado concorda com o sujeito feminino elle → restée.",
      "rester faz parte dos verbos conjugados com être no passé composé — nunca usa avoir.",
      "O auxiliar (être) está certo, mas faltou a concordância no feminino -e em restée!",
    ],
    askHint:
      "rester usa être nos tempos compostos, e être exige concordância com o sujeito.",
  },
  "defi16-transform-1": {
    cue: "Reescreva esta frase no passé composé (atenção ao particípio irregular de prendre)",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "prendre tem particípio passado irregular pris (j’ai pris), enquanto rencontrer é regular em -er → rencontré.",
    askHint:
      "Particípios irregulares essenciais: prendre → pris, faire → fait, voir → vu, lire → lu.",
  },
  "defi16-produce-1": {
    cue: "Escreva 1 ou 2 frases contando o que você fez ontem ou no fim de semana passado usando o passé composé.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Use avoir para a maioria das ações e être para verbos de deslocamento/mudança de estado (aller, venir, partir, arriver, rester, rentrer).",
    askHint:
      "Não se esqueça do acento agudo nos particípios dos verbos em -er (mangé, regardé, marché).",
  },
  "defi17-listen-1": {
    askHint:
      "Ouça os demonstrativos (ce, cet, cette, ces) e as perguntas de loja (combien coûte, quelle taille, est-ce que).",
    variants: [
      {
        question: "O que a cliente está perguntando à vendedora?",
        correctAnswer:
          "Se há aquela capa de chuva bege no tamanho 38 e quanto custa",
        distractors: [
          "Se pode devolver uma capa de chuva bege que comprou ontem",
          "Quanto custa um suéter azul no tamanho 38",
          "Onde ficam os provadores para experimentar dois casacos",
        ],
        translation:
          "Bom dia, senhora! A senhora tem esta capa de chuva bege no tamanho trinta e oito? E quanto ela custa, por favor?",
        note: "cet imperméable (masc. + vogal) · combien coûte-t-il ?",
      },
      {
        question: "O que o falante achou das duas peças?",
        correctAnswer:
          "Adorou o cachecol verde de lã bem macio, mas achou as botinhas um pouco apertadas demais",
        distractors: [
          "Achou que tanto o cachecol quanto as botas serviram perfeitamente",
          "Preferiu as botas porque o cachecol de lã pinica",
          "Achou o cachecol caro demais e as botas grandes demais",
        ],
        translation:
          "Adoro este cachecol de lã verde, ele é muito macio. Por outro lado, estas botinhas são bonitas, mas um pouco apertadas demais para mim.",
        note: "cette (fem. sing.) · ces (plural)",
      },
    ],
  },
  "defi17-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "— Olá, posso ajudar? — Sim, gostei muito deste suéter de algodão e desta jaqueta azul. Quais tamanhos vocês têm para as jaquetas, e eu posso experimentá-las? — Claro, o provador fica bem no fundo à direita.",
    askHint:
      "Repare em ce pull (m.s.), cette veste (f.s.), quelle taille (f.s.) e est-ce que para perguntas educadas de sim/não.",
  },
  "defi17-speak-1": {
    cue: "Diga em voz alta: Pergunte a um vendedor o preço de uma capa de chuva e quais tamanhos há disponíveis.",
    englishGloss:
      "Com licença, quanto custa esta capa de chuva e qual tamanho vocês têm?",
    askHint:
      "Faça a ligação suave em cet imperméable (/sɛ.t‿ɛ̃.pɛʁ.me.abl/) e concorde quelle com o substantivo feminino taille.",
  },
  "defi17-nuance-1": {
    prompt:
      "Escolha os demonstrativos corretos (“Vou experimentar esta capa de chuva e este suéter”):",
    optionExplanations: [
      "Antes de substantivo masculino singular iniciado por vogal ou h mudo, ce vira cet.",
      "Correto! imperméable é masculino singular iniciado por vogal (cet), enquanto pull começa com consoante (ce).",
      "cette é apenas para substantivos femininos — imperméable é masculino (un imperméable), então use cet.",
    ],
    askHint:
      "Masc. + consoante → ce · Masc. + vogal/h mudo → cet · Fem. → cette · Plural → ces.",
  },
  "defi17-transform-1": {
    cue: "Transforme esta afirmação em uma pergunta educada usando “Est-ce que”",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Coloque Est-ce que logo no início da frase — o restante da ordem das palavras não muda.",
    askHint:
      "Est-ce que transforma qualquer afirmação em uma pergunta natural e clara no francês do dia a dia.",
  },
  "defi17-produce-1": {
    cue: "Escreva 1 ou 2 frases como se estivesse em uma loja de roupas, usando um demonstrativo (ce, cet, cette, ces) e uma palavra interrogativa (quel, combien ou est-ce que).",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Concorde quel(le)(s) e ce/cet/cette/ces com o gênero e o número da peça de roupa.",
    askHint:
      "Vocabulário útil de loja: un manteau, un pull, un pantalon, une robe, une veste, des chaussures.",
  },
  "defi18-listen-1": {
    askHint:
      "Observe os artigos partitivos (du, de la, de l’, des), expressões de quantidade (un kilo de, un peu de) e o pronome en.",
    variants: [
      {
        question: "O que o falante come no café da manhã?",
        correctAnswer:
          "Pão fresco com um pouco de manteiga e geleia de damasco, além de chá verde sem açúcar",
        distractors: [
          "Croissants com mel e uma xícara grande de café doce",
          "Pão fresco com queijo e um copo de suco de laranja",
          "Chá verde com bastante açúcar e nada para comer",
        ],
        translation:
          "De manhã, eu como pão fresco com um pouco de manteiga e geleia de damasco, e tomo chá verde sem açúcar.",
        note: "du pain / de la confiture (partitivos) · un peu de beurre (quantidade + de simples)",
      },
      {
        question: "O que o cliente está comprando na feira?",
        correctAnswer: "Uma bandejinha de morangos e um quilo de tomates",
        distractors: [
          "Um quilo de morangos e seis tomates",
          "Duas bandejas de morangos e nenhum tomate",
          "Uma cesta de maçãs e meio quilo de tomates",
        ],
        translation:
          "Bom dia! Seus morangos parecem deliciosos: eu gostaria de uma bandeja, por favor. E de tomates, vou levar um quilo.",
        note: "j’en voudrais une barquette · j’en prends un kilo (en retoma o substantivo e mantém a quantidade)",
      },
    ],
  },
  "defi18-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Para o jantar de hoje à noite, estou preparando uma quiche e uma salada grande. Já tenho ovos e creme de leite fresco, mas não tenho mais farinha. Cogumelos? Sim, comprei trezentos gramas na feira hoje de manhã.",
    askHint:
      "Compare partitivos afirmativos (des œufs, de la crème), negativa (plus de farine) e o pronome en (j’en ai acheté).",
  },
  "defi18-speak-1": {
    cue: "Diga em voz alta: Liste três alimentos que você compra na feira usando artigos partitivos e uma quantidade.",
    englishGloss:
      "Na feira, eu compro queijo, alface e um quilo de maçãs.",
    askHint:
      "Use du/de la para quantidades indeterminadas e apenas de após un kilo (un kilo de pommes, nunca des).",
  },
  "defi18-nuance-1": {
    prompt:
      "Escolha a formulação natural em francês para quantidades (“Eu como muitos legumes e um pouco de queijo”):",
    optionExplanations: [
      "Depois de advérbios de quantidade (beaucoup, un peu, trop, assez), nunca use des ou du — simplifique sempre para de.",
      "Em francês é obrigatório colocar a preposição de entre o marcador de quantidade e o substantivo.",
      "Correto! Expressões de quantidade sempre pedem de simples (ou d’ antes de vogal): beaucoup de légumes, un peu de fromage.",
    ],
    askHint:
      "Regra: beaucoup / un peu / trop / un kilo + de (nunca du, de la, des).",
  },
  "defi18-transform-1": {
    cue: "Evite repetir “de pommes” reescrevendo a resposta com o pronome “en”",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Coloque en antes do verbo e mantenha o número específico no final da frase: j’en achète quatre.",
    askHint:
      "Ao substituir um substantivo contado com en, a quantidade permanece logo após o verbo!",
  },
  "defi18-produce-1": {
    cue: "Escreva 1 ou 2 frases sobre o que você costuma comer ou comprar na feira, usando pelo menos um partitivo (du, de la, de l’, des) ou o pronome en.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Os partitivos indicam porções indeterminadas (que em português costumam ficar sem artigo: “como queijo”), enquanto en retoma de + substantivo ou um alimento contado.",
    askHint:
      "Não confunda du/de la (quantidade indeterminada) com un peu de / beaucoup de (quantidade expressa → apenas de).",
  },
  "defi21-listen-1": {
    askHint:
      "Preste atenção aos advérbios de frequência (souvent, parfois, rarement, jamais) e aos verbos com mudança de acento no radical (acheter, préférer, payer).",
    variants: [
      {
        question: "Por que o falante raramente compra roupas pela internet?",
        correctAnswer:
          "Ele prefere sentir os tecidos e apoiar as pequenas lojas do bairro",
        distractors: [
          "As entregas online demoram demais no bairro dele",
          "Ele nunca mais compra roupas em lojas físicas",
          "As lojinhas locais são sempre mais baratas do que os sites",
        ],
        translation:
          "Eu raramente compro roupas pela internet porque prefiro tocar os tecidos e apoiar as pequenas lojas do bairro.",
        note: "j’achète · je préfère (acento grave è) · rarement",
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
        note: "trop de + substantivo · nous achetons (sem acento) · nous payons",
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
    cue: "Reescreva este hábito de consumo trocando “nous” por “je” (atenção aos acentos em acheter e préférer)",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Com je, os dois verbos ganham acento grave è (j’achète, je préfère), e o possessivo nos vira mes.",
    askHint:
      "Não se esqueça de trocar nos → mes além dos acentos em achète e préfère.",
  },
  "defi21-produce-1": {
    cue: "Escreva 1 ou 2 frases sobre seus hábitos de compra usando um advérbio de frequência (souvent, parfois, rarement, ne...jamais) e acheter ou préférer.",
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
          "O falante emprestou o livro à irmã na semana passada, e ela o lê toda noite",
        distractors: [
          "A irmã emprestou o livro ao falante, que ainda não começou a ler",
          "O falante perdeu o livro no trem na semana passada",
          "A irmã terminou de ler o livro em uma única tarde",
        ],
        translation:
          "Aquele romance policial? Eu emprestei para a minha irmã na semana passada, e ela o lê toda noite antes de dormir.",
        note: "je l’ai prêté (COD antes do auxiliar) · elle le lit (COD antes do verbo)",
      },
      {
        question: "Como o falante mantém contato com os avós?",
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
    cue: "Substitua os substantivos repetidos pelos pronomes COD (les) e COI (leur) corretos",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "voir quelqu’un é transitivo direto (COD → les), enquanto parler À quelqu’un é indireto (COI → leur).",
    askHint:
      "Confira sempre se o verbo pede preposição à: voir Ø → les · parler à → leur.",
  },

  // ── Chunk 4: Défi 2 U2–U8 + Défi 3 U1 Reading ──────────────────────────────
  "defi22-produce-1": {
    cue: "Escreva 1 ou 2 frases sobre como você mantém contato com um amigo ou familiar, usando pelo menos um pronome COD (le, la, l’, les) ou COI (lui, leur).",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Pronomes COD (le, la, l’, les) substituem objetos diretos; pronomes COI (lui, leur) substituem pessoas regidas pela preposição à.",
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
        note: "moins grand que · plus lumineux · mieux isolé (bien → mieux)",
      },
      {
        question: "Por que o falante gosta do bairro da Croix-Rousse?",
        correctAnswer:
          "Tem menos trânsito do que o centro e a mesma quantidade de pequenos cafés",
        distractors: [
          "Tem os arranha-céus mais novos e as avenidas mais largas de Lyon",
          "Tem menos cafés do que o centro, o que o deixa completamente vazio",
          "É o bairro mais barato fora da cidade",
        ],
        translation:
          "Para mim, a Croix-Rousse é o bairro mais agradável de Lyon: tem menos trânsito do que no centro e tantos pequenos cafés quanto lá.",
        note: "le plus agréable de · moins de + substantivo · autant de + substantivo",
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
      "Adjetivo bon → meilleur(e)(s); advérbio bien → mieux.",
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
    cue: "Escreva 1 ou 2 frases comparando duas casas, cômodos ou bairros usando um comparativo (plus/moins/aussi ... que) ou um superlativo (le/la plus ... de).",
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
      "Regra com avoir: sem concordância se o COD vem depois (« J’ai pris des photos »); COM concordância se o COD vem antes (« Les photos que j’ai prises »).",
  },
  "defi24-transform-1": {
    cue: "Comece com “Voici la lettre que...” para que o COD feminino preceda avoir (atenção à concordância!)",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Como o feminino « la lettre » agora vem antes de « ai écrit », acrescenta-se -e → écrite (e o /t/ final passa a ser pronunciado!).",
    askHint:
      "Compare: J’ai écrit la lettre (sem -e) vs. La lettre que j’ai écrite (-e porque o COD vem antes).",
  },
  "defi24-produce-1": {
    cue: "Escreva 1 ou 2 frases contando uma pequena lembrança de viagem ou passeio usando pelo menos um verbo com être ou um pronominal no passé composé com concordância correta.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Todos os verbos pronominais e os verbos de deslocamento/mudança de estado usam être; confira gênero e número no particípio.",
    askHint:
      "Atenção à exceção das partes do corpo: Elle s’est lavé les mains (sem concordância porque « les mains » é COD após o verbo).",
  },
  "defi25-listen-1": {
    askHint:
      "Repare nos pronomes relativos (qui, que, où) e nos verbos no futur simple (radicais regulares e irregulares).",
    variants: [
      {
        question: "Quais são os planos do falante para junho do ano que vem?",
        correctAnswer:
          "Terminar o mestrado e procurar uma vaga em uma associação de transição ecológica",
        distractors: [
          "Começar um novo mestrado em ecologia em setembro próximo",
          "Sair do emprego na associação para voltar à universidade",
          "Abrir o próprio escritório de arquitetura logo após a formatura",
        ],
        translation:
          "Em junho do ano que vem, vou terminar meu mestrado e procurarei uma vaga em uma associação que trabalha com transição ecológica.",
        note: "terminerai · chercherai (futur simple) · qui + verbo",
      },
      {
        question: "O que o falante diz sobre o estágio?",
        correctAnswer:
          "O ateliê é muito iluminado e os projetos confiados pela equipe vão ajudá-lo a aprender rápido",
        distractors: [
          "O ateliê é escuro, embora a equipe seja simpática e descontraída",
          "Ele ainda não recebeu nenhum projeto real para fazer",
          "Ele pensa em deixar o estágio porque o ritmo é lento demais",
        ],
        translation:
          "O ateliê onde faço meu estágio é muito claro, e os projetos que a equipe me confia vão me permitir aprender rápido.",
        note: "où (lugar) · que (objeto direto) · permettront (futur simple)",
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
      "Checagem rápida: qui + verbo · que + sujeito + verbo · où = lugar ou tempo.",
  },
  "defi25-transform-1": {
    cue: "Una as duas frases com “où” e passe o segundo verbo para o futur simple",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Substitua « dans cette université » por où, e forme o futur simple de étudier: infinitivo + -ai → j’étudierai.",
    askHint:
      "Lembre-se: où substitui todo o sintagma de lugar « dans cette université ».",
  },
  "defi25-produce-1": {
    cue: "Escreva 1 ou 2 frases sobre uma meta futura de estudo ou trabalho usando o futur simple e pelo menos um pronome relativo (qui, que ou où).",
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
      "Repare na inversão do pronome: afirmativo = Repose-toi ! · negativo = Ne te couche pas !",
  },
  "defi26-nuance-1": {
    prompt:
      "Escolha a frase com a posição correta do pronome no imperativo afirmativo e negativo (“Descanse bem hoje à noite e não se preocupe com amanhã!”):",
    optionExplanations: [
      "Correto! No imperativo afirmativo, o pronome vai DEPOIS do verbo com hífen (te → toi); no negativo, volta para ANTES do verbo (ne t’inquiète pas).",
      "No imperativo afirmativo, o pronome sempre vai DEPOIS do verbo com hífen: Repose-toi !",
      "No imperativo negativo, nunca coloque -toi depois do verbo — volte à ordem padrão antes do verbo: ne t’inquiète pas.",
    ],
    askHint:
      "Imperativo afirmativo: Verbo + -moi/-toi/-le/-la! · Imperativo negativo: Ne + me/te/le/la + Verbo + pas!",
  },
  "defi26-transform-1": {
    cue: "Suavize esta ordem direta transformando-a em conselho com “tu devrais” (conditionnel présent)",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "tu devrais + infinitivo (faire, boire) transforma uma ordem seca em um conselho acolhedor e natural (“você deveria fazer... e beber...”).",
    askHint:
      "Lembre-se de voltar os dois imperativos ao infinitivo depois de tu devrais: fais → faire, bois → boire.",
  },
  "defi26-produce-1": {
    cue: "Escreva 1 ou 2 frases dando um conselho amigável de saúde ou estilo de vida usando o conditionnel présent (tu devrais, il faudrait, vous pourriez) ou um imperativo com pronome.",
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
        question: "Quais eram os hábitos culturais da infância do falante?",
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
        question: "Como o falante acompanha cultura hoje em dia?",
        correctAnswer:
          "Não compra mais revistas culturais e só ouve programas de rádio sobre cinema",
        distractors: [
          "Compra mais revistas culturais do que nunca",
          "Nunca mais ouve rádio e só lê revistas",
          "Parou completamente de acompanhar cinema este ano",
        ],
        translation:
          "Antes eu comprava várias revistas culturais por mês, mas hoje não compro mais nenhuma: só ouço programas de rádio sobre cinema.",
        note: "ne ... plus (não mais) · ne ... que (só / apenas)",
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
      "Nunca combine « pas » com « personne » — personne substitui completamente o pas.",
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
    cue: "Escreva 1 ou 2 frases contrastando um hábito cultural ou de lazer do passado (imparfait) com o que você faz hoje usando ne...plus, ne...jamais ou ne...que.",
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
      "aller en Bretagne (lugar) → j’y suis allé ; garder un souvenir de la Bretagne (de + substantivo) → j’en garde.",
  },
  "defi28-nuance-1": {
    prompt:
      "Alguém pergunta « Tu penses encore à ton voyage en Corse ? » Escolha a resposta natural (“Sim, penso nisso com frequência e falo disso para meus amigos”):",
    optionExplanations: [
      "Os dois pronomes estão invertidos: penser À pede y, enquanto parler DE pede en.",
      "j’y pense está correto (penser à), mas parler DE quelque chose exige en → j’en parle.",
      "Correto! penser À + coisa → y (j’y pense); parler DE + coisa → en (j’en parle).",
    ],
    askHint:
      "Verifique sempre a preposição do verbo: à → y · de → en.",
  },
  "defi28-transform-1": {
    cue: "Una estas duas ações simultâneas usando o gérondif (en + participe présent de marcher)",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Forme o gérondif a partir de nous marchons → tire -ons → acrescente -ant com en: en marchant (“caminhando”).",
    askHint:
      "Você pode colocar o gérondif tanto no início (« En marchant..., nous admirons... ») quanto no final da frase.",
  },
  "defi28-produce-1": {
    cue: "Escreva 1 ou 2 frases sobre um lugar que você visitou ou quer visitar, usando o pronome y ou en e um advérbio em -ment (lentement, tranquillement, facilement, vraiment).",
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
    cue: "Conjugue être no subjonctif présent depois de um sentimento com dois sujeitos diferentes",
    explanation:
      "Depois de être heureux/heureuse que com outro sujeito (ses amis), usa-se o subjonctif présent: être → qu’ils soient (“que seus amigos estejam”).",
    askHint:
      "Mesmo sujeito = être heureux de + infinitif; sujeitos diferentes = être heureux que + subjonctif.",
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
    cue: "Escreva 1 frase contrastando um hábito passado (avant + imparfait) com uma mudança específica que você fez (passé composé).",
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
      "Checagem rápida: verbo logo em seguida → ce qui; sujeito + verbo em seguida → ce que.",
  },
  "defi32-transform-1": {
    cue: "Destaque “les grands-parents” usando ce sont / c’est ... qui",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Use ce sont + substantivo no plural + qui (sujeito) para enfatizar quem realiza a ação (“São os avós que mantêm vivas...” — na fala informal também se ouve c’est, mas ce sont é a forma padrão).",
    askHint:
      "Para destacar um sujeito → C’est / Ce sont [elemento] qui + verbo.",
  },
  "defi32-produce-1": {
    cue: "Escreva 1 frase dizendo o que precisamos fazer para manter viva uma tradição cultural, usando il faut que + subjonctif.",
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
    cue: "Escreva 1 frase hipotética sobre aprender ou falar outro idioma (si + imparfait → conditionnel présent).",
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
      "Nunca use o infinitivo depois de en — o gérondif exige sempre a forma em -ant (en répétant).",
      "O gérondif precisa ter o mesmo sujeito do verbo principal; aqui a frase dá a entender que era o público quem ensaiava.",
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
    cue: "Escreva 1 frase sobre um espetáculo, filme ou passeio em que algo já tinha acontecido antes de você chegar (plus-que-parfait).",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "O plus-que-parfait (imparfait de avoir/être + particípio passado) marca um fato concluído antes de outro momento no passado (igual ao “já tinha acontecido” em português).",
    askHint:
      "Marcadores úteis: déjà, encore jamais, à peine (ex.: « le concert avait déjà commencé »).",
  },
  "defi35-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Embora o meu smartphone me preste muitos serviços no dia a dia, decidi desativar as notificações depois das vinte horas para recuperar um pouco de calma. Apesar das minhas dúvidas no começo, esse hábito melhorou muito o meu sono. Fico muito feliz que meus colegas tenham respeitado essa regra sem dificuldade.",
    askHint:
      "Repare em bien que + subjonctif présent (rende), pour + infinitif (mesmo sujeito), malgré + substantivo e subjonctif passé (aient respecté = “tenham respeitado”).",
  },
  "defi36-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Nesta pequena livraria de bairro, os livros usados são cuidadosamente selecionados por dois apaixonados. A gerente me explicou que tinha lançado uma oficina de conserto de objetos para incentivar um consumo mais consciente. Ela me garantiu que cada vez mais clientes preferiam consertar em vez de jogar fora.",
    askHint:
      "Observe a voz passiva (sont triés par) e a concordância dos tempos no discurso indireto no passado (avait lancé = plus-que-parfait; préféraient = imparfait).",
  },
  "defi36-produce-1": {
    cue: "Relate algo que um amigo ou jornalista contou no passado usando o discurso indireto no passado (concordância de tempos).",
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
    cue: "Escreva 1 frase sobre proteção ambiental usando à condition que + subjonctif OU si bien que (consequência).",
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
        note: "alors que + indicatif — oposição direta entre dois fatos",
      },
      {
        question: "Qual é a ressalva do falante sobre a oferta de emprego?",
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
        question: "Qual vantagem o falante destaca no novo emprego?",
        correctAnswer:
          "Tem muito mais autonomia nos projetos, compensando a jornada um pouco mais longa",
        distractors: [
          "Trabalha bem menos horas, mesmo tendo menos liberdade",
          "Tem jornada mais curta e o dobro de dias de férias",
          "Não tem autonomia nenhuma e pensa em pedir demissão em breve",
        ],
        translation:
          "Esse novo emprego exige horários um pouco mais longos; em compensação, tenho muito mais autonomia nos meus projetos.",
        note: "en revanche — em compensação / por outro lado (contraste equilibrado)",
      },
    ],
  },
  "defi38-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Desde a semana de quatro dias, as reuniões estão mais curtas, enquanto a concentração no escritório melhorou nitidamente. Acho que esse modelo combina bem com pequenas empresas; em compensação, não acredito que ele possa se aplicar facilmente a todos os setores. Espero, ainda assim, que a nossa diretoria prorrogue a experiência depois do verão.",
    askHint:
      "Observe as mudanças de modo: je pense que + indicatif (convient), je ne crois pas que + subjonctif (puisse) e j’espère que + indicatif/futur (prolongera — atenção: em português usamos subjuntivo em “espero que prorrogue”, mas em francês espérer que pede indicativo!).",
  },
  "defi38-speak-1": {
    cue: "Diga em voz alta: Expresse dúvida com delicadeza sobre terminar um relatório antes de sexta-feira usando je ne pense pas que + subjonctif.",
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
    cue: "Conjugue être no modo verbal correto depois da negativa “je ne crois pas que”",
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
    cue: "Escreva 1 frase contrastando dois estilos ou hábitos de trabalho usando alors que, tandis que ou en revanche.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "alors que e tandis que usam o indicativo para contrapor dois fatos paralelos; en revanche equilibra um ponto negativo com uma vantagem (ou vice-versa).",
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
        question: "Qual é a visão do falante sobre o trabalho voluntário?",
        correctAnswer:
          "Exige um pouco de tempo toda semana, mas traz um verdadeiro senso de utilidade",
        distractors: [
          "Exige tempo demais para valer a pena",
          "Quase não toma tempo e ainda oferece retorno financeiro",
          "Só faz sentido para quem não tem um emprego em tempo integral",
        ],
        translation:
          "É verdade que se engajar como voluntário toma um pouco de tempo toda semana, mas isso traz um verdadeiro sentimento de utilidade.",
        note: "certes ..., mais ... — concessão equilibrada na argumentação",
      },
      {
        question: "Como o falante resume essa iniciativa?",
        correctAnswer:
          "Reduz o desperdício de alimentos e ajuda estudantes a se alimentarem bem, então todo mundo sai ganhando",
        distractors: [
          "Diminui o desperdício de comida, mas os estudantes continuam sem conseguir pagar pelas refeições",
          "Ajuda os estudantes a economizar, porém aumenta o desperdício no campus",
          "Beneficia apenas os supermercados locais, e não os estudantes",
        ],
        translation:
          "Por um lado, essa iniciativa reduz o desperdício de alimentos; por outro, ajuda os estudantes a ter uma alimentação equilibrada. Em suma, todo mundo sai ganhando.",
        note: "d’une part ... d’autre part ... en somme — argumentação estruturada",
      },
    ],
  },
  "defi39-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "É certo que uma ação cidadã local não resolve todos os desafios globais, mas cria laços concretos entre vizinhos. Por um lado, cada um compartilha suas habilidades; por outro, os projetos coletivos devolvem a confiança no futuro. Quando tivermos multiplicado essas iniciativas em cada bairro, a cidade será muito mais solidária.",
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
    cue: "Escreva 1 ou 2 frases bem equilibradas defendendo uma causa importante para você usando certes ... mais OU d’une part ... d’autre part.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Combinar certes com mais reconhece um contra-argumento antes de firmar a sua tese — marca registrada da argumentação persuasiva em francês B1/B2.",
    askHint:
      "Você também pode fechar com « En somme, ... » para amarrar os dois argumentos.",
  },
  "notes-fr-nuance-passer": {
    prompt:
      "Qual frase traduz naturalmente “Eu passo duas horas por dia no meu celular”?",
    optionExplanations: [
      "dépenser serve para dinheiro ou energia (dépenser de l’argent / de l’énergie), não para tempo — evite traduzir “gastar tempo” por dépenser.",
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
      "attendre significa “esperar” (falso cognato com “atender” — e não pede preposição em francês).",
    ],
    askHint:
      "atteindre (alcançar, particípio atteint) vs. attendre (esperar, particípio attendu).",
  },
  "notes-fr-nuance-concession": {
    prompt:
      "Qual estrutura de concessão está gramaticalmente correta antes de um sintagma nominal?",
    optionExplanations: [
      "Correto! malgré (“apesar de”) é sempre seguido diretamente de substantivo (nunca de que + oração).",
      "Evite malgré que — antes de uma oração com verbo conjugado, use bien que + subjonctif ou même si + indicatif.",
    ],
    askHint:
      "Três caminhos seguros para concessão: malgré + substantivo · bien que / quoique + subjonctif · même si + indicatif.",
  },
  "notes-fr-cloze-apres-avoir": {
    cue: "Use o infinitif passé depois de “Après” (“Depois de terminar meus estudos”)",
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
    cue: "Reescreva como hipótese irreal no passado (si + plus-que-parfait → conditionnel passé)",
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
      "Correto! O imparfait (lisais = “eu lia / estava lendo”) constrói a cena em andamento; o passé composé (a sonné = “tocou”) a interrompe.",
      "Aqui os tempos estão invertidos — a ação de fundo contínua precisa do imparfait.",
    ],
    askHint:
      "Essência do Défi 3 U1: imparfait = cenário/hábito; passé composé = acontecimento pontual.",
  },
  "defi28-cloze-y-en": {
    cue: "Substitua “de la piscine” pelo pronome correto (y / en)",
    explanation:
      "en substitui de + lugar ou coisa (venir de la piscine → j’en viens = “acabei de vir de lá”).",
    askHint:
      "Use y para à/dans/en + lugar (J’y vais); use en para de + lugar ou quantidade (J’en viens).",
  },
  "defi27-transform-neque": {
    cue: "Reescreva “apenas / somente” usando a estrutura restritiva ne ... que",
    explanation:
      "Coloque ne antes do verbo e que imediatamente antes do elemento restringido (“Só leio dois capítulos...”).",
    askHint:
      "ne ... que indica restrição (“apenas / só”), não negação — e soa mais natural em francês do que seulement.",
  },
  "defi25-cloze-relatifs": {
    cue: "Escolha qui / que / où para um objeto direto",
    explanation:
      "nous cherchions [le restaurant] → objeto direto, portanto use que.",
    askHint:
      "qui = sujeito (seguido de verbo); que = objeto direto (seguido de sujeito + verbo); où = lugar ou tempo.",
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
  "defi18-cloze-partitif": {
    cue: "Use o artigo partitivo na negativa (“Eu não tomo café”)",
    explanation:
      "Depois de uma negação (ne ... pas), du / de la / des transformam-se em de (ou d’ antes de vogal).",
    askHint:
      "Exceção: com o verbo être, o artigo indefinido se mantém (Ce n’est pas un problème).",
  },
  // ==================== Focused French Conjugation Cloze Pack (25 cards) ====================
  "defi11-conj-etre": {
    cue: "Conjugue être no presente do indicativo (nous)",
    explanation: "Presente de être (ser/estar): je suis, tu es, il/elle est, nous sommes, vous êtes, ils/elles sont.",
    askHint: "O verbo être é totalmente irregular: nous sommes.",
  },
  "defi12-conj-aller": {
    cue: "Conjugue aller no presente do indicativo (ils)",
    explanation: "Presente de aller (ir): je vais, tu vas, il va, nous allons, vous allez, ils/elles vont.",
    askHint: "Repare na mudança de radical em aller: nous allons / vous allez vs. ils vont.",
  },
  "defi13-conj-faire": {
    cue: "Conjugue faire no presente do indicativo (vous)",
    explanation: "Atenção à forma irregular famosa de faire com vous: vous faites (nunca *faisez).",
    askHint: "Apenas três verbos comuns terminam em -tes com vous: vous êtes, vous faites, vous dites.",
  },
  "defi14-conj-prendre": {
    cue: "Conjugue prendre no presente do indicativo (ils)",
    explanation: "Prendre perde o d no plural e dobra o n na 3ª pessoa do plural: nous prenons, vous prenez, ils prennent.",
    askHint: "Mesmo padrão para apprendre (ils apprennent) e comprendre (ils comprennent).",
  },
  "defi15-conj-vouloir": {
    cue: "Conjugue vouloir no presente do indicativo (ils)",
    explanation: "Presente de vouloir (querer): je veux, tu veux, il veut, nous voulons, vous voulez, ils veulent.",
    askHint: "Radical eu em je/tu/il/ils (veulent) vs. ou em nous/vous (voulons/voulez).",
  },
  "defi16-conj-venir-pc": {
    cue: "Conjugue venir no passé composé (elles — atenção à concordância)",
    explanation: "Venir usa o auxiliar être no passé composé, então o particípio concorda com o sujeito feminino plural: elles sont venues.",
    askHint: "Particípio passado de venir é venu; com être + feminino plural → sont venues.",
  },
  "defi17-conj-choisir": {
    cue: "Conjugue choisir no presente do indicativo (nous)",
    explanation: "Verbos regulares do 2º grupo em -ir inserem -iss- no plural: nous choisissons, vous choisissez, ils choisissent.",
    askHint: "Mesmo padrão -iss- para finir, réussir, réfléchir e grandir.",
  },
  "defi18-conj-boire": {
    cue: "Conjugue boire no presente do indicativo (nous)",
    explanation: "Boire tem dois radicais no presente: boiv- (je bois, ils boivent) e buv- (nous buvons, vous buvez).",
    askHint: "Repare no radical com u em nous buvons / vous buvez (e no imperfeito: je buvais).",
  },
  "defi21-conj-savoir": {
    cue: "Conjugue savoir no presente do indicativo (ils)",
    explanation: "Presente de savoir (saber): je sais, tu sais, il sait, nous savons, vous savez, ils savent.",
    askHint: "O radical do plural de savoir é sav- (savons, savez, savent).",
  },
  "defi22-conj-mettre": {
    cue: "Conjugue mettre no passé composé (elle)",
    explanation: "Mettre usa o auxiliar avoir e tem o particípio irregular mis (elle a mis — ela levou três dias).",
    askHint: "Mesma família de particípio em -is: promettre → promis, permettre → permis, comprendre → compris.",
  },
  "defi23-conj-voir": {
    cue: "Conjugue voir no futur simple (nous)",
    explanation: "Voir tem radical irregular com dois r no futuro: verr- → nous verrons (veremos).",
    askHint: "Futuros com dois r: voir → verr-, pouvoir → pourr-, courir → courr-, envoyer → enverr-.",
  },
  "defi24-conj-naitre-pc": {
    cue: "Conjugue naître no passé composé (ma grand-mère — auxiliar e concordância)",
    explanation: "Naître usa être no passé composé com o particípio irregular né → est née (concordância feminina).",
    askHint: "Par clássico com être: naître (est né/née) e mourir (est mort/morte).",
  },
  "defi25-conj-pouvoir-futur": {
    cue: "Conjugue pouvoir no futur simple (tu)",
    explanation: "Pouvoir usa o radical irregular com dois r (pourr-) no futuro simples: je pourrai, tu pourras, il pourra.",
    askHint: "As terminações do futuro (-ai, -as, -a, -ons, -ez, -ont) se juntam ao radical irregular pourr-.",
  },
  "defi26-conj-venir-cond": {
    cue: "Conjugue venir no conditionnel présent (je — futuro do pretérito)",
    explanation: "Venir usa o radical viendr- + terminações do imperfeito no condicional: je viendrais (eu viria).",
    askHint: "Mesmo padrão de radical no futuro/condicional: venir → viendr-, tenir → tiendr-.",
  },
  "defi27-conj-etre-imp": {
    cue: "Conjugue être no imparfait (nous — pretérito imperfeito)",
    explanation: "Être é o ÚNICO verbo com radical irregular no imparfait: ét- → j’étais, nous étions (éramos), vous étiez.",
    askHint: "Atenção ao acento agudo em étions (sem duplo i).",
  },
  "defi28-conj-savoir-gerondif": {
    cue: "Forme o gérondif de savoir (irregular!)",
    explanation: "Apenas três verbos franceses têm gerúndio/particípio presente irregular: être (en étant), avoir (en ayant) e savoir (en sachant — sabendo).",
    askHint: "Nunca *en savant — savoir usa o radical sach- (o mesmo do subjuntivo).",
  },
  "defi31-conj-devoir-imp": {
    cue: "Conjugue devoir no imparfait (je — hábito no passado)",
    explanation: "Devoir no imparfait usa o radical de nous no presente (dev-) + -ais: je devais (eu tinha que / precisava).",
    askHint: "Compare imparfait je devais (hábito passado) vs. passé composé j’ai dû (precisei uma vez).",
  },
  "defi32-conj-faire-subj": {
    cue: "Conjugue faire no subjonctif présent (nous — presente do subjuntivo)",
    explanation: "Faire tem um único radical irregular fass- no subjuntivo para todas as pessoas: que je fasse, que nous fassions (que façamos).",
    askHint: "Todas as seis formas de faire no subjuntivo usam o radical fass-.",
  },
  "defi33-conj-pouvoir-cond": {
    cue: "Conjugue pouvoir no conditionnel présent (nous — si + imparfait)",
    explanation: "Si + imparfait pede conditionnel présent (como “se fizéssemos..., poderíamos...”): pouvoir → radical pourr- + -ions = pourrions.",
    askHint: "Condicional = radical do futuro (pourr-) + terminação do imperfeito (-ions).",
  },
  "defi34-conj-partir-pqp": {
    cue: "Conjugue partir no plus-que-parfait (elle — mais-que-perfeito)",
    explanation: "Plus-que-parfait de partir usa être no imparfait (était) + particípio concordando com la troupe (fem. sing.): était partie (já tinha partido).",
    askHint: "O plus-que-parfait equivale ao nosso mais-que-perfeito composto (“tinha partido”).",
  },
  "defi35-conj-voir-subjpasse": {
    cue: "Conjugue voir no subjonctif passé (tu — anterioridade após regretter que)",
    explanation: "Subjonctif passé = avoir/être no subjuntivo presente + particípio passado: que tu aies vu (“que você não tenha visto”).",
    askHint: "Atenção à grafia de tu aies (com s!) + particípio vu.",
  },
  "defi36-conj-pouvoir-discours": {
    cue: "Passe pouvoir para o imparfait no discurso indireto no passado (on)",
    explanation: "No discurso indireto após verbo no passado (a expliqué que...), o presente passa ao imparfait: on peut → qu’on pouvait (“que dava para / podíamos”).",
    askHint: "Concordância de tempos no discurso indireto no passado: présent → imparfait.",
  },
  "defi37-conj-aller-subj": {
    cue: "Conjugue aller no subjonctif présent (nous — atenção ao radical de nous/vous!)",
    explanation: "Aller tem DOIS radicais no subjuntivo: aill- (que j’aille, qu’ils aillent) vs. all- para nous/vous (que nous allions — “antes que vamos”).",
    askHint: "Pegadinha clássica: que j’aille, mas que nous allions (NÃO *aillions).",
  },
  "defi38-conj-vouloir-subj": {
    cue: "Conjugue vouloir no subjonctif présent (ils)",
    explanation: "Vouloir usa o radical irregular veuill- em je/tu/il/ils (qu’ils veuillent — “que queiram”) e voul- em nous/vous (que nous voulions).",
    askHint: "Mesmo padrão de dois radicais de aller: qu’ils veuillent vs. que nous voulions.",
  },
  "defi39-conj-savoir-condpasse": {
    cue: "Conjugue savoir no conditionnel passé (j’ — hipótese irreal no passado)",
    explanation: "Si + plus-que-parfait pede conditionnel passé (“se eu tivesse lido..., teria sabido”): j’aurais su.",
    askHint: "Particípio passado de savoir é su → j’aurais su.",
  },
};
