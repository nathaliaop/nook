import type { StudyItemPtOverlay } from "../types";

/**
 * Direct FR -> PT-BR listening overlays for the 17 extra Défi 2–3 listening cards
 * in src/data/seed-defi-listening-2.ts (defi21-listen-2 .. defi39-listen-2).
 */
export const PT_DEFI_EXTRA_LISTENING_OVERLAYS: Record<string, StudyItemPtOverlay> = {
  // ==================== Défi 2 (A2) ====================
  "defi21-listen-2": {
    askHint: "Atente-se ao vocabulário de compras online e entregas, expressões de quantidade e hábitos de consumo.",
    variants: [
      {
        question: "Onde e até quando o destinatário pode retirar a encomenda?",
        correctAnswer: "No ponto de retirada da rua Pasteur até sexta-feira às 19h",
        distractors: [
          "Na agência central dos correios até sábado de manhã",
          "O entregador fará uma nova tentativa amanhã de manhã",
          "No ponto de retirada da rua Pasteur até sexta às 9h",
        ],
        translation:
          "Olá, nosso entregador passou hoje de manhã, mas o senhor estava ausente. Sua encomenda está disponível no ponto de retirada da rua Pasteur até sexta-feira às dezenove horas.",
        note: "vocabulário de e-commerce — livreur, colis, point relais",
      },
      {
        question: "Como mudaram os hábitos de compra do falante no último ano?",
        correctAnswer: "Compra bem menos roupas novas e revende livros antigos e blusas num app de segunda mão",
        distractors: [
          "Encomenda roupas novas todo domingo por um aplicativo de entrega rápida",
          "Parou de comprar livros e só pega emprestado com amigos",
          "Abriu um brechó físico que funciona aos domingos",
        ],
        translation:
          "Há um ano, compro muito menos roupas novas. Passo um tempinho no domingo revendendo meus livros antigos e meus suéteres num aplicativo de segunda mão.",
        note: "quantidade (beaucoup moins de, un peu de) · seconde main",
      },
      {
        question: "O que o atendimento ao cliente explica sobre o erro no pedido?",
        correctAnswer: "Há uma etiqueta de devolução gratuita na caixa e o reembolso leva três dias",
        distractors: [
          "O cliente precisa pagar o frete de retorno e esperar três semanas por um vale-compras",
          "Não é possível reembolsar peças com tamanho errado após abrir a caixa",
          "Um motoboy levará o tamanho certo hoje à noite sem precisar devolver a caixa",
        ],
        translation:
          "Atendimento ao cliente, bom dia: lamentamos o erro de tamanho no seu pedido. Você tem uma etiqueta de devolução gratuita dentro da caixa e o reembolso leva três dias.",
        note: "e-commerce — commande, étiquette de retour, remboursement",
      },
    ],
  },
  "defi22-listen-2": {
    askHint: "Acompanhe os pronomes COD (le, la, les) e COI (lui, leur) para identificar quem faz o quê e para quem.",
    variants: [
      {
        question: "O que o ouvinte precisa manter em segredo de Thomas?",
        correctAnswer: "Que os pais dele também vão ao jantar de aniversário",
        distractors: [
          "O horário e o endereço do restaurante que Sarah reservou",
          "Que Sarah esqueceu de fazer a reserva para o jantar",
          "Que os pais dele não podem ir porque estão viajando",
        ],
        translation:
          "Oi, é a Sarah! Reservei o restaurante para o aniversário do Thomas e mandei o horário para ele, mas acima de tudo não conte a ele que os pais dele também vêm!",
        note: "COI (lui = à Thomas) — envoyer à / dire à",
      },
      {
        question: "Como o falante resolveu o problema do barulho com a vizinha de cima?",
        correctAnswer: "Conversou com ela com calma na escada e ela prometeu abaixar o som",
        distractors: [
          "Deixou um bilhete irritado na porta dela e ligou para o síndico",
          "Evitou a vizinha na escada e comprou protetores auriculares",
          "Convidou a vizinha para tocar música porque ela toca piano",
        ],
        translation:
          "Minha vizinha de cima colocava música muito alta à noite. Ontem, cruzei com ela na escada, conversei com ela com calma e ela me prometeu abaixar o som.",
        note: "COD (l’ai croisée) vs. COI (lui ai parlé, m’a promis)",
      },
      {
        question: "O que a colega vai fazer com os slides da apresentação?",
        correctAnswer: "Enviar os slides corrigidos para os colegas antes das 14h",
        distractors: [
          "Pedir para o ouvinte revisar e corrigir tudo até as 16h",
          "Apagar os slides antigos e refazer a apresentação inteira amanhã",
          "Imprimir os slides e entregá-los durante o almoço",
        ],
        translation:
          "Oi, reli os slides da nossa apresentação hoje de manhã: corrigi tudo e vou enviá-los para os nossos colegas antes das quatorze horas.",
        note: "COD plural (les = les diapositives) + concordância (corrigées)",
      },
    ],
  },
  "defi23-listen-2": {
    askHint: "Repare nos comparativos (plus/moins/aussi... que), superlativos (le plus / le meilleur) e detalhes de localização.",
    variants: [
      {
        question: "Como esse apartamento de um quarto se compara ao imóvel antigo do ouvinte?",
        correctAnswer: "Muito mais silencioso e iluminado, embora um pouco menor",
        distractors: [
          "Muito maior, mas mais barulhento por dar para uma avenida movimentada",
          "Mais escuro e menor, porém mais barato que o antigo",
          "Exatamente do mesmo tamanho e luminosidade, com varanda para a rua",
        ],
        translation:
          "Este apartamento de um quarto dá para um pátio interno: é muito mais silencioso e iluminado que seu imóvel antigo, mesmo sendo um pouco menor.",
        note: "comparativos — beaucoup plus ... que / un peu plus petit",
      },
      {
        question: "O que o falante diz sobre morar em Toulouse?",
        correctAnswer: "O aluguel custa quase metade e a beira do canal é o bairro mais agradável",
        distractors: [
          "O aluguel é quase o dobro do de Paris, sobretudo perto do canal",
          "Sente falta de Paris porque a região do canal é lotada demais",
          "O aluguel é igual, mas o deslocamento demora muito mais em Toulouse",
        ],
        translation:
          "Desde que saí de Paris para Toulouse, meu aluguel custa quase duas vezes menos. Para mim, a beira do canal é realmente o bairro mais agradável da cidade.",
        note: "moins cher (comparativo) · le plus agréable (superlativo)",
      },
      {
        question: "Qual é a vantagem do segundo apartamento compartilhado?",
        correctAnswer: "Tem a melhor cozinha e uma varanda grande e ensolarada",
        distractors: [
          "Fica colado na estação de metrô",
          "Tem aluguel mais baixo e menos colegas de apartamento",
          "Fica mais perto da universidade do que o primeiro",
        ],
        translation:
          "Visitei duas repúblicas hoje de manhã: a primeira é mais perto do metrô, mas a segunda tem a melhor cozinha e uma varanda grande e ensolarada.",
        note: "plus proche de · la meilleure (superlativo irregular de bon)",
      },
    ],
  },
  "defi24-listen-2": {
    askHint: "Observe o passé composé com être vs. avoir e as concordâncias do particípio passado nos relatos.",
    variants: [
      {
        question: "O que aconteceu durante a trilha de domingo nos Alpes?",
        correctAnswer: "Eles se perderam um pouco perto do lago, mas conseguiram descer antes de escurecer",
        distractors: [
          "Cancelaram a trilha cedo porque o caminho para o lago estava interditado",
          "Precisaram passar a noite num abrigo de montanha perto do lago",
          "Chegaram ao lago já de noite e voltaram de ônibus",
        ],
        translation:
          "No domingo, saímos cedo para fazer trilha nos Alpes. A gente se perdeu um pouco perto do lago, mas no fim conseguimos descer antes da noite.",
        note: "passé composé com être — sommes partis, s’est perdus, est redescendus",
      },
      {
        question: "O que aconteceu depois que a falante saiu correndo de casa?",
        correctAnswer: "Percebeu que esqueceu as chaves, voltou ao 4º andar e ainda assim pegou o traslado",
        distractors: [
          "Perdeu o traslado porque ficou trancada para fora do prédio",
          "Esqueceu a carteira no traslado e precisou voltar a pé",
          "Ficou em casa porque não conseguiu achar as chaves",
        ],
        translation:
          "Que manhã! Saí de casa correndo, esqueci minhas chaves em cima da mesa e tive que subir de volta ao quarto andar. Por sorte, ainda peguei minha van!",
        note: "être (je suis sortie) vs. avoir (j’ai oublié, j’ai dû, j’ai eu)",
      },
      {
        question: "O que descobrimos sobre a história da livraria?",
        correctAnswer: "Duas irmãs a fundaram em 1995 e reformaram totalmente a sala de leitura no ano passado",
        distractors: [
          "Dois irmãos a compraram no ano passado depois de 30 anos fechada",
          "Abriu em 1995 como café e só começou a vender livros no ano passado",
          "As irmãs venderam a livraria no ano passado para se aposentar",
        ],
        translation:
          "Esta livraria comemora trinta anos! Duas irmãs a fundaram em mil novecentos e noventa e cinco e, no ano passado, reformaram inteiramente a sala de leitura.",
        note: "concordância com COD antes de avoir — l’ont fondée (la librairie)",
      },
    ],
  },
  "defi25-listen-2": {
    askHint: "Fique atento aos pronomes relativos (qui, que, où) e ao futur simple em contextos de trabalho e estudos.",
    variants: [
      {
        question: "O que o recrutador vai fazer amanhã?",
        correctAnswer: "Enviar o link da entrevista para a vaga que o ouvinte viu no site",
        distractors: [
          "Cancelar a entrevista porque a vaga já foi preenchida",
          "Oferecer o emprego imediatamente sem entrevista nem visita",
          "Pedir para o ouvinte enviar um segundo currículo pelo site",
        ],
        translation:
          "Olá, estou ligando sobre a vaga que você viu no nosso site. Amanhã enviaremos o link para a entrevista e depois você visitará o escritório onde a equipe trabalha.",
        note: "relativos (que, où) · futur simple (enverrons, visiterez)",
      },
      {
        question: "Onde estarão amanhã as empresas que recrutam estagiários bilíngues?",
        correctAnswer: "No saguão B",
        distractors: [
          "Na biblioteca universitária",
          "Somente online por videoconferência",
          "No prédio A na próxima segunda-feira",
        ],
        translation:
          "Lembrete aos estudantes: as empresas que recrutam estagiários bilíngues estarão presentes amanhã no hall B. Lembre-se de levar um currículo que valorize seus projetos.",
        note: "pronome relativo sujeito (qui) · futur simple (seront)",
      },
      {
        question: "O que a pessoa vai começar em setembro?",
        correctAnswer: "Um curso de design digital que ela mesma escolheu",
        distractors: [
          "Um curso obrigatório de gestão indicado pelo chefe",
          "Um emprego em tempo integral como professora de design gráfico",
          "Um ano sabático para decidir se quer mudar de carreira",
        ],
        translation:
          "Em setembro, vou começar uma formação em design digital que eu mesma escolhi. É uma área que me apaixona e finalmente terei uma profissão mais criativa.",
        note: "que (COD) / qui (sujeito) · futur simple (commencerai, aurai)",
      },
    ],
  },
  "defi26-listen-2": {
    askHint: "Repare no condicional de conselho (vous devriez, vous pourriez) e no imperativo com pronomes (reposez-vous, mettez-y).",
    variants: [
      {
        question: "Que conselhos são dados para o tornozelo?",
        correctAnswer: "Evitar correr esta semana, passar a pomada duas vezes ao dia, descansar e pôr gelo à noite",
        distractors: [
          "Continuar correndo devagar toda manhã e evitar colocar gelo",
          "Tomar antibióticos duas vezes ao dia e voltar aos esportes amanhã",
          "Passar a pomada uma vez por semana e deixar o tornozelo na água quente",
        ],
        translation:
          "Para o seu tornozelo, você deveria evitar correr esta semana. Aplique esta pomada duas vezes por dia, descanse bem e coloque gelo nele à noite.",
        note: "condicional de conselho (devriez) · imperativo + pronomes (reposez-vous, mettez-y)",
      },
      {
        question: "O que o podcast de bem-estar recomenda para quem trabalha sentado?",
        correctAnswer: "Fazer uma pausa de cinco minutos a cada hora, alongar as costas e não pular a caminhada do almoço",
        distractors: [
          "Trabalhar direto no almoço para conseguir sair mais cedo do escritório",
          "Fazer exercícios intensos por uma hora toda manhã antes do café",
          "Levantar-se apenas uma vez por dia, pouco antes de ir para casa",
        ],
        translation:
          "Se você trabalha sentado o dia todo, poderia fazer uma pausa de cinco minutos a cada hora. Alongue as costas e dê uma caminhada ao meio-dia: não pule essa caminhada!",
        note: "pourriez (conselho) · imperativo afirmativo (étirez-vous) vs. negativo (ne la sautez pas)",
      },
      {
        question: "O que a secretaria do médico lembra o paciente de fazer?",
        correctAnswer: "Levar o cartão de saúde na quinta ou retornar a ligação hoje se precisar remarcar",
        distractors: [
          "Cancelar a consulta de quinta porque o Dr. Laurent está viajando",
          "Chegar sem nenhum documento e pagar apenas em dinheiro",
          "Ligar na quinta de manhã para confirmar o novo endereço da clínica",
        ],
        translation:
          "Olá, aqui é da secretaria do doutor Laurent. Para sua consulta de quinta-feira, lembre-se de trazer sua carte Vitale e nos ligue de volta ainda hoje se precisar mudar o horário.",
        note: "imperativo + pronome (rappelez-nous) · saúde (carte Vitale)",
      },
    ],
  },
  "defi27-listen-2": {
    askHint: "Preste atenção ao imparfait descritivo, às negações complexas (ne... rien, ne... personne, ne... plus) e à restrição ne... que.",
    variants: [
      {
        question: "O que o audioguia do museu revela sobre o pintor?",
        correctAnswer: "Ele costumava pintar o porto ao amanhecer, mas só vendeu dois quadros em vida",
        distractors: [
          "Pintava principalmente à noite e ficou rico vendendo dezenas de telas",
          "Nunca pintou cenas ao ar livre e se recusava a vender obras",
          "Só pintou duas cenas do porto depois de se aposentar nos anos 1880",
        ],
        translation:
          "Nos anos mil oitocentos e oitenta, esse pintor sempre saía ao amanhecer para captar a luz do porto. No entanto, em vida, ele só vendeu dois quadros.",
        note: "imparfait de hábito (sortait) · restrição ne ... que (apenas / só)",
      },
      {
        question: "Como a crítica e o público reagiram à peça de ontem à noite?",
        correctAnswer: "A peça foi imprevisível e envolvente, e ninguém saiu antes dos aplausos finais",
        distractors: [
          "Metade da plateia saiu mais cedo porque a trama era previsível demais",
          "Nada aconteceu no palco e os cenários nunca mudaram",
          "Ninguém compareceu ao espetáculo por causa de um problema técnico",
        ],
        translation:
          "A peça de ontem à noite foi maravilhosa: nada era previsível, os cenários mudavam o tempo todo e ninguém deixou a sala antes dos agradecimentos finais.",
        note: "negação como sujeito — rien ne ... / personne ne ...",
      },
      {
        question: "Que ingressos ainda estão disponíveis no cinema?",
        correctAnswer: "Apenas cinco lugares no balcão para a sessão das 21h30",
        distractors: [
          "Cinco lugares na primeira fila para a sessão das 19h",
          "Muitos lugares disponíveis para as duas sessões da noite",
          "Não resta nenhum ingresso para o restante da noite",
        ],
        translation:
          "Atenção: para a sessão das dezenove horas, não há mais ingressos disponíveis. Para a das vinte e uma e trinta, restam apenas cinco lugares no balcão.",
        note: "ne ... plus de (não há mais) vs. ne ... que (apenas)",
      },
    ],
  },
  "defi28-listen-2": {
    askHint: "Atente-se aos pronomes y e en, ao gérondif (en + -ant) e aos advérbios em -ment em relatos de viagem.",
    variants: [
      {
        question: "Como a viajante se sentiu ao visitar a Bretanha no outono?",
        correctAnswer: "Voltou completamente encantada após descobrir paisagens incríveis caminhando pelas falésias",
        distractors: [
          "Se arrependeu de ir no outono porque as trilhas costeiras estavam fechadas",
          "Ainda não foi à Bretanha, mas planeja ir de carro em breve",
          "Achou as falésias lotadas demais e foi embora mais cedo",
        ],
        translation:
          "A Bretanha no outono? Fui lá no ano passado e voltei completamente maravilhada: caminhando ao longo das falésias, a gente descobre paisagens incríveis.",
        note: "y (aller À) / en (revenir DE) · en marchant (gerúndio) · complètement",
      },
      {
        question: "De onde saem os ônibus de traslado para o parque nacional?",
        correctAnswer: "Diretamente em frente à praça da estação",
        distractors: [
          "Da plataforma 4 logo após a partida do trem",
          "Do centro da cidade, a vinte minutos a pé",
          "Os traslados estão suspensos hoje por causa do clima na montanha",
        ],
        translation:
          "O trem regional com destino a Chamonix vai entrar na estação pela plataforma quatro. Embarquem com calma; os traslados para o parque nacional saem diretamente em frente à praça.",
        note: "advérbios em -ment — calmement, directement",
      },
      {
        question: "Como a falante encontrou a padaria de bagels em Montreal?",
        correctAnswer: "Enquanto passeava com calma pelo bairro Mile End hoje de manhã",
        distractors: [
          "Seguindo um passeio guiado de ônibus pelo centro de Montreal",
          "Uma amiga entregou dois bagels diretamente no hotel dela",
          "Procurou o lugar a manhã toda, mas já estava fechado",
        ],
        translation:
          "Saudações de Montreal! Cheguei bem e, passeando tranquilamente pelo Mile End hoje de manhã, encontrei uma padariazinha de bagels deliciosos — já comi dois!",
        note: "gérondif pronominal (en me promenant) · tranquillement · en (bagels)",
      },
    ],
  },

  // ==================== Défi 3 (B1) ====================
  "defi31-listen-2": {
    askHint: "Observe o contraste entre o antes (imparfait) e a virada (passé composé), além dos sentimentos expressos.",
    variants: [
      {
        question: "O que mudou o ânimo do entrevistado no trabalho?",
        correctAnswer: "Criar uma horta no terraço do prédio",
        distractors: [
          "Mudar para um escritório maior com janelas amplas",
          "Pedir demissão para comprar um sítio no interior",
          "Trabalhar menos horas de casa às sextas-feiras",
        ],
        translation:
          "Antes, eu me sentia esgotado no meu escritório sem janela. Aí um dia criei uma horta no telhado do prédio e isso me devolveu o sorriso.",
        note: "imparfait (estado contínuo: me sentais) vs. passé composé (virada: j’ai lancé)",
      },
      {
        question: "Como o bairro mudou depois que o bonde para pedestres foi inaugurado?",
        correctAnswer: "Ficou mais vivo, enquanto antes os carros passavam sem parar sob as janelas",
        distractors: [
          "O trânsito piorou porque os carros foram desviados para ruas laterais",
          "A maioria das famílias se mudou porque o bonde era barulhento demais",
          "O bairro permaneceu completamente igual desde a infância",
        ],
        translation:
          "Quando eu era criança, os carros passavam sem parar debaixo das nossas janelas. Quando a prefeitura inaugurou o bonde na área de pedestres, o bairro inteiro ficou mais vivo.",
        note: "imparfait (passaient) vs. passé composé (a inauguré, est devenu)",
      },
      {
        question: "Como mudaram os sentimentos da falante no início do intercâmbio em Genebra?",
        correctAnswer: "Ficou bem preocupada no começo, mas se sentiu logo aliviada ao conhecer os colegas de apartamento",
        distractors: [
          "Estava animada no início, mas se sentiu sozinha depois de conhecer os colegas",
          "Já conhecia vários amigos em Genebra, então não ficou preocupada",
          "Decidiu encerrar o intercâmbio antes do prazo por saudade de casa",
        ],
        translation:
          "No começo do meu intercâmbio em Genebra, eu estava bastante preocupada porque não conhecia ninguém. Mas assim que conheci meus colegas de apartamento, fiquei aliviada na hora.",
        note: "sentimentos (inquiète → soulagée) · imparfait vs. passé composé",
      },
    ],
  },
  "defi32-listen-2": {
    askHint: "Atente-se ao subjonctif présent (il faut que, il est important que, je voudrais que) e à ênfase (ce qui... c’est...).",
    variants: [
      {
        question: "O que mais encanta os visitantes no festival de inverno?",
        correctAnswer: "O grande desfile de lanternas",
        distractors: [
          "Um concurso culinário de pratos modernos de fusão",
          "Fogos de artifício sobre o rio à meia-noite",
          "Uma exposição interna de trajes antigos",
        ],
        translation:
          "Para a nossa festa de inverno, é importante que as receitas tradicionais não desapareçam. Mas o que mais encanta os visitantes é o grande desfile de lanternas.",
        note: "il est important que + subjuntivo (disparaissent) · ce qui ..., c’est ...",
      },
      {
        question: "O que abre o espetáculo de contação de histórias desta noite?",
        correctAnswer: "Uma antiga lenda bretã",
        distractors: [
          "Uma comédia contemporânea sobre smartphones",
          "Um show de música tradicional irlandesa",
          "Um documentário curto filmado na Bretanha",
        ],
        translation:
          "Boa noite a todos! Antes que o espetáculo comece, gostaria que cada um desligasse o celular. É uma velha lenda bretã que abre a noite hoje.",
        note: "avant que / je voudrais que + subjuntivo (commence, éteigne) · c’est ... qui",
      },
      {
        question: "O que os participantes precisam fazer para a oficina de contos de sábado?",
        correctAnswer: "Se inscrever online antes de quinta à noite porque as vagas são limitadas",
        distractors: [
          "Comparecer à entrada do museu sábado de manhã sem reserva",
          "Enviar um conto escrito por e-mail antes do meio-dia de sábado",
          "Ligar para o museu na sexta para confirmar se a oficina não foi cancelada",
        ],
        translation:
          "Olá, aqui é do Museu de Artes Populares. Para participar da oficina de contos no sábado, é preciso que vocês se inscrevam online antes de quinta à noite, pois as vagas são limitadas.",
        note: "il faut que + subjuntivo (vous vous inscriviez)",
      },
    ],
  },
  "defi33-listen-2": {
    askHint: "Repare nos pronomes relativos compostos (desquelles, à laquelle), nas hipóteses com si e nos indefinidos (plusieurs, aucun, chacun).",
    variants: [
      {
        question: "Sobre o que é este episódio do podcast?",
        correctAnswer: "As línguas de origem de palavras do cotidiano francês, incluindo termos culinários do árabe e do italiano",
        distractors: [
          "Como aprender gramática árabe e italiana em um mês",
          "Por que as pessoas evitam estrangeirismos na culinária moderna",
          "Um debate sobre proibir empréstimos nos dicionários franceses",
        ],
        translation:
          "Neste podcast, nos interessamos pelas línguas das quais vêm nossas palavras do dia a dia: vários termos de culinária são de origem árabe ou italiana, e todo mundo os usa sem nem pensar.",
        note: "relativo composto (desquelles) · indefinidos (plusieurs, chacun)",
      },
      {
        question: "Por que o tradutor diz que a tradução literal nem sempre funciona?",
        correctAnswer: "Porque nenhum leitor entenderia o humor do romance se cada expressão fosse traduzida palavra por palavra",
        distractors: [
          "Porque as editoras exigem que os tradutores encurtem todos os capítulos",
          "Porque a maioria dos leitores prefere ler romances no idioma original",
          "Porque as expressões idiomáticas são idênticas em todas as línguas",
        ],
        translation:
          "Se traduzíssemos cada expressão palavra por palavra, nenhum leitor entenderia o humor do romance! Às vezes é preciso inventar uma imagem diferente na língua de chegada.",
        note: "si + imparfait → conditionnel · indefinido negativo (aucun lecteur ne)",
      },
      {
        question: "O que mudou na mesa-redonda com os três escritores francófonos?",
        correctAnswer: "Foi transferida do anfiteatro para a sala 204",
        distractors: [
          "Foi cancelada porque dois escritores perderam o voo",
          "Será realizada no anfiteatro em vez da sala 204",
          "Apenas um escritor vai participar em vez de três",
        ],
        translation:
          "Atenção: a mesa-redonda da qual participam três escritores francófonos não acontecerá no anfiteatro; ela foi transferida para a sala duzentos e quatro.",
        note: "relativo composto — à laquelle (participer À la table ronde)",
      },
    ],
  },
  "defi34-listen-2": {
    askHint: "Fique atento a dont, ao plus-que-parfait (avais rêvé, avait déjà joué) e ao gérondif em contextos de palco e artes cênicas.",
    variants: [
      {
        question: "Como a atriz controla o nervosismo antes de entrar em cena?",
        correctAnswer: "Respirando devagar nos bastidores antes de subir ao palco",
        distractors: [
          "Ensaiando suas falas em voz alta por dez horas",
          "Conversando com a plateia antes de a cortina abrir",
          "Ela diz que não sente nervosismo há dez anos",
        ],
        translation:
          "É um papel com o qual eu tinha sonhado durante dez anos! Antes de entrar no palco, sempre acalmo meu nervosismo respirando devagar nos bastidores.",
        note: "dont (rêver DE) + plus-que-parfait (avais rêvé) · en respirant",
      },
      {
        question: "O que ficamos sabendo sobre o violinista desta noite?",
        correctAnswer: "O último álbum dele ganhou um prêmio internacional e ele já havia se apresentado nesta sala há cinco anos",
        distractors: [
          "É o primeiríssimo show dele na sala, logo após lançar o álbum de estreia",
          "Ele ganhou um prêmio há cinco anos e não gravou nenhum álbum desde então",
          "Ele cancelou o concerto há cinco anos por motivo de doença",
        ],
        translation:
          "Hoje à noite recebemos o violinista cujo último álbum conquistou um prêmio internacional. Ele já tinha tocado na nossa sala há cinco anos diante de um público encantado.",
        note: "dont (posse: son album) · plus-que-parfait (avait déjà joué)",
      },
      {
        question: "O que tornou o show de humor ainda mais especial para o público?",
        correctAnswer: "O humorista tinha preparado um encerramento inédito especialmente para a cidade deles",
        distractors: [
          "Ele apresentou exatamente o mesmo roteiro que tinha usado na TV",
          "Ele chamou pessoas da plateia ao palco para escrever o final",
          "O show terminou mais cedo porque ele ficou sem voz de tanto rir",
        ],
        translation:
          "Rimos até chorar reconhecendo nossas próprias manias no espetáculo dele! Além disso, o humorista tinha preparado um final inédito especialmente para a nossa cidade.",
        note: "en + gérondif (en reconnaissant) · plus-que-parfait (avait préparé)",
      },
    ],
  },
  "defi35-listen-2": {
    askHint: "Repare na concessão (bien que), na finalidade (pour que / afin que + subjuntivo) e no subjonctif passé (ait planté, aie coupé).",
    variants: [
      {
        question: "Por que o falante comprou um despertador mecânico antigo?",
        correctAnswer: "Para que o celular fique fora do quarto durante a noite",
        distractors: [
          "Porque a bateria do celular parou de aguentar a noite inteira",
          "Para acordar mais cedo e responder às notificações do trabalho",
          "Porque parou completamente de usar smartphone",
        ],
        translation:
          "Comprei um despertador mecânico antigo para que meu celular fique fora do quarto à noite. Mesmo assim, embora eu tenha desativado as notificações, ainda olho o aparelho cedo demais de manhã.",
        note: "pour que + subjuntivo (finalidade) · bien que + subjonctif passé (j’aie coupé)",
      },
      {
        question: "Qual foi o desfecho da queda do servidor de uma hora?",
        correctAnswer: "Todos os documentos foram salvos para que o cliente não perca nenhum dado",
        distractors: [
          "Uma hora de dados do cliente foi perdida definitivamente na pane",
          "O servidor ainda está fora do ar e os backups não foram conferidos",
          "O cliente decidiu trocar de fornecedor",
        ],
        translation:
          "Oi, equipe, rápida atualização: embora o servidor tenha caído por uma hora, salvamos todos os documentos para que o cliente não perca nenhum dado.",
        note: "bien que + subjonctif passé (ait planté) · pour que + subjuntivo (ne perde)",
      },
      {
        question: "Por que a equipe faz um café por vídeo às sextas-feiras?",
        correctAnswer: "Para que os novos integrantes se sintam incluídos apesar do trabalho remoto",
        distractors: [
          "Para revisar as metas semanais de vendas antes do fim de semana",
          "Porque agora todo mundo trabalha presencialmente cinco dias por semana",
          "Para substituir todas as reuniões presenciais pelo resto do ano",
        ],
        translation:
          "Embora nossos colegas trabalhem remotamente três dias por semana, organizamos um café por videochamada toda sexta a fim de que os recém-chegados se sintam integrados.",
        note: "bien que + subjuntivo (concessão) · afin que + subjuntivo (finalidade)",
      },
    ],
  },
  "defi36-listen-2": {
    askHint: "Preste atenção na voz passiva (sont jetées, sont cultivées, a été réparé) e no discurso indireto no passado (a annoncé que...).",
    variants: [
      {
        question: "O que a prefeita anunciou hoje de manhã?",
        correctAnswer: "Que novas composteiras seriam instaladas em todos os bairros",
        distractors: [
          "Que as composteiras dos bairros seriam retiradas na semana que vem",
          "Que os supermercados deixariam de vender alimentos frescos aos fins de semana",
          "Que o desperdício de alimentos já foi totalmente eliminado na cidade",
        ],
        translation:
          "Toda semana, toneladas de alimentos ainda bons são jogadas fora na cidade. Hoje de manhã, a prefeita anunciou que novas composteiras seriam instaladas em cada bairro.",
        note: "voz passiva (sont jetées, seraient installés) · discurso indireto no passado",
      },
      {
        question: "Por que a colheita das maçãs atrasou?",
        correctAnswer: "Por causa das chuvas de setembro",
        distractors: [
          "Porque faltou adubo orgânico no pomar",
          "Porque a fazenda se mudou para mais longe da feira",
          "Porque uma onda de calor danificou todas as árvores em julho",
        ],
        translation:
          "Na feira orgânica, estas maçãs são cultivadas sem agrotóxicos por um pomar vizinho. O produtor nos explicou que a colheita havia sido atrasada pelas chuvas de setembro.",
        note: "passiva no presente (sont cultivées) · discurso indireto + mais-que-perfeito passivo",
      },
      {
        question: "O que o voluntário disse ao falante no café de reparos?",
        correctAnswer: "Que bastava trocar um cabo pequeno, e a torradeira foi consertada em 15 minutos",
        distractors: [
          "Que a torradeira não tinha conserto e precisava ir para a reciclagem",
          "Que seria preciso encomendar uma peça e esperar quinze dias",
          "Que trocar o cabo sairia mais caro do que comprar uma torradeira nova",
        ],
        translation:
          "Estou voltando do café de reparos! Minha torradeira foi consertada em quinze minutos: o voluntário me disse que bastava substituir um pequeno cabo.",
        note: "passiva no passé composé (a été réparé) · discurso indireto (m’a dit qu’il suffisait)",
      },
    ],
  },
  "defi37-listen-2": {
    askHint: "Fique atento às relações de causa (à cause de), consequência (tellement... que) e condição (à condition que, à moins que).",
    variants: [
      {
        question: "Sob qual condição as reservas de água vão durar até o outono?",
        correctAnswer: "Contanto que cada pessoa reduza o próprio consumo de água",
        distractors: [
          "Somente se chover forte antes do fim da semana",
          "Se os moradores regarem os gramados exclusivamente de dia",
          "Mesmo que o consumo continue no nível atual",
        ],
        translation:
          "Por causa da seca prolongada, regar gramados está proibido durante o dia. Contanto que cada um reduza seu consumo, as reservas de água vão aguentar até o outono.",
        note: "causa (à cause de) · condição (à condition que + subjuntivo)",
      },
      {
        question: "Por que a cidade decidiu plantar 400 árvores ao longo das avenidas?",
        correctAnswer: "Porque as praças asfaltadas acumulavam calor demais em julho",
        distractors: [
          "Porque uma tempestade derrubou 400 árvores no inverno passado",
          "Para reduzir o barulho do trânsito perto da estação central",
          "Porque os moradores votaram para transformar cada avenida em estacionamento",
        ],
        translation:
          "Essas praças asfaltadas acumulavam tanto calor em julho que a cidade decidiu plantar quatrocentas árvores ao longo das avenidas.",
        note: "consequência — tellement de + substantivo + que",
      },
      {
        question: "Qual é o argumento central do apresentador sobre o plástico nos oceanos?",
        correctAnswer: "A menos que embalagens descartáveis sejam limitadas na origem, limpar praias não bastará para conter o plástico",
        distractors: [
          "Os mutirões de limpeza nas praias já resolveram quase todo o problema do plástico",
          "Embalagens descartáveis não causam danos desde que as praias sejam limpas toda semana",
          "Não faz mais sentido organizar mutirões voluntários de limpeza nas praias",
        ],
        translation:
          "As coletas de lixo nas praias são úteis, claro. Contudo, a menos que se limitem as embalagens descartáveis na origem, o plástico continuará invadindo o oceano.",
        note: "condição restritiva — à moins que (+ ne expletivo) + subjuntivo",
      },
    ],
  },
  "defi38-listen-2": {
    askHint: "Repare na ênfase (ce qui / ce que / ce dont... c’est), na determinação (tenir à ce que) e nos particípios compostos (ayant / m’étant).",
    variants: [
      {
        question: "O que levou a maratonista até a linha de chegada?",
        correctAnswer: "A energia do público",
        distractors: [
          "O tempo ensolarado e o percurso plano",
          "Correr ao lado do treinador de inverno",
          "Parar para descansar no quilômetro 35",
        ],
        translation:
          "Tendo treinado o inverno inteiro na chuva, eu não queria de jeito nenhum desistir no quilômetro trinta e cinco. O que me carregou até a chegada foi realmente a energia do público.",
        note: "particípio composto (m’étant entraînée) · ênfase (ce qui ... c’est)",
      },
      {
        question: "Em que a associação de bairro faz questão absoluta?",
        correctAnswer: "Que os moradores sejam consultados sobre o projeto do centro juvenil",
        distractors: [
          "Que o centro juvenil feche cedo todas as noites",
          "Que a prefeitura escolha o projeto sem reuniões públicas",
          "Que o centro juvenil atual seja substituído por lojas",
        ],
        translation:
          "Do que o nosso bairro realmente precisa é de uma casa da juventude aberta à noite. Fazemos questão absoluta de que os moradores sejam consultados sobre o projeto.",
        note: "ce dont ... c’est de (avoir besoin DE) · tenir à ce que + subjuntivo",
      },
      {
        question: "O que acontece agora que a falante conseguiu o empréstimo bancário?",
        correctAnswer: "As obras começam na segunda e o maior desejo dela é abrir a padaria antes do Natal",
        distractors: [
          "Ela vai esperar passar o Natal para iniciar a reforma",
          "O banco recusou o empréstimo e ela adiou a abertura para a primavera",
          "Ela já inaugurou a padaria na segunda-feira passada",
        ],
        translation:
          "Boa notícia: tendo finalmente conseguido nosso empréstimo bancário, começamos as obras na segunda! O que desejo acima de tudo é abrir a padaria antes do Natal.",
        note: "particípio composto (ayant obtenu) · ce que ... c’est",
      },
    ],
  },
  "defi39-listen-2": {
    askHint: "Atente-se às hipóteses no passado (si + plus-que-parfait → conditionnel passé), à necessidade e a n’importe qui/quoi.",
    variants: [
      {
        question: "O que o especialista em acessibilidade diz sobre o prédio?",
        correctAnswer: "Se a acessibilidade tivesse sido planejada desde o início, qualquer pessoa entraria sem ajuda — e corrigir isso agora é indispensável",
        distractors: [
          "O prédio já foi projetado para que qualquer pessoa entre sem assistência",
          "É impossível tornar prédios antigos acessíveis hoje em dia",
          "Apenas funcionários têm permissão para usar a entrada principal",
        ],
        translation:
          "Se os arquitetos tivessem pensado na acessibilidade desde o começo, qualquer pessoa teria podido entrar neste prédio sem pedir ajuda. Hoje, é indispensável corrigir isso.",
        note: "si + mais-que-perfeito → conditionnel passé (aurait pu) · n’importe qui",
      },
      {
        question: "Por que o falante não foi voluntário no festival do mês passado?",
        correctAnswer: "Porque estava em viagem a trabalho no exterior",
        distractors: [
          "Porque só ficou sabendo do festival depois que acabou",
          "Porque as vagas de voluntariado já estavam esgotadas",
          "Porque hesitou demais e perdeu o prazo de inscrição",
        ],
        translation:
          "Eu teria adorado ser voluntário no festival inclusivo no mês passado! Se eu não tivesse estado viajando no exterior, teria ido sem hesitar.",
        note: "arrependimento (j’aurais aimé) · hipótese no passado (si + PQP → conditionnel passé)",
      },
      {
        question: "O que o comentarista de rádio defende?",
        correctAnswer: "Adaptar os ambientes de trabalho a perfis neuroatípicos e nunca julgar ninguém pela primeira impressão",
        distractors: [
          "Exigir que todos os funcionários trabalhem em escritórios abertos e barulhentos",
          "Contratar exclusivamente com base em entrevistas rápidas de primeira impressão",
          "Afirmar que adaptações no trabalho custam caro demais para a maioria das empresas",
        ],
        translation:
          "Nas empresas, é necessário adaptar os espaços de trabalho aos perfis neuroatípicos: um pouco de silêncio quase não custa nada, e nunca deveríamos julgar ninguém por uma primeira impressão.",
        note: "necessidade (il est nécessaire de) · n’importe qui",
      },
    ],
  },
};
