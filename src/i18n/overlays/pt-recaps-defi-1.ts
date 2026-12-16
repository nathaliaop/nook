import type { LessonRecapPtOverlay } from "../types";

export const PT_DEFI_1_RECAP_OVERLAYS: Record<string, LessonRecapPtOverlay> = {
  // ==================== Défi 1 (A1) : 8 Units x 4 Lessons ====================
  "defi-1-1": {
    overview:
      "Dar os primeiros passos em francês: apresentar-se, escolher entre tu e vous, usar os artigos definidos, conjugar être e avoir no presente, contar e falar de profissões.",
    grammarPoints: [
      {
        summary:
          "Apresente-se com je m’appelle, domine os pronomes pessoais sujeito (je, tu, il, elle, on, nous, vous, ils, elles) e escolha tu para amigos ou colegas e vous para tratamento formal ou plural.",
        exampleTranslations: [
          "Olá, eu me chamo Clara. E o senhor / a senhora, como se chama?",
          "Oi! Como você se chama? Eu sou o Lucas.",
        ],
        tip: "Em francês o pronome sujeito é obrigatório: nunca omita o je ou o tu como fazemos em português.",
      },
      {
        summary:
          "Todo substantivo em francês tem gênero e número: le (masc. sing.), la (fem. sing.), l’ (singular antes de vogal ou h mudo) e les (todos os plurais).",
        exampleTranslations: [
          "O cinema, a música, a arquitetura e as línguas francófonas.",
          "O hotel fica perto da estação de trem, no centro da cidade.",
        ],
        tip: "Atenção ao gênero de palavras parecidas que mudam do português para o francês: un livre (o livro), mas une dent (o dente) e la mer (o mar).",
      },
      {
        summary:
          "Domine os dois verbos centrais do francês: être (identidade, nacionalidade, profissão, estado) e avoir (idade, posse e expressões como avoir un rendez-vous).",
        formation:
          "Tanto être quanto avoir são completamente irregulares no presente. Memorize as seis pessoas e cuide da liaison em nous avons, vous avez, ils ont e ils sont:",
        exampleTranslations: [
          "Eu sou brasileira e tenho vinte e oito anos.",
          "Nós somos estudantes e temos aula de francês às segundas-feiras.",
        ],
        tip: "Igual ao português, a idade usa sempre avoir (J’ai vingt-huit ans) e nunca être.",
      },
      {
        summary:
          "Conte de 0 a 100 (soixante-dix = 70, quatre-vingts = 80, quatre-vingt-dix = 90), forme ordinais com -ième (premier/première, deuxième) e flexione profissões no feminino (-e, -euse, -trice, -ère ou invariáveis em -e).",
        exampleTranslations: [
          "É a minha primeira aula de francês, na sala vinte e quatro, no terceiro andar.",
          "Ele é garçom e músico, ela é garçonete e musicista.",
        ],
        tip: "Para lembrar dos números de 70 a 99, pense na soma: 70 = 60 + 10 (soixante-dix), 80 = 4 x 20 (quatre-vingts) e 90 = 4 x 20 + 10 (quatre-vingt-dix).",
      },
    ],
  },

  "defi-1-2": {
    overview:
      "Fazer perguntas do dia a dia, usar preposições com cidades e países, conjugar venir e aller, expressar gostos, negar com ne... pas e concordar com moi aussi ou moi non plus.",
    grammarPoints: [
      {
        summary:
          "Faça perguntas cotidianas usando entonação ascendente, est-ce que para perguntas de sim/não, palavras interrogativas (où, quand, comment, pourquoi, combien) e quel / quelle / quels / quelles concordando com o substantivo.",
        exampleTranslations: [
          "Você mora em Lyon? Qual é o seu bairro favorito?",
          "Qual língua vocês falam e onde vocês trabalham?",
        ],
        tip: "Est-ce que não se traduz ao pé da letra: ele apenas sinaliza de forma neutra e polida que a frase é uma pergunta.",
      },
      {
        summary:
          "Países terminados em -e costumam ser femininos (la France, l’Italie), com poucas exceções masculinas (le Mexique, le Cambodge, le Mozambique, le Zimbabwe). Ajuste a preposição conforme gênero, letra inicial e número.",
        formation:
          "Use a mesma preposição tanto para localização (être / habiter) quanto para destino (aller):",
        exampleTranslations: [
          "Eu moro em Montreal, no Canadá, mas trabalho com frequência na França.",
          "Eles vão para os Estados Unidos e para a Espanha neste verão.",
        ],
        tip: "Memorize o trio rápido: à + cidade (à Paris), en + país feminino ou vogal (en France, en Iran), au + país masculino (au Brésil), aux + plural (aux États-Unis).",
      },
      {
        summary:
          "Fale de origem com venir de (du / de / d’ / des) e de deslocamento ou bem-estar com aller (je vais à... / comment allez-vous ?).",
        formation:
          "Memorize os radicais irregulares no presente de venir (vien- / ven- / vienn-) e aller (vai- / va- / all- / vont):",
        exampleTranslations: [
          "Eu venho do Brasil e meus amigos vêm da Bélgica.",
          "Como você vai? Nós vamos ao museu hoje à tarde.",
        ],
        tip: "Com venir + país de origem, use de (de France, d’Italie) para países femininos ou com vogal, du (du Brésil) para masculinos e des (des États-Unis) para plurais.",
      },
      {
        summary:
          "Expresse gostos com aimer / adorer / détester + artigo definido ou infinitivo, negue com ne (n’) + verbo + pas (trocando un/une/des por de/d’) e concorde usando moi aussi (após afirmativa) ou moi non plus (após negativa).",
        exampleTranslations: [
          "Eu adoro café, mas não gosto de chá. Eu também não!",
          "Você tem bicicleta? Não, eu não tenho bicicleta, mas tenho um patinete.",
        ],
        tip: "Após verbos de gosto (aimer, adorer, détester), use sempre artigo definido mesmo na negativa: Je n’aime pas le thé (nunca pas de thé).",
      },
    ],
  },

  "defi-1-3": {
    overview:
      "Apresentar a família e os amigos com determinantes possessivos, concordância de adjetivos, contraste entre c’est e il/elle est, nacionalidades e conectores básicos.",
    grammarPoints: [
      {
        summary:
          "Em francês, os determinantes possessivos concordam em gênero e número com o substantivo possuído (e NÃO com quem possui): son père / sa mère significa tanto o pai/a mãe dele quanto dela.",
        formation:
          "Escolha a linha conforme o possuidor e a coluna conforme o substantivo possuído (masc. sing. / fem. sing. / plural):",
        exampleTranslations: [
          "Aqui estão meu irmão, minha irmã e meus avós.",
          "Paul apresenta sua amiga, sua prima e seus colegas de trabalho.",
        ],
        tip: "Antes de substantivo feminino singular iniciado por vogal ou h mudo, usa-se mon / ton / son para evitar choque de vogais: mon amie, ton école, son histoire.",
      },
      {
        summary:
          "Os adjetivos concordam em gênero e número com o substantivo que qualificam: em geral adiciona-se -e no feminino e -s no plural, com padrões importantes como -eux → -euse, -if → -ive e irregulares (beau/belle, nouveau/nouvelle).",
        exampleTranslations: [
          "Meu tio é alto e esportivo, minha tia é alta e esportiva.",
          "Eles estão felizes e são muito simpáticos, elas estão felizes e sorridentes.",
        ],
        tip: "Se o adjetivo masculino já termina em -e (como timide, drôle, sympathique), ele não ganha outro -e no feminino.",
      },
      {
        summary:
          "Use c’est / ce sont antes de determinante + substantivo ou nome próprio (c’est un ami, c’est Marie), e use il / elle est diretamente antes de adjetivo ou de profissão e nacionalidade sem artigo (il est médecin, elle est gentille).",
        exampleTranslations: [
          "Este é o meu melhor amigo. Ele é arquiteto e muito engraçado.",
          "Estas são minhas vizinhas: elas são canadenses e estudantes de arte.",
        ],
        tip: "Regra de ouro: apareceu um artigo ou possessivo (un, la, mon)? Use c’est. Veio direto adjetivo ou profissão sem artigo? Use il / elle est.",
      },
      {
        summary:
          "Forme o feminino das nacionalidades com -e (français → française), -ienne (brésilien → brésilienne) ou mantenha -e invariável (suisse, belge), e conecte ideias com et (adição), ou (escolha) e mais (contraste).",
        exampleTranslations: [
          "Ela é italiana e suíça, mas mora em Paris.",
          "Seu colega é mexicano ou colombiano?",
        ],
        tip: "Em francês, o adjetivo de nacionalidade escreve-se com inicial minúscula (elle est brésilienne), mas o substantivo leva maiúscula (c’est une Brésilienne).",
      },
    ],
  },

  "defi-1-4": {
    overview:
      "Descrever um imóvel, localizar móveis e objetos, falar de cores e materiais e expressar possibilidades e regras de convivência com pouvoir, devoir e il faut.",
    grammarPoints: [
      {
        summary:
          "Apresente cômodos e móveis com o invariável il y a (há / tem), negue com il n’y a pas de / d’ (removendo un/une/des) e dê uma impressão geral com c’est + adjetivo masculino singular.",
        exampleTranslations: [
          "No meu apartamento há dois quartos e uma sala grande, mas não há varanda.",
          "É iluminado e tranquilo, é super agradável!",
        ],
        tip: "Em português dizemos “tem dois quartos”, mas em francês nunca use avoir sozinho para existência: diga sempre il y a (invariável no singular e no plural).",
      },
      {
        summary:
          "Localize pessoas, lugares e objetos com precisão usando preposições simples (dans, sur, sous, devant, derrière, entre) e compostas com de (à côté de, en face de, au milieu de, à droite de, à gauche de).",
        exampleTranslations: [
          "O abajur está sobre a mesa de centro, ao lado do sofá.",
          "A escrivaninha fica na frente da janela, entre a estante e a cama.",
        ],
        tip: "Lembre-se da contração obrigatória após preposições com de: à côté de + le canapé vira à côté du canapé, e en face de + les fenêtres vira en face des fenêtres.",
      },
      {
        summary:
          "A maioria dos adjetivos de cor concorda normalmente (vert/verte, blanc/blanche), exceto marron e orange que são invariáveis. Indique materiais com en + material (en bois, en verre, en métal, en coton).",
        exampleTranslations: [
          "Comprei uma mesa de madeira clara e quatro cadeiras brancas.",
          "As cortinas são laranja e o tapete marrom é de lã.",
        ],
        tip: "Cores que vêm de frutas ou objetos (marron, orange) nunca recebem -e nem -s: des rideaux orange, des chaussures marron.",
      },
      {
        summary:
          "Expresse o que é permitido ou possível com pouvoir + infinitivo, obrigação pessoal com devoir + infinitivo e regras ou necessidades gerais com o impessoal il faut + infinitivo.",
        formation:
          "Conjugue pouvoir (peux / pouv- / peuv-) ou devoir (dois / dev- / doiv-), ou use o invariável il faut, sempre seguidos diretamente de um verbo no infinitivo:",
        exampleTranslations: [
          "Você pode usar a cozinha, mas deve limpar depois do jantar.",
          "Neste prédio, é preciso separar o lixo e respeitar o silêncio após as 22 horas.",
        ],
        tip: "Il faut equivale a “é preciso / tem que” e só existe na 3ª pessoa (il). Na negativa, il ne faut pas indica proibição (“não se deve / não pode”).",
      },
    ],
  },

  "defi-1-5": {
    overview:
      "Falar da rotina diária usando verbos pronominais, conjugar sortir, dormir e prendre, dizer as horas, expressar duração e marcar a frequência das atividades.",
    grammarPoints: [
      {
        summary:
          "Descreva a rotina diária com verbos pronominais: coloque o pronome reflexivo correspondente (me, te, se, nous, vous, se) logo antes do verbo conjugado e envolva pronome e verbo com ne... pas na negativa.",
        formation:
          "Combine cada pronome sujeito ao seu pronome reflexivo (faça elisão de me/te/se para m’/t’/s’ antes de vogal ou h mudo):",
        exampleTranslations: [
          "Durante a semana, eu acordo às sete horas e me levanto imediatamente.",
          "No domingo, nós não nos levantamos cedo e vamos dormir tarde.",
        ],
        tip: "Com nous e vous o pronome parece duplicado (nous nous levons, vous vous couchez) e isso está 100% correto em francês.",
      },
      {
        summary:
          "Tanto sortir quanto dormir perdem a consoante final do radical no singular (je sors, tu dors, il sort, elle dort) e a recuperam no plural (nous sortons, vous dormez, ils sortent, elles dorment).",
        exampleTranslations: [
          "Quantas horas por noite você dorme? Eu durmo sete horas.",
          "Nas sextas-feiras à noite, saímos com amigos enquanto nossos vizinhos já estão dormindo.",
        ],
        tip: "Esse mesmo padrão de duas bases vale para partir (je pars / nous partons) e servir (je sers / nous servons).",
      },
      {
        summary:
          "Conjugue prendre (je prends, tu prends, il prend, nous prenons, vous prenez, ils prennent) e use-o para refeições, transportes e hábitos (prendre le petit déjeuner, prendre le métro, prendre une douche).",
        exampleTranslations: [
          "Eu pego o ônibus às oito horas e tomo um café no escritório.",
          "No fim de semana, eles aproveitam sem pressa e tomam café da manhã ao sol.",
        ],
        tip: "Prendre traduz “pegar” e “tomar” em dezenas de expressões cotidianas. Atenção ao duplo n apenas em ils/elles prennent.",
      },
      {
        summary:
          "Diga as horas com Il est... heure(s) (et quart, et demie, moins le quart, midi, minuit), expresse duração com de... à... ou pendant e marque frequência com toujours, souvent, parfois, rarement e ne... jamais.",
        exampleTranslations: [
          "São oito e quinze: eu trabalho das nove às dezoito horas.",
          "Eu faço esporte com frequência de manhã, mas nunca corro à noite.",
        ],
        tip: "Em francês sempre se usa il est (no singular) para horas: Il est huit heures (nunca ils sont huit heures).",
      },
    ],
  },

  "defi-1-6": {
    overview:
      "Conversar sobre lazer, esportes, música e convites com artigos contraídos, os verbos faire e jouer, o pronome on, a diferença entre pour e parce que e descrições de personalidade.",
    grammarPoints: [
      {
        summary:
          "Nunca diga à le, à les, de le ou de les em francês: contraia-os automaticamente para au, aux, du e des, mantendo à la, à l’, de la e de l’ separados.",
        formation:
          "Contraia à e de com le e les, e mantenha la / l’ separados:",
        exampleTranslations: [
          "Eu vou ao cinema com amigos e depois à biblioteca.",
          "É a entrada do parque, bem em frente às quadras de tênis.",
        ],
        tip: "É muito parecido com o português (ao = au, aos = aux, do = du, dos = des), só que no feminino o francês não contrai (à la, de la).",
      },
      {
        summary:
          "Use faire de (du, de la, de l’) para esportes individuais e hobbies, jouer à (au, à la, aux) para jogos e esportes coletivos, e jouer de (du, de la, de l’) para instrumentos musicais.",
        exampleTranslations: [
          "Aos sábados, eu faço trilha e jogo tênis.",
          "Minha irmã toca violão, mas não pratica esportes.",
        ],
        tip: "Atenção à negativa com faire: Je fais du sport vira Je ne fais pas de sport (mas jouer à mantém o artigo: Je ne joue pas au tennis).",
      },
      {
        summary:
          "Use on (conjugado como il/elle) para “a gente / nós” na fala cotidiana ou para sujeito indeterminado. Explique um objetivo com pour + infinitivo e uma causa com parce que + oração completa.",
        exampleTranslations: [
          "A gente vai ao show hoje à noite porque adoramos essa banda.",
          "Eu faço ioga para relaxar depois do trabalho.",
        ],
        tip: "On equivale perfeitamente ao nosso “a gente” no Brasil: sentido de nós, mas verbo sempre na 3ª pessoa do singular (on va, on adore).",
      },
      {
        summary:
          "Descreva traços de caráter (généreux, timide, optimiste, curieux) e faça, aceite ou recuse convites naturalmente com Ça te dit de... ?, Tu veux... ?, Avec plaisir !, Volontiers ! ou Désolé(e), je ne peux pas.",
        exampleTranslations: [
          "Topa ir ao teatro na sexta-feira? Sim, com prazer!",
          "Que pena, não estou livre no sábado, mas podemos nos ver no domingo.",
        ],
        tip: "Ça te dit de + infinitivo é uma das formas mais naturais em francês para dizer “topa...? / está a fim de...?”.",
      },
    ],
  },

  "defi-1-7": {
    overview:
      "Falar de planos próximos com o futur proche, evitar repetições com o pronome y e os pronomes COD (le, la, l’, les), dar orientações no imperativo e apontar itens com demonstrativos.",
    grammarPoints: [
      {
        summary:
          "Fale de planos próximos usando aller (no presente) + infinitivo, coloque ne... pas em volta de aller (je ne vais pas partir) e organize a sequência dos eventos com d’abord, ensuite, puis e enfin.",
        exampleTranslations: [
          "Amanhã, eu vou primeiro visitar o bairro e depois vou almoçar no mercado.",
          "Neste fim de semana, nós não vamos ficar em casa: vamos viajar para a praia.",
        ],
        tip: "Funciona exatamente como o nosso “vou fazer” em português (je vais visiter), sendo a forma mais usada no francês falado para planos futuros.",
      },
      {
        summary:
          "Evite repetir um lugar introduzido por à, en, dans, sur ou chez substituindo-o por y logo antes do verbo conjugado (ou antes do infinitivo no futur proche).",
        exampleTranslations: [
          "Você vai com frequência à livraria? Sim, eu vou lá toda semana.",
          "Vocês vão viajar para a Bretanha? Sim, vamos passar três dias lá.",
        ],
        tip: "Em francês você não pode simplesmente dizer “Oui, je vais”: é preciso incluir o y (Oui, j’y vais).",
      },
      {
        summary:
          "Substitua um objeto direto (pessoa ou coisa sem preposição) por me, te, le/la/l’, nous, vous ou les diretamente antes do verbo (ou antes do infinitivo quando houver dois verbos).",
        formation:
          "Combine o pronome COD com o substantivo retomado e coloque-o ANTES do verbo (ou ANTES do infinitivo com aller / pouvoir / vouloir):",
        exampleTranslations: [
          "Este casaco é lindo: eu o acho muito elegante, vou experimentá-lo.",
          "Estes sapatos? Eu os adoro, mas não vou comprá-los hoje.",
        ],
        tip: "Diferente do português coloquial (em que costumamos omitir o pronome), o francês exige o COD antes do verbo: Je le connais (nunca je connais sozinho).",
      },
      {
        summary:
          "Dê direções ou conselhos usando as formas de tu, nous e vous do imperativo (retirando o -s final em verbos -er e em aller no tu: tourne ! va !) e aponte objetos com ce (m. cons.), cet (m. vogal/h), cette (f.) e ces (pl.).",
        exampleTranslations: [
          "Pegue esta rua, vire à esquerda e olhe para este prédio antigo.",
          "Experimente este chapéu e estes óculos, eles ficam muito bem em você!",
        ],
        tip: "Não confunda cet (masculino singular antes de vogal/h, como cet immeuble) com cette (feminino singular, como cette rue): a pronúncia é idêntica!",
      },
    ],
  },

  "defi-1-8": {
    overview:
      "Fazer compras, falar de gastronomia com artigos partitivos e advérbios de quantidade e relatar experiências concluídas no passé composé com avoir, être, concordância e negação.",
    grammarPoints: [
      {
        summary:
          "Expresse uma quantidade indeterminada de algo (como comida ou bebida) com du (m.), de la (f.), de l’ (vogal/h) ou des (pl.). Em frases negativas, todos os partitivos viram de / d’ (exceto com être).",
        formation:
          "Escolha o partitivo conforme gênero e som inicial em frases afirmativas, e troque tudo por de / d’ após ne... pas:",
        exampleTranslations: [
          "De manhã, eu como pão, geleia e tomo água fresca.",
          "Eu tomo café, mas não coloco açúcar e não tomo leite.",
        ],
        tip: "Em português dizemos apenas “como pão”, sem artigo. Em francês, o partitivo é obrigatório: Je mange du pain (nunca je mange pain).",
      },
      {
        summary:
          "Especifique quantidades com un peu de, beaucoup de, assez de, trop de, un kilo de, une bouteille de (sempre de / d’ SEM artigo!) e mantenha o e em nous mangeons para conservar o som suave do g.",
        exampleTranslations: [
          "Nós comemos muitas frutas, um pouco de chocolate e pouco sal.",
          "Comprei um quilo de tomates e uma garrafa de azeite de oliva na feira.",
        ],
        tip: "Erro muito comum para brasileiros: dizer beaucoup des fruits. Após advérbios de quantidade, usa-se sempre de / d’ puro (beaucoup de fruits, un peu d’eau).",
      },
      {
        summary:
          "Relate ações concluídas no passado usando avoir ou être no presente + particípio passado. A maioria dos verbos usa avoir, enquanto verbos de deslocamento (aller, venir, partir, arriver, rester, tomber, naître, mourir) e todos os pronominais usam être.",
        formation:
          "Combine avoir ou être no presente + particípio passado (regulares -er → -é, -ir → -i e irregulares essenciais):",
        exampleTranslations: [
          "Ontem à noite, eu preparei um gratinado e tomamos um bom suco de maçã.",
          "No sábado, fui ao restaurante e pedi uma sobremesa deliciosa.",
        ],
        tip: "O passé composé equivale ao nosso pretérito perfeito (“comi, fui, fiz”). Com verbos como aller e venir, lembre que o auxiliar é être (je suis allé), e não avoir.",
      },
      {
        summary:
          "Com être, o particípio passado concorda com o sujeito (-e, -s, -es), enquanto com avoir ele permanece invariável em relação ao sujeito. Na negativa, coloque ne... pas ao redor do auxiliar (e NÃO do particípio).",
        exampleTranslations: [
          "Marie chegou ao meio-dia, mas suas irmãs não vieram.",
          "Nós não provamos o bolo, e ela não foi dormir tarde.",
        ],
        tip: "Na negativa do passé composé, o pas vai sempre entre o auxiliar e o particípio: Je n’ai pas mangé, Elle n’est pas venue, Elle ne s’est pas couchée.",
      },
    ],
  },
};
