import type { LessonRecapPtOverlay } from "../types";

export const PT_DEFI_RECAP_OVERLAYS: Record<string, LessonRecapPtOverlay> = {
  // ==================== Défi 1 (A1) ====================
  "defi-1-1": {
    overview:
      "Primeiros passos para se apresentar em francês: identidade, idade e posses com être e avoir, além dos artigos definidos e indefinidos.",
    grammarPoints: [
      {
        summary:
          "Verbos-base essenciais para identidade, nacionalidade e profissão (être) e para idade ou posse (avoir).",
        formation:
          "Tanto être quanto avoir são irregulares no presente e devem ser memorizados diretamente (je suis / j’ai, tu es / tu as, il·elle est / a, nous sommes / avons, vous êtes / avez, ils·elles sont / ont).",
        exampleTranslations: [
          "Eu sou estudante e tenho vinte e cinco anos.",
          "Eles são franceses e têm um gato.",
        ],
        tip: "Em francês, être cobre tanto ser quanto estar, enquanto avoir equivale a ter — inclusive para dizer a idade (j’ai vingt-cinq ans = tenho vinte e cinco anos).",
      },
      {
        summary:
          "Assim como em português, todo substantivo francês tem gênero (masculino ou feminino): use un/une/des para apresentar algo novo e le/la/l’/les para algo específico ou categorias gerais.",
        exampleTranslations: [
          "É um livro interessante. Eu gosto de cinema.",
        ],
        tip: "O gênero nem sempre coincide com o português (la mer = o mar; le nez = o nariz), e verbos de gosto como aimer exigem o artigo definido (j’aime le cinéma).",
      },
    ],
  },

  "defi-1-2": {
    overview:
      "Falar de gostos, hobbies e rotina simples com os verbos regulares em -er e a estrutura da negação ne ... pas.",
    grammarPoints: [
      {
        summary:
          "Abrange a grande maioria dos verbos franceses (parler, aimer, habiter, regarder, écouter), de forma semelhante aos verbos em -ar do português.",
        formation:
          "Retire o -er do infinitivo para obter o radical e adicione as terminações do presente: -e, -es, -e, -ons, -ez, -ent.",
        exampleTranslations: [
          "Eu escuto música e nós assistimos a um filme.",
        ],
        tip: "Na pronúncia, -e, -es, -e e -ent são completamente mudos. Note também que regarder é transitivo direto (regarder un film, sem preposição, diferente de assistir a).",
      },
      {
        summary:
          "Envolva o verbo conjugado com ne (ou n’ antes de vogal/h mudo) e pas. Após verbo negativo, os artigos indefinidos e partitivos (un/une/des, du/de la) viram de/d’ — exceto com être.",
        exampleTranslations: [
          "Eu não gosto de café, não bebo chá.",
        ],
        tip: "Diferente do português, que usa apenas não antes do verbo, a negação padrão em francês tem duas partes: ne antes do verbo e pas logo depois.",
      },
    ],
  },

  "defi-1-3": {
    overview:
      "Descrever bairros e lugares da cidade com il y a e preposições de lugar, além de pedir e dar direções no imperativo.",
    grammarPoints: [
      {
        summary:
          "Descreva o que existe em um bairro (il y a / il n’y a pas de) e localize lugares com preposições como à côté de (ao lado de), en face de (em frente a), près de (perto de), entre, devant (na frente de) e derrière (atrás de).",
        exampleTranslations: [
          "Há uma padaria em frente à estação.",
        ],
        tip: "Il y a equivale a há / tem (no sentido de existir) e é sempre invariável, tanto no singular quanto no plural.",
      },
      {
        summary:
          "Dê orientações, conselhos ou ordens suaves sem usar pronome sujeito.",
        formation:
          "Use as formas de tu, nous e vous do presente sem o pronome sujeito; nos verbos em -er (e em aller), corte o -s final na forma de tu (tu tournes → Tourne !). Irregulares principais: être (sois/soyons/soyez), avoir (aie/ayons/ayez) e savoir (sache/sachons/sachez).",
        exampleTranslations: [
          "Vire à esquerda e depois siga em frente!",
        ],
        tip: "Cuidado com o falso amigo de direção: tout droit significa reto / em frente, e não à direita (que é à droite).",
      },
    ],
  },

  "defi-1-4": {
    overview:
      "Contar o ritmo do dia a dia usando verbos pronominais, horas e os períodos da jornada.",
    grammarPoints: [
      {
        summary:
          "Usados para a rotina diária quando a ação recai sobre o próprio sujeito, em paralelo direto aos verbos reflexivos do português (levantar-se, deitar-se, preparar-se).",
        formation:
          "Coloque o pronome reflexivo correspondente (me, te, se, nous, vous, se) imediatamente antes do verbo conjugado; na negativa, ne vem antes do pronome (Je ne me lève pas tôt).",
        exampleTranslations: [
          "Eu me levanto às sete horas e passeio à noite.",
        ],
        tip: "Na forma de nous e vous, o pronome se repete (nous nous levons, vous vous levez) — não estranhe a duplicação!",
      },
      {
        summary:
          "Diga as horas com il est + heure (et quart, et demie, moins le quart) e use le matin / l’après-midi / le soir para indicar hábitos.",
        exampleTranslations: [
          "São oito e meia. De manhã, eu leio durante vinte minutos.",
        ],
        tip: "Em francês a hora fica sempre no singular impessoal (Il est huit heures), ao contrário do português (São oito horas). O artigo definido em le matin / le soir indica rotina habitual.",
      },
    ],
  },

  "defi-1-5": {
    overview:
      "Combinar saídas e planos imediatos com o futur proche e expressar possibilidades, desejos e obrigações com verbos modais.",
    grammarPoints: [
      {
        summary:
          "Expressa planos próximos ou algo que está prestes a acontecer.",
        formation:
          "Conjugue aller no presente + verbo principal no infinitivo. Na negativa, ne ... pas envolve apenas aller (Je ne vais pas sortir ce soir).",
        exampleTranslations: [
          "Neste fim de semana, nós vamos visitar um museu.",
        ],
        tip: "Espelho exato do futuro com ir + infinitivo no português brasileiro (nous allons visiter = nós vamos visitar).",
      },
      {
        summary:
          "Verbos modais seguidos de infinitivo para capacidade ou permissão (pouvoir), desejo (vouloir) e obrigação ou necessidade (devoir).",
        formation:
          "Memorize os radicais no singular (-x/-x/-t em pouvoir e vouloir; -s/-s/-t em devoir) e os radicais do plural (pouv-, voul-, dev-).",
        exampleTranslations: [
          "Você pode vir amanhã? Eu preciso terminar um projeto.",
        ],
        tip: "Devoir cobre tanto dever quanto precisar / ter que; diferente de avoir besoin de, ele vai seguido diretamente de infinitivo sem preposição.",
      },
    ],
  },

  "defi-1-6": {
    overview:
      "Introdução ao passé composé para narrar acontecimentos concluídos, memórias e fatos biográficos no passado.",
    grammarPoints: [
      {
        summary:
          "Relata ações concluídas no passado, correspondendo ao pretérito perfeito simples do português (comi, voltei). A maioria dos verbos usa avoir; verbos de deslocamento/mudança de estado e todos os pronominais usam être.",
        formation:
          "Auxiliar avoir ou être no presente + particípio passado (regulares: -er → -é, -ir → -i, -re → -u). Memorize irregulares frequentes como fait, été, eu, pris, vu, lu e venu.",
        exampleTranslations: [
          "Ontem eu comi no restaurante e voltei tarde para casa.",
        ],
        tip: "Não se deixe enganar pela forma composta: j’ai mangé equivale a eu comi (pretérito perfeito simples), e não a tenho comido.",
      },
    ],
  },

  "defi-1-7": {
    overview:
      "Fazer compras e escolher roupas apontando peças com demonstrativos e formulando perguntas práticas.",
    grammarPoints: [
      {
        summary:
          "Apontam objetos e pessoas específicos (este / esse / aquele, esta / essa / aquela, estes / esses / aqueles).",
        formation:
          "Concorde em gênero e número e use cet antes de substantivo masculino singular iniciado por vogal ou h mudo (ce manteau, cet article, cet homme, cette robe, ces chaussures).",
        exampleTranslations: [
          "Eu gosto bastante desta jaqueta e desta capa de chuva.",
        ],
        tip: "Ao contrário do português, o francês não distingue proximidade nos demonstrativos básicos. Atenção ao falso amigo: une veste é uma jaqueta ou paletó, não um vestido (une robe).",
      },
      {
        summary:
          "Pergunte preços, tamanhos e opções com quel(le)(s) + substantivo, combien coûte... e est-ce que.",
        exampleTranslations: [
          "Qual tamanho você veste? Quanto custa este suéter?",
        ],
        tip: "Quel concorda em gênero e número com o substantivo (quelle taille, quels pulls), e est-ce que não se traduz literalmente — apenas marca uma pergunta direta.",
      },
    ],
  },

  "defi-1-8": {
    overview:
      "Falar de comida, compras de mercado e receitas usando artigos partitivos, expressões de quantidade e o pronome en.",
    grammarPoints: [
      {
        summary:
          "Expressam quantidades indeterminadas de alimentos ou substâncias (du, de la, de l’, des). Após uma expressão de quantidade (beaucoup, un peu, un kilo) ou na negativa, o artigo cai para apenas de / d’.",
        exampleTranslations: [
          "Vou querer pão, geleia e um pouco de manteiga.",
        ],
        tip: "Onde o português omite o artigo (como pão, tomo café), o francês exige o partitivo (je mange du pain, je bois du café).",
      },
      {
        summary:
          "Substitui um substantivo introduzido por partitivo (du/de la/des), por um número ou pela preposição de, evitando repetições.",
        exampleTranslations: [
          "Maçãs? Sim, eu compro sempre. Quero três.",
        ],
        tip: "O português simplesmente omite o objeto (Quero três), mas em francês o pronome en antes do verbo é obrigatório (J’en veux trois) sempre que há quantidade ou de.",
      },
    ],
  },

  // ==================== Défi 2 (A2) ====================
  "defi-2-1": {
    overview:
      "Descrever hábitos de consumo e compras on-line combinando frequência, quantidades precisas e verbos de alternância no presente.",
    grammarPoints: [
      {
        summary:
          "Estruture hábitos e padrões de consumo com souvent (frequentemente), parfois (às vezes), rarement (raramente), ne...jamais (nunca), trop de (demais) e assez de (suficiente).",
        exampleTranslations: [
          "Eu raramente compro on-line; prefiro ver os produtos.",
        ],
        tip: "Advérbios de frequência costumam vir logo após o verbo conjugado, e expressões como trop de / assez de usam sempre de invariável (nunca du nem des).",
      },
      {
        summary:
          "Verbos em -er com mudança de radical recebem acento grave (è) quando a terminação é muda (je, tu, il/elle, ils/elles), preservando o e/é normal em nous e vous.",
        formation:
          "Padrão em “bota”: je, tu, il/elle e ils/elles mudam o radical (achète, achètes, achète, achètent); nous e vous mantêm o radical do infinitivo (achetons, achetez).",
        exampleTranslations: [
          "Eu compro localmente, mas nós também compramos na feira.",
        ],
        tip: "A troca gráfica acompanha a pronúncia: o acento grave abre a vogal (è) justamente nas pessoas em que a última sílaba não é pronunciada.",
      },
    ],
  },

  "defi-2-2": {
    overview:
      "Evitar repetições ao falar de relações e do cotidiano escolhendo corretamente entre pronomes de objeto direto (COD) e indireto (COI).",
    grammarPoints: [
      {
        summary:
          "Substituem um objeto direto (sem preposição após o verbo: voir quelqu’un, lire un livre) e vão imediatamente antes do verbo conjugado (ou do infinitivo).",
        exampleTranslations: [
          "Este romance? Eu o leio toda noite antes de dormir.",
        ],
        tip: "Equivalem a me, te, o, a, nos, vos, os, as — mas no francês falado são indispensáveis, ao contrário do português brasileiro informal (onde costumamos omitir ou usar ele/ela).",
      },
      {
        summary:
          "Substituem uma pessoa introduzida pela preposição à (parler à, téléphoner à, écrire à, offrir à). O pronome lui serve tanto para ele quanto para ela.",
        exampleTranslations: [
          "Eu ligo para a minha irmã → Eu telefono para ela hoje à noite.",
          "Eu falo com os meus amigos → Eu escrevo para eles com frequência.",
        ],
        tip: "Lui e leur correspondem a lhe / lhes (a ele, a ela, a eles, a elas). Atenção à regência: appeler quelqu’un é direto (je l’appelle), enquanto téléphoner à quelqu’un é indireto (je lui téléphone).",
      },
    ],
  },

  "defi-2-3": {
    overview:
      "Comparar apartamentos, bairros e estilos de vida usando estruturas comparativas e superlativas.",
    grammarPoints: [
      {
        summary:
          "Compare qualidades (plus / moins / aussi + adjetivo ou advérbio + que), quantidades (plus de / moins de / autant de + substantivo) ou ações (verbo + plus / moins / autant).",
        formation:
          "Fique atento aos dois comparativos irregulares essenciais: bon → meilleur(e)(s) (nunca plus bon) e bien → mieux (nunca plus bien).",
        exampleTranslations: [
          "Este apartamento é mais iluminado, mas menor do que o antigo.",
        ],
        tip: "O paralelo com o português ajuda muito: bon → meilleur equivale a bom → melhor, e bien → mieux a bem → melhor (advérbio). Para igualdade, use aussi com adjetivo/advérbio e autant (de) com verbo ou substantivo.",
      },
      {
        summary:
          "Expressa o grau máximo ou mínimo de uma qualidade dentro de um grupo (le / la / les plus ... de).",
        exampleTranslations: [
          "É o bairro mais tranquilo da cidade.",
        ],
        tip: "Quando o adjetivo vem depois do substantivo, o francês repete o artigo definido (le quartier le plus calme), diferentemente do português (o bairro mais tranquilo).",
      },
    ],
  },

  "defi-2-4": {
    overview:
      "Consolidar relatos no passado dominando a escolha entre être e avoir e as regras de concordância do particípio passado.",
    grammarPoints: [
      {
        summary:
          "Com o auxiliar être (verbos de deslocamento/mudança de estado e todos os pronominais), o particípio concorda com o sujeito. Com avoir, só concorda quando o objeto direto (COD) aparece antes do verbo.",
        formation:
          "Verifique primeiro o auxiliar e depois acrescente -e (feminino) e/ou -s (plural) quando houver concordância: être concorda com o sujeito (elle est allée); avoir só concorda com COD anteposto (les photos que j’ai prises). Nos pronominais, não há concordância se houver objeto direto depois do verbo (Elle s’est lavé les mains).",
        exampleTranslations: [
          "Elas saíram cedo e se encontraram no parque.",
          "A carta que eu escrevi está sobre a mesa.",
        ],
        tip: "Em português o particípio com ter nunca varia (a carta que eu escrevi); em francês, sempre que o COD vem antes (que, le/la/les), o particípio com avoir concorda com ele (écrite, prises).",
      },
    ],
  },

  "defi-2-5": {
    overview:
      "Falar de carreira, estudos e planos de longo prazo ligando frases com qui, que e où e conjugando o futur simple.",
    grammarPoints: [
      {
        summary:
          "Conectam duas orações sem repetir o substantivo: qui retoma o sujeito (seguido de verbo), que retoma o objeto direto (seguido de sujeito + verbo) e où indica lugar ou tempo.",
        exampleTranslations: [
          "É uma profissão que exige paciência.",
          "O projeto que estamos preparando começa no dia em que você chega.",
        ],
        tip: "Onde o português usa que para tudo, o francês obriga a separar qui (sujeito) de que (objeto direto). E où funciona tanto para lugar (onde) quanto para tempo (le jour où = o dia em que).",
      },
      {
        summary:
          "Expressa projetos futuros, previsões e planos mais distantes ou formais, equivalente direto ao futuro do presente em português (falarei, irei).",
        formation:
          "Mantenha o infinitivo inteiro (retirando o -e final dos verbos em -re) como radical e acrescente as terminações -ai, -as, -a, -ons, -ez, -ont. Irregulares-chave: être → ser-, avoir → aur-, aller → ir-, faire → fer-, pouvoir → pourr-, vouloir → voudr-, venir → viendr-, voir → verr-.",
        exampleTranslations: [
          "No ano que vem, eu falarei melhor francês e irei a Lyon.",
        ],
        tip: "A lógica é a mesma da origem do futuro em português: infinitivo + terminações ligadas a avoir/haver (parlerai = falarei).",
      },
    ],
  },

  "defi-2-6": {
    overview:
      "Dar conselhos de saúde e bem-estar com delicadeza no conditionnel présent e combinar o imperativo com pronomes.",
    grammarPoints: [
      {
        summary:
          "Serve para dar conselhos suaves (tu devrais, il faudrait), fazer pedidos educados (je voudrais, pourriez-vous) ou expressar desejos, correspondendo diretamente ao futuro do pretérito em português.",
        formation:
          "Pegue exatamente o mesmo radical do futur simple (incluindo todos os irregulares: ser-, aur-, ir-, fer-, pourr-, voudr-) e adicione as terminações do imparfait (-ais, -ais, -ait, -ions, -iez, -aient).",
        exampleTranslations: [
          "Você deveria dormir um pouco mais esta semana.",
        ],
        tip: "Futuro do pretérito em português = conditionnel présent em francês (devrais = deveria, voudrais = gostaria, pourriez = poderia).",
      },
      {
        summary:
          "No imperativo afirmativo, os pronomes vão depois do verbo ligados por hífen (e me/te viram moi/toi); no imperativo negativo, permanecem antes do verbo.",
        exampleTranslations: [
          "Descanse bem! Não vá dormir tarde demais.",
        ],
        tip: "Segue a mesma lógica da colocação pronominal padrão do português: afirmativa pede ênclise (Repose-toi !), negativa puxa o pronome para antes do verbo (Ne te couche pas).",
      },
    ],
  },

  "defi-2-7": {
    overview:
      "Descrever lembranças culturais, cenários e hábitos antigos com o imparfait e refinar frases negativas com restrições.",
    grammarPoints: [
      {
        summary:
          "Constrói cenários de fundo, sentimentos, clima e hábitos repetidos no passado, correspondendo perfeitamente ao pretérito imperfeito do português (era, corríamos, fazia).",
        formation:
          "Pegue a forma de nous no presente, retire -ons para obter o radical e adicione -ais, -ais, -ait, -ions, -iez, -aient. Único radical irregular em toda a língua: être → ét- (j’étais, nous étions...).",
        exampleTranslations: [
          "Quando eu era pequena, nós corríamos no jardim todo verão.",
        ],
        tip: "A correspondência entre imparfait e pretérito imperfeito é quase exata, e a formação é uma das mais regulares de todo o francês.",
      },
      {
        summary:
          "Substitua pas por marcadores mais precisos: ne...plus (não...mais), ne...jamais (nunca), ne...rien (nada), ne...personne (ninguém) e a restrição ne...que (só / apenas).",
        exampleTranslations: [
          "Eu não assisto mais à TV, só escuto podcasts.",
        ],
        tip: "Nunca acumule pas com plus, jamais, rien ou personne: diga je ne regarde plus (e nunca je ne regarde pas plus). Ne...que funciona como seulement (só).",
      },
    ],
  },

  "defi-2-8": {
    overview:
      "Contar viagens e paisagens com fluidez usando os pronomes y e en e qualificando ações com advérbios em -ment.",
    grammarPoints: [
      {
        summary:
          "Y substitui um lugar (à/en/dans/chez...) ou à + coisa (penser à → j’y pense); en substitui de + substantivo ou quantidade (parler de → j’en parle).",
        exampleTranslations: [
          "Quioto? Eu fui lá no outono passado e guardo uma bela lembrança de lá.",
        ],
        tip: "Como o português não possui pronomes equivalentes a y e en, vale sempre perguntar qual preposição o verbo pede: se usa à ou indica lugar, use y; se usa de ou quantidade, use en.",
      },
      {
        summary:
          "Descrevem o modo como uma ação acontece (lentement, doucement, facilement, vraiment), em paralelo direto aos advérbios em -mente do português.",
        formation:
          "Use o adjetivo no feminino singular + -ment (lent → lente → lentement); se o masculino já terminar em vogal, basta somar -ment (vrai → vraiment, facile → facilement); adjetivos em -ant/-ent viram -amment/-emment (couramment, prudemment).",
        exampleTranslations: [
          "Nós caminhamos tranquilamente ao longo do rio.",
        ],
        tip: "A regra é irmã da do português (tranquila → tranquilamente / tranquille → tranquillement). Lembre que -amment e -emment têm a mesma pronúncia: /-amã/.",
      },
    ],
  },

  // ==================== Défi 3 (B1) ====================
  "defi-3-1": {
    overview:
      "Narrar mudanças de vida articulando o contraste entre imparfait e passé composé e expressando sentimentos com infinitivo ou subjuntivo.",
    grammarPoints: [
      {
        summary:
          "Use o imparfait para o cenário em curso, o clima ou o estado de fundo, e o passé composé para a ação pontual concluída que faz a narrativa avançar.",
        exampleTranslations: [
          "Chovia suavemente quando o trem entrou na estação.",
        ],
        tip: "Ponte direta com o português: imparfait = pretérito imperfeito (chovia) e passé composé = pretérito perfeito (entrou).",
      },
      {
        summary:
          "Para expressar sentimentos (être ravi, être heureux, avoir peur), o mesmo sujeito pede de + infinitivo, enquanto dois sujeitos diferentes exigem que + subjonctif.",
        exampleTranslations: [
          "Estou feliz por te rever e encantada que você esteja aqui.",
        ],
        tip: "A regra espelha o português: sujeito único usa infinitivo (feliz por te rever); sujeitos distintos pedem que + subjuntivo (encantada que você esteja aqui).",
      },
    ],
  },

  "defi-3-2": {
    overview:
      "Explorar tradições e contos dominando o subjonctif présent e destacando ideias centrais com estruturas de ênfase (mise en relief).",
    grammarPoints: [
      {
        summary:
          "Exigido após que em expressões de necessidade (il faut que), vontade (je veux que), sentimento (je suis content que), dúvida (je doute que) ou concessão (bien que).",
        formation:
          "Pegue a forma de ils/elles no presente e retire -ent para obter o radical de je/tu/il·elle/ils·elles (terminações -e, -es, -e, -ent); em nous/vous, use o radical do imparfait com -ions/-iez. Irregulares essenciais: être (sois/soyons), avoir (aie/ayons), aller (aille/allions), faire (fasse), pouvoir (puisse), savoir (sache) e vouloir (veuille/voulions).",
        exampleTranslations: [
          "É preciso que tiremos um tempo para escutar os mais velhos.",
        ],
        tip: "Mapeia quase diretamente para o presente do subjuntivo em português (il faut que je parte → é preciso que eu parta). Atenção: em francês, verbos de opinião na afirmativa (je pense que) usam indicativo, indo ao subjuntivo na negativa/interrogativa.",
      },
      {
        summary:
          "Coloca em foco exatamente o elemento que você quer destacar em uma história ou opinião usando c’est ... qui / que e ce qui / ce que ... c’est.",
        exampleTranslations: [
          "O que me toca neste conto é a sua simplicidade.",
        ],
        tip: "Funciona como as construções enfáticas O que ... é em português, mas em francês o retomador c’est (ou ce sont) antes do elemento destacado é obrigatório.",
      },
    ],
  },

  "defi-3-3": {
    overview:
      "Falar de línguas e intercâmbios culturais conectando ideias com pronomes relativos compostos e formulando hipóteses no presente.",
    grammarPoints: [
      {
        summary:
          "Usados após preposições (avec, pour, dans, à, de) para retomar coisas ou ideias (para pessoas, em geral prefere-se qui), equivalentes a o qual / a qual / ao qual / do qual em português.",
        formation:
          "Concorde em gênero e número (lequel, laquelle, lesquels, lesquelles) e faça a contração obrigatória com à (auquel, à laquelle, auxquels, auxquelles) e com de (duquel, de laquelle, desquels, desquelles).",
        exampleTranslations: [
          "Eis a língua pela qual me interesso há três anos.",
        ],
        tip: "Verifique sempre a regência do verbo em francês: s’intéresser pede à (à laquelle), mesmo quando em português dizemos interessar-se por (pela qual).",
      },
      {
        summary:
          "Imagina uma situação hipotética no presente ou no futuro (Se eu tivesse..., eu viajaria...). Nunca use o conditionnel imediatamente depois de si.",
        exampleTranslations: [
          "Se eu falasse quatro línguas, leria os romances na versão original.",
        ],
        tip: "Diferença importante em relação ao português: onde dizemos Se eu falasse (imperfeito do subjuntivo), o francês usa o imparfait do indicativo (Si je parlais) combinado com o conditionnel présent (je lirais).",
      },
    ],
  },

  "defi-3-4": {
    overview:
      "Falar de artes cênicas e trajetórias usando o relativo dont, situando ações anteriores no passado com o plus-que-parfait e expressando simultaneidade com o gérondif.",
    grammarPoints: [
      {
        summary:
          "Substitui qualquer complemento introduzido por de (parler de, avoir besoin de, être fier de) ou expressa posse, correspondendo a de que / do qual / cujo(a) em português.",
        exampleTranslations: [
          "É o filme de que eu te falei ontem à noite.",
        ],
        tip: "Não repita de nem use pronome possessivo após dont: diga le livre dont j’ai besoin (o livro de que preciso) e l’auteur dont le roman est célèbre (o autor cujo romance é famoso).",
      },
      {
        summary:
          "Indica uma ação passada anterior a outro acontecimento também no passado, espelho direto do pretérito mais-que-perfeito composto em português (tinha começado, havia partido).",
        formation:
          "Auxiliar avoir ou être no imparfait (j’avais... / j’étais...) + particípio passado, mantendo exatamente as mesmas regras de concordância do passé composé.",
        exampleTranslations: [
          "Quando nós chegamos, o espetáculo já tinha começado.",
        ],
        tip: "Se você já domina o imparfait e o passé composé, o plus-que-parfait sai naturalmente: basta colocar o auxiliar no imparfait.",
      },
      {
        summary:
          "Mostra duas ações simultâneas praticadas pelo mesmo sujeito ou o meio/modo pelo qual algo é feito, em paralelo ao gerúndio do português.",
        formation:
          "Pegue a forma de nous no presente, retire -ons, acrescente -ant e coloque en na frente (nous lisons → en lisant). Apenas três irregulares: en étant (être), en ayant (avoir) e en sachant (savoir).",
        exampleTranslations: [
          "Eu aprendo muito lendo um pouco toda manhã.",
        ],
        tip: "Atenção à grande diferença com o português: o francês nunca usa gérondif para ação em andamento (estou lendo ≠ je suis en lisant; use je suis en train de lire ou apenas je lis).",
      },
    ],
  },

  "defi-3-5": {
    overview:
      "Debater hiperconexão e hábitos digitais articulando concessão, finalidade e ações anteriores no subjuntivo com o subjonctif passé.",
    grammarPoints: [
      {
        summary:
          "Reconhece um contraste ou obstáculo: bien que e quoique (embora / ainda que) pedem oração no subjonctif, enquanto malgré (apesar de) vai seguido diretamente de substantivo.",
        exampleTranslations: [
          "Embora chova, nós saímos para caminhar sem celular.",
          "Apesar do cansaço, ela terminou o seu artigo.",
        ],
        tip: "O espelho com o português é ótimo (embora + subjuntivo; apesar de + substantivo). Evite a armadilha de traduzir apesar de que como malgré que — na norma padrão, use bien que.",
      },
      {
        summary:
          "Expressa finalidade com pour / afin de + infinitivo quando o sujeito é o mesmo nas duas partes, e com pour que / afin que + subjonctif quando os sujeitos são diferentes.",
        exampleTranslations: [
          "Eu desativo as notificações para continuar concentrada.",
          "Ele fala devagar para que todo mundo entenda.",
        ],
        tip: "Funciona exatamente como em português: mesmo sujeito → para + infinitivo; sujeitos diferentes → para que + subjuntivo.",
      },
      {
        summary:
          "Usado após um gatilho de subjuntivo quando a ação subordinada aconteceu antes do verbo principal, equivalente ao pretérito perfeito composto do subjuntivo (que você tenha conseguido).",
        formation:
          "Auxiliar avoir ou être no subjonctif présent (que j’aie, que tu aies... / que je sois, que tu sois...) + particípio passado.",
        exampleTranslations: [
          "Estou feliz que você tenha conseguido se desconectar neste fim de semana.",
        ],
        tip: "Mesma correspondência exata com o português: je suis contente que tu aies pu = estou feliz que você tenha conseguido.",
      },
    ],
  },

  "defi-3-6": {
    overview:
      "Analisar consumo responsável e mídia alternando a ênfase na voz passiva e relatando falas no passado com o discurso indireto.",
    grammarPoints: [
      {
        summary:
          "Coloca o foco sobre quem ou o que recebe a ação, conjugando être no tempo desejado e sempre concordando o particípio passado com o sujeito.",
        formation:
          "Être (no tempo verbal necessário: est vendu, a été votée, sera réparé) + particípio passado (em concordância com o sujeito) + par (agente da ação) ou de (sentimento/estado).",
        exampleTranslations: [
          "Estes produtos são fabricados por artesãos locais.",
          "Esta marca é apreciada por todos.",
        ],
        tip: "Igual à voz passiva analítica do português (ser + particípio), mas atenção à preposição do agente: par para ações concretas e de para sentimentos ou estados (appréciée de tous).",
      },
      {
        summary:
          "Quando o verbo introdutor está no passado (elle a dit que...), o tempo verbal da fala original recua um passo na concordância temporal.",
        formation:
          "Após verbo declarativo no passado (a dit, a expliqué, a affirmé): présent → imparfait (viens → venait), passé composé → plus-que-parfait (ai fini → avait fini) e futur simple → conditionnel présent (viendrai → viendrait).",
        exampleTranslations: [
          "Ela explicou que comprava menos on-line.",
          "Ele prometeu que consertaria o seu celular.",
        ],
        tip: "A transposição dos tempos é idêntica à do português (venho → vinha; terminei → tinha terminado; virei → viria).",
      },
    ],
  },

  "defi-3-7": {
    overview:
      "Argumentar sobre ecologia e meio ambiente distinguindo nuances de causa e consequência e precisando condições além do si.",
    grammarPoints: [
      {
        summary:
          "Diferencie a origem e o resultado dos fatos: grâce à (causa positiva + substantivo), à cause de (causa negativa + substantivo), puisque (motivo já conhecido = já que) e si bien que (consequência natural = de modo que).",
        exampleTranslations: [
          "Graças às ciclovias, muitos moradores andam de bicicleta.",
        ],
        tip: "Grâce à (graças a) e à cause de (por causa de) mantêm o mesmo valor positivo/negativo do português. Como em português, comme (como) com valor de causa vem sempre no início da frase.",
      },
      {
        summary:
          "Vá além do si básico para impor condições estritas (à condition que + subjonctif) ou prevenir imprevistos (au cas où + conditionnel).",
        exampleTranslations: [
          "Nós teremos sucesso contanto que cada um mude seus hábitos.",
          "Leve uma garrafinha caso faça calor.",
        ],
        tip: "À condition que segue o português (contanto que + subjuntivo), mas atenção a au cas où: enquanto em português usamos subjuntivo (caso faça calor), o francês exige conditionnel (au cas où il ferait chaud).",
      },
    ],
  },

  "defi-3-8": {
    overview:
      "Debater engajamento cívico e reivindicações sociais com estruturas de destaque, verbos de vontade, particípio composto e condicional jornalístico.",
    grammarPoints: [
      {
        summary:
          "Destaque o que provoca indignação, esperança ou debate em questões sociais, escolhendo ce qui, ce que ou ce dont conforme a regência do verbo e fechando com c’est / ce sont.",
        formation:
          "Combine o pronome com a função sintática antes de c’est / ce sont: ce qui + verbo (sujeito), ce que + sujeito + verbo (objeto direto) e ce dont + verbo regido por de.",
        exampleTranslations: [
          "O que é novo é a variedade das reivindicações.",
          "Aquilo de que me orgulho é ter compreendido as ideias principais.",
        ],
        tip: "Não esqueça ce dont sempre que o verbo pedir de (être fier de, avoir besoin de): equivale a aquilo de que em português.",
      },
      {
        summary:
          "Gradue exigências do tom polido (j’aimerais, je souhaite) ao firme (je réclame, j’exige, j’ordonne), usando infinitivo com sujeito único e que + subjonctif com sujeitos distintos.",
        formation:
          "Mesmo sujeito → infinitivo (Je souhaite participer; J’exige d’être écoutée); sujeitos diferentes → vouloir / souhaiter / réclamer / exiger / ordonner + que + subjonctif.",
        exampleTranslations: [
          "Nós exigimos que as empresas alcancem a paridade.",
          "Os moradores reivindicam que a prefeitura aja contra o barulho.",
        ],
        tip: "Falso amigo importante: réclamer significa reivindicar / exigir (não apenas reclamar no sentido de se queixar, que é se plaindre ou râler). Vocabulário-chave da unidade: une revendication, le mécontentement, la grogne, le ras-le-bol, ne rien lâcher.",
      },
      {
        summary:
          "Forma escrita e formal para expressar uma causa anterior (tendo constatado..., tendo brigado...) quando as duas orações compartilham exatamente o mesmo sujeito.",
        formation:
          "Construa com ayant ou étant (com concordância!) + particípio passado; na negativa, ne ... pas envolve ayant/étant (n’ayant pas reçu, s’étant disputée).",
        exampleTranslations: [
          "Não tendo constatado nenhuma diminuição dos incômodos, renovo o meu pedido.",
          "Tendo brigado com todos os seus vizinhos, ela decidiu se mudar.",
        ],
        tip: "Equivale diretamente ao gerúndio composto formal do português (tendo constatado, tendo brigado), muito comum em cartas oficiais e petições.",
      },
      {
        summary:
          "A imprensa e os debates usam o conditionnel présent para relatar dados ou estudos ainda não confirmados, frequentemente junto de expressões idiomáticas de indignação como broyer du noir, avoir le sang chaud e être la partie émergée de l’iceberg.",
        exampleTranslations: [
          "Segundo este relatório, 7,7 milhões de pessoas estariam em situação de emprego precário.",
          "Resmungar deixaria a pessoa mais lúcida, mas é preciso evitar o pessimismo.",
        ],
        tip: "O jornalismo brasileiro usa o mesmo recurso com o futuro do pretérito (estariam, deixaria). Nas expressões: broyer du noir = ficar remoendo tristeza/pessimismo; avoir le sang chaud = ter sangue quente; la partie émergée de l’iceberg = a ponta do iceberg.",
      },
    ],
  },

  "defi-3-9": {
    overview:
      "Refletir sobre diversidade, escolhas e direitos humanos usando o conditionnel passé, hipóteses irreais no passado, estruturas de necessidade e conectores temporais.",
    grammarPoints: [
      {
        summary:
          "Expressa arrependimentos no passado (j’aurais adoré), reprovações (tu aurais dû) ou informações passadas ainda não confirmadas no jornalismo (le patron l’aurait embauchée).",
        formation:
          "Auxiliar avoir ou être no conditionnel présent (j’aurais... / je serais...) + particípio passado (com concordância quando o auxiliar é être). Pares mais frequentes: j’aurais voulu, j’aurais aimé, tu aurais dû, vous auriez pu.",
        exampleTranslations: [
          "Eu teria adorado tanto produzir essa reportagem!",
          "Você deveria ter soado o alarme mais cedo.",
        ],
        tip: "Espelho direto do futuro do pretérito composto em português (teria adorado, deveria ter soado, teria contratado).",
      },
      {
        summary:
          "Reimagina um desfecho passado que não aconteceu (Se eu tivesse..., teria...). Nunca coloque o conditionnel logo após si.",
        formation:
          "Par fixo para hipóteses irreais no passado: Si + plus-que-parfait (avais / étais + PP) → conditionnel passé (aurais / serais + PP). Compare com a hipótese no presente: Si + imparfait → conditionnel présent.",
        exampleTranslations: [
          "Se ela tivesse obtido o mestrado, a empresa a teria contratado.",
          "Se eu tivesse feito teatro no ensino médio, eu talvez teria entrado no conservatório.",
        ],
        tip: "Atenção ao modo após si: em português usamos mais-que-perfeito do subjuntivo (Se ela tivesse obtido), mas em francês usa-se o plus-que-parfait do indicativo (Si elle avait obtenu).",
      },
      {
        summary:
          "Defenda direitos, paridade e solidariedade combinando adjetivos impessoais (utile, nécessaire, important, essentiel, indispensable, impératif, primordial) com de + infinitivo (regra geral) ou que + subjonctif (sujeito específico).",
        formation:
          "Use il est + adjetivo + de + infinitivo para uma verdade geral, e il est + adjetivo + que + subjonctif quando especificar quem deve agir.",
        exampleTranslations: [
          "É indispensável ser autônomo e solidário.",
          "É primordial que os deputados cumpram suas promessas sobre a paridade.",
        ],
        tip: "Mesma divisão do português entre infinitivo e subjuntivo, mas lembre-se da preposição obrigatória de antes do infinitivo em francês (Il est indispensable d’être ≠ É indispensável ser). Note também tenir ses promesses = cumprir suas promessas.",
      },
      {
        summary:
          "Observe a divisão de modo nos conectores temporais: avant que exige subjonctif, enquanto après que e une fois que pedem indicatif. Use n’importe qui / quoi / où / quand / comment para qualquer pessoa, coisa, lugar, hora ou jeito.",
        formation:
          "avant que + subjonctif (avant qu’il parte); après que / une fois que + indicatif (après qu’il est arrivé, une fois que tu auras fini); n’importe + pronome interrogativo (qui, quoi, où, quand, comment).",
        exampleTranslations: [
          "Antes que a assembleia votasse essa lei, o debate durou meses.",
          "Depois que a guerra eclodiu, voluntários o acolheram; qualquer pessoa pode ajudar.",
        ],
        tip: "O contraste de modo combina com o português (antes que + subjuntivo; depois que + indicativo). Na fala coloquial, « Tu dis n’importe quoi ! » significa « Você está falando besteira / nada a ver! ».",
      },
    ],
  },
};
