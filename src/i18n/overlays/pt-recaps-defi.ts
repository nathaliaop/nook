import type { LessonRecapPtOverlay } from "../types";

export const PT_DEFI_RECAP_OVERLAYS: Record<string, LessonRecapPtOverlay> = {
  // ==================== Défi 2 (A2) — 8 Units × 4 Lessons ====================
  "defi-2-1": {
    overview:
      "Falar de consumo responsável, e-commerce e objetos do cotidiano com pronomes relativos (qui, que, où), comparativo, pronomes demonstrativos e revisão do passé composé.",
    grammarPoints: [
      {
        summary:
          "Conecte duas frases sem repetir o substantivo: qui = sujeito (seguido de verbo), que = objeto direto (seguido de sujeito + verbo), où = lugar ou momento no tempo.",
        exampleTranslations: [
          "É um aplicativo que ajuda a doar objetos.",
          "O objeto que comprei vem da feira onde vou aos domingos.",
        ],
        tip: "Em português usamos “que” para quase tudo. Em francês, observe o que vem logo depois: verbo → qui. Sujeito + verbo → que.",
      },
      {
        summary:
          "Compare qualidades (plus/moins/aussi + adj.), quantidades (plus de / moins de / autant de + substantivo) ou ações, e atenção ao duplo t de jeter (je jette / nous jetons).",
        formation:
          "Memorize os dois comparativos irregulares essenciais: bon → meilleur(e)(s) (nunca plus bon) e bien → mieux (nunca plus bien).",
        exampleTranslations: [
          "Consertar custa mais barato do que comprar novo. Não jogo mais fora meus aparelhos antigos.",
        ],
        tip: "Igual ao português (melhor / mieux), nunca diga plus bon nem plus bien.",
      },
      {
        summary:
          "Retome um substantivo já mencionado sem repeti-lo usando celui, celle, ceux, celles seguidos de -ci / -là, de + substantivo ou de um pronome relativo (celui qui / celle que).",
        exampleTranslations: [
          "Você prefere este caderno ou aquele que é apagável?",
          "Essas invenções são úteis, sobretudo as do cotidiano.",
        ],
        tip: "Equivale a “o que / a que / os de / aquele que” em português. Nunca aparecem sozinhos sem complemento.",
      },
      {
        summary:
          "Retome o passé composé para narrar ações concluídas e invenções. Com être, o particípio concorda com o sujeito. Com avoir, concorda apenas com um COD que venha antes do verbo.",
        formation:
          "Verifique primeiro o auxiliar (être ou avoir) e acrescente -e (fem.) e/ou -s (pl.) quando houver concordância obrigatória.",
        exampleTranslations: [
          "Jean-Louis Orengo criou um talher três-em-um que rapidamente se tornou famoso.",
          "Os objetos que ela reciclou foram expostos no salão.",
        ],
        tip: "Com verbos pronominais, não há concordância se houver um objeto direto logo depois (Elle s’est lavé les mains).",
      },
    ],
  },

  "defi-2-2": {
    overview:
      "Discutir saúde, mitos médicos e terapias alternativas usando o superlativo, vocabulário de sintomas, interrogação total/parcial e pronomes COI.",
    grammarPoints: [
      {
        summary:
          "Expresse o grau máximo ou mínimo dentro de um grupo ao comparar hábitos de saúde, remédios ou ideias do dia a dia.",
        exampleTranslations: [
          "O sono é o melhor remédio contra o cansaço.",
          "É a doença mais frequente no inverno.",
        ],
        tip: "Depois do superlativo, usa-se sempre de (e nunca dans): le meilleur remède de la liste.",
      },
      {
        summary:
          "Explique sintomas em uma consulta médica usando avoir mal au / à la / à l’ / aux + parte do corpo, avoir de la fièvre e être enrhumé(e).",
        exampleTranslations: [
          "Estou com dor de garganta e febre desde ontem à noite.",
        ],
        tip: "Em francês usa-se avoir mal à + parte do corpo (literalmente “ter dor na garganta”), sempre com o artigo contraído (au dos, à la tête, aux yeux).",
      },
      {
        summary:
          "Faça perguntas de sim/não (entonação, est-ce que ou inversão sujeito-verbo) e perguntas abertas com où, quand, comment, pourquoi, combien e quel(le).",
        exampleTranslations: [
          "Você já experimentou musicoterapia? Desde quando está com dor nas costas?",
        ],
        tip: "Na inversão com il/elle/on quando o verbo termina em vogal, insira -t- por eufonia (Parle-t-il ?).",
      },
      {
        summary:
          "Substitua uma pessoa introduzida por à (parler à, conseiller à, téléphoner à, prescrire à). O pronome lui serve tanto para ele quanto para ela!",
        exampleTranslations: [
          "O médico lhe receita um comprimido de manhã, ao meio-dia e à noite.",
          "Meus amigos andam muito estressados: eu lhes recomendo meditação.",
        ],
        tip: "Atenção: lui = a ele OU a ela, leur (sem -s!) = a eles OU a elas.",
      },
    ],
  },

  "defi-2-3": {
    overview:
      "Explorar gastronomia local e culinária francesa usando o pronome en, expressões de progressão, pronomes interrogativos (lequel), imperativo com pronomes e opiniões sobre sabores.",
    grammarPoints: [
      {
        summary:
          "Use en para substituir de + substantivo ou quantidades, e de plus en plus / de moins en moins para descrever tendências culinárias em evolução.",
        exampleTranslations: [
          "Pratos caseiros? Eu os preparo cada vez com mais frequência.",
        ],
        tip: "Mesmo quando o português omite o pronome (“eu preparo mais”), o francês exige en antes do verbo (j’en prépare).",
      },
      {
        summary:
          "Pergunte “qual / quais?” concordando em gênero e número com o prato, ingrediente ou receita já citado.",
        exampleTranslations: [
          "Entre essas duas receitas camaronesas, qual você prefere?",
        ],
        tip: "Combine com o gênero do substantivo retomado: un plat → lequel, une recette → laquelle, des épices (f.p.) → lesquelles.",
      },
      {
        summary:
          "No imperativo afirmativo, os pronomes vão DEPOIS do verbo com hífen (me → moi, te → toi, mangez-en !). No imperativo negativo, ficam ANTES do verbo.",
        formation:
          "Use tu, nous e vous do presente sem pronome sujeito. Em verbos -er (e aller), retire o -s de tu, mas mantenha o -s antes de en e y (Manges-en !).",
        exampleTranslations: [
          "Prove este prato e acrescente um pouco de sal! Não o cozinhe demais.",
        ],
        tip: "Pequeno detalhe clássico: Mange ! (sem -s), mas Manges-en ! (com -s para fazer ligação sonora).",
      },
      {
        summary:
          "Avalie sabores, texturas e hábitos à mesa usando je trouve que / je pense que + indicativo e advérbios de intensidade (un peu, assez, très, vraiment, trop).",
        exampleTranslations: [
          "Acho este molho bem apimentado, mas realmente delicioso.",
        ],
        tip: "Trouver que funciona exatamente como “achar que” no português brasileiro.",
      },
    ],
  },

  "defi-2-4": {
    overview:
      "Falar de esportes, saúde e valores esportivos com o futur simple, conselhos e negação (ne...plus/jamais), conditionnel présent e conectores de causa, consequência e finalidade.",
    grammarPoints: [
      {
        summary:
          "Fale de metas esportivas, eventos futuros e previsões usando o futur simple.",
        formation:
          "Use o infinitivo inteiro como radical (tirando o -e final nos verbos em -re) + terminações -ai, -as, -a, -ons, -ez, -ont. Principais radicais irregulares: ser-, aur-, ir-, fer-, pourr-, voudr-, viendr-, verr-.",
        exampleTranslations: [
          "No ano que vem, eu correrei uma meia-maratona e nós iremos ao estádio.",
        ],
        tip: "As terminações do futur simple são idênticas ao presente de avoir (ai, as, a, ons, ez, ont).",
      },
      {
        summary:
          "Recomende atividades (je te conseille de, je te suggère de) e contraste hábitos com ne... plus (não mais) e ne... jamais (nunca).",
        exampleTranslations: [
          "Não pego mais o elevador. Eu te aconselho a caminhar vinte minutos por dia.",
        ],
        tip: "Nunca acumule pas com plus ou jamais: diga je ne prends plus (nunca je ne prends pas plus).",
      },
      {
        summary:
          "Dê conselhos gentis (tu devrais, il faudrait), faça sugestões educadas (on pourrait) ou imagine ideais no esporte.",
        formation:
          "Use exatamente o mesmo radical do futur simple + as terminações do imparfait (-ais, -ais, -ait, -ions, -iez, -aient).",
        exampleTranslations: [
          "Você deveria se aquecer antes de correr. Poderíamos nos inscrever juntos.",
        ],
        tip: "Equivale diretamente ao futuro do pretérito em português (deveria = devrais, poderíamos = pourrions).",
      },
      {
        summary:
          "Conecte argumentos com naturalidade: parce que + oração / grâce à + causa positiva, donc / c’est pour ça que / alors (consequência) e pour / afin de + infinitivo (finalidade).",
        exampleTranslations: [
          "Graças ao esporte por prescrição médica, ele dorme melhor, então treina para manter a forma.",
        ],
        tip: "Use grâce à apenas para causas positivas (“graças a”). Para causas negativas, usa-se à cause de.",
      },
    ],
  },

  "defi-2-5": {
    overview:
      "Conversar sobre estudos, formação online e projetos de carreira com desejos, quand + futur simple, condição com si, momentos de uma ação e expressões de duração.",
    grammarPoints: [
      {
        summary:
          "Expresse objetivos acadêmicos com j’aimerais / je voudrais / j’espère + infinitivo e use futur simple após quand (diferente do português “quando eu terminar”).",
        exampleTranslations: [
          "Espero concluir meu mestrado. Quando eu terminar meus estudos, trabalharei no exterior.",
        ],
        tip: "Cuidado com a interferência do português: depois de quand no futuro, o francês usa futur simple (quand je finirai), e não o subjuntivo como em português.",
      },
      {
        summary:
          "Expresse condições realistas sobre estudos ou carreira: use o presente logo após si (nunca futur simple após si!), combinado com futur simple, presente ou imperativo.",
        exampleTranslations: [
          "Se você fizer um MOOC neste verão, vai melhorar rapidamente seu currículo.",
        ],
        tip: "Regra de ouro: jamais use futur simple nem conditionnel logo depois de si.",
      },
      {
        summary:
          "Situe o estágio exato de uma ação: venir de + inf. (acabar de), être en train de + inf. (estar fazendo agora), aller + inf. (estar prestes a fazer).",
        exampleTranslations: [
          "Acabei de terminar o módulo 2 e estou revisando para a prova.",
        ],
        tip: "Être en train de é a forma idiomática francesa para o nosso gerúndio contínuo (“estou revisando”).",
      },
      {
        summary:
          "Diferencie duração contínua até hoje (depuis), duração delimitada (pendant) e tempo decorrido no passado (il y a + duração).",
        exampleTranslations: [
          "Estudo online há dois anos. Obtive meu diploma há seis meses.",
        ],
        tip: "Em português “há” serve para ambos os casos. Em francês, se a ação ainda continua hoje, use sempre depuis + presente!",
      },
    ],
  },

  "defi-2-6": {
    overview:
      "Tratar de bem-estar no trabalho, novas formas de emprego e entrevistas usando expressões de emoção, obrigação/permissão e discurso indireto no presente.",
    grammarPoints: [
      {
        summary:
          "Compartilhe sentimentos no trabalho usando être ravi(e)/stressé(e)/inquiet(ète) de, se sentir épanoui(e) e avoir envie/peur de.",
        exampleTranslations: [
          "Sinto-me muito mais tranquila desde que trabalho remotamente.",
        ],
        tip: "Com o mesmo sujeito, use sempre de + infinitivo (Je suis contente de travailler ici).",
      },
      {
        summary:
          "Explique regras profissionais com precisão: il faut / devoir / être obligé de (obrigação), il est interdit de / ne pas devoir (proibição), pouvoir / avoir le droit de (permissão).",
        exampleTranslations: [
          "Aqui temos o direito de escolher nossos horários, mas é proibido enviar e-mails no domingo.",
        ],
        tip: "Atenção à negação: ne pas devoir significa “não dever / ser proibido”, enquanto ne pas être obligé de significa “não ser obrigatório”.",
      },
      {
        summary:
          "Relate falas de colegas ou recrutadores usando um verbo introdutor + que (ou de + infinitivo para conselhos/ordens), ajustando os pronomes.",
        exampleTranslations: [
          "A recrutadora explica que a vaga começa em setembro e me aconselha a enviar meu portfólio.",
        ],
        tip: "Quando o verbo introdutor está no presente (elle explique que), os tempos verbais da frase original não mudam.",
      },
      {
        summary:
          "Transforme perguntas diretas em indiretas: perguntas de sim/não usam si, « qu’est-ce que » vira ce que e « qu’est-ce qui » vira ce qui.",
        exampleTranslations: [
          "Ela me perguntou se eu gostava de trabalhar em equipe e o que eu procurava em uma start-up.",
        ],
        tip: "Nunca mantenha est-ce que nem a inversão no discurso indireto (diga elle demande où tu habites).",
      },
    ],
  },

  "defi-2-7": {
    overview:
      "Descrever patrimônio, lugares culturais e literatura usando o imparfait, localização espacial, expressões de duração (dès, en, jusqu’à), negação complexa e restrição (ne...que).",
    grammarPoints: [
      {
        summary:
          "Pinte cenários, prédios antigos, sensações e hábitos repetidos no passado (“costumava fazer / fazia”).",
        formation:
          "Pegue a forma de nous no presente, retire -ons para achar o radical e adicione -ais, -ais, -ait, -ions, -iez, -aient. Único radical irregular em todo o francês: être → ét-.",
        exampleTranslations: [
          "Antigamente, este bairro era industrial. Os moradores iam pouco ao museu.",
        ],
        tip: "Corresponde diretamente ao pretérito imperfeito do português (era, fazíamos, iam).",
      },
      {
        summary:
          "Descreva arquitetura, museus e livros situando elementos com clareza (au centre, au premier plan, au fond, à gauche de, en face de).",
        exampleTranslations: [
          "No centro da praça encontra-se uma midiateca luminosa de vidro e madeira.",
        ],
        tip: "Use se trouver / se situer para variar além de il y a ao descrever monumentos.",
      },
      {
        summary:
          "Dê precisão temporal com dès (a partir de já), en (tempo total gasto para concluir algo) e jusqu’à (até um limite).",
        exampleTranslations: [
          "Li este romance em três dias. A livraria fica aberta das nove às vinte horas.",
        ],
        tip: "En mede o tempo necessário para completar uma tarefa (j’ai lu ce livre en trois jours), diferente de dans (daqui a).",
      },
      {
        summary:
          "Expresse ausência total com ne... rien (nada), ne... personne (ninguém) e ne... aucun(e) + substantivo singular, e restrinja a um único elemento com ne... que (“apenas / só”).",
        exampleTranslations: [
          "Não conheço ninguém aqui que não goste de nenhum romance. Eu só leio livros de bolso.",
        ],
        tip: "Ne... que funciona exatamente como seulement (“só / apenas”), sem ideia de negação.",
      },
    ],
  },

  "defi-2-8": {
    overview:
      "Contar viagens e descrever paisagens com advérbios em -ment, alternância passé composé / imparfait, pronomes y/en + posição do adjetivo e o gérondif.",
    grammarPoints: [
      {
        summary:
          "Descreva o modo como você viaja ou aproveita um lugar (tranquillement, facilement, vraiment, prudemment).",
        formation:
          "Adjetivo no feminino singular + -ment (ou masculino + -ment se já terminar em vogal). Adjetivos em -ant/-ent viram -amment/-emment.",
        exampleTranslations: [
          "Caminhamos tranquilamente ao longo da costa.",
        ],
        tip: "Paralelo direto aos advérbios em -mente do português (lentement = lentamente, facilement = facilmente).",
      },
      {
        summary:
          "Combine imparfait (paisagem, clima, estado emocional) com passé composé (acontecimentos pontuais que fizeram a viagem avançar).",
        exampleTranslations: [
          "Fazia um sol magnífico quando descobrimos este pequeno vilarejo.",
        ],
        tip: "Pense em imparfait como o cenário de fundo e passé composé como a foto de um momento exato.",
      },
      {
        summary:
          "Use y para lugares / à + coisa, en para de + substantivo/quantidades, e lembre que adjetivos curtos comuns (beau, petit, grand, vieux, nouveau) vêm antes do substantivo.",
        exampleTranslations: [
          "Quioto? Eu fui lá no outono passado e guardo uma lembrança maravilhosa de lá.",
        ],
        tip: "Y substitui “lá / nisso”. En substitui “disso / de lá”.",
      },
      {
        summary:
          "Mostre duas ações simultâneas do mesmo sujeito (“enquanto faz”) ou o meio (“fazendo”).",
        formation:
          "Pegue a forma de nous no presente, retire -ons, adicione -ant e coloque en na frente. Apenas 3 irregulares: en étant, en ayant, en sachant.",
        exampleTranslations: [
          "Descobrimos de verdade um país conversando com seus moradores.",
        ],
        tip: "Só use gérondif quando os dois verbos tiverem exatamente o mesmo sujeito.",
      },
    ],
  },

  // ==================== Défi 3 (B1) — 9 Units × 4 Lessons ====================
  "defi-3-1": {
    overview:
      "Evocar lembranças, origens familiares e projetos futuros com a alternância imparfait/passé composé, concordância com avoir, projetos, pronomes possessivos e oposição.",
    grammarPoints: [
      {
        summary:
          "Construa narrativas de memória e origem contrastando cenário e hábitos contínuos (imparfait) com marcos concluídos no passado (passé composé).",
        exampleTranslations: [
          "Chovia suavemente quando meus avós deixaram seu vilarejo.",
        ],
        tip: "Funciona exatamente como a dupla pretérito imperfeito + pretérito perfeito no português.",
      },
      {
        summary:
          "Com avoir, o particípio passado concorda em gênero e número APENAS quando o objeto direto (COD) aparece ANTES do verbo (via que, la/les ou combien de).",
        exampleTranslations: [
          "As cartas que minha avó guardou contam sua trajetória.",
        ],
        tip: "Pergunte “guardou o quê?” antes do verbo: se a resposta já apareceu (les lettres que...), o particípio concorda (gardées).",
      },
      {
        summary:
          "Expresse sonhos de mudança e projetos futuros usando avoir l’intention de, envisager de, compter + infinitivo ao lado do futur simple.",
        exampleTranslations: [
          "Estou pensando em passar um ano no Québec e contarei minhas lembranças em fotos.",
        ],
        tip: "Compter + infinitivo significa “pretender / planejar fazer algo”, sem a preposição de!",
      },
      {
        summary:
          "Evite repetir substantivos possuídos com le mien / la mienne / les leurs e contraste duas realidades com alors que ou tandis que.",
        exampleTranslations: [
          "A trajetória dele é muito diferente da minha: ele mora na cidade enquanto eu prefiro o campo.",
        ],
        tip: "Os pronomes possessivos sempre levam artigo definido (le mien = o meu, du mien = do meu).",
      },
    ],
  },

  "defi-3-2": {
    overview:
      "Debater tradições culturais e narrar contos com il faut que + subjonctif présent, mise en relief com c’est...qui/que, revisão de pronomes complementos e pronomes tônicos.",
    grammarPoints: [
      {
        summary:
          "Obrigatório após que ao expressar necessidade (il faut que), conselho, desejo ou sentimento sobre tradições e códigos culturais.",
        formation:
          "Pegue a forma de ils/elles no presente, tire -ent para obter o radical e adicione -e, -es, -e, -ions, -iez, -ent. Exceção de dois radicais: quando o verbo muda o radical em nous no imparfait, nous/vous usam esse radical (prendre: que je prenne, mas que nous prenions, venir: que je vienne, mas que nous venions, boire: que je boive, mas que nous buvions).",
        exampleTranslations: [
          "É preciso reservar um tempo para ouvir os mais velhos.",
        ],
        tip: "Muito próximo do presente do subjuntivo em português, mas lembre-se de que após il faut que o subjonctif é sempre obrigatório.",
      },
      {
        summary:
          "Destaque uma pessoa, tradição ou detalhe específico da frase usando c’est / ce sont + elemento + qui (sujeito) ou que (objeto).",
        exampleTranslations: [
          "É esta festa de família que reúne toda a vila a cada inverno.",
        ],
        tip: "Usa-se qui quando o elemento destacado é o sujeito do verbo seguinte, e que quando é o objeto.",
      },
      {
        summary:
          "Mantenha a narrativa fluida sem repetir personagens ou lugares: COD (le/la/les), COI (lui/leur), y (lugares/à) e en (de/quantidades).",
        exampleTranslations: [
          "O griô conhece esses contos de cor: ele os conta às crianças e lhes explica o sentido deles.",
        ],
        tip: "Na ordem dupla de pronomes: me/te/nous/vous → le/la/les → lui/leur → y → en.",
      },
      {
        summary:
          "Use os pronomes tônicos (moi, toi, lui, elle, nous, vous, eux, elles) após preposições (avec eux, chez moi, sans elle), para ênfase ou depois de c’est.",
        exampleTranslations: [
          "Ele adora lendas antigas. Sem elas, esqueceríamos nossa história.",
        ],
        tip: "Nunca diga *avec il* ou *pour ils*: depois de preposição, use sempre lui (masc. sing.) e eux (masc. pl.).",
      },
    ],
  },

  "defi-3-3": {
    overview:
      "Explorar a riqueza das línguas com pronomes relativos compostos (lequel/duquel/auquel), verbos de opinião (indicativo vs. subjonctif), indefinidos e hipóteses com si + imparfait.",
    grammarPoints: [
      {
        summary:
          "Usados após preposições (avec, pour, dans, à, de) para retomar coisas ou ideias (para pessoas, qui costuma ser preferido).",
        formation:
          "Concorde em gênero e número. Contraia à + lequel → auquel/auxquels/auxquelles e de + lequel → duquel/desquels/desquelles.",
        exampleTranslations: [
          "Eis a língua pela qual me interesso há três anos.",
        ],
        tip: "Espelho de “o qual / à qual / dos quais” em português.",
      },
      {
        summary:
          "Opinião afirmativa pede indicativo (je pense que c’est utile). Opinião negativa ou interrogativa com inversão expressa dúvida e aciona o subjonctif (je ne pense pas que ce soit vrai).",
        exampleTranslations: [
          "Acredito que o latim ajuda a entender o francês, mas não acho que seja obrigatório.",
        ],
        tip: "Exatamente como em português: “acho que é” (indicativo) vs. “não acho que seja” (subjuntivo)!",
      },
      {
        summary:
          "Quantifique línguas, falantes ou empréstimos linguísticos de forma imprecisa com certain(e)s, plusieurs, quelques e chacun(e).",
        exampleTranslations: [
          "Várias línguas regionais ainda sobrevivem, e certas palavras vêm diretamente do árabe.",
        ],
        tip: "Plusieurs é sempre invariável (sem feminino) e seguido de plural.",
      },
      {
        summary:
          "Imagine uma hipótese presente ou futura (“Se todos falássemos a mesma língua, perderíamos diversidade”). Nunca use conditionnel logo após si!",
        exampleTranslations: [
          "Se todos falássemos a mesma língua, perderíamos uma grande riqueza cultural.",
        ],
        tip: "Em português usamos imperfeito do subjuntivo (“se falássemos”). Em francês usa-se sempre o imparfait do indicativo (si nous parlions).",
      },
    ],
  },

  "defi-3-4": {
    overview:
      "Falar de teatro, circo, ópera e cinema com o pronome dont, participe présent, plus-que-parfait e expressões de anterioridade, posterioridade e simultaneidade.",
    grammarPoints: [
      {
        summary:
          "Substitui qualquer complemento introduzido por de (parler de, avoir besoin de, être fier de ou posse “cujo/cuja”).",
        exampleTranslations: [
          "É a peça de teatro de que todo mundo está falando nesta temporada.",
        ],
        tip: "Um único pronome (dont) cobre “de que”, “do qual” e “cujo/a”. Nunca repita de depois dele.",
      },
      {
        summary:
          "Forma invariável em -ant (sem en) usada em críticas e programas culturais para substituir qui + verbo (“um festival que reúne...”).",
        exampleTranslations: [
          "É um circo que mistura acrobacias, música ao vivo e teatro.",
        ],
        tip: "Ao contrário do adjetivo verbal, o participe présent com complemento verbal nunca varia em gênero ou número.",
      },
      {
        summary:
          "Expresse uma ação passada que ocorreu ainda antes de outro fato no passado (“tinha feito”) ao resumir enredos ou carreiras.",
        formation:
          "Auxiliar (avoir ou être no imparfait) + participe passé (com concordância quando o auxiliar for être ou houver COD anterior).",
        exampleTranslations: [
          "Quando chegamos, o espetáculo já tinha começado.",
        ],
        tip: "Equivale exatamente ao pretérito mais-que-perfeito composto do português (tinha começado = avait commencé).",
      },
      {
        summary:
          "Organize cenas no tempo: avant de + infinitivo (antes de), après + infinitivo passado (depois de ter feito), pendant que / alors que / au moment où (ao mesmo tempo).",
        exampleTranslations: [
          "Depois de cumprimentar o público, os atores deixaram o palco enquanto a plateia aplaudia.",
        ],
        tip: "Atenção ao clássico do francês: après exige infinitivo passado (après avoir salué), nunca infinitivo simples.",
      },
    ],
  },

  "defi-3-5": {
    overview:
      "Analisar aplicativos, redes sociais e engajamento digital usando concessão, pronomes indefinidos, finalidade com pour que e o subjonctif passé.",
    grammarPoints: [
      {
        summary:
          "Reconheça um contraste (“embora / apesar de”). Bien que pede oração com subjonctif. Malgré pede diretamente um substantivo (nunca *malgré que*).",
        exampleTranslations: [
          "Embora os aplicativos sejam práticos, prefiro ler no papel.",
          "Apesar do analfabetismo digital, muitas oficinas ajudam iniciantes.",
        ],
        tip: "Même si pede indicativo (“mesmo que” no sentido real), enquanto bien que exige subjonctif.",
      },
      {
        summary:
          "Refira-se a usuários ou comportamentos digitais de forma geral respeitando a concordância verbal (chacun / personne → singular, tous → plural).",
        exampleTranslations: [
          "Todo mundo usa smartphone, mas cada um tem sua própria forma de ficar conectado.",
        ],
        tip: "Tout le monde leva sempre o verbo no singular (tout le monde utilise), igual a “todo mundo usa”.",
      },
      {
        summary:
          "Use pour / afin de + infinitivo quando os sujeitos são iguais, e pour que / afin que + subjonctif quando os sujeitos são diferentes.",
        exampleTranslations: [
          "Este professor publica vídeos curtos para que seus alunos entendam melhor a lição.",
        ],
        tip: "Mesma regra do português: “para entender” (mesmo sujeito) vs. “para que entendam” (sujeitos diferentes).",
      },
      {
        summary:
          "Use o subjonctif passé após gatilhos de emoção, surpresa ou opinião (ça m’étonne que, je suis contente que) quando a ação ocorreu ANTES do verbo principal.",
        formation:
          "Auxiliar (avoir ou être no subjonctif présent: aie/sois...) + participe passé.",
        exampleTranslations: [
          "Me surpreende que essa campanha nas redes tenha tido tanto impacto.",
        ],
        tip: "Espelho direto do pretérito perfeito composto do subjuntivo em português (“tenha tido” = ait eu).",
      },
    ],
  },

  "defi-3-6": {
    overview:
      "Analisar mídia, checagem de fatos e publicidade com a voz passiva, certeza vs. dúvida, verbos introdutores e discurso indireto no passado.",
    grammarPoints: [
      {
        summary:
          "Destaque quem sofre a ação em notícias e manchetes. Conjugue être no tempo desejado e concorde sempre o particípio passado com o sujeito.",
        formation:
          "être (no tempo alvo) + participe passé (concorda com o sujeito) + par (ação) ou de (estado/sentimento).",
        exampleTranslations: [
          "Essa notícia falsa foi compartilhada por milhares de internautas.",
          "Este programa é apreciado por todos.",
        ],
        tip: "Use de em vez de par com verbos de estado ou sentimento (apprécié de, aimé de, entouré de).",
      },
      {
        summary:
          "Avalie informações na mídia: certeza (je suis sûr que, il est évident que) pede indicativo. Dúvida (je doute que, il est peu probable que) exige subjonctif.",
        exampleTranslations: [
          "Tenho certeza de que esta fonte é confiável, mas duvido que este anúncio diga toda a verdade.",
        ],
        tip: "Cuidado com il est probable que (indicativo) vs. il est peu probable que (subjonctif).",
      },
      {
        summary:
          "Substitua o genérico dire por verbos introdutores precisos (affirmer, préciser, déclarer, reprocher, promettre) que transmitem tom e intenção.",
        exampleTranslations: [
          "A associação critica as marcas por mirarem nas crianças e afirma que uma lei é necessária.",
        ],
        tip: "Reprocher segue a estrutura reprocher à quelqu’un de + infinitivo.",
      },
      {
        summary:
          "Quando o verbo introdutor está no passado (elle a dit que...), recue um degrau o tempo verbal da fala original.",
        formation:
          "Présent → imparfait, Passé composé → plus-que-parfait, Futur simple → conditionnel présent.",
        exampleTranslations: [
          "Ela explicou que sempre verificava suas fontes antes de compartilhar um artigo.",
          "Ele prometeu que reduziria o número de anúncios.",
        ],
        tip: "A concordância temporal é quase idêntica à do português (“vou reduzir” → “prometeu que reduziria”).",
      },
    ],
  },

  "defi-3-7": {
    overview:
      "Debater reciclagem, ecocidadania e mudanças climáticas com condição (à condition que, au cas où), exclusão/inclusão, causa/consequência e expressão do medo.",
    grammarPoints: [
      {
        summary:
          "Vá além do si simples para indicar condições rigorosas ou precauções: à condition que / à moins que + subjonctif. Au cas où + conditionnel.",
        exampleTranslations: [
          "Reduziremos nosso lixo contanto que cada um mude seus hábitos.",
          "Leve uma garrafa para o caso de fazer calor.",
        ],
        tip: "Com o mesmo sujeito, prefira à condition de + infinitivo.",
      },
      {
        summary:
          "Expresse regras de reciclagem e exceções com precisão: sauf / excepté / à l’exception de (exclusão) vs. y compris / inclus (inclusão).",
        exampleTranslations: [
          "Todas as embalagens vão na lixeira amarela, incluindo caixas de papelão, exceto vidro.",
        ],
        tip: "Y compris é invariável antes do substantivo (y compris les boîtes).",
      },
      {
        summary:
          "Explique fenômenos climáticos com clareza: grâce à (causa positiva), à cause de / faute de (causa negativa/falta), si bien que / par conséquent (consequência).",
        exampleTranslations: [
          "A temperatura sobe rapidamente, de modo que certas espécies migram para o norte.",
        ],
        tip: "Faute de significa “por falta de” e vem seguido diretamente de substantivo sem artigo (faute de temps).",
      },
      {
        summary:
          "Expresse preocupação ambiental usando avoir peur de / craindre de + infinitivo (mesmo sujeito) ou avoir peur que / craindre que + subjonctif (sujeitos diferentes).",
        exampleTranslations: [
          "Os moradores temem que a elevação do nível do mar ameace o litoral.",
        ],
        tip: "Na escrita cuidada, o ne expletivo aparece após craindre que (sem valor negativo): craindre que la mer ne menace.",
      },
    ],
  },

  "defi-3-8": {
    overview:
      "Debater desigualdades, movimentos sociais e incivilidades com realce (ce qui/ce que/ce dont), expressão da vontade, participe présent composé e conditionnel de informação incerta.",
    grammarPoints: [
      {
        summary:
          "Destaque o que provoca indignação, esperança ou debate escolhendo ce qui / ce que / ce dont conforme a função gramatical, fechando com c’est / ce sont.",
        formation:
          "ce qui (+ verbo) para sujeito, ce que (+ sujeito + verbo) para objeto direto, ce dont (+ verbo com de).",
        exampleTranslations: [
          "O que é novo é a variedade das reivindicações.",
          "Do que me orgulho é de ter entendido as ideias principais.",
        ],
        tip: "Verifique sempre a regência do verbo: avoir besoin de / être fier de exigem ce dont.",
      },
      {
        summary:
          "Gradue pedidos do educado (j’aimerais, je souhaite) ao firme (je réclame, j’exige, j’ordonne). Mesmo sujeito → infinitivo. Sujeitos diferentes → que + subjonctif.",
        formation:
          "Mesmo sujeito → infinitivo (Je souhaite participer). Sujeitos diferentes → que + subjonctif (Nous exigeons qu’ils agissent).",
        exampleTranslations: [
          "Exigimos que as empresas alcancem a paridade.",
          "Os moradores exigem que a prefeitura aja contra o barulho.",
        ],
        tip: "Lembre o vocabulário-chave da unidade: une revendication, la grogne, le ras-le-bol, ne rien lâcher.",
      },
      {
        summary:
          "Forma escrita elegante para indicar uma causa anterior (“tendo constatado...”, “tendo discutido...”) quando ambas as orações têm o mesmo sujeito.",
        formation:
          "ayant + particípio passado (com avoir) ou étant + particípio passado concordado (com être / pronominais). A negação envolve ayant/étant.",
        exampleTranslations: [
          "Não tendo constatado nenhuma diminuição dos ruídos, renovo meu pedido.",
          "Tendo discutido com todos os vizinhos, ela decidiu se mudar.",
        ],
        tip: "Muito usado em cartas formais de reclamação e redações DELF B1.",
      },
      {
        summary:
          "A imprensa usa o conditionnel présent para relatar fatos ainda não confirmados (“7,7 milhões de pessoas estariam em situação precária”).",
        exampleTranslations: [
          "Segundo este relatório, 7,7 milhões de pessoas estariam em situação de subemprego.",
          "Reclamar tornaria a pessoa mais lúcida, mas é preciso evitar ficar remoendo tristeza.",
        ],
        tip: "Igual ao jornalismo em português (“segundo o relatório, estariam...”).",
      },
    ],
  },

  "defi-3-9": {
    overview:
      "Refletir sobre paridade, estereótipos e direitos humanos com conditionnel passé, hipótese no passado, expressão da necessidade, avant que/après que e n’importe qui/quoi.",
    grammarPoints: [
      {
        summary:
          "Expresse arrependimentos (j’aurais adoré), críticas ou cobranças (tu aurais dû) ou fatos passados não confirmados no jornalismo.",
        formation:
          "Auxiliar (avoir ou être no conditionnel présent: j’aurais / je serais) + participe passé.",
        exampleTranslations: [
          "Eu teria adorado fazer essa reportagem!",
          "Você deveria ter dado o alarme mais cedo.",
        ],
        tip: "Tu aurais dû equivale exatamente a “você deveria ter...”.",
      },
      {
        summary:
          "Reimagine um desfecho passado que não aconteceu (“Se ela tivesse obtido..., a empresa a teria contratado”). Nunca coloque conditionnel logo após si.",
        formation:
          "Si + plus-que-parfait (avais / étais + PP) → conditionnel passé (aurais / serais + PP).",
        exampleTranslations: [
          "Se ela tivesse obtido seu mestrado, a empresa a teria contratado.",
          "Se eu tivesse feito teatro no ensino médio, talvez tivesse entrado no conservatório.",
        ],
        tip: "Contraste com a hipótese no presente (Défi 3 U3): si + imparfait → conditionnel présent.",
      },
      {
        summary:
          "Defenda causas e direitos combinando adjetivos impessoais (utile, nécessaire, important, essentiel, indispensable) com de + infinitivo (geral) ou que + subjonctif (sujeito específico).",
        formation:
          "Verdade geral → il est essentiel de + infinitivo. Sujeito nomeado → il est primordial que + subjonctif.",
        exampleTranslations: [
          "É indispensável ser autônomo e solidário.",
          "É primordial que os deputados cumpram suas promessas sobre a paridade.",
        ],
        tip: "Sempre que você nomear quem deve agir (que les députés...), acione o subjonctif.",
      },
      {
        summary:
          "Atenção à troca de modo: avant que exige subjonctif, enquanto après que e une fois que pedem indicativo! Use n’importe qui / quoi / où / quand / comment para “qualquer pessoa / coisa / lugar...”.",
        formation:
          "avant que + subjonctif, après que / une fois que + indicatif, n’importe + pronome interrogativo.",
        exampleTranslations: [
          "Antes que a assembleia votasse esta lei, o debate durou meses.",
          "Depois que a guerra estourou, voluntários o acolheram. Qualquer pessoa pode ajudar.",
        ],
        tip: "Expressão informal muito comum: « Tu dis n’importe quoi ! » = “Você está falando besteira / qualquer coisa!”.",
      },
    ],
  },
};
