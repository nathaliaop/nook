import type { StudyItemPtOverlay } from "../types";

const READING_INSTRUCTION_PT =
  "Leia o trecho em voz alta ou em silêncio e depois revele a tradução.";
const TRANSFORM_PLACEHOLDER_PT = "Digite a frase reescrita em francês...";
const PRODUCE_PLACEHOLDER_PT = "Escreva sua própria frase em francês...";

/**
 * Direct FR -> PT-BR overlays for all 64 Défi 1 (A1, U1 to U8) French StudyItems.
 */
export const PT_DEFI_1_ITEM_OVERLAYS: Record<string, StudyItemPtOverlay> = {
  // ==================== Défi 1 U1: Portrait-robot ====================
  "defi1u1-listen-1": {
    askHint:
      "Preste atenção a s’appeler, être, avoir para idade, números e ao contraste formal vous vs. informal tu.",
    variants: [
      {
        question: "Quantos anos Camille tem e qual é a profissão dela?",
        correctAnswer: "Ela tem 28 anos e é arquiteta",
        distractors: [
          "Ela tem 25 anos e é professora de francês",
          "Ela tem 38 anos e é padeira",
          "Ela tem 18 anos e é estudante de arte",
        ],
        translation:
          "Olá, eu me chamo Camille, tenho vinte e oito anos e sou arquiteta. Aqui estão as plantas da casa.",
        note: "je m’appelle · j’ai vingt-huit ans (avoir para idade) · je suis architecte (sem artigo)",
      },
      {
        question: "O que o falante diz para a mulher?",
        correctAnswer:
          "Que ela é a segunda pessoa da lista e pergunta se ela está com o crachá e as chaves do escritório",
        distractors: [
          "Que ela é a primeira pessoa da lista e precisa devolver as chaves",
          "Que ela é a décima pessoa da fila e esqueceu o documento",
          "Que ela é uma aluna nova e precisa assinar a lista de presença",
        ],
        translation:
          "Bom dia, senhora, a senhora é a segunda pessoa da lista. A senhora está com o crachá e as chaves do escritório?",
        note: "vous êtes (formal) · la deuxième (ordinal) · le badge, les clés (artigos definidos)",
      },
    ],
  },
  "defi1u1-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Olá! Eu me chamo Lucas e tenho vinte e três anos. Sou estudante de história na universidade. Esta é minha amiga Nadia: ela tem vinte e nove anos e é padeira. Estamos na mesma aula de esportes às terças-feiras. E você, como se chama?",
    askHint:
      "Repare em avoir para idade (j’ai vingt-trois ans, elle a vingt-neuf ans), na profissão no feminino boulangère e nos artigos definidos l’université, le mardi.",
  },
  "defi1u1-speak-1": {
    cue: "Diga em voz alta: Apresente-se com seu nome, idade e profissão.",
    englishGloss:
      "Olá, eu me chamo Claire, tenho vinte e cinco anos e sou professora de francês.",
    askHint:
      "Faça a ligação suave em j’ai + vingt-cinq ans e retire o artigo antes da profissão: je suis professeure.",
  },
  "defi1u1-nuance-1": {
    prompt:
      "Escolha a forma formal correta em francês para perguntar a idade e apresentar uma profissão (“Quantos anos o senhor/a senhora tem? Eu sou jornalista.”):",
    optionExplanations: [
      "Em francês, usa-se avoir (e não être) para idade, e não se coloca un/une logo depois de je suis + profissão.",
      "Correto! Usa-se avoir para idade (Quel âge avez-vous ?) e nenhum artigo antes de uma profissão isolada (Je suis journaliste).",
      "Tu é informal em vez de formal, e je suis + profissão não leva artigo definido aqui.",
    ],
    askHint:
      "Idade sempre usa avoir (j’ai ... ans, vous avez quel âge ?), e profissões depois de être vêm sem artigo.",
  },
  "defi1u1-cloze-1": {
    cue: "Conjugue avoir no presente para “nous”",
    explanation:
      "Presente de avoir: j’ai, tu as, il/elle a, nous avons, vous avez, ils/elles ont.",
    askHint:
      "Lembre-se da liaison em nous avons (/nu.za.vɔ̃/) e de que idade sempre usa avoir.",
  },
  "defi1u1-cloze-2": {
    cue: "Escreva a forma feminina da profissão “musicien”",
    explanation:
      "Profissões terminadas em -ien dobram o n e ganham -e no feminino: musicien -> musicienne, pharmacien -> pharmacienne.",
    askHint:
      "Padrão das profissões no feminino: -er -> -ère (boulanger/boulangère), -ien -> -ienne, -eur -> -euse ou -rice.",
  },
  "defi1u1-transform-1": {
    cue: "Reescreva estas perguntas informais com “tu” de forma polida usando “vous”",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Passe tu t’appelles -> vous vous appelez (ou vous appelez-vous) e tu as -> vous avez (ou avez-vous).",
    askHint:
      "Na forma com vous, s’appeler usa apenas um l: vous vous appelez.",
  },
  "defi1u1-produce-1": {
    cue: "Apresente-se em 1 ou 2 frases usando je m’appelle, j’ai (sua idade) e je suis (sua profissão ou ocupação).",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Combine s’appeler, avoir + ans e être + profissão (sem un/une) para uma apresentação natural em francês.",
    askHint:
      "Exemplos de profissões: étudiant(e), professeur(e), ingénieur(e), médecin, journaliste, designer.",
  },

  // ==================== Défi 1 U2: D’ici et d’ailleurs ====================
  "defi1u2-listen-1": {
    askHint:
      "Ouça as preposições de países (du, au, en, à), os verbos venir/aller, a negação ne... pas e moi non plus.",
    variants: [
      {
        question: "Onde o falante mora agora e para onde vai neste verão?",
        correctAnswer: "Mora em Lyon e vai para o Japão e a Itália neste verão",
        distractors: [
          "Mora no Brasil e vai visitar Lyon neste verão",
          "Mora na Itália e vai viajar para o Brasil neste verão",
          "Mora no Japão e vai se mudar para Lyon no ano que vem",
        ],
        translation:
          "Eu venho do Brasil, mas moro em Lyon agora. Neste verão, vou para o Japão e para a Itália com amigos.",
        note: "du Brésil (origem masc.) · à Lyon (cidade) · au Japon (masc.) · en Italie (fem./vogal)",
      },
      {
        question: "Em que os dois falantes concordam?",
        correctAnswer: "Nenhum dos dois gosta de chá",
        distractors: [
          "Os dois adoram chá verde de manhã",
          "Os dois pedem um café quente juntos",
          "Um adora chá verde e o outro adora suco de laranja",
        ],
        translation:
          "Você gosta de chá verde? Não, eu não gosto de chá, prefiro um café. Eu também não, vou pegar um suco de laranja.",
        note: "est-ce que (pergunta) · ne ... pas (negação) · moi non plus (concordar com frase negativa)",
      },
    ],
  },
  "defi1u2-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "De onde você vem, Thomas? Eu venho da Bélgica, mas moro em Paris. Você viaja com frequência? Sim, às vezes vou ao Canadá e aos Estados Unidos a trabalho. Tenho uma mala pequena, um passaporte e amigos por toda parte. Gosto muito de descobrir cidades novas. Eu também!",
    askHint:
      "Repare nas preposições: de Belgique, à Paris, au Canada, aux États-Unis, nos artigos indefinidos un, une, des e em Moi aussi.",
  },
  "defi1u2-speak-1": {
    cue: "Diga em voz alta: Conte de onde você vem, onde mora e o que gosta de fazer.",
    englishGloss:
      "Eu venho do Brasil, moro na França e gosto muito de viajar.",
    askHint:
      "Use du antes de país masculino (du Brésil) e en antes de país feminino (en France).",
  },
  "defi1u2-nuance-1": {
    prompt:
      "Escolha a frase com as preposições corretas para cidade e países (“Eu moro em Paris e vou para Portugal e Espanha”):",
    optionExplanations: [
      "Correto! Usa-se à para cidades (à Paris), au para países masculinos iniciados por consoante (au Portugal) e en para países femininos ou iniciados por vogal (en Espagne).",
      "Cidades pedem à (e não en), Portugal (masculino) pede au, e Espagne (feminino com vogal) pede en.",
      "Aux serve apenas para países no plural (aux États-Unis), e Espagne exige en em vez de à.",
    ],
    askHint:
      "Regra prática: à + cidade, en + país feminino ou com vogal, au + país masculino com consoante, aux + país plural.",
  },
  "defi1u2-cloze-1": {
    cue: "Conjugue venir no presente para “ils”",
    explanation:
      "Presente de venir: je viens, tu viens, il vient, nous venons, vous venez, ils viennent (com dois n).",
    askHint:
      "Repare na mudança de radical: je viens, tu viens, il vient, ils viennent vs. nous venons, vous venez.",
  },
  "defi1u2-cloze-2": {
    cue: "Escolha o adjetivo interrogativo concordado (quel / quelle / quels / quelles)",
    explanation:
      "Langue é feminino (une langue), portanto o plural é quelles: Quelles langues parles-tu ?",
    askHint:
      "Concorde quel em gênero e número com o substantivo: quel pays (m.s.), quelle ville (f.s.), quels films (m.p.), quelles langues (f.p.).",
  },
  "defi1u2-transform-1": {
    cue: "Passe as duas orações para a forma negativa usando ne ... pas",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Envolva cada verbo conjugado com ne (ou n’ antes de vogal) e pas: je n’aime pas, je ne vais pas.",
    askHint:
      "Antes de som vocálico como aime, ne vira n’: Je n’aime pas.",
  },
  "defi1u2-produce-1": {
    cue: "Escreva 1 ou 2 frases dizendo onde você mora ou de onde vem (à / en / au / aux) e algo de que gosta ou não gosta usando aimer.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Combine preposições de lugar (à, en, au, aux) com aimer + artigo definido (le, la, l’, les) para expressar gostos gerais.",
    askHint:
      "Lembre-se: depois de aimer, o francês usa artigos definidos (J’aime le cinéma, je n’aime pas la pluie).",
  },

  // ==================== Défi 1 U3: Un air de famille ====================
  "defi1u3-listen-1": {
    askHint:
      "Preste atenção aos possessivos (mon, ma, mes), à concordância dos adjetivos, a c’est vs. il/elle est e às nacionalidades no feminino.",
    variants: [
      {
        question: "Como o falante descreve a irmã e o irmão?",
        correctAnswer:
          "A irmã é alta, sorridente e generosa, enquanto o irmão é um pouco tímido",
        distractors: [
          "A irmã é tímida e quieta, enquanto o irmão é muito falante",
          "Tanto a irmã quanto o irmão são tímidos e sérios",
          "Os pais são altos e o falante não tem irmãos",
        ],
        translation:
          "Aqui estão minha irmã e meus pais na foto. Minha irmã é alta, sorridente e muito generosa, mas meu irmão é um pouco tímido.",
        note: "ma sœur · mes parents · grande, souriante, généreuse (adjetivos fem.) · mais",
      },
      {
        question: "O que ficamos sabendo sobre Sofia?",
        correctAnswer: "Ela é espanhola, médica e uma amiga maravilhosa",
        distractors: [
          "Ela é italiana, professora e prima do falante",
          "Ela é espanhola e trabalha como enfermeira na França",
          "Ela é francesa e quer se tornar médica",
        ],
        translation:
          "Esta é minha amiga Sofia. Ela é espanhola, é médica e é uma pessoa formidável.",
        note: "mon amie (regra da vogal) · C’est + determinante + nome · Elle est + adjetivo/profissão",
      },
    ],
  },
  "defi1u3-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Na minha família, todo mundo é diferente! Meu pai é italiano e é muito falante. Minha mãe é brasileira: ela é calma, doce e esportiva. Tenho dois primos que moram em Nice ou em Lyon. É uma família alegre, mas nossas refeições são sempre muito animadas!",
    askHint:
      "Repare nos adjetivos femininos (brésilienne, douce, sportive, joyeuse), em c’est une famille vs. elle est calme e nos conectores et, ou, mais.",
  },
  "defi1u3-speak-1": {
    cue: "Diga em voz alta: Apresente sua irmã, a nacionalidade dela e uma qualidade.",
    englishGloss:
      "Esta é minha irmã Léa, ela é brasileira e é muito sorridente.",
    askHint:
      "Pronuncie bem o -n final de brésilienne e o -t final de souriante por causa do -e do feminino.",
  },
  "defi1u3-nuance-1": {
    prompt:
      "Escolha a frase que contrasta corretamente “c’est” e “il est” (“Ele é um bom amigo e é francês”):",
    optionExplanations: [
      "Antes de determinante + substantivo (un bon ami), o francês exige c’est. Antes de nacionalidade isolada para uma pessoa, usa-se il est.",
      "C’est un bon ami está certo, mas para indicar diretamente a nacionalidade de uma pessoa use il est français.",
      "Correto! Usa-se c’est + determinante + substantivo (C’est un bon ami) e il/elle est + adjetivo ou profissão sem artigo (il est français).",
    ],
    askHint:
      "Regra rápida: C’est + un/une/mon/ma + substantivo · Il/Elle est + adjetivo, nacionalidade ou profissão sem artigo.",
  },
  "defi1u3-cloze-1": {
    cue: "Escolha o possessivo correto antes de um substantivo feminino iniciado por vogal",
    explanation:
      "Antes de substantivo feminino singular iniciado por vogal ou h mudo (amie, école, histoire), ma/ta/sa mudam para mon/ton/son por questão sonora.",
    askHint:
      "Fale em voz alta: mon amie flui suavemente com liaison, enquanto ma amie gera choque de vogais.",
  },
  "defi1u3-cloze-2": {
    cue: "Escreva a forma feminina do adjetivo “sportif”",
    explanation:
      "Adjetivos terminados em -f mudam para -ve no feminino: sportif -> sportive, actif -> active, créatif -> créative.",
    askHint:
      "Outros padrões importantes de feminino: -ien -> -ienne (canadienne), -eux -> -euse (généreuse), -f -> -ve (sportive).",
  },
  "defi1u3-transform-1": {
    cue: "Reescreva toda a frase no feminino (cousin -> cousine)",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Atualize o possessivo (mon -> ma), o substantivo (cousin -> cousine) e os adjetivos (italien -> italienne, gentil -> gentille). Calme já termina em -e.",
    askHint:
      "Atenção às consoantes dobradas em italienne (-ienne) e gentille (-ille).",
  },
  "defi1u3-produce-1": {
    cue: "Descreva um familiar ou amigo próximo em 1 ou 2 frases usando mon/ma/mes, c’est ou il/elle est e um conector (et, ou, mais).",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Concorde os possessivos com o gênero do substantivo possuído e os adjetivos com a pessoa descrita.",
    askHint:
      "Conectores úteis: et (e), mais (mas), ou (ou). Adjetivos úteis: grand(e), drôle, calme, gentil(le), curieux/curieuse.",
  },

  // ==================== Défi 1 U4: Entre quatre murs ====================
  "defi1u4-listen-1": {
    askHint:
      "Ouça il y a / il n’y a pas de, cores, preposições de lugar (sur, à côté de) e devoir / il faut.",
    variants: [
      {
        question: "O que não existe na sala do falante?",
        correctAnswer: "Não há televisão na sala",
        distractors: [
          "Não há sofá na sala",
          "Não há mesa para ler",
          "Não há silêncio para ler",
        ],
        translation:
          "Na minha sala, há um sofá azul e uma mesa branca grande, mas não há televisão. É muito calmo para ler.",
        note: "il y a un/une · il n’y a pas de (sem artigo) · blanche (fem. de blanc) · c’est + adj.",
      },
      {
        question: "Onde estão as chaves?",
        correctAnswer: "Em cima da mesa, ao lado do abajur verde",
        distractors: [
          "Embaixo da mesa, na frente da cadeira verde",
          "Dentro da gaveta verde ao lado do contrato",
          "Atrás da porta de entrada do apartamento",
        ],
        translation:
          "As chaves estão sobre a mesa, ao lado do abajur verde. Para alugar o apartamento, é preciso assinar o contrato e devemos pagar o depósito caução.",
        note: "sur · à côté de · il faut + infinitivo · on doit + infinitivo",
      },
    ],
  },
  "defi1u4-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Eu alugo um estúdio pequeno e iluminado no terceiro andar. No cômodo principal, há uma cama, uma escrivaninha em frente à janela e um tapete verde embaixo da mesa. Ao lado da porta, há uma cozinha aberta, mas não há varanda. É prático e silencioso. Pode-se convidar amigos, mas é preciso respeitar os vizinhos e não devemos fazer barulho depois das vinte e duas horas.",
    askHint:
      "Observe as preposições de lugar (devant, sous, à côté de), il n’y a pas de e as três estruturas modais (on peut, il faut, on ne doit pas).",
  },
  "defi1u4-speak-1": {
    cue: "Diga em voz alta: Descreva seu quarto usando il y a, uma cor, uma preposição de lugar e c’est + adjetivo.",
    englishGloss:
      "No meu quarto, há uma escrivaninha branca ao lado da janela, é muito iluminado.",
    askHint:
      "Repare em c’est + adjetivo no masculino (c’est lumineux) ao comentar um cômodo ou ambiente de modo geral.",
  },
  "defi1u4-nuance-1": {
    prompt:
      "Escolha a frase gramaticalmente correta (“Neste apartamento há uma varanda, mas não há garagem”):",
    optionExplanations: [
      "Depois da negação (il n’y a pas), o artigo indefinido un/une/des transforma-se em de (ou d’).",
      "Correto! O afirmativo il y a un balcon vira o negativo il n’y a pas de garage (un/une/des -> de).",
      "Não se usa du depois de il n’y a pas: use apenas de (ou d’ antes de vogal, como em il n’y a pas d’ascenseur).",
    ],
    askHint:
      "Padrão negativo de existência: il n’y a pas de + substantivo com consoante · il n’y a pas d’ + substantivo com vogal.",
  },
  "defi1u4-cloze-1": {
    cue: "Conjugue pouvoir no presente para “vous”",
    explanation:
      "Presente de pouvoir: je peux, tu peux, il/elle peut, nous pouvons, vous pouvez, ils/elles peuvent.",
    askHint:
      "Repare na alternância vocálica: peux/peut/peuvent usam eu, enquanto pouvons/pouvez mantêm ou.",
  },
  "defi1u4-cloze-2": {
    cue: "Conjugue devoir no presente para “nous”",
    explanation:
      "Presente de devoir: je dois, tu dois, il/elle doit, nous devons, vous devez, ils/elles doivent.",
    askHint:
      "Tanto devoir + infinitivo quanto il faut + infinitivo expressam obrigação.",
  },
  "defi1u4-transform-1": {
    cue: "Passe a primeira oração para a negativa (il n’y a pas de) e troque “tu dois” por “il faut”",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Troque il y a une -> il n’y a pas de, e substitua tu dois + infinitivo pela estrutura impessoal il faut + infinitivo.",
    askHint:
      "Lembre-se: il faut é invariável e vem sempre seguido diretamente de um infinitivo (il faut fermer).",
  },
  "defi1u4-produce-1": {
    cue: "Descreva um cômodo da sua casa em 1 ou 2 frases usando il y a ou il n’y a pas de, uma preposição de lugar (sur, sous, devant, à côté de) e uma cor ou c’est + adjetivo.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Adjetivos de cor vêm depois do substantivo e concordam em gênero e número (une table bleue, des chaises blanches).",
    askHint:
      "Cores úteis: blanc/blanche, vert/verte, bleu/bleue, gris/grise, rouge, jaune, marron (invariável).",
  },

  // ==================== Défi 1 U5: Métro, boulot, dodo ====================
  "defi1u5-listen-1": {
    askHint:
      "Ouça os verbos pronominais (se réveiller, se lever, se coucher), as horas, prendre, sortir, dormir e os advérbios de frequência.",
    variants: [
      {
        question: "A que horas o falante acorda e pega o metrô durante a semana?",
        correctAnswer: "Acorda às 6h45 e pega o metrô às 8h00",
        distractors: [
          "Acorda às 7h15 e pega o metrô às 8h30",
          "Acorda às 6h30 e vai a pé ao trabalho às 7h45",
          "Acorda às 7h45 e pega o ônibus às 8h15",
        ],
        translation:
          "Durante a semana, eu acordo às seis e quarenta e cinco, me levanto logo em seguida e pego o metrô às oito horas.",
        note: "je me réveille · je me lève · sept heures moins le quart (6h45) · je prends",
      },
      {
        question: "O que o falante faz às sextas à noite e aos sábados de manhã?",
        correctAnswer:
          "Costuma sair com amigos na sexta e dorme até as dez no sábado",
        distractors: [
          "Sempre vai dormir cedo na sexta e acorda às sete no sábado",
          "Nunca sai nos fins de semana e fica lendo em casa",
          "Trabalha até tarde na sexta à noite e acorda às nove no sábado",
        ],
        translation:
          "Na sexta à noite, saímos frequentemente com amigos, então no sábado de manhã eu durmo até as dez horas e nunca vou dormir cedo no fim de semana.",
        note: "nous sortons · je dors · jusqu’à dix heures · ne ... jamais",
      },
    ],
  },
  "defi1u5-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Meu dia começa cedo: eu sempre acordo às seis e meia, tomo um banho e bebo um café. Saio de casa às sete e quarenta e cinco para pegar o ônibus. Trabalho das nove às dezoito horas. Às vezes saio para jantar com colegas, mas em geral volto para casa, vou dormir às vinte e três horas e durmo sete horas.",
    askHint:
      "Repare nos verbos pronominais (je me réveille, je me couche), nos intervalos de tempo (de ... à ...), em prendre, sortir (je sors) e dormir (je dors).",
  },
  "defi1u5-speak-1": {
    cue: "Diga em voz alta: Descreva sua hora de levantar, transporte e hora de dormir usando verbos pronominais e souvent.",
    englishGloss:
      "Eu me levanto às sete e meia, pego o metrô e costumo ir dormir por volta das vinte e três horas.",
    askHint:
      "Atenção ao acento grave em je me lève e à posição de souvent logo depois do verbo (je me couche souvent).",
  },
  "defi1u5-nuance-1": {
    prompt:
      "Escolha a frase com o pronome reflexivo e a posição do advérbio de frequência corretos (“Nós sempre nos levantamos às sete e pegamos o trem”):",
    optionExplanations: [
      "Correto! Com nous, o pronome reflexivo é nous (nous nous levons), e toujours vem logo após o verbo conjugado.",
      "Dois erros: nous pede nous (e não se), e a forma de prendre com nous é nous prenons (sem d).",
      "Em francês, advérbios de frequência como toujours, souvent e parfois vêm depois do verbo conjugado (nous nous levons toujours).",
    ],
    askHint:
      "Pronomes reflexivos: je me, tu te, il/elle/on se, nous nous, vous vous, ils/elles se. Advérbios vão depois do verbo.",
  },
  "defi1u5-cloze-1": {
    cue: "Conjugue o verbo pronominal se réveiller na negativa para “ils”",
    explanation:
      "Na frase pronominal negativa, ne vem ANTES do pronome reflexivo e pas vem DEPOIS do verbo: ne se réveillent pas.",
    askHint:
      "Ordem da negativa pronominal: sujeito + ne + me/te/se/nous/vous + verbo + pas.",
  },
  "defi1u5-cloze-2": {
    cue: "Conjugue prendre no presente para “ils”",
    explanation:
      "Presente de prendre: je prends, tu prends, il prend, nous prenons, vous prenez, ils prennent (dois n, sem d).",
    askHint:
      "Comprendre e apprendre seguem exatamente o mesmo padrão de prendre.",
  },
  "defi1u5-transform-1": {
    cue: "Reescreva esta rotina passando de “je” para “nous”",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Com nous: se lever perde o acento grave (nous nous levons), e sortir/dormir recuperam as consoantes t e m do radical (sortons, dormons).",
    askHint:
      "Observe o retorno da consoante no plural: je sors -> nous sortons, je dors -> nous dormons.",
  },
  "defi1u5-produce-1": {
    cue: "Escreva 1 ou 2 frases sobre sua rotina diária usando um verbo pronominal (se réveiller, se lever, se coucher), um horário e um advérbio de frequência (toujours, souvent, parfois, jamais).",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Combine verbos pronominais, à + hora e advérbios de frequência logo depois do verbo para narrar hábitos diários.",
    askHint:
      "Expressões de hora úteis: et quart (e quinze), et demie (e meia), moins le quart (menos quinze), midi, minuit.",
  },

  // ==================== Défi 1 U6: Échappées belles ====================
  "defi1u6-listen-1": {
    askHint:
      "Ouça os artigos contraídos (au, aux, du, de la), faire vs. jouer, on, pour vs. parce que e como aceitar ou recusar convites.",
    variants: [
      {
        question: "O que a irmã e os primos fazem à noite?",
        correctAnswer: "A irmã toca violão enquanto os primos jogam cartas",
        distractors: [
          "A irmã anda de bicicleta enquanto os primos jogam tênis",
          "A irmã joga cartas enquanto os primos tocam violão",
          "Todos vão ao parque juntos à noite",
        ],
        translation:
          "No fim de semana, a gente anda de bicicleta no parque, e à noite minha irmã toca violão enquanto meus primos jogam cartas.",
        note: "faire du vélo · jouer de la guitare (instrumento) · jouer aux cartes (jogo)",
      },
      {
        question: "Por que o falante recusa o convite para o cinema hoje à noite?",
        correctAnswer:
          "Porque trabalha cedo amanhã, mas vai no sábado para comemorar o aniversário",
        distractors: [
          "Porque já assistiu ao filme no começo da semana",
          "Porque tem uma festa de aniversário hoje à noite com a família",
          "Porque não gosta de ir ao cinema nos fins de semana",
        ],
        translation:
          "Você quer ir ao cinema hoje à noite? Desculpe, não posso porque trabalho cedo amanhã, mas vou no sábado para comemorar seu aniversário.",
        note: "parce que + oração (causa) · pour + infinitivo (objetivo) · recusa educada",
      },
    ],
  },
  "defi1u6-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Oi, Julie! Topa ir à beira-mar no sábado? Com o Léo e a Sarah, a gente faz natação de manhã e joga tênis à tarde. A Sarah é muito engraçada e aventureira: ela leva um piquenique para almoçarmos na praia. Estou te convidando porque você adora atividades ao ar livre. Você vem? Com prazer!",
    askHint:
      "Identifique Ça te dit de (convidar), Avec plaisir (aceitar), on (= nós + verbo na 3ª pessoa do singular), faire de la vs. jouer au e pour vs. parce que.",
  },
  "defi1u6-speak-1": {
    cue: "Diga em voz alta: Fale sobre atividades de fim de semana usando on, faire du, jouer au e parce que.",
    englishGloss:
      "Aos sábados, a gente anda de bicicleta no parque e joga tênis porque é divertido.",
    askHint:
      "Lembre-se: on sempre conjuga na forma de il/elle (on fait, on joue), mesmo significando “a gente / nós”.",
  },
  "defi1u6-nuance-1": {
    prompt:
      "Escolha a frase que combina faire e jouer com os artigos contraídos corretos (“Eu faço esporte de manhã e toco violão à noite”):",
    optionExplanations: [
      "Faire exige de (du/de la/des), e jouer com instrumento musical também exige de (jouer de la guitare).",
      "Correto! Faire + du/de la/des para atividades e esportes, e jouer + du/de la para instrumentos musicais (vs. jouer + au/aux para jogos e esportes com bola).",
      "Faz-se esporte (faire du sport) e toca-se instrumento (jouer de la guitare), e não o contrário.",
    ],
    askHint:
      "Resumo: faire + de (atividade/esporte) · jouer + à (jogo/esporte coletivo) · jouer + de (instrumento musical).",
  },
  "defi1u6-cloze-1": {
    cue: "Complete com o artigo contraído (au / à la / aux) para um jogo no plural",
    explanation:
      "à + les sempre se contrai em aux: jouer aux échecs, jouer aux cartes, aller aux concerts.",
    askHint:
      "As quatro contrações: à + le = au, à + les = aux, de + le = du, de + les = des.",
  },
  "defi1u6-cloze-2": {
    cue: "Escolha pour (objetivo + infinitivo) ou parce que (causa + oração)",
    explanation:
      "Antes de verbo no infinitivo indicando finalidade (“para respirar ar fresco”), use sempre pour, nunca parce que.",
    askHint:
      "Pour + infinitivo (finalidade) vs. parce que + sujeito + verbo conjugado (motivo).",
  },
  "defi1u6-transform-1": {
    cue: "Reescreva esta frase em francês coloquial trocando “nous” por “on”",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "On equivale a “a gente / nós” na fala cotidiana, mas conjuga sempre como il/elle: nous faisons -> on fait, nous allons -> on va.",
    askHint:
      "Confira os dois verbos irregulares na 3ª pessoa do singular: faire -> fait, aller -> va.",
  },
  "defi1u6-produce-1": {
    cue: "Convide um amigo para uma atividade de fim de semana ou responda a um convite em 1 ou 2 frases usando faire ou jouer, on e pour ou parce que.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Convites naturais usam Tu veux venir... ? ou Ça te dit de... ?, respondidos com Avec plaisir ! ou Désolé(e), je ne peux pas parce que...",
    askHint:
      "Combine um verbo de lazer (faire du vélo, jouer aux cartes) com um motivo (parce que) ou objetivo (pour).",
  },

  // ==================== Défi 1 U7: À deux pas d’ici ====================
  "defi1u7-listen-1": {
    askHint:
      "Ouça os imperativos (prenez, tournez), os demonstrativos (cette, cet), o futur proche (aller + infinitivo), y e os pronomes COD (le, la, les).",
    variants: [
      {
        question: "Como chegar à padaria segundo as instruções?",
        correctAnswer:
          "Seguir reto pela avenida, virar à esquerda em frente ao hotel e ela fica à direita",
        distractors: [
          "Virar à direita na avenida, passar atrás do hotel e ela fica à esquerda",
          "Atravessar a praça depois da padaria para encontrar o hotel",
          "Pegar a segunda rua à esquerda e parar antes da avenida",
        ],
        translation:
          "Siga reto por esta avenida, vire à esquerda em frente àquele hotel e você vai ver a padaria à sua direita.",
        note: "Prenez / tournez (imperativo) · cette avenue · cet hôtel · vous allez voir (futur proche)",
      },
      {
        question: "Quando eles vão visitar o Museu de Arte Moderna?",
        correctAnswer: "Amanhã de manhã antes do almoço",
        distractors: [
          "Amanhã à tarde logo depois do almoço",
          "Hoje à noite com o Paul depois do jantar",
          "No próximo fim de semana porque amanhã fecha",
        ],
        translation:
          "Você vai visitar o Museu de Arte Moderna amanhã? Sim, vou lá com o Paul e vamos visitá-lo de manhã antes do almoço.",
        note: "j’y vais (y = au musée) · nous allons le visiter (COD le antes do infinitivo)",
      },
    ],
  },
  "defi1u7-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Amanhã, vou explorar este bairro animado perto da estação. Se você quiser vir, é fácil: pegue esta rua de pedestres, atravesse a praça e passe em frente àquele prédio antigo. Há uma livraria pequena muito legal: vou lá com frequência e eu a recomendo! Depois, vamos almoçar em um café e comprar aqueles pôsteres locais.",
    askHint:
      "Observe os quatro demonstrativos (ce quartier, cet immeuble, cette rue, ces affiches), os imperativos com tu (prends, traverse, passe), y e o COD la.",
  },
  "defi1u7-speak-1": {
    cue: "Diga em voz alta: Dê direções educadas até o mercado usando imperativos com vous e o futur proche.",
    englishGloss:
      "Pegue esta rua à direita, atravesse a praça e você vai ver o mercado.",
    askHint:
      "No imperativo com vous, basta retirar o pronome sujeito vous: Prenez, Traversez.",
  },
  "defi1u7-nuance-1": {
    prompt:
      "Escolha a frase com os demonstrativos corretos (“Este apartamento é grande, esta rua é calma e estas lojas são perto”):",
    optionExplanations: [
      "Appartement é masculino e começa com vogal, então ce muda para cet: cet appartement.",
      "Rue é feminino, portanto usa sempre cette (nunca cet): cette rue.",
      "Correto! ce (masc. consoante), cet (masc. vogal/h mudo), cette (todo feminino singular), ces (todo plural).",
    ],
    askHint:
      "Atenção à pronúncia: cet appartement e cette avenue soam igual, mas a escrita acompanha masculino vs. feminino.",
  },
  "defi1u7-cloze-1": {
    cue: "Substitua “à la bibliothèque” pelo pronome de lugar",
    explanation:
      "O pronome y substitui um lugar introduzido por à, en, dans, sur ou chez (à la bibliothèque -> j’y vais).",
    askHint:
      "Coloque y logo antes do verbo conjugado (j’y vais) ou antes do infinitivo (je vais y aller).",
  },
  "defi1u7-cloze-2": {
    cue: "Conjugue tourner no imperativo com tu (atenção à regra do -s final)",
    explanation:
      "Verbos regulares em -er (e aller -> va) perdem o -s final no imperativo de tu: Tu tournes -> Tourne !",
    askHint:
      "Compare: Tourne à gauche ! (sem -s para verbo em -er) vs. Prends cette rue ! (mantém o -s para verbo em -re).",
  },
  "defi1u7-transform-1": {
    cue: "Passe os dois verbos para o futur proche (aller + infinitivo) e substitua “ces cartes postales” pelo pronome COD “les”",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "No futur proche, o pronome COD (le, la, l’, les) fica diretamente antes do infinitivo: je vais les acheter.",
    askHint:
      "Padrão: sujeito + aller (presente) + [pronome COD] + infinitivo.",
  },
  "defi1u7-produce-1": {
    cue: "Escreva 1 ou 2 frases sobre seus planos de fim de semana na cidade usando o futur proche (aller + infinitivo) e um demonstrativo (ce, cet, cette, ces) ou o pronome y.",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "O futur proche (je vais + infinitivo) é a maneira mais natural em francês de falar sobre planos próximos.",
    askHint:
      "Verbos úteis para planos na cidade: visiter, découvrir, aller, acheter, prendre, retrouver.",
  },

  // ==================== Défi 1 U8: Une pincée de sel ====================
  "defi1u8-listen-1": {
    askHint:
      "Ouça os partitivos (du, de la, pas de), os advérbios de quantidade (un peu de, trop de) e o passé composé com avoir e être.",
    variants: [
      {
        question: "O que o falante NÃO come ou não compra em excesso?",
        correctAnswer: "Não come manteiga e não compra açúcar demais",
        distractors: [
          "Não come pão e não compra geleia",
          "Não come queijo e evita ir à feira",
          "Compra apenas manteiga e açúcar na feira",
        ],
        translation:
          "Na feira, eu compro pão, geleia e um pouco de queijo, mas não como manteiga e não compro açúcar demais.",
        note: "du pain · de la confiture · un peu de / trop de / pas de (sempre de simples)",
      },
      {
        question: "O que eles consumiram no bistrô do bairro ontem à noite?",
        correctAnswer:
          "O falante pediu sopa, a irmã bebeu suco de maçã e eles não pediram sobremesa",
        distractors: [
          "Dividiram duas sobremesas e pularam o prato principal",
          "O falante bebeu suco de maçã e a irmã comeu sopa e bolo",
          "O bistrô estava fechado, então fizeram sopa em casa",
        ],
        translation:
          "Ontem à noite, fomos ao bistrô do bairro. Eu pedi uma sopa, minha irmã bebeu suco de maçã, mas não pedimos sobremesa.",
        note: "nous sommes allés (être + -s) · j’ai pris · a bu (particípios irregulares) · n’avons pas pris de",
      },
    ],
  },
  "defi1u8-reading-1": {
    instruction: READING_INSTRUCTION_PT,
    translation:
      "Ontem à noite, minha amiga Claire veio jantar na minha casa. Normalmente comemos algo simples, mas ontem eu fiz uma grande refeição! Preparei arroz com muitos legumes, azeite de oliva e um pouco de sal. Não comemos carne e bebemos água gelada. Depois da sobremesa, Claire foi embora às vinte e duas horas.",
    askHint:
      "Repare em nous mangeons (-geons mantém o g suave), nos verbos com être concordando no feminino (est venue, est partie), nos particípios irregulares (fait, bu) e em pas de viande.",
  },
  "defi1u8-speak-1": {
    cue: "Diga em voz alta: Conte o que você preparou e o que não comeu ontem à noite no passé composé.",
    englishGloss:
      "Ontem à noite, eu preparei peixe com muitos legumes e não comi sobremesa.",
    askHint:
      "Repare que ne ... pas envolve apenas o auxiliar (je n’ai pas mangé), e beaucoup de / pas de dispensam o artigo.",
  },
  "defi1u8-nuance-1": {
    prompt:
      "Escolha a frase que usa corretamente partitivos, advérbios de quantidade e a negativa pas de (“Eu bebo água e como muitas frutas, mas não coloco açúcar”):",
    optionExplanations: [
      "Depois de expressões de quantidade (beaucoup de) e negação (pas de), use sempre de puro sem artigo.",
      "Correto! Quantidade indefinida afirmativa usa de l’eau, enquanto beaucoup de e pas de levam sempre de simples.",
      "Na frase afirmativa sem advérbio de quantidade, água exige o partitivo completo de l’eau.",
    ],
    askHint:
      "Partitivo afirmativo: du / de la / de l’ / des. Depois de quantidade (beaucoup, un peu, trop) ou negação (pas): sempre de / d’.",
  },
  "defi1u8-cloze-1": {
    cue: "Conjugue aller no passé composé (atenção ao auxiliar être e à concordância no feminino)",
    explanation:
      "Aller usa être no passé composé, logo o particípio passado concorda com o sujeito feminino Marie: est allée.",
    askHint:
      "Principais verbos com être no passé composé: aller, venir, arriver, partir, entrer, sortir, monter, descendre, rester, tomber.",
  },
  "defi1u8-cloze-2": {
    cue: "Conjugue boire no passé composé negativo para “je”",
    explanation:
      "Boire tem o particípio irregular bu. No passé composé negativo, ne ... pas envolve o auxiliar ai: je n’ai pas bu.",
    askHint:
      "Particípios irregulares muito frequentes: boire -> bu, faire -> fait, prendre -> pris, voir -> vu, lire -> lu, avoir -> eu, être -> été.",
  },
  "defi1u8-transform-1": {
    cue: "Reescreva esta história no presente passando-a para o passé composé (comece com “Hier”)",
    placeholder: TRANSFORM_PLACEHOLDER_PT,
    explanation:
      "Use être + concordância plural em aller (nous sommes allés), -é regular em acheter (avons acheté) e irregular fait em faire (avons fait).",
    askHint:
      "Se “nous” representar um grupo só de mulheres, nous sommes allées também está perfeitamente correto!",
  },
  "defi1u8-produce-1": {
    cue: "Escreva 1 ou 2 frases sobre uma refeição que você comeu ou preparou recentemente usando o passé composé (avoir ou être) e um partitivo ou expressão de quantidade (du, de la, beaucoup de, un peu de, pas de).",
    placeholder: PRODUCE_PLACEHOLDER_PT,
    explanation:
      "Combine os auxiliares do passé composé (avoir/être) com partitivos e advérbios de quantidade para contar refeições passadas naturalmente.",
    askHint:
      "Verbos úteis de culinária no passé composé: j’ai mangé, j’ai préparé, j’ai bu, j’ai pris, j’ai fait, je suis allé(e).",
  },
  // ==================== Enriched Listening Set 2 (Défi 1 U1–U8) ====================
  "defi1u1-listen-2": {
    askHint: "Preste atenção às profissões, idades e números em francês.",
    variants: [
      {
        question: "Qual é a profissão de Claire e onde ela trabalha?",
        correctAnswer: "Ela é arquiteta no 11º arrondissement de Paris.",
        distractors: [
          "Ela é padeira no 1º arrondissement de Paris.",
          "Ela é professora no 15º arrondissement de Paris.",
          "Ela é médica em Lyon.",
        ],
        translation:
          "Olá! Eu me chamo Claire, tenho 28 anos e sou arquiteta no 11º arrondissement de Paris.",
      },
      {
        question: "Qual é o endereço de e-mail do Lucas?",
        correctAnswer: "lucas.martin@poste.fr",
        distractors: [
          "lucas-martin@poste.com",
          "martin.lucas@poste.fr",
          "lucas.martin@paris.fr",
        ],
        translation: "Meu endereço de e-mail é lucas.martin@poste.fr.",
      },
    ],
  },
  "defi1u2-listen-2": {
    askHint: "Preste atenção aos países, às preposições (en, au, aux, à) e às preferências.",
    variants: [
      {
        question: "De onde vem a pessoa e onde ela mora este ano?",
        correctAnswer: "Ela vem da Bélgica e mora no Marrocos este ano.",
        distractors: [
          "Ela vem do Marrocos e mora na Bélgica este ano.",
          "Ela vem da Suíça e mora na França este ano.",
          "Ela vem da França e viaja para o Canadá este ano.",
        ],
        translation:
          "Eu venho da Bélgica, mas este ano moro no Marrocos. Adoro viajar e descobrir as especialidades locais.",
      },
      {
        question: "Em que os dois falantes concordam?",
        correctAnswer: "Nenhum dos dois gosta de frio, e eles preferem a praia e o sol.",
        distractors: [
          "Os dois adoram esquiar nas montanhas no inverno.",
          "Um adora o inverno e o outro prefere cidades grandes.",
          "Os dois detestam viajar durante o verão.",
        ],
        translation:
          "Você gosta da montanha no inverno? Não, não gosto de frio, prefiro a praia. Eu também não, prefiro o sol!",
      },
    ],
  },
  "defi1u3-listen-2": {
    askHint: "Preste atenção aos parentescos, aos possessivos (mon, ma, mes) e às nacionalidades.",
    variants: [
      {
        question: "O que ficamos sabendo sobre Sofia?",
        correctAnswer: "Ela é meia-irmã do falante, espanhola, casada e tem dois meninos pequenos.",
        distractors: [
          "Ela é prima do falante, italiana e solteira.",
          "Ela é cunhada do falante e tem duas filhas.",
          "Ela é avó do falante e mora em Madri.",
        ],
        translation:
          "Nesta foto é a minha meia-irmã Sofia. Ela é espanhola, é casada e tem dois meninos pequenos.",
      },
      {
        question: "Com quem mora o irmão mais velho do falante?",
        correctAnswer: "Com a esposa quebequense em Montreal.",
        distractors: [
          "Sozinho em um estúdio em Bruxelas.",
          "Com os pais em Marselha.",
          "Com o irmão mais novo em Genebra.",
        ],
        translation:
          "Meu irmão mais velho mora em Montreal com a esposa. Ela é quebequense e muito sorridente.",
      },
    ],
  },
  "defi1u4-listen-2": {
    askHint: "Preste atenção aos cômodos, móveis, cores e il y a / il n’y a pas de.",
    variants: [
      {
        question: "O que é verdade sobre o apartamento do falante?",
        correctAnswer: "Fica no 5º andar sem elevador, é iluminado e tem uma varanda grande.",
        distractors: [
          "Fica no térreo com elevador e um jardim pequeno.",
          "É escuro e barulhento, sem varanda.",
          "Fica no 2º andar de uma casa tranquila no subúrbio.",
        ],
        translation:
          "Moro no quinto andar sem elevador, mas meu apartamento é muito iluminado e tem uma varanda verde grande.",
      },
      {
        question: "Onde deve ficar a prateleira de madeira?",
        correctAnswer: "Acima da escrivaninha.",
        distractors: [
          "Debaixo da janela.",
          "No corredor ao lado da entrada.",
          "Dentro do banheiro.",
        ],
        translation:
          "Para organizar melhor este pequeno estúdio, é preciso colocar uma prateleira de madeira acima da escrivaninha e um sofá pequeno debaixo da janela.",
      },
    ],
  },
  "defi1u5-listen-2": {
    askHint: "Preste atenção aos horários, aos verbos pronominais e aos advérbios de frequência.",
    variants: [
      {
        question: "A que horas o falante sai de casa durante a semana?",
        correctAnswer: "Às 7h15.",
        distractors: [
          "Às 6h30.",
          "Às 7h45.",
          "Às 8h15.",
        ],
        translation:
          "Durante a semana, eu me levanto às seis e meia, tomo um café rápido e saio de casa às sete e quinze para pegar o metrô.",
      },
      {
        question: "O que o falante às vezes faz no domingo à tarde?",
        correctAnswer: "Tira um cochilo curto.",
        distractors: [
          "Vai trabalhar no escritório.",
          "Acorda cedo para pegar um trem.",
          "Janta às seis horas.",
        ],
        translation:
          "No domingo, eu sempre durmo até tarde, almoço por volta das treze horas e às vezes tiro uma pequena soneca à tarde.",
      },
    ],
  },
  "defi1u6-listen-2": {
    askHint: "Preste atenção em faire du / de la, jouer au / de la e nos convites.",
    variants: [
      {
        question: "O que o falante e os amigos fazem no sábado?",
        correctAnswer: "Fazem trilha de manhã e tocam violão à noite.",
        distractors: [
          "Jogam tênis de manhã e visitam um museu à noite.",
          "Nadam ao meio-dia e assistem a um filme em casa.",
          "Ficam online o dia inteiro nas redes sociais.",
        ],
        translation:
          "No sábado de manhã, faço trilha com meus amigos e à noite tocamos violão no terraço.",
      },
      {
        question: "Por que a segunda pessoa recusa o convite?",
        correctAnswer: "Porque vai jantar na casa dos pais.",
        distractors: [
          "Porque precisa trabalhar até tarde na sexta-feira.",
          "Porque não gosta de ir ao cinema.",
          "Porque vai viajar de férias na sexta de manhã.",
        ],
        translation:
          "Você quer vir ao cinema com a gente na sexta à noite? Obrigado, é muito gentil, mas não posso porque vou jantar na casa dos meus pais.",
      },
    ],
  },
  "defi1u7-listen-2": {
    askHint: "Preste atenção ao futur proche (aller + infinitivo), transportes e direções.",
    variants: [
      {
        question: "Como eles vão ao centro amanhã à tarde?",
        correctAnswer: "De bonde (tramway).",
        distractors: [
          "De bicicleta.",
          "A pé.",
          "De carro.",
        ],
        translation:
          "Amanhã à tarde, vamos pegar o bonde até o centro da cidade. Primeiro vamos visitar o museu, depois vamos comprar livros na pequena livraria do bairro.",
      },
      {
        question: "Com que frequência a segunda pessoa vai a essa padaria?",
        correctAnswer: "Todas as manhãs.",
        distractors: [
          "Só nos fins de semana.",
          "Uma vez por mês.",
          "Nunca, porque é longe demais.",
        ],
        translation:
          "Você conhece aquela padaria pequena perto da praça? Sim, eu vou lá toda manhã comprar pão fresco, eu adoro!",
      },
    ],
  },
  "defi1u8-listen-2": {
    askHint: "Preste atenção nos partitivos (du, de la, pas de), nos passos de receita e no passé composé.",
    variants: [
      {
        question: "Qual ingrediente o falante não coloca na massa de crepe?",
        correctAnswer: "Açúcar.",
        distractors: [
          "Manteiga.",
          "Ovos.",
          "Leite.",
        ],
        translation:
          "Para esta receita de crepes, é preciso farinha, ovos, leite e um pouco de manteiga, mas eu não coloco açúcar na massa.",
      },
      {
        question: "O que eles compraram na feira de produtores no domingo passado?",
        correctAnswer: "Muitos legumes frescos e queijo de cabra.",
        distractors: [
          "Só pão e chocolate para o lanche da tarde.",
          "Frango, arroz e suco de laranja.",
          "Nada, porque a feira estava fechada.",
        ],
        translation:
          "No domingo passado, fomos à feira dos produtores. Compramos muitos legumes frescos e queijo de cabra.",
      },
    ],
  },
};
