import type { Language } from "@/types/nook";

export interface ChatUsefulWord {
  /** Target-language word or phrase (with kanji[furigana] inline brackets for JP). */
  term: string;
  meaning: string;
  meaningPt: string;
}

export interface ChatStoryArc {
  sceneTitle: string;
  sceneTitlePt: string;
  beats: string[];
  beatsPt: string[];
  usefulWords: ChatUsefulWord[];
}

/**
 * Detailed 4-beat everyday-vocabulary story arcs keyed by unitId (or topic key).
 * Written strictly in the UI language (EN / PT) with everyday N4 / B1 vocabulary
 * so the learner can focus on speaking and target grammar without stalling to invent a plot.
 */
const UNIT_STORY_ARCS: Record<string, ChatStoryArc> = {
  // --- Japanese (MNN) ---
  "mnn-29": {
    sceneTitle: "A rainy morning on the way to work",
    sceneTitlePt: "Uma manhã chuvosa a caminho do trabalho",
    beats: [
      "Yesterday morning it started raining hard, and you forgot your umbrella at home.",
      "You ran to the station, but you ended up missing your train and your bag got wet.",
      "When you got to the office, you noticed your phone was still at home on the table.",
      "Tell your friend what happened next and how the rest of your day went.",
    ],
    beatsPt: [
      "Ontem de manhã começou a chover forte e você esqueceu o guarda-chuva em casa.",
      "Você correu até a estação, mas acabou perdendo o trem e sua bolsa ficou molhada.",
      "Quando chegou ao trabalho, percebeu que o celular ainda estava em cima da mesa em casa.",
      "Conte para o seu amigo o que aconteceu depois e como foi o resto do seu dia.",
    ],
    usefulWords: [
      { term: "傘[かさ]", meaning: "umbrella", meaningPt: "guarda-chuva" },
      { term: "濡[ぬ]れる", meaning: "to get wet", meaningPt: "molhar-se" },
      { term: "乗[の]り遅[おく]れる", meaning: "to miss a train", meaningPt: "perder o trem" },
      { term: "気[き]がつく", meaning: "to notice", meaningPt: "perceber" },
    ],
  },
  "mnn-30": {
    sceneTitle: "Getting ready before an early weekend trip",
    sceneTitlePt: "Se preparando antes de uma viagem cedo no fim de semana",
    beats: [
      "This Saturday you are taking an early train to visit a friend in another city.",
      "Tonight you want to buy the train ticket, pack your bag, and check the weather.",
      "You also promised to bring a small gift from a bakery near your station.",
      "Tell your friend what you already prepared in advance and what is still left to do.",
    ],
    beatsPt: [
      "Neste sábado você vai pegar um trem bem cedo para visitar um amigo em outra cidade.",
      "Hoje à noite você quer comprar a passagem, arrumar a mala e ver a previsão do tempo.",
      "Você também prometeu levar um docinho de uma padaria perto da sua estação.",
      "Conte para o seu amigo o que você já deixou pronto com antecedência e o que ainda falta fazer.",
    ],
    usefulWords: [
      { term: "切符[きっぷ]", meaning: "train ticket", meaningPt: "passagem de trem" },
      { term: "準備[じゅんび]する", meaning: "to prepare", meaningPt: "preparar" },
      { term: "天気予報[てんきよほう]", meaning: "weather forecast", meaningPt: "previsão do tempo" },
      { term: "お土産[みやげ]", meaning: "small gift, souvenir", meaningPt: "lembrancinha" },
    ],
  },
  "mnn-31": {
    sceneTitle: "Planning a quiet three-day weekend",
    sceneTitlePt: "Planejando um feriado tranquilo de três dias",
    beats: [
      "Next week you finally have three free days in a row with no work.",
      "You are thinking of taking a day trip by train to see the sea or walk in a big park.",
      "On Sunday you plan to sleep in, cook something nice at home, and read a book.",
      "Tell your friend what you are planning to do and ask what they think of the idea.",
    ],
    beatsPt: [
      "Na semana que vem você finalmente vai ter três dias seguidos de folga.",
      "Você está pensando em fazer um bate-volta de trem para ver o mar ou caminhar em um parque grande.",
      "No domingo você pretende dormir até mais tarde, cozinhar algo gostoso em casa e ler um livro.",
      "Conte para o seu amigo o que você está planejando fazer e pergunte o que ele acha da ideia.",
    ],
    usefulWords: [
      { term: "連休[れんきゅう]", meaning: "long weekend", meaningPt: "feriado prolongado" },
      { term: "予定[よてい]", meaning: "plan, schedule", meaningPt: "plano" },
      { term: "ゆっくり休[やす]む", meaning: "to rest calmly", meaningPt: "descansar com calma" },
      { term: "海[うみ]", meaning: "the sea", meaningPt: "o mar" },
    ],
  },
  "mnn-32": {
    sceneTitle: "Helping a friend who is exhausted",
    sceneTitlePt: "Ajudando um amigo que está exausto",
    beats: [
      "Your friend worked late every night this week and barely slept.",
      "Today they look pale, keep yawning, and say they still want to drink coffee and keep working.",
      "They might catch a cold if they do not rest this weekend.",
      "Give them gentle advice on what they should do tonight and what they should avoid.",
    ],
    beatsPt: [
      "Seu amigo trabalhou até tarde todas as noites esta semana e quase não dormiu.",
      "Hoje ele parece cansado, não para de bocejar e diz que ainda quer tomar café e continuar trabalhando.",
      "Talvez ele fique resfriado se não descansar neste fim de semana.",
      "Dê conselhos carinhosos sobre o que ele deveria fazer hoje à noite e o que deveria evitar.",
    ],
    usefulWords: [
      { term: "残業[ざんぎょう]", meaning: "overtime work", meaningPt: "hora extra" },
      { term: "風邪[かぜ]をひく", meaning: "to catch a cold", meaningPt: "pegar um resfriado" },
      { term: "無理[むり]をする", meaning: "to push too hard", meaningPt: "forçar demais" },
      { term: "早[はや]く寝[ね]る", meaning: "to go to bed early", meaningPt: "dormir cedo" },
    ],
  },
  "mnn-33": {
    sceneTitle: "Helping a visitor at the station",
    sceneTitlePt: "Ajudando um visitante na estação",
    beats: [
      "You are walking through a busy train station with a friend who is visiting for the first time.",
      "They point at a sign near the stairs and ask what it means.",
      "Then your coworker calls to say they will be 15 minutes late and asks you to pass the message on.",
      "Explain the sign to your friend and relay the message about the meeting time.",
    ],
    beatsPt: [
      "Você está andando por uma estação movimentada com um amigo que está visitando pela primeira vez.",
      "Ele aponta para uma placa perto da escada e pergunta o que ela significa.",
      "Depois, um colega liga dizendo que vai se atrasar 15 minutos e pede para você passar o recado.",
      "Explique a placa para o seu amigo e repasse o recado sobre o novo horário do encontro.",
    ],
    usefulWords: [
      { term: "意味[いみ]", meaning: "meaning", meaningPt: "significado" },
      { term: "看板[かんばん]", meaning: "sign, signboard", meaningPt: "placa" },
      { term: "遅[おく]れる", meaning: "to be late", meaningPt: "atrasar-se" },
      { term: "伝[つた]える", meaning: "to pass on a message", meaningPt: "passar o recado" },
    ],
  },
  "mnn-35": {
    sceneTitle: "If you had one completely free month",
    sceneTitlePt: "Se você tivesse um mês inteiro livre",
    beats: [
      "Imagine you suddenly got one full month off work with no responsibilities.",
      "If the weather is warm, you could travel around by train and try local food in different towns.",
      "If you stay in your city, you could finally wake up early, exercise, and study every morning.",
      "Tell your friend what you would do if you had that month and how you would decide.",
    ],
    beatsPt: [
      "Imagine que você ganhou de repente um mês inteiro de folga, sem nenhuma obrigação.",
      "Se o tempo estiver bom, você pode viajar de trem e provar comidas locais em várias cidades.",
      "Se ficar na sua cidade, você pode finalmente acordar cedo, se exercitar e estudar todas as manhãs.",
      "Conte para o seu amigo o que você faria se tivesse esse mês livre e como decidiria.",
    ],
    usefulWords: [
      { term: "休[やす]み", meaning: "time off, vacation", meaningPt: "folga, férias" },
      { term: "旅行[りょこう]する", meaning: "to travel", meaningPt: "viajar" },
      { term: "運動[うんどう]する", meaning: "to exercise", meaningPt: "fazer exercício" },
      { term: "決[き]める", meaning: "to decide", meaningPt: "decidir" },
    ],
  },
  "mnn-36": {
    sceneTitle: "Small daily habits that started to stick",
    sceneTitlePt: "Pequenos hábitos diários que começaram a pegar",
    beats: [
      "Three months ago you decided to stop looking at your phone right before bed.",
      "You also try to walk for 20 minutes after lunch and drink more water every day.",
      "At first it felt hard, but lately you can wake up earlier and read much faster than before.",
      "Tell your friend what habits you try to keep up and what has gotten easier recently.",
    ],
    beatsPt: [
      "Três meses atrás você decidiu parar de olhar o celular logo antes de dormir.",
      "Você também tenta caminhar 20 minutos depois do almoço e beber mais água todos os dias.",
      "No começo parecia difícil, mas ultimamente você consegue acordar mais cedo e ler bem mais rápido do que antes.",
      "Conte para o seu amigo quais hábitos você procura manter e o que ficou mais fácil nos últimos tempos.",
    ],
    usefulWords: [
      { term: "習慣[しゅうかん]", meaning: "habit", meaningPt: "hábito" },
      { term: "続[つづ]ける", meaning: "to keep up, continue", meaningPt: "manter, continuar" },
      { term: "散歩[さんぽ]する", meaning: "to take a walk", meaningPt: "fazer uma caminhada" },
      { term: "最近[さいきん]", meaning: "lately, recently", meaningPt: "ultimamente" },
    ],
  },
  "mnn-37": {
    sceneTitle: "A crowded day full of little surprises",
    sceneTitlePt: "Um dia cheio de pequenos imprevistos",
    beats: [
      "On your way home on a crowded train, someone stepped on your foot and spilled water near your seat.",
      "When you walked out of the station, you got caught in a sudden rain shower without a coat.",
      "At home, you found out your cat had knocked a book off the desk while you were out.",
      "Tell your friend the story of your chaotic afternoon and how you laughed it off.",
    ],
    beatsPt: [
      "Na volta para casa em um trem lotado, alguém pisou no seu pé e derrubou água perto do seu lugar.",
      "Quando você saiu da estação, pegou uma chuva repentina sem casaco.",
      "Em casa, descobriu que seu gato tinha derrubado um livro da mesa enquanto você estava fora.",
      "Conte para o seu amigo essa tarde caótica e como você acabou rindo da situação.",
    ],
    usefulWords: [
      { term: "踏[ふ]む", meaning: "to step on", meaningPt: "pisar em" },
      { term: "雨[あめ]に降[ふ]られる", meaning: "to get caught in rain", meaningPt: "pegar chuva" },
      { term: "こぼす", meaning: "to spill", meaningPt: "derrubar líquido" },
      { term: "笑[わら]う", meaning: "to laugh", meaningPt: "rir" },
    ],
  },

  // --- French (Défi) ---
  "defi-3-1": {
    sceneTitle: "A weekend that went completely off plan",
    sceneTitlePt: "Um fim de semana que saiu totalmente do planejado",
    beats: [
      "Last Saturday you planned a quiet afternoon at a café near your neighborhood.",
      "Before leaving, you had checked the weather and thought it would stay sunny all day.",
      "Halfway there, it started pouring rain and you realized you had left your wallet on the kitchen table.",
      "Tell your friend how you handled it and how the rest of the evening turned out.",
    ],
    beatsPt: [
      "No sábado passado você planejou uma tarde tranquila em um café perto da sua casa.",
      "Antes de sair, você tinha visto a previsão do tempo e achou que ia fazer sol o dia todo.",
      "No meio do caminho, começou a chover forte e você percebeu que tinha deixado a carteira na mesa da cozinha.",
      "Conte para o seu amigo como você resolveu isso e como terminou o resto da noite.",
    ],
    usefulWords: [
      { term: "la météo", meaning: "the weather forecast", meaningPt: "a previsão do tempo" },
      { term: "le portefeuille", meaning: "wallet", meaningPt: "carteira" },
      { term: "se rendre compte", meaning: "to realize", meaningPt: "perceber" },
      { term: "en chemin", meaning: "on the way", meaningPt: "no caminho" },
    ],
  },
  "defi-3-2": {
    sceneTitle: "Choosing a place for a group dinner",
    sceneTitlePt: "Escolhendo um lugar para um jantar em grupo",
    beats: [
      "You and three friends want to have dinner together this Friday night.",
      "One friend wants a quiet restaurant close to the subway, and another does not eat meat.",
      "You doubt everyone will agree easily, so you want to suggest two simple options.",
      "Explain what you want the evening to feel like and why you recommend your favorite spot.",
    ],
    beatsPt: [
      "Você e três amigos querem jantar juntos nesta sexta-feira à noite.",
      "Um amigo quer um restaurante tranquilo perto do metrô, e outro não come carne.",
      "Você duvida que todos concordem rápido, então quer sugerir duas opções simples.",
      "Explique como você gostaria que a noite fosse e por que recomenda o seu lugar favorito.",
    ],
    usefulWords: [
      { term: "proposer", meaning: "to suggest", meaningPt: "sugerir" },
      { term: "être d'accord", meaning: "to agree", meaningPt: "concordar" },
      { term: "calme", meaning: "quiet, calm", meaningPt: "tranquilo" },
      { term: "la viande", meaning: "meat", meaningPt: "carne" },
    ],
  },
  "defi-3-3": {
    sceneTitle: "If you could spend a year in another city",
    sceneTitlePt: "Se você pudesse passar um ano em outra cidade",
    beats: [
      "Imagine you could live in any French-speaking city for one year while keeping your current job.",
      "You also had every Friday completely free to walk around, visit museums, or sit in cafés.",
      "If you could only bring one suitcase, you would have to leave a lot of things behind.",
      "Tell your friend which city you would pick and what your weekly routine would look like.",
    ],
    beatsPt: [
      "Imagine que você pudesse morar em qualquer cidade francófona por um ano mantendo seu trabalho atual.",
      "Você também teria todas as sextas-feiras livres para caminhar, visitar museus ou ficar em cafés.",
      "Se só pudesse levar uma mala, teria que deixar muita coisa para trás.",
      "Conte para o seu amigo qual cidade você escolheria e como seria sua rotina semanal.",
    ],
    usefulWords: [
      { term: "une valise", meaning: "suitcase", meaningPt: "mala" },
      { term: "se promener", meaning: "to walk around", meaningPt: "passear" },
      { term: "le quotidien", meaning: "daily routine", meaningPt: "o dia a dia" },
      { term: "garder", meaning: "to keep", meaningPt: "manter, guardar" },
    ],
  },
  "defi-3-4": {
    sceneTitle: "How you stay focused while learning",
    sceneTitlePt: "Como você mantém o foco enquanto estuda",
    beats: [
      "Lately you have been trying to study languages every day without feeling tired.",
      "You like listening to short videos while cooking dinner or walking to the store.",
      "Last month you noticed you remembered far more words when you reviewed them right before sleeping.",
      "Tell your friend what study habits work best for you and what surprised you.",
    ],
    beatsPt: [
      "Ultimamente você tem tentado estudar idiomas todos os dias sem ficar cansado.",
      "Você gosta de ouvir vídeos curtos enquanto faz o jantar ou caminha até o mercado.",
      "No mês passado você percebeu que lembrava muito mais palavras quando revisava logo antes de dormir.",
      "Conte para o seu amigo quais hábitos de estudo funcionam melhor para você e o que te surpreendeu.",
    ],
    usefulWords: [
      { term: "réviser", meaning: "to review", meaningPt: "revisar" },
      { term: "retenir", meaning: "to remember, retain", meaningPt: "guardar na memória" },
      { term: "une habitude", meaning: "habit", meaningPt: "hábito" },
      { term: "en cuisinant", meaning: "while cooking", meaningPt: "enquanto cozinha" },
    ],
  },
  "defi-3-5": {
    sceneTitle: "Taking a weekend break from screens",
    sceneTitlePt: "Dando uma pausa nas telas no fim de semana",
    beats: [
      "Even though you love your phone and computer, you decided to turn off notifications for one whole Sunday.",
      "At first you kept reaching for your pocket out of habit while drinking your morning coffee.",
      "Instead of scrolling, you went to a bookstore, cooked lunch from scratch, and took a long walk.",
      "Tell your friend what was hard about disconnecting and whether you would do it again.",
    ],
    beatsPt: [
      "Embora você goste muito do celular e do computador, decidiu desligar as notificações por um domingo inteiro.",
      "No começo você continuava pegando o celular por hábito enquanto tomava o café da manhã.",
      "Em vez de ficar nas redes, você foi a uma livraria, cozinhou o almoço do zero e fez uma caminhada longa.",
      "Conte para o seu amigo o que foi difícil ao desconectar e se você faria isso de novo.",
    ],
    usefulWords: [
      { term: "les écrans", meaning: "screens", meaningPt: "as telas" },
      { term: "éteindre", meaning: "to turn off", meaningPt: "desligar" },
      { term: "par habitude", meaning: "out of habit", meaningPt: "por hábito" },
      { term: "se déconnecter", meaning: "to disconnect", meaningPt: "desconectar-se" },
    ],
  },
  "defi-3-6": {
    sceneTitle: "Discovering a neighborhood weekend market",
    sceneTitlePt: "Descobrindo uma feira de fim de semana no bairro",
    beats: [
      "On Sunday morning you visited a small local market that a neighbor had told you about.",
      "The bread, cheese, and jam were all made by small shops in the area.",
      "A baker told you he wakes up at four in the morning every day to prepare everything fresh.",
      "Tell your friend what you bought there and what the shopkeepers told you.",
    ],
    beatsPt: [
      "No domingo de manhã você visitou uma feirinha local que um vizinho tinha te recomendado.",
      "O pão, o queijo e a geleia eram todos feitos por pequenos produtores da região.",
      "Um padeiro te contou que acorda às quatro da manhã todos os dias para preparar tudo fresquinho.",
      "Conte para o seu amigo o que você comprou lá e o que os vendedores te contaram.",
    ],
    usefulWords: [
      { term: "le marché", meaning: "open-air market", meaningPt: "a feira, o mercado" },
      { term: "le boulanger", meaning: "baker", meaningPt: "padeiro" },
      { term: "la confiture", meaning: "jam", meaningPt: "geleia" },
      { term: "un voisin", meaning: "neighbor", meaningPt: "vizinho" },
    ],
  },
  "defi-3-9": {
    sceneTitle: "Picturing your life five years from now",
    sceneTitlePt: "Imaginando sua vida daqui a cinco anos",
    beats: [
      "Your friend asks where you see yourself five years from today.",
      "By then you hope you will have traveled to Japan and France and finished reading several novels.",
      "You also imagine having a calmer daily routine with more time for cooking, reading, and friends.",
      "Share what you think will have changed in your life and what you hope stays the same.",
    ],
    beatsPt: [
      "Seu amigo pergunta onde você se imagina daqui a cinco anos.",
      "Até lá você espera já ter viajado para o Japão e a França e terminado de ler vários romances.",
      "Você também imagina ter uma rotina mais calma, com mais tempo para cozinhar, ler e ver amigos.",
      "Conte o que você acha que já terá mudado na sua vida e o que espera que continue igual.",
    ],
    usefulWords: [
      { term: "d'ici cinq ans", meaning: "five years from now", meaningPt: "daqui a cinco anos" },
      { term: "un roman", meaning: "novel", meaningPt: "romance, livro" },
      { term: "changer", meaning: "to change", meaningPt: "mudar" },
      { term: "rester pareil", meaning: "to stay the same", meaningPt: "continuar igual" },
    ],
  },
};

const FALLBACK_STORY_ARCS: Record<Language, ChatStoryArc[]> = {
  JP: [
    {
      sceneTitle: "A cozy Sunday at a neighborhood café",
      sceneTitlePt: "Um domingo aconchegante em um café do bairro",
      beats: [
        "On Sunday afternoon it was raining lightly, so you walked into a quiet café near your house.",
        "You ordered a hot drink and a slice of cake and sat by the window with a book.",
        "After an hour, you realized you had been reading so happily that you lost track of time.",
        "Tell your friend about that afternoon and what makes a café feel comfortable to you.",
      ],
      beatsPt: [
        "No domingo à tarde estava garoando, então você entrou em um café tranquilo perto de casa.",
        "Você pediu uma bebida quente e um pedaço de bolo e sentou perto da janela com um livro.",
        "Depois de uma hora, percebeu que estava lendo tão bem que perdeu a noção do tempo.",
        "Conte para o seu amigo como foi essa tarde e o que faz um café ser agradável para você.",
      ],
      usefulWords: [
        { term: "喫茶店[きっさてん]", meaning: "café, coffee shop", meaningPt: "cafeteria" },
        { term: "注文[ちゅうもん]する", meaning: "to order", meaningPt: "fazer pedido" },
        { term: "窓[まど]の近[ちか]く", meaning: "near the window", meaningPt: "perto da janela" },
        { term: "時間[じかん]を忘[わす]れる", meaning: "to lose track of time", meaningPt: "perder a noção do tempo" },
      ],
    },
    {
      sceneTitle: "Cooking dinner for a visiting friend",
      sceneTitlePt: "Cozinhando o jantar para um amigo que veio visitar",
      beats: [
        "Tonight a close friend is coming over to your apartment for dinner at seven.",
        "On your way home from work, you stopped at the supermarket to buy fresh vegetables and fruit.",
        "When you opened the fridge, you noticed you were missing one important ingredient.",
        "Tell your friend what you decided to cook instead and how the evening went.",
      ],
      beatsPt: [
        "Hoje à noite um amigo próximo vai jantar na sua casa às sete.",
        "Na volta do trabalho, você passou no supermercado para comprar legumes frescos e frutas.",
        "Quando abriu a geladeira, viu que estava faltando um ingrediente importante.",
        "Conte para o seu amigo o que você decidiu cozinhar no lugar e como foi a noite.",
      ],
      usefulWords: [
        { term: "冷蔵庫[れいぞうこ]", meaning: "fridge", meaningPt: "geladeira" },
        { term: "材料[ざいりょう]", meaning: "ingredient", meaningPt: "ingrediente" },
        { term: "足[た]りない", meaning: "to be missing, not enough", meaningPt: "faltar" },
        { term: "代[か]わりに", meaning: "instead", meaningPt: "no lugar, em vez disso" },
      ],
    },
    {
      sceneTitle: "Finding a great book or show by chance",
      sceneTitlePt: "Descobrindo um ótimo livro ou série por acaso",
      beats: [
        "Last weekend you did not have any plans, so you walked into a bookstore near the station.",
        "You picked up a story you had never heard of just because the cover looked nice.",
        "You started reading it on the train home and could not stop until late at night.",
        "Tell your friend what the story was about and why you liked it so much.",
      ],
      beatsPt: [
        "No fim de semana passado você estava sem planos e entrou em uma livraria perto da estação.",
        "Você pegou uma história que nunca tinha ouvido falar só porque a capa era bonita.",
        "Começou a ler no trem de volta para casa e não conseguiu parar até tarde da noite.",
        "Conte para o seu amigo sobre o que era a história e por que você gostou tanto.",
      ],
      usefulWords: [
        { term: "本屋[ほんや]", meaning: "bookstore", meaningPt: "livraria" },
        { term: "表紙[ひょうし]", meaning: "book cover", meaningPt: "capa de livro" },
        { term: "物語[ものがたり]", meaning: "story", meaningPt: "história" },
        { term: "止[と]まらない", meaning: "cannot stop", meaningPt: "não conseguir parar" },
      ],
    },
    {
      sceneTitle: "A small walk that turned into a mini adventure",
      sceneTitlePt: "Uma caminhada curta que virou uma pequena aventura",
      beats: [
        "After lunch you went out for a quick 15-minute walk to get some fresh air.",
        "You turned down a quiet street you had never noticed before and found a small park and a bakery.",
        "You bought warm bread, sat on a bench watching a cat sleep in the sun, and stayed for an hour.",
        "Tell your friend what you found and why you want to go back next weekend.",
      ],
      beatsPt: [
        "Depois do almoço você saiu para uma caminhada rápida de 15 minutos para tomar um ar.",
        "Você entrou em uma rua calma que nunca tinha notado antes e encontrou um parquinho e uma padaria.",
        "Comprou pão quentinho, sentou em um banco vendo um gato dormir no sol e ficou lá por uma hora.",
        "Conte para o seu amigo o que você descobriu e por que quer voltar no próximo fim de semana.",
      ],
      usefulWords: [
        { term: "散歩[さんぽ]", meaning: "a walk", meaningPt: "caminhada" },
        { term: "パン屋[や]", meaning: "bakery", meaningPt: "padaria" },
        { term: "見[み]つける", meaning: "to find", meaningPt: "encontrar" },
        { term: "ベンチ", meaning: "bench", meaningPt: "banco de praça" },
      ],
    },
  ],
  FR: [
    {
      sceneTitle: "A rainy afternoon at a quiet bookstore",
      sceneTitlePt: "Uma tarde chuvosa em uma livraria tranquila",
      beats: [
        "Yesterday afternoon you were walking home when a sudden rain shower started.",
        "You ducked into a small bookstore you usually pass without stopping.",
        "Inside, the owner recommended a short novel, and you ended up chatting for twenty minutes.",
        "Tell your friend about the book you bought and how the afternoon brightened up.",
      ],
      beatsPt: [
        "Ontem à tarde você estava voltando para casa a pé quando começou uma chuva repentina.",
        "Você entrou em uma livraria pequena pela qual costuma passar sem parar.",
        "Lá dentro, o dono recomendou um romance curto e vocês acabaram conversando por vinte minutos.",
        "Conte para o seu amigo sobre o livro que você comprou e como a tarde ficou bem melhor.",
      ],
      usefulWords: [
        { term: "une librairie", meaning: "bookstore", meaningPt: "livraria" },
        { term: "une averse", meaning: "sudden rain shower", meaningPt: "chuva repentina" },
        { term: "conseiller", meaning: "to recommend", meaningPt: "recomendar" },
        { term: "bavarder", meaning: "to chat", meaningPt: "conversar" },
      ],
    },
    {
      sceneTitle: "Hosting a simple dinner at home",
      sceneTitlePt: "Recebendo amigos para um jantar simples em casa",
      beats: [
        "You invited two friends over on Saturday night for a relaxed homemade dinner.",
        "In the afternoon you went to the market for fresh bread, cheese, and seasonal fruit.",
        "Right before they arrived, you realized the dessert needed twenty more minutes in the oven.",
        "Tell your friend how you handled the timing and what you all talked about at the table.",
      ],
      beatsPt: [
        "Você convidou dois amigos no sábado à noite para um jantar caseiro bem tranquilo.",
        "À tarde você foi ao mercado comprar pão fresco, queijo e frutas da estação.",
        "Logo antes de eles chegarem, você viu que a sobremesa precisava de mais vinte minutos no forno.",
        "Conte para o seu amigo como você lidou com o tempo e sobre o que vocês conversaram à mesa.",
      ],
      usefulWords: [
        { term: "inviter", meaning: "to invite", meaningPt: "convidar" },
        { term: "le four", meaning: "oven", meaningPt: "forno" },
        { term: "le dessert", meaning: "dessert", meaningPt: "sobremesa" },
        { term: "à table", meaning: "at the table", meaningPt: "à mesa" },
      ],
    },
    {
      sceneTitle: "A day trip by train to a nearby town",
      sceneTitlePt: "Um bate-volta de trem para uma cidade vizinha",
      beats: [
        "Last Sunday you woke up early and took a morning train to a small town an hour away.",
        "You had no strict schedule, so you just walked through the old streets and stopped at a café.",
        "On the way back, the evening train was delayed by thirty minutes, so you read on the platform.",
        "Tell your friend what you enjoyed most about the day and whether you would go back.",
      ],
      beatsPt: [
        "No domingo passado você acordou cedo e pegou um trem pela manhã para uma cidadezinha a uma hora dali.",
        "Você não tinha roteiro fixo, então só caminhou pelas ruas antigas e parou em um café.",
        "Na volta, o trem da noite atrasou trinta minutos, então você ficou lendo na plataforma.",
        "Conte para o seu amigo o que você mais gostou no passeio e se voltaria lá.",
      ],
      usefulWords: [
        { term: "en retard", meaning: "delayed, late", meaningPt: "atrasado" },
        { term: "le quai", meaning: "train platform", meaningPt: "a plataforma" },
        { term: "flâner", meaning: "to stroll calmly", meaningPt: "passear sem pressa" },
        { term: "y retourner", meaning: "to go back there", meaningPt: "voltar lá" },
      ],
    },
    {
      sceneTitle: "Trying a new morning routine for a week",
      sceneTitlePt: "Testando uma nova rotina matinal por uma semana",
      beats: [
        "This week you decided to wake up thirty minutes earlier than usual.",
        "Instead of rushing out the door, you made breakfast, opened the window, and drank tea calmly.",
        "By Thursday you felt less stressed at work, even though getting out of bed was hard on Monday.",
        "Tell your friend how the experiment went and which part you want to keep.",
      ],
      beatsPt: [
        "Nesta semana você decidiu acordar trinta minutos mais cedo do que o normal.",
        "Em vez de sair correndo, você preparou o café da manhã, abriu a janela e tomou chá com calma.",
        "Na quinta-feira você já se sentia menos estressado no trabalho, mesmo tendo sido difícil levantar na segunda.",
        "Conte para o seu amigo como foi a experiência e qual parte você quer manter.",
      ],
      usefulWords: [
        { term: "se lever plus tôt", meaning: "to get up earlier", meaningPt: "levantar mais cedo" },
        { term: "se dépêcher", meaning: "to rush", meaningPt: "correr, apressar-se" },
        { term: "le petit-déjeuner", meaning: "breakfast", meaningPt: "café da manhã" },
        { term: "moins stressé", meaning: "less stressed", meaningPt: "menos estressado" },
      ],
    },
  ],
};

function stableHash(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/**
 * Resolve a rich 4-beat everyday-vocabulary story arc for any Voice Chat prompt.
 * Matches specific unlocked unitIds first, falling back deterministically to the
 * language's everyday story pool so every prompt has a concrete plot to continue.
 */
export function resolveChatStoryArc(params: {
  language: Language;
  unitIds?: string[];
  seedKey: string;
}): ChatStoryArc {
  const { language, unitIds, seedKey } = params;
  if (unitIds) {
    for (const uid of unitIds) {
      const exact = UNIT_STORY_ARCS[uid];
      if (exact) return exact;
    }
  }
  const pool = FALLBACK_STORY_ARCS[language];
  return pool[stableHash(seedKey) % pool.length];
}
