import type { LessonRecapPtOverlay } from "../types";

export const PT_MNN_RECAP_OVERLAYS: Record<string, LessonRecapPtOverlay> = {
  "mnn-1": {
    overview:
      "Primeiras apresentações em japonês: afirmar e negar identidade com です, fazer perguntas com か e ligar pessoas, instituições e idades com も e の.",
    grammarPoints: [
      {
        summary:
          "Declara identidade, profissão ou nacionalidade (“N1 é N2”). Para negar, use じゃありません (ou ではありません, mais formal); para transformar em pergunta de sim/não, basta acrescentar か no final.",
        exampleTranslations: [
          "Eu sou estudante. Não sou funcionário de empresa.",
          "O Sr. Santos é brasileiro? — Sim, é.",
        ],
      },
      {
        summary:
          "も substitui は quando a mesma informação vale para outra pessoa (“também”). の liga uma empresa, escola ou grupo ao substantivo; para perguntar a idade com educação, use おいくつですか.",
        exampleTranslations: [
          "O Sr. Miller também é funcionário da IMC.",
          "A Teresa tem 9 anos.",
        ],
      },
    ],
  },
  "mnn-2": {
    overview:
      "Demonstrativos para apontar objetos conforme a distância (これ・それ・あれ e この・その・あの), perguntas de escolha e usos de posse ou tema com の.",
    grammarPoints: [
      {
        summary:
          "Indica objetos pela distância: こ (perto de quem fala), そ (perto de quem ouve) e あ (longe de ambos). これ・それ・あれ funcionam sozinhos; この・その・あの vêm sempre ligados a um substantivo.",
        exampleTranslations: [
          "Isto é um dicionário. Este livro é meu.",
          "O que é isso? — Isto é uma caneta esferográfica.",
        ],
      },
      {
        summary:
          "Apresenta duas alternativas sem esperar はい ou いいえ na resposta. Use の para indicar posse (わたしの傘, meu guarda-chuva) ou o assunto de algo (日本語の本, livro de japonês).",
        exampleTranslations: [
          "Isto é um “1” ou um “7”? — É um “7”.",
          "Isso é uma revista sobre câmeras.",
        ],
      },
    ],
  },
  "mnn-3": {
    overview:
      "Localização de lugares e direções por distância (ここ・そこ・あそこ e a série polida こちら), além de perguntar origem e preço de produtos.",
    grammarPoints: [
      {
        summary:
          "Indica lugares conforme a proximidade. こちら・そちら・あちら são as formas polidas para se referir a locais, direções, empresas ou países.",
        exampleTranslations: [
          "O banheiro fica logo ali. O elevador é por aqui.",
          "De que país você é? — Da França.",
        ],
      },
      {
        summary:
          "Pergunta a origem ou marca de um produto com どこの〜 e o preço com いくらですか.",
        exampleTranslations: [
          "De onde é este vinho? Quanto custa?",
          "É vinho francês. Custa 2.800 ienes.",
        ],
      },
    ],
  },
  "mnn-4": {
    overview:
      "Horários, dias da semana, intervalos com から〜まで e as quatro conjugações polidas básicas do verbo (presente/futuro e passado, afirmativo e negativo).",
    grammarPoints: [
      {
        summary:
          "Use に depois de horários exatos ou dias da semana (nunca depois de 今, 今日, 毎日 ou 明日). Marque o início e o término de um período com から e まで.",
        exampleTranslations: [
          "Acordo às 7 horas todas as manhãs. O intervalo de almoço é das 12h às 13h.",
        ],
      },
      {
        summary:
          "Os quatro tempos verbais no registro polido: presente/futuro afirmativo e negativo, e passado afirmativo e negativo.",
        formation:
          "Troque a terminação após o radical de V-ます (ex.: 起きます → radical 起き-): Presente/Futuro (+ / −): 起きます · 起きません | Passado (+ / −): 起きました · 起きませんでした.",
        exampleTranslations: [
          "Estudei ontem. Anteontem não estudei.",
        ],
      },
    ],
  },
  "mnn-5": {
    overview:
      "Verbos de deslocamento (行きます・来ます・帰ります) com destino em へ, meio de transporte em で e companhia em と.",
    grammarPoints: [
      {
        summary:
          "Marca o destino do deslocamento com へ (pronunciado “e”). Para dizer “a lugar nenhum”, combine どこへも com verbo negativo.",
        exampleTranslations: [
          "No domingo vou para Quioto. Ontem não fui a lugar nenhum.",
        ],
      },
      {
        summary:
          "Use で para o meio de transporte (歩いて, “a pé”, não leva で) e と para quem acompanha você (一人で, “sozinho”, não leva と).",
        exampleTranslations: [
          "Fui para Tóquio de shinkansen com um amigo. Volto a pé até a estação.",
        ],
      },
    ],
  },
  "mnn-6": {
    overview:
      "Ações do dia a dia com objeto direto (を) e local da ação (で), além de convites gentis com V-ませんか e propostas com V-ましょう.",
    grammarPoints: [
      {
        summary:
          "を marca o objeto direto que recebe a ação; で marca o lugar onde a ação acontece ativamente.",
        exampleTranslations: [
          "Tomo café na cafeteria da estação.",
          "Ontem estudei japonês na biblioteca.",
        ],
      },
      {
        summary:
          "Use V-ませんか para fazer um convite delicado e V-ましょう para aceitar ou sugerir fazer algo juntos.",
        exampleTranslations: [
          "Vamos almoçar juntos? — Claro, vamos sim!",
        ],
      },
    ],
  },
  "mnn-7": {
    overview:
      "Instrumentos e idiomas com で, verbos de dar e receber (あげます・もらいます) e perguntas sobre ações já concluídas com もう.",
    grammarPoints: [
      {
        summary:
          "Indica o instrumento, utensílio ou idioma usado para realizar uma ação.",
        exampleTranslations: [
          "Eu como com hashi. Escrevo cartas em japonês.",
          "Como se diz “arigatō” em inglês?",
        ],
      },
      {
        summary:
          "Pessoa に marca quem recebe (com あげます) ou de quem você recebeu (com もらいます; から também funciona, sobretudo para instituições). もう + passado pergunta “já…?” (resposta negativa: まだです).",
        exampleTranslations: [
          "Dei flores para a minha mãe. Ganhei um livro de um amigo.",
          "Você já almoçou? — Não, ainda não.",
        ],
      },
    ],
  },
  "mnn-8": {
    overview:
      "Os dois grupos de adjetivos em japonês (い-adj e な-adj), suas formas negativas no presente e perguntas de impressão (どうですか e どんな N).",
    grammarPoints: [
      {
        summary:
          "Adjetivos em い mantêm o い antes de substantivos (高い山) e negam com 〜くないです. Adjetivos em な levam な antes de substantivos (静かな町) e negam com 〜じゃありません.",
        formation:
          "Negativo de い-adj: 高い → 高くないです · いい → よくないです (usa o radical よ-) | Negativo de な-adj: きれい → きれいじゃありません (termina em い, mas é な-adj!).",
        exampleTranslations: [
          "Esta cidade é muito tranquila. Aqui não é muito movimentado.",
        ],
      },
      {
        summary:
          "Use どうですか para pedir uma impressão geral (“como é…?”) e どんな + substantivo para perguntar que tipo de coisa ou lugar algo é.",
        exampleTranslations: [
          "Como é a vida no Japão? — É muito gostosa.",
          "Que tipo de cidade é Nara? — É uma cidade antiga e tranquila.",
        ],
      },
    ],
  },
  "mnn-9": {
    overview:
      "Expressar gostos, habilidades, compreensão e posse usando a partícula が, graduar com advérbios e ligar causa e consequência com から.",
    grammarPoints: [
      {
        summary:
          "Posse, compreensão, preferências e habilidades pedem が (e não を) no objeto. Combine com advérbios de grau: よく, だいたい, 少し, あまり (+ negativo) e 全然 (+ negativo).",
        exampleTranslations: [
          "Eu gosto de cozinhar. Entendo bem hiragana.",
          "Não tenho tempo nenhum.",
        ],
      },
      {
        summary:
          "Liga um motivo (“porque / como”) ao resultado ou conclusão. Para responder a どうしてですか, use 〜からです.",
        exampleTranslations: [
          "Como não tenho tempo, não leio jornal.",
        ],
      },
    ],
  },
  "mnn-10": {
    overview:
      "Existência e localização com あります (objetos) e います (seres animados), substantivos de posição e listas abertas com や〜など.",
    grammarPoints: [
      {
        summary:
          "Indica o que há em um lugar (あります para objetos inanimados e plantas; います para pessoas e animais). Para dizer onde está algo já conhecido, use N は Lugar に あります/います.",
        exampleTranslations: [
          "Há um livro em cima da mesa. Há crianças no parque.",
          "A loja de conveniência fica em frente à estação.",
        ],
      },
      {
        summary:
          "Ligue os substantivos de posição com の (テーブルの下に, embaixo da mesa). Use や〜など para listar exemplos sem fechar a lista (“coisas como A e B”).",
        exampleTranslations: [
          "Dentro da bolsa há coisas como carteira e chaves.",
        ],
      },
    ],
  },
  "mnn-11": {
    overview:
      "Contadores essenciais (〜つ・〜人・〜台・〜枚), duração de ações, exclusividade com だけ e frequência dentro de um período.",
    grammarPoints: [
      {
        summary:
          "Coloque o contador diretamente antes do verbo, sem partícula depois dele. Use だけ (“só / apenas”) com verbos na afirmativa.",
        exampleTranslations: [
          "Comprei três maçãs. Estudei japonês por dois anos.",
          "Minha folga é só aos domingos.",
        ],
      },
      {
        summary:
          "Indica com que frequência uma ação se repete dentro de um intervalo usando Período に Número + 回.",
        exampleTranslations: [
          "Vou à academia duas vezes por semana. Vejo filmes três vezes por mês.",
        ],
      },
    ],
  },
  "mnn-12": {
    overview:
      "Passado dos adjetivos e substantivos no registro polido, além de comparações (より・のほうが) e superlativo com いちばん.",
    grammarPoints: [
      {
        summary:
          "Adjetivos em い trocam o い final por かったです (negativo: 〜くなかったです). Adjetivos em な e substantivos usam でした e じゃありませんでした.",
        formation:
          "Passado de い-adj (+ / −): 高い → 高かったです · 高くなかったです | いい (irregular): よかったです · よくなかったです | Passado de な-adj / N (+ / −): 静かでした · 静かじゃありませんでした.",
        exampleTranslations: [
          "O filme de ontem foi bem interessante. Estava tranquilo por causa da chuva.",
        ],
      },
      {
        summary:
          "Compare dois elementos com A は B より Adj, pergunte entre duas opções com A と B と どちらが e indique o primeiro lugar de um grupo com いちばん.",
        exampleTranslations: [
          "Gosto mais do inverno do que do verão. Entre as estações, o outono é a que eu mais gosto.",
        ],
      },
    ],
  },
  "mnn-13": {
    overview:
      "Expressar desejos de posse (ほしい) e de ação (V-たい), além de indicar o objetivo de um deslocamento com に.",
    grammarPoints: [
      {
        summary:
          "Expressa o que você quer ter (ほしい) ou quer fazer (〜たい). A forma 〜たい se conjuga exatamente como um い-adj!",
        formation:
          "Retire ます e acrescente たいです (ex.: 食べます → 食べたいです): Presente (+ / −): 食べたいです · 食べたくないです | Passado (+ / −): 食べたかったです · 食べたくなかったです.",
        exampleTranslations: [
          "Quero uma câmera nova. Quero viajar para o Japão.",
        ],
        tip: "O objeto de 〜たい aceita tanto が quanto を (水が飲みたいです ou 水を飲みたいです).",
      },
      {
        summary:
          "Indica a finalidade de ir, vir ou voltar a algum lugar.",
        exampleTranslations: [
          "Vou a Quioto para visitar templos. Vou à loja de departamentos fazer compras.",
        ],
      },
    ],
  },
  "mnn-14": {
    overview:
      "Introdução à forma て (V-て): pedidos educados com 〜てください, ações em andamento com 〜ています e ofertas de ajuda com V-ましょうか.",
    grammarPoints: [
      {
        summary:
          "A forma て abre espaço para pedidos polidos (〜てください) e ações que estão acontecendo no momento (〜ています).",
        formation:
          "A partir do radical de V-ます: Grupo 1 (い・ち・り → って: 買って・待って・取って | み・び・に → んで: 飲んで・呼んで・死んで | き → いて: 書いて | ぎ → いで: 急いで | し → して: 話して) | Grupo 2 (tira ます + て: 食べて・見て) | Grupo 3 (来ます → 来て [きて] · します → して).",
        exampleTranslations: [
          "Com licença, poderia falar um pouco mais devagar, por favor?",
          "Está chovendo agora.",
        ],
        tip: "Única exceção no Grupo 1: 行きます vira 行って (nunca いいて).",
      },
      {
        summary:
          "Serve para se oferecer para fazer algo pelo interlocutor (“Quer que eu…?”).",
        exampleTranslations: [
          "Posso carregar a sua bagagem? — Desculpa o incômodo, muito obrigado!",
        ],
      },
    ],
  },
  "mnn-15": {
    overview:
      "Pedir e dar permissão (V-てもいいです), expressar proibição (V-てはいけません) e descrever estados duradouros ou ocupações com V-ています.",
    grammarPoints: [
      {
        summary:
          "Serve para pedir ou conceder permissão (“posso…?”) e enunciar regras ou proibições (“não pode / é proibido…”).",
        exampleTranslations: [
          "Posso tirar fotos aqui? — Desculpe, não é permitido.",
        ],
      },
      {
        summary:
          "Descreve estados contínuos, profissões ou situações atuais: 結婚しています (é casado), 住んでいます (mora), 知っています (sabe — atenção: o negativo é 知りません, nunca 知っていません!).",
        exampleTranslations: [
          "Moro em Osaka. Você sabe o número de telefone do Tanaka?",
        ],
      },
    ],
  },
  "mnn-16": {
    overview:
      "Encadear ações em sequência cronológica com V-て e V-てから, e conectar dois ou mais adjetivos ou substantivos na mesma frase.",
    grammarPoints: [
      {
        summary:
          "Enumera ações em ordem cronológica. 〜てから destaca bem a sequência: “depois de terminar V1, então V2”.",
        exampleTranslations: [
          "Acordo de manhã, tomo café e vou para o trabalho.",
          "Depois que o trabalho terminar, vou assistir a um filme.",
        ],
      },
      {
        summary:
          "Conecta qualidades de adjetivos ou substantivos de forma fluida dentro da mesma frase.",
        formation:
          "Forma conectiva de adjetivos e substantivos: い-adj (troca い por くて: 広い → 広くて · 安い → 安くて · いい → よくて) | な-adj / N (+ で: 静か → 静かで · きれい → きれいで · 学生 → 学生で).",
        exampleTranslations: [
          "Este quarto é amplo e bem iluminado. Quioto é uma cidade tranquila e bonita.",
        ],
        tip: "Atenção à exceção: いい vira よくて (nunca いくて).",
      },
    ],
  },
  "mnn-17": {
    overview:
      "A forma ない (V-ない) para pedidos negativos, obrigação (〜なければなりません) e dispensa (〜なくてもいいです), além de prazos com までに.",
    grammarPoints: [
      {
        summary:
          "Pede que alguém não faça algo (〜ないでください), expressa obrigação (“ter que / precisar”) ou dispensa (“não precisa fazer”).",
        formation:
          "A partir do radical de V-ます: Grupo 1 (som -i → som -a + ない: 書きます → 書かない · 飲みます → 飲まない · 買います → 買わない [い → わ!]) | Grupo 2 (tira ます + ない: 食べない・見ない) | Grupo 3 (来ます → 来ない [こない] · します → しない).",
        exampleTranslations: [
          "Não se preocupe, por favor. Amanhã tenho que acordar cedo.",
          "No sábado não preciso ir ao escritório.",
        ],
        tip: "O negativo simples de あります é apenas ない (nunca あらない).",
      },
      {
        summary:
          "までに marca o prazo limite até o qual uma ação pontual deve ser concluída (diferente de まで, que indica continuidade “até”).",
        exampleTranslations: [
          "Preciso devolver este livro até sexta-feira.",
        ],
      },
    ],
  },
  "mnn-18": {
    overview:
      "A forma de dicionário (V-辞書形) para expressar habilidades (ことができます), hobbies e ações feitas “antes de” (まえに).",
    grammarPoints: [
      {
        summary:
          "Combina a forma de dicionário com こと para transformar um verbo em substantivo e falar de capacidades ou passatempos.",
        formation:
          "A partir do radical de V-ます: Grupo 1 (som -i → som -u: 書きます → 書く · 飲みます → 飲む · 買います → 買う) | Grupo 2 (tira ます + る: 食べる・見る) | Grupo 3 (来ます → 来る [くる] · します → する).",
        exampleTranslations: [
          "Consigo falar um pouco de japonês. Meu hobby é tirar fotos.",
        ],
      },
      {
        summary:
          "Antes de まえに, o verbo fica sempre na forma de dicionário — mesmo quando a frase inteira está no passado!",
        exampleTranslations: [
          "Antes de dormir, li um livro. Vim para o Japão há três anos.",
        ],
      },
    ],
  },
  "mnn-19": {
    overview:
      "A forma た (V-た) para falar de experiências de vida (〜たことがあります) e listar exemplos de ações (〜たり〜たりします), mais mudanças de estado com なります.",
    grammarPoints: [
      {
        summary:
          "Relata experiências já vividas (〜たことがあります) e cita ações representativas entre outras (“faço coisas como A e B”).",
        formation:
          "A forma た segue exatamente as mesmas regras da forma て — basta trocar て → た e で → だ: 書いて → 書いた · 食べて → 食べた · 行って → 行った | 飲んで → 飲んだ · 急いで → 急いだ.",
        exampleTranslations: [
          "Já subi o Monte Fuji.",
          "Aos domingos costumo fazer coisas como ler e caminhar.",
        ],
      },
      {
        summary:
          "Expressa uma mudança natural de estado (“ficar mais quente / ficar silencioso / tornar-se médico”).",
        formation:
          "Forma adverbial antes de なります: い-adj (troca い por くなります: 暖かい → 暖かくなります · いい → よくなります) | な-adj / N (+ になります: 静か → 静かになります · 25歳 → 25歳になります).",
        exampleTranslations: [
          "Foi ficando mais quente aos poucos, né? Minha irmã mais nova se tornou médica.",
        ],
      },
    ],
  },
  "mnn-20": {
    overview:
      "A forma simples ou informal (普通形), essencial tanto para conversas casuais quanto para construir estruturas gramaticais mais complexas.",
    grammarPoints: [
      {
        summary:
          "Usada em conversas informais com amigos e família e também dentro de estruturas como 〜と思います, 〜と言います, 〜とき e orações que modificam substantivos.",
        formation:
          "Equivalência polido → forma simples (普通形): Verbos (ます → 辞書形 · ません → ない · ました → た · ませんでした → なかった) | い-adj (basta retirar です: 高い · 高くない · 高かった · 高くなかった) | な-adj / N (です → だ · じゃありません → じゃない · でした → だった · じゃありませんでした → じゃなかった).",
        exampleTranslations: [
          "Vai para Tóquio amanhã? — Aham, vou sim.",
        ],
      },
      {
        summary:
          "Na fala casual, omite-se か usando apenas entonação ascendente na pergunta, retira-se だ de substantivos e な-adj em perguntas, e omitem-se partículas óbvias como を, は e へ.",
        exampleTranslations: [
          "Quer tomar um café? — Quero sim, obrigado.",
          "Está livre agora? — Não, estou um pouco ocupado.",
        ],
      },
    ],
  },
  "mnn-21": {
    overview:
      "Expressar opiniões e citações indiretas (と思います・と言います), buscar concordância com でしょう？ e indicar o local de eventos com で.",
    grammarPoints: [
      {
        summary:
          "Usa a forma simples diretamente antes de と para expressar opiniões, suposições ou relatar o que outra pessoa disse.",
        exampleTranslations: [
          "Acho que vai chover amanhã.",
          "O Tanaka disse que vai tirar folga na semana que vem.",
        ],
      },
      {
        summary:
          "Busca confirmação ou concordância com でしょう？ em tom ascendente (“…não é / né?”). Usa で para marcar o local onde um evento ou festa acontece.",
        exampleTranslations: [
          "Este pão está uma delícia, né?",
          "No mês que vem vai ter um grande festival em Osaka.",
        ],
      },
    ],
  },
  "mnn-22": {
    overview:
      "Orações relativas que modificam substantivos diretamente na forma simples, incluindo expressões com 時間, 約束 e 用事.",
    grammarPoints: [
      {
        summary:
          "Coloca uma frase inteira na forma simples imediatamente antes do substantivo que ela descreve. Dentro dessa oração, o sujeito leva が (nunca は); な-adj leva な e substantivo leva の.",
        exampleTranslations: [
          "Este é o bolo que a minha mãe fez para mim.",
          "Quero morar em um lugar tranquilo.",
        ],
      },
      {
        summary:
          "Modifica substantivos abstratos como 時間 (tempo), 約束 (compromisso) e 用事 (pendência/assunto) com um verbo na forma de dicionário.",
        exampleTranslations: [
          "Não tive tempo para tomar café da manhã.",
          "Hoje tenho combinado de ver um filme com um amigo.",
        ],
      },
    ],
  },
  "mnn-23": {
    overview:
      "Cláusulas temporais com とき (contrastando forma de dicionário e forma た), consequências automáticas com と e percurso com を.",
    grammarPoints: [
      {
        summary:
          "V-辞書形 + とき indica antes ou no momento de iniciar a ação; V-た + とき indica depois de concluí-la. Com adjetivos e substantivos: な-adj + なとき e N + のとき.",
        exampleTranslations: [
          "Quando fui viajar para o Japão (antes de embarcar), comprei lembrancinhas.",
          "Quando fui ao Japão (já lá dentro), comprei lembrancinhas.",
        ],
      },
      {
        summary:
          "〜と expressa resultados inevitáveis, funcionamento de máquinas e orientações de caminho (nunca seguido de pedidos ou intenção). Usa-se を com verbos de trajeto como 歩く, 渡る e 曲がる.",
        exampleTranslations: [
          "Quando você aperta este botão, sai o troco.",
          "Se virar à direita na segunda esquina, vai encontrar a estação.",
        ],
      },
    ],
  },
  "mnn-24": {
    overview:
      "Dar e receber favores com direcionalidade clara (V-てあげます・V-てくれます・V-てもらいます) e o verbo くれます para presentes recebidos por você.",
    grammarPoints: [
      {
        summary:
          "Expressa fazer ou receber um favor marcando quem beneficia quem: あげます (eu/alguém faz para outro), くれます (alguém gentilmente faz para mim) e もらいます (eu peço/recebo esse favor de alguém).",
        formation:
          "Combine as partículas conforme a direção do favor: V-てあげます ([Quem faz は] [Quem recebe に] faz para outro) | V-てくれます ([Quem faz が] [私に] faz para mim) | V-てもらいます ([私 は] [Quem faz に] recebe o favor de alguém).",
        exampleTranslations: [
          "Um amigo fez a gentileza de me levar até a estação.",
          "Pedi para o professor corrigir a minha redação.",
        ],
        tip: "Nunca use V-てあげます diretamente com superiores — prefira oferecer ajuda com V-ましょうか!",
      },
      {
        summary:
          "Quando alguém dá algo para VOCÊ (ou para alguém do seu círculo íntimo/família), use くれます em vez de あげます.",
        exampleTranslations: [
          "A Sra. Sato me deu um cartão de Natal.",
        ],
      },
    ],
  },
  "mnn-25": {
    overview:
      "Condicionais versáteis com 〜たら (“se / quando”) e concessivas com 〜ても / 〜でも (“mesmo que”).",
    grammarPoints: [
      {
        summary:
          "O condicional mais versátil do japonês: serve tanto para hipótese (“se…”) quanto para sequência futura (“assim que / quando X acontecer”) e aceita pedidos, desejos ou planos na segunda parte.",
        exampleTranslations: [
          "Se chover, vou ficar em casa. Quando chegar à estação, me ligue, por favor.",
        ],
      },
      {
        summary:
          "Indica que o resultado permanece o mesmo independentemente da condição (“mesmo que / ainda que”).",
        exampleTranslations: [
          "Mesmo sendo caros, quero comprar estes sapatos.",
        ],
      },
    ],
  },
  "mnn-26": {
    overview:
      "Tom explicativo e próximo com んです, pedidos superpolidos com V-ていただけませんか e pedidos de conselho com 〜たらいいですか.",
    grammarPoints: [
      {
        summary:
          "Acrescenta contexto, pede explicação de forma natural (“o que houve?”) ou justifica algo com suavidade. Substantivos e な-adj recebem な antes de んです.",
        exampleTranslations: [
          "O que houve? — É que estou com um pouco de dor de cabeça.",
        ],
      },
      {
        summary:
          "Faz pedidos bastante respeitosos (“o senhor poderia, por gentileza…?”) e pede orientação (“onde / o que devo fazer?”).",
        exampleTranslations: [
          "Poderia, por gentileza, me ensinar como se lê este kanji?",
          "Onde devo comprar a passagem?",
        ],
      },
    ],
  },
  "mnn-27": {
    overview:
      "A forma potencial dos verbos (可能形), percepção espontânea com 見えます・聞こえます e restrição enfática com 〜しか + negativo.",
    grammarPoints: [
      {
        summary:
          "Maneira mais curta e natural de dizer “conseguir / poder fazer” do que 〜ことができます. O objeto normalmente passa a usar が em vez de を.",
        formation:
          "Todos os verbos na forma potencial se conjugam como Grupo 2: Grupo 1 (som -u → som -e + る: 書く → 書ける · 飲む → 飲める · 話す → 話せる) | Grupo 2 (tira る + られる: 食べる → 食べられる · 見る → 見られる) | Grupo 3 (来る → 来られる [こられる] · する → できる).",
        exampleTranslations: [
          "Passei a conseguir ler kanji aos poucos.",
        ],
      },
      {
        summary:
          "見えます e 聞こえます indicam que algo entra naturalmente no seu campo de visão ou audição. 〜しか + negativo significa “só / apenas”, enfatizando que é pouco.",
        exampleTranslations: [
          "Dá para ver a montanha pela janela. Só tenho 10 minutos.",
        ],
      },
    ],
  },
  "mnn-28": {
    overview:
      "Ações simultâneas com V-ながら e enumeração fluida de motivos ou qualidades com 〜し、〜し.",
    grammarPoints: [
      {
        summary:
          "Indica duas ações realizadas ao mesmo tempo pela mesma pessoa; o verbo principal é sempre V2.",
        exampleTranslations: [
          "Cozinho ouvindo música.",
        ],
      },
      {
        summary:
          "Reúne vários motivos ou qualidades de forma natural (“além de…, também…”); partículas como が e を costumam virar も.",
        exampleTranslations: [
          "Esta cafeteria é tranquila e o café também é ótimo, por isso venho sempre.",
        ],
      },
    ],
  },
  "mnn-29": {
    overview:
      "Estados visíveis com verbos intransitivos + ています e a nuance de conclusão total ou arrependimento de V-てしまいます.",
    grammarPoints: [
      {
        summary:
          "Descreve o estado atual observado diante de você (窓が閉まっています, コップが割れています), sem apontar quem causou a mudança.",
        exampleTranslations: [
          "Ah, a luz está acesa! A porta está aberta.",
        ],
      },
      {
        summary:
          "Expressa (1) concluir uma ação por completo, ou (2) um descuido, imprevisto ou sentimento de arrependimento (“acabei fazendo…”).",
        exampleTranslations: [
          "Acabei esquecendo meu guarda-chuva no trem.",
          "Já terminei de ler este livro inteiro.",
        ],
      },
    ],
  },
  "mnn-30": {
    overview:
      "Resultado intencional mantido com V-てあります e ações preparatórias ou de preservação com V-ておきます.",
    grammarPoints: [
      {
        summary:
          "Diferente do intransitivo 〜ています, 〜てあります indica que alguém fez algo intencionalmente com um propósito e o resultado continua ali (o objeto leva が).",
        exampleTranslations: [
          "Há flores arrumadas em cima da mesa.",
        ],
      },
      {
        summary:
          "Serve para preparar algo com antecedência, guardar tudo depois do uso ou deixar intencionalmente algo como está.",
        exampleTranslations: [
          "Vou deixar o hotel reservado antes da viagem.",
        ],
      },
    ],
  },
  "mnn-31": {
    overview:
      "A forma volitiva (意向形) para intenções em aberto (〜と思っています), planos decididos com つもりです e agendas programadas com 予定です.",
    grammarPoints: [
      {
        summary:
          "Expressa uma intenção pessoal já considerada (“estou pensando em…”). Sozinha na fala informal, a forma volitiva significa “Vamos…!”.",
        formation:
          "Construção da forma volitiva (意向形): Grupo 1 (som -u → som -o + う: 行く → 行こう · 飲む → 飲もう · 話す → 話そう) | Grupo 2 (tira る + よう: 食べる → 食べよう · 見る → 見よう) | Grupo 3 (来る → 来よう [こよう] · する → しよう).",
        exampleTranslations: [
          "Estou pensando em descansar com calma no fim de semana.",
        ],
      },
      {
        summary:
          "つもりです expressa um plano pessoal firme; 予定です indica uma programação, agenda ou previsão definida.",
        exampleTranslations: [
          "Pretendo fazer o JLPT no ano que vem. A reunião está prevista para terminar às 15h.",
        ],
      },
    ],
  },
  "mnn-32": {
    overview:
      "Conselhos claros com V-た / V-ない + ほうがいいです e graus de probabilidade com でしょう e かもしれません.",
    grammarPoints: [
      {
        summary:
          "Dá um conselho ou recomendação direta (“é melhor fazer / é melhor não fazer”). Suavize o tom acrescentando よ ou と思います.",
        exampleTranslations: [
          "É bom fazer um pouco de exercício todos os dias.",
          "Acho melhor não exagerar no esforço.",
        ],
      },
      {
        summary:
          "Indica probabilidade: でしょう aponta alta chance (geralmente com たぶん, “provavelmente”); かもしれません expressa possibilidade incerta (“talvez / pode ser que”).",
        exampleTranslations: [
          "Pode ser que chova amanhã.",
        ],
      },
    ],
  },
  "mnn-33": {
    overview:
      "Formas imperativa (命令形) e proibitiva (禁止形), além de ler avisos escritos (〜と書いてあります), explicar sentidos e pedir recados.",
    grammarPoints: [
      {
        summary:
          "Ordens diretas — encontradas principalmente em placas de trânsito, torcidas esportivas, emergências ou falas citadas.",
        formation:
          "Construção da forma imperativa (命令形): Grupo 1 (som -u → som -e: 急ぐ → 急げ · 行く → 行け · 飲む → 飲め · 待つ → 待て) | Grupo 2 (る → ろ: 食べる → 食べろ · 止める → 止めろ · 見る → 見ろ) | Grupo 3 (来る → 来い [こい] · する → しろ).",
        exampleTranslations: [
          "Anda logo! Já não temos mais tempo.",
          "Força! Falta só um pouquinho.",
        ],
      },
      {
        summary:
          "Proibições diretas (“Não faça X!”), formadas de modo uniforme com V-辞書形 + な em todos os grupos verbais.",
        formation:
          "Construção da forma proibitiva (禁止形): Grupo 1 (V-辞書形 + な: 入るな · 触るな · 行くな) | Grupo 2 (V-辞書形 + な: 止めるな · 食べるな · 開けるな) | Grupo 3 (するな · 来るな [くるな — nunca こな]).",
        exampleTranslations: [
          "Não estacione o carro aqui.",
          "É perigoso, não encoste!",
        ],
      },
      {
        summary:
          "Cita o que está escrito em placas (〜と書いてあります), explica significados (〜という意味です) ou pede educadamente para transmitir um recado.",
        exampleTranslations: [
          "Lá está escrito “Entrada proibida”.",
          "Poderia, por favor, avisar o Tanaka que amanhã começa às 14h?",
        ],
      },
    ],
  },
  "mnn-34": {
    overview:
      "Seguir instruções exatamente como indicado (とおりに), marcar ações posteriores (あとで) e realizar algo sem fazer outra ação (V-ないで).",
    grammarPoints: [
      {
        summary:
          "Indica fazer algo exatamente da forma mostrada, dita ou escrita.",
        exampleTranslations: [
          "Faça exatamente como eu fiz, por favor.",
        ],
      },
      {
        summary:
          "あとで deixa clara a sequência posterior (“depois de…”); 〜ないで indica fazer B sem fazer A (ou fazer B em vez de A).",
        exampleTranslations: [
          "Depois que o trabalho terminar, vamos tomar um chá?",
          "Li o jornal sem olhar o dicionário.",
        ],
      },
    ],
  },
  "mnn-35": {
    overview:
      "O condicional 〜ば, o condicional de tópico なら e a correlação proporcional 〜ば〜ほど (“quanto mais…, mais…”).",
    grammarPoints: [
      {
        summary:
          "Enuncia uma condição geral ou hipotética (“se X acontecer, segue-se Y”). Também aparece em pedidos de conselho (interrogativo + V-ばいいですか) e em provérbios.",
        formation:
          "Construção do condicional ば: Grupo 1 (som -u → som -e + ば: 行く → 行けば · 読む → 読めば · 買う → 買えば) | Grupo 2 (る → れば: 食べる → 食べれば · 見る → 見れば) | Grupo 3 / い-adj / Negativo (来る → 来れば · する → すれば · 安い → 安ければ · 行かない → 行かなければ).",
        exampleTranslations: [
          "Quando a primavera chega, as cerejeiras florescem. Onde devo comprar?",
        ],
      },
      {
        summary:
          "なら retoma um assunto que o interlocutor acabou de mencionar (“se for X que você quer…”). Repetir o verbo ou adjetivo em [forma ば] + [forma simples] + ほど expressa “quanto mais X, mais Y”.",
        exampleTranslations: [
          "Se for para Quioto, o outono é uma ótima época.",
          "Quanto mais ouço esta música, mais gosto dela.",
        ],
      },
    ],
  },
  "mnn-36": {
    overview:
      "Os três usos essenciais de ように (finalidade, mudança gradual de capacidade e hábito consciente) e listas informais com とか.",
    grammarPoints: [
      {
        summary:
          "Use ように para objetivos com verbos não volitivos (potencial, わかる, 忘れない). 〜ようになります expressa mudança gradual de habilidade ou costume; 〜ようにしています indica esforço contínuo para manter um hábito.",
        formation:
          "Combine a forma verbal certa com cada padrão: Finalidade (“para que”): V-potencial / わかる / V-ない + ように、V2 | Mudança: V-potencial ようになります · V-なくなります (deixar de fazer) | Hábito consciente: V-辞書形 / V-ない + ようにしています.",
        exampleTranslations: [
          "Vou deixar anotado para não esquecer.",
          "Procuro treinar um pouco de kanji todos os dias.",
        ],
      },
      {
        summary:
          "Equivalente mais coloquial de や〜など na fala para citar exemplos representativos (“coisas como A e B”).",
        exampleTranslations: [
          "Pela saúde, faço coisas como natação e corrida.",
        ],
      },
    ],
  },
  "mnn-37": {
    overview:
      "A voz passiva (受け身形), incluindo o passivo de inconveniência, além de autoria com 〜によって e materiais com で e から.",
    grammarPoints: [
      {
        summary:
          "Coloca o foco em quem sofre a ação (Pessoa に V-passivo). No passivo indireto, expressa também incômodo ou prejuízo (“pisaram no meu pé / peguei chuva”).",
        formation:
          "Todos os verbos na voz passiva se conjugam como Grupo 2: Grupo 1 (som -u → som -a + れる: 書く → 書かれる · 踏む → 踏まれる · 言う → 言われる [う → わ!]) | Grupo 2 (る → られる: 食べる → 食べられる · 褒める → 褒められる) | Grupo 3 (来る → 来られる [こられる] · する → される).",
        exampleTranslations: [
          "Fui elogiado pelo professor. Pisaram no meu pé dentro do trem.",
        ],
      },
      {
        summary:
          "Use 〜によって (nunca に) para autores, criadores e inventores. Use で quando o material original continua visível (木で造る, feito de madeira) e から quando a matéria-prima se transforma (米から造る, feito a partir de arroz).",
        exampleTranslations: [
          "“O Conto de Genji” foi escrito por Murasaki Shikibu.",
          "O saquê é produzido a partir do arroz. As casas antigas eram construídas de madeira.",
        ],
      },
    ],
  },
  "mnn-38": {
    overview:
      "Nominalização de frases com の (のは・のが・のを), frases enfáticas de foco e combinações de partículas depois de とき.",
    grammarPoints: [
      {
        summary:
          "Transforma uma oração verbal em substantivo com naturalidade: のは + adjetivo (avaliação), のが + 好き・上手・速い, のを + 忘れました・知っています e 〜のは N です para dar ênfase.",
        formation:
          "Acopla の à forma simples (troque だ por な em な-adj e substantivos antes de のは): Avaliação/Ênfase: V-辞書形 + のは + おもしろい / 大変です · Forma simples + のは N です | Gostos/Habilidades: V-辞書形 + のが + 好き / 上手 / 速いです | Esquecer/Saber: V-辞書形 + のを忘れました · V-simples + のを知っています.",
        exampleTranslations: [
          "Cultivar flores é muito prazeroso. Esqueci de comprar leite.",
          "Onde eu moro é uma cidade tranquila.",
        ],
      },
      {
        summary:
          "Acrescenta partículas como も, に, や e の logo após とき para integrar expressões temporais na frase.",
        exampleTranslations: [
          "Tanto nos momentos felizes quanto nos tristes, estamos sempre juntos.",
        ],
      },
    ],
  },
  "mnn-39": {
    overview:
      "Causas de emoções e acontecimentos com a forma て, justificativas mais suaves com 〜ので e fatos ocorridos “no meio do caminho” (途中で).",
    grammarPoints: [
      {
        summary:
          "A forma て liga diretamente o gatilho a uma reação emocional ou efeito incontrolável (聞いて安心しました, 遅れてすみません). 〜ので apresenta um motivo mais objetivo e educado do que から.",
        formation:
          "Causa com forma て: V-て / V-なくて · い-adj → くて · な-adj / N → で | Motivo suave com ので: V / い-adj (forma simples) + ので · な-adj / N + なので.",
        exampleTranslations: [
          "Levei um susto ao ouvir a notícia. Um prédio desabou por causa do terremoto.",
          "Como está chovendo, vou voltar de táxi.",
        ],
        tip: "Nunca coloque ordens, pedidos ou intenção pessoal depois da causa na forma て — nesses casos, use ので ou から!",
      },
      {
        summary:
          "Liga 途中で a V-辞書形 ou N の para dizer que algo aconteceu no percurso ou no meio de uma atividade.",
        exampleTranslations: [
          "No caminho para o trabalho, vi um acidente em frente à estação.",
        ],
      },
    ],
  },
  "mnn-40": {
    overview:
      "Perguntas embutidas na frase (…か e 〜かどうか), substantivos de medida com い-adj + さ e experimentar algo com V-てみます.",
    grammarPoints: [
      {
        summary:
          "Insere uma pergunta dentro de outra oração usando a forma simples (sem だ!) + か (com pronome interrogativo) ou かどうか (perguntas de sim/não, “se… ou não”). Trocar o い final por さ transforma い-adj em substantivos de medida (長さ, 重さ, 高さ).",
        formation:
          "Retire だ antes de か / かどうか: Interrogativo + か (何時に出発するか教えてください) | Sim/Não + かどうか (本当かどうか確かめます · 必要かどうか分かりません) | い-adj → Substantivo (長い → 長さ · 重い → 重さ · 高い → 高さ · 大きい → 大きさ).",
        exampleTranslations: [
          "Vou verificar quando chega. Não sei se o tamanho serve.",
          "Por favor, meça o peso da bagagem.",
        ],
      },
      {
        summary:
          "Indica experimentar ou testar algo para ver como é ou o que acontece.",
        exampleTranslations: [
          "Posso experimentar esta calça?",
        ],
      },
    ],
  },
  "mnn-41": {
    overview:
      "Dar e receber em níveis de polidez (いただきます・くださいます・やります) e marcar a ocasião de um presente com に.",
    grammarPoints: [
      {
        summary:
          "Eleva もらいます → いただきます (humilde) e くれます → くださいます (respeitoso) ao falar de professores, chefes e pessoas mais velhas. Use やります para irmãos mais novos, animais de estimação ou plantas.",
        formation:
          "Ajuste o verbo ao nível hierárquico tanto para objetos quanto para favores com V-て: De superior (eu recebo): N に いただきます · V-ていただきます | De superior (ele me dá/faz): N が くださいます · V-てくださいます | Para inferior/animal/planta: N に やります · V-てやります | Pedido suave: V-てくださいませんか.",
        exampleTranslations: [
          "Ganhei um dicionário do meu professor. O gerente teve a gentileza de me ajudar.",
          "Rego as flores do jardim todas as manhãs.",
        ],
      },
      {
        summary:
          "Usa に para indicar a ocasião ou motivo de um presente (お祝いに, お見舞いに, お土産に).",
        exampleTranslations: [
          "Dei flores como presente de casamento.",
        ],
      },
    ],
  },
  "mnn-42": {
    overview:
      "Distinguir objetivo deliberado (ために) de finalidade de uso/custo (のに), e dar ênfase a quantidades mínimas (は) ou surpreendentes (も).",
    grammarPoints: [
      {
        summary:
          "ために expressa um objetivo intencional (“para / a fim de / em prol de”); のに combina com 使う, 便利だ, いい, 時間がかかる e 必要だ para indicar para que algo serve ou o que exige.",
        formation:
          "ために (objetivo deliberado): V-辞書形 (volitivo) + ために · N + の + ために | のに (uso/tempo/custo): V-辞書形 + のに + 使う / 便利です / かかります · N + に.",
        exampleTranslations: [
          "Caminho todos os dias pela minha saúde. Estudo direito para me tornar advogado.",
          "Este aplicativo é prático para memorizar kanji.",
        ],
        tip: "Contraste com ように (Lição 36): ために pede verbos volitivos com o mesmo sujeito; ように pede verbos não volitivos (potencial, 忘れない).",
      },
      {
        summary:
          "Acrescentar は após uma quantidade indica um mínimo (“pelo menos 10.000 ienes”); acrescentar も destaca uma quantidade alta que surpreende (“nada menos que 2 horas”).",
        exampleTranslations: [
          "A pé até a estação leva pelo menos 30 minutos. O conserto custou nada menos que 50.000 ienes!",
        ],
      },
    ],
  },
  "mnn-43": {
    overview:
      "Aparência visual e iminência com radical + そうです, além da ação de “ir fazer algo e voltar” com V-てきます.",
    grammarPoints: [
      {
        summary:
          "Expressa algo que parece prestes a acontecer (雨が降りそう) ou uma qualidade percebida pela aparência (おいしそう). Fique atento às exceções: いい → よさそう e ない → なさそう.",
        formation:
          "Acopla そうです ao radical — nunca à forma de dicionário (isso é boato/ouvir dizer da Lição 47!): Verbos (radical de V-ます + そうです: 降りそうです · 落ちそうです) | い-adj (tira い + そうです: おいしそうです · いい → よさそうです · ない → なさそうです) | な-adj (radical + そうです: 丈夫そうです · 幸せそうです).",
        exampleTranslations: [
          "Parece que vai chover a qualquer momento. Este bolo parece delicioso, né?",
          "Esta bolsa parece bem resistente.",
        ],
      },
      {
        summary:
          "Indica sair rapidamente para realizar uma ação e voltar ao ponto de partida.",
        exampleTranslations: [
          "Vou ali abastecer o carro e já volto. Vou ali comprar um café.",
        ],
      },
    ],
  },
  "mnn-44": {
    overview:
      "Excesso com 〜すぎます, facilidade ou dificuldade com 〜やすい / 〜にくい, e alterações deliberadas ou escolhas com 〜くします / 〜にします.",
    grammarPoints: [
      {
        summary:
          "Acrescente すぎます ao radical de V-ます ou de adjetivos para indicar excesso (“bebi demais / pequeno demais”). Acrescente やすい ou にくい ao radical de V-ます para facilidade ou dificuldade.",
        formation:
          "Liga-se diretamente ao radical de V-ます ou do adjetivo: 〜すぎます (verbo Grupo 2: 食べすぎます · 高すぎます · 静かすぎます) | 〜やすい / 〜にくい (い-adj: 書きやすい / 書きにくい · 分かりやすい).",
        exampleTranslations: [
          "Ontem à noite bebi demais. Esta letra é miúda demais.",
          "Esta caneta é ótima de escrever. Em dias de neve, a rua fica fácil de escorregar.",
        ],
        tip: "Com いい, a forma correta é よすぎます (nunca いすぎます)!",
      },
      {
        summary:
          "Altera intencionalmente um estado (音を小さくします, abaixar o volume; 部屋をきれいにします, deixar o quarto limpo) ou expressa uma escolha/pedido (シングルにします, 和食にします).",
        exampleTranslations: [
          "Por favor, abaixe o volume da TV. No almoço vou querer comida japonesa.",
        ],
      },
    ],
  },
  "mnn-45": {
    overview:
      "Condições formais e procedimentos de emergência com 〜場合は, e contraste inesperado ou frustração com 〜のに.",
    grammarPoints: [
      {
        summary:
          "場合は indica hipóteses formais ou instruções para eventualidades (“caso aconteça X, faça Y”). のに expressa surpresa, desapontamento ou frustração quando o resultado contraria o esperado (“apesar de / mesmo tendo…”).",
        formation:
          "〜場合は liga-se como modificador nominal: V-辞書形 / V-た / V-ない / い-adj / な-adjな / Nの + 場合は | 〜のに liga-se como んです: V-simples / い-adj + のに · な-adj / N + なのに.",
        exampleTranslations: [
          "Caso vá se atrasar para a reunião, avise sem falta, por favor.",
          "Mesmo tendo treinado com todo esforço, acabei perdendo o jogo.",
        ],
        tip: "Nunca coloque ordens, pedidos ou intenção depois de 〜のに — para isso, use 〜ても!",
      },
    ],
  },
  "mnn-46": {
    overview:
      "Momento exato de uma ação (〜ところです), recência subjetiva (〜たばかりです) e expectativa lógica baseada em evidências (〜はずです).",
    grammarPoints: [
      {
        summary:
          "ところです marca o instante exato (prestes a fazer / bem no meio / acabado de fazer). 〜たばかり expressa que algo parece muito recente para quem fala (“acabei de…”). 〜はずです indica uma expectativa lógica apoiada em fatos (“deve / é para…”).",
        formation:
          "Momento exato: V-辞書形 / V-ている / V-た + ところです | Recência subjetiva: V-た + ばかりです (pode modificar substantivos: 買ったばかりの靴) | Expectativa lógica: V-simples / い-adj / な-adjな / Nの + はずです (negativo: はずがありません).",
        exampleTranslations: [
          "Estou saindo exatamente agora. O ônibus acabou de partir faz um segundo.",
          "Cheguei ao Japão faz só um mês. A encomenda deve chegar muito em breve.",
        ],
      },
    ],
  },
  "mnn-47": {
    overview:
      "Relatar informações ouvidas de terceiros (forma simples + そうです), deduções pelos sentidos (〜ようです) e percepções sensoriais com がします.",
    grammarPoints: [
      {
        summary:
          "Forma simples + そうです relata algo ouvido de outra fonte (muitas vezes com 〜によると, “segundo…”). 〜ようです indica uma dedução feita a partir de pistas que você vê, ouve ou sente diretamente (frequentemente com どうも).",
        formation:
          "Mantenha だ antes de そうです (ouvir dizer) e troque だ por な/の antes de ようです (dedução): Ouvir dizer: V-simples / い-adj / な-adjだ / Nだ + そうです | Dedução sensorial: V-simples / い-adj / な-adjな / Nの + ようです.",
        exampleTranslations: [
          "Segundo a previsão do tempo, vai fazer sol amanhã.",
          "Como tem muita gente de guarda-chuva aberto, parece que está chovendo lá fora.",
        ],
        tip: "Compare bem: おいしそうです (Lição 43: “tem cara de estar gostoso”) vs. おいしいそうです (Lição 47: “ouvi dizer que é gostoso”)!",
      },
      {
        summary:
          "Descreve perceber um som, voz, cheiro ou sabor usando がします.",
        exampleTranslations: [
          "Está vindo um cheiro bom da cozinha. Dá para ouvir o som de uma ambulância lá fora.",
        ],
      },
    ],
  },
  "mnn-48": {
    overview:
      "A forma causativa (使役形) para “fazer” ou “deixar” alguém agir, e pedidos educados de permissão com V-causativo て + いただけませんか.",
    grammarPoints: [
      {
        summary:
          "Expressa fazer ou permitir que alguém realize uma ação. Com verbos intransitivos, quem faz a ação leva を (子どもを留学させる); com verbos transitivos, leva に (子どもに野菜を食べさせる).",
        formation:
          "Todos os verbos na forma causativa se conjugam como Grupo 2: Grupo 1 (som -u → som -a + せる: 行く → 行かせる · 休む → 休ませる · 買う → 買わせる [う → わ!]) | Grupo 2 (る → させる: 食べる → 食べさせる · 見る → 見させる) | Grupo 3 (来る → 来させる [こさせる] · する → させる).",
        exampleTranslations: [
          "O professor deixou os alunos apresentarem suas opiniões livremente.",
          "Quero deixar minha filha ir para a universidade que ela quiser.",
        ],
      },
      {
        summary:
          "Maneira educada e suave, muito usada no trabalho, de pedir permissão para fazer algo (“o senhor me permitiria…?”).",
        exampleTranslations: [
          "Não estou me sentindo bem, então o senhor me permitiria sair mais cedo hoje?",
        ],
      },
    ],
  },
  "mnn-49": {
    overview:
      "Linguagem respeitosa (尊敬語) para elevar as ações de professores, superiores, clientes e convidados.",
    grammarPoints: [
      {
        summary:
          "Eleva as ações de superiores, professores, clientes ou visitas usando (1) verbos respeitosos no molde passivo, (2) お + radical de V-ます + になります ou (3) verbos respeitosos especiais.",
        formation:
          "Os três pilares da linguagem respeitosa (尊敬語): お + radical de V-ます + になります (帰ります → お帰りになります · 読みます → お読みになります) | Pedido polido お〜ください (お掛けください · お待ちください) | Verbos especiais (いる/行く/来る → いらっしゃる · 食べる/飲む → 召し上がる · 言う → おっしゃる · する → なさる · 見る → ご覧になる · 知っている → ご存じです).",
        exampleTranslations: [
          "O professor já voltou para casa. O que o senhor gostaria de beber?",
          "O presidente está na sala de reuniões.",
        ],
        tip: "Nunca use お〜になります com radicais de uma única mora (見る, いる, 寝る) nem com verbos de する — use os verbos especiais ou ご〜になります!",
      },
    ],
  },
  "mnn-50": {
    overview:
      "Linguagem humilde (謙譲語) para rebaixar com elegância as próprias ações diante de superiores ou clientes, junto às formas polidas ございます e でございます.",
    grammarPoints: [
      {
        summary:
          "Demonstra respeito descrevendo de modo humilde as SUAS PRÓPRIAS ações dirigidas a um superior ou cliente, com お + radical de V-ます + します, ご + substantivo-する + します ou verbos humildes especiais, combinados a ございます / でございます.",
        formation:
          "Estruturas centrais de 謙譲語 e 丁寧語: お + radical de V-ます + します (持ちます → お持ちします · 送ります → お送りします) | ご + substantivo-する + します (案内します → ご案内します · 説明します → ご説明します) | Verbos humildes especiais (行く/来る → 参る · いる → おる · 食べる/飲む/もらう → いただく · 言う → 申す · する → いたす · 見る → 拝見する · 聞く/visitar → 伺う · 会う → お目にかかる · 知る → 存じる).",
        exampleTranslations: [
          "Eu o acompanharei. Entrarei em contato novamente amanhã.",
          "Li atentamente os documentos que o senhor me enviou ontem.",
        ],
        tip: "Nunca use 謙譲語 para ações da outra pessoa — a linguagem humilde serve exclusivamente para você ou para o seu grupo!",
      },
    ],
  },
};
