import type { ReadingComprehensionQuestion } from "../graded-reading-types";

export const FR_CORE_COMPREHENSION: Record<string, ReadingComprehensionQuestion[][]> = {
  // =========================================================================
  // 1. Le chat des toits de Lyon (4 chapters × 2 questions)
  // =========================================================================
  "fr-book-chat-toits": [
    // Chapitre 1 : Le visiteur du crépuscule
    [
      {
        question: "What does the ginger cat do during his daily visits at dusk?",
        questionPt: "O que o gato ruivo faz durante suas visitas diárias ao entardecer?",
        options: [
          "He slips into the kitchen looking for warm milk and scraps.",
          "He curls up beside her mint teacup and sleeps until midnight.",
          "He enjoys the evening warmth on the sill for fifteen minutes without asking inside.",
          "He scratches at the windowpane until Camille lets him into the hallway.",
        ],
        optionsPt: [
          "Ele entra sorrateiramente na cozinha procurando leite morno e restos.",
          "Ele se enrosca ao lado da xícara de chá de hortelã e dorme até meia-noite.",
          "Ele aproveita o calor da tarde no parapeito por quinze minutos sem pedir para entrar.",
          "Ele arranha o vidro da janela até Camille deixá-lo entrar no corredor.",
        ],
        correctIndex: 2,
        explanation:
          "The passage notes « Il ne demande jamais à entrer ; il profite simplement de la chaleur du soir pendant un quart d’heure ».",
        explanationPt:
          "O texto diz « Il ne demande jamais à entrer ; il profite simplement de la chaleur du soir pendant un quart d’heure ».",
      },
      {
        question: "Why does Camille stay completely still when the cat first appears?",
        questionPt: "Por que Camille fica completamente imóvel quando o gato aparece pela primeira vez?",
        options: [
          "She wants to avoid startling him so he will stay on the windowsill.",
          "She is trying to read a faded name written on his blue ribbon.",
          "She is worried he might knock over her teacup near the open window.",
          "She is unsure whether he belongs to a neighbor on the floor below.",
        ],
        optionsPt: [
          "Ela quer evitar assustá-lo para que ele permaneça no parapeito.",
          "Ela está tentando ler um nome desbotado escrito na fita azul dele.",
          "Ela teme que ele derrube sua xícara de chá perto da janela aberta.",
          "Ela não tem certeza se ele pertence a um vizinho do andar de baixo.",
        ],
        correctIndex: 0,
        explanation:
          "Camille holds back so she will not scare him away: « Camille reste immobile pour ne pas l’effrayer ».",
        explanationPt:
          "Camille se contém para não espantá-lo: « Camille reste immobile pour ne pas l’effrayer ».",
      },
    ],
    // Chapitre 2 : Le petit mot plié
    [
      {
        question: "What makes Camille anxious throughout Saturday before the cat returns?",
        questionPt: "O que deixa Camille apreensiva durante todo o sábado antes de o gato voltar?",
        options: [
          "She regrets telling a stranger which floor of the building she lives on.",
          "She fears the cat might get caught in a storm near the outdoor market.",
          "She thinks the owner might keep the cat indoors after seeing her note.",
          "She worries she seemed nosy or that her folded paper fell into a gutter.",
        ],
        optionsPt: [
          "Ela se arrepende de ter contado a um desconhecido em qual andar mora.",
          "Ela teme que o gato seja pego por uma tempestade perto do mercado.",
          "Ela acha que o dono pode prender o gato dentro de casa após ver o bilhete.",
          "Ela teme ter parecido indiscreta ou que o papel dobrado tenha caído na calha.",
        ],
        correctIndex: 3,
        explanation:
          "The text states « Elle craint un peu d’avoir paru indiscrète, ou que le papier soit tombé dans une gouttière en chemin ».",
        explanationPt:
          "O texto relata « Elle craint un peu d’avoir paru indiscrète, ou que le papier soit tombé dans une gouttière en chemin ».",
      },
      {
        question: "What playful warning does “J.” include in the green-ink reply?",
        questionPt: "Qual aviso bem-humorado “J.” inclui na resposta escrita em tinta verde?",
        options: [
          "Not to untie Safran’s blue ribbon because it is the only collar he wears.",
          "Not to give Safran any cheese because he lies about being on a diet.",
          "Not to leave the shutters open because he likes sneaking into kitchens.",
          "Not to call him by name until he finishes his evening rooftop stroll.",
        ],
        optionsPt: [
          "Não desamarrar a fita azul de Safran, pois é a única coleira que ele aceita.",
          "Não dar queijo a Safran, porque ele mente sobre estar de dieta.",
          "Não deixar as venezianas abertas, porque ele gosta de invadir cozinhas.",
          "Não chamá-lo pelo nome antes de ele terminar o passeio pelos telhados.",
        ],
        correctIndex: 1,
        explanation:
          "The reply jokes directly: « Ne lui donnez pas de fromage, il ment sur son régime ».",
        explanationPt:
          "A resposta brinca diretamente: « Ne lui donnez pas de fromage, il ment sur son régime ».",
      },
    ],
    // Chapitre 3 : Correspondance sur les tuiles
    [
      {
        question: "What does Camille confide to “J.” about her recent move to Lyon?",
        questionPt: "O que Camille confidencia a “J.” sobre sua mudança recente para Lyon?",
        options: [
          "She moved for a new illustrator job and had been feeling a little lonely.",
          "She came to study architecture and sketch the Fourvière basilica.",
          "She plans to move back home once her temporary contract ends in winter.",
          "She opened a small studio after leaving a tearoom job in another city.",
        ],
        optionsPt: [
          "Ela se mudou para um novo cargo de ilustradora e vinha se sentindo um pouco sozinha.",
          "Ela veio estudar arquitetura e desenhar a basílica de Fourvière.",
          "Ela planeja voltar para casa assim que o contrato temporário terminar no inverno.",
          "Ela abriu um pequeno ateliê depois de deixar um emprego em uma casa de chá.",
        ],
        correctIndex: 0,
        explanation:
          "She admits she arrived « pour un nouveau poste d’illustratrice et qu’elle se sentait un peu seule dans cette grande ville ».",
        explanationPt:
          "Ela admite que chegou « pour un nouveau poste d’illustratrice et qu’elle se sentait un peu seule dans cette grande ville ».",
      },
      {
        question: "How does “J.” invite Camille to meet in person?",
        questionPt: "Como “J.” convida Camille para se encontrarem pessoalmente?",
        options: [
          "By sending a neat map showing the stairwell to the opposite balcony.",
          "By tucking cinnamon tea leaves alongside the handwritten pear cake recipe.",
          "By writing a formal invitation signed with a full name and door number.",
          "By drawing a steaming teapot with two cups and suggesting real tea on Sunday.",
        ],
        optionsPt: [
          "Enviando um mapa caprichado mostrando a escada até a sacada em frente.",
          "Colocando folhas de chá com canela junto à receita manuscrita do bolo de peras.",
          "Escrevendo um convite formal assinado com nome completo e número do apartamento.",
          "Desenhando um bule fumegante com duas xícaras e propondo um chá de verdade no domingo.",
        ],
        correctIndex: 3,
        explanation:
          "The thicker note shows « une théière fumante entourée de deux tasses » and asks « Et si nous quittions les toits pour un vrai thé ? »",
        explanationPt:
          "O papel mais grosso traz « une théière fumante entourée de deux tasses » e pergunta « Et si nous quittions les toits pour un vrai thé ? »",
      },
    ],
    // Chapitre 4 : Un thé au-dessus de la ville
    [
      {
        question: "What familiar item does Camille spot already displayed in Jeanne’s apartment?",
        questionPt: "Qual objeto familiar Camille percebe que já está exposto no apartamento de Jeanne?",
        options: [
          "Her folded notes pinned neatly beside a watercolor map of the Rhône.",
          "Her blue-pencil sketch of Safran propped against a ceramic teapot.",
          "A framed photo of Safran sitting beside the dried lavender wreath.",
          "A stack of illustrated books Camille had worked on before arriving in Lyon.",
        ],
        optionsPt: [
          "Seus bilhetes dobrados presos ao lado de um mapa em aquarela do Ródano.",
          "Seu esboço de Safran a lápis azul apoiado contra um bule de cerâmica.",
          "Uma foto emoldurada de Safran ao lado da guirlanda de lavanda seca.",
          "Uma pilha de livros ilustrados nos quais Camille trabalhou antes de ir a Lyon.",
        ],
        correctIndex: 1,
        explanation:
          "Alongside Jeanne’s watercolors sits « le croquis au crayon bleu de Camille, déjà posé contre une théière en céramique ».",
        explanationPt:
          "Junto às aquarelas de Jeanne está « le croquis au crayon bleu de Camille, déjà posé contre une théière en céramique ».",
      },
      {
        question: "What does the closing scene convey about Camille’s new life in Lyon?",
        questionPt: "O que a cena final transmite sobre a nova vida de Camille em Lyon?",
        options: [
          "She decides to adopt a rooftop cat of her own to keep her company.",
          "She hopes Jeanne will teach her how to paint flowers in watercolor.",
          "She finally feels genuinely at home in the city for the first time.",
          "She feels relieved that Safran will no longer have to carry mail across roofs.",
        ],
        optionsPt: [
          "Ela decide adotar um gato próprio para lhe fazer companhia no apartamento.",
          "Ela espera que Jeanne lhe ensine a pintar flores em aquarela.",
          "Ela finalmente se sente de fato em casa na cidade pela primeira vez.",
          "Ela fica aliviada por Safran não precisar mais carregar recados pelos telhados.",
        ],
        correctIndex: 2,
        explanation:
          "The story concludes: « Pour la première fois depuis son arrivée, Camille se sent vraiment chez elle à Lyon ».",
        explanationPt:
          "A história termina com: « Pour la première fois depuis son arrivée, Camille se sent vraiment chez elle à Lyon ».",
      },
    ],
  ],

  // =========================================================================
  // 2. La librairie du passage couvert (4 chapters × 2 questions)
  // =========================================================================
  "fr-book-libraire": [
    // Chapitre 1 : L’averse d’octobre
    [
      {
        question: "Why does Léo step into the covered passage he had never noticed before?",
        questionPt: "Por que Léo entra na galeria coberta que ele nunca havia notado antes?",
        options: [
          "A coworker recommended a secondhand bookshop hidden beside a tearoom.",
          "He is caught in a sudden downpour without an umbrella and ducks in for shelter.",
          "He wants to take a quieter shortcut home away from the Grands Boulevards.",
          "He is drawn inside by the chime of a brass bell near a bookbinder’s window.",
        ],
        optionsPt: [
          "Um colega recomendou um sebo escondido ao lado de uma casa de chá.",
          "Ele é pego por um temporal repentino sem guarda-chuva e entra para se abrigar.",
          "Ele quer pegar um atalho mais calmo para casa longe dos Grands Boulevards.",
          "Ele é atraído para dentro pelo tilintar de um sino de latão perto de um encadernador.",
        ],
        correctIndex: 1,
        explanation:
          "Leaving work « Privé de parapluie et déjà trempé jusqu’aux épaules », Léo rushes beneath the passage’s arch.",
        explanationPt:
          "Ao sair do trabalho « Privé de parapluie et déjà trempé jusqu’aux épaules », Léo corre para debaixo do arco da galeria.",
      },
      {
        question: "What captures Léo’s attention so deeply that he forgets the storm outside?",
        questionPt: "O que prende tanto a atenção de Léo que ele esquece a tempestade lá fora?",
        options: [
          "A long chat with the round-glasses bookseller about vintage travelogues.",
          "A rare poetry collection perched near the top of the ceiling-high shelves.",
          "The warm sound of rain tapping softly against the gallery’s tall glass roof.",
          "The cream paper slips sticking out of nearly every book with blue-ink notes.",
        ],
        optionsPt: [
          "Uma longa conversa com o livreiro de óculos redondos sobre relatos de viagem.",
          "Uma coletânea rara de poesia no alto das estantes que vão até o teto.",
          "O som suave da chuva batendo na alta cobertura de vidro da galeria.",
          "As fichas de papel creme saindo de quase todos os livros com frases em tinta azul.",
        ],
        correctIndex: 3,
        explanation:
          "Léo reads « une mince fiche de papier crème » with « une unique phrase manuscrite à l’encre bleue », « oubliant totalement l’orage ».",
        explanationPt:
          "Léo lê « une mince fiche de papier crème » com « une unique phrase manuscrite à l’encre bleue », « oubliant totalement l’orage ».",
      },
    ],
    // Chapitre 2 : La phrase glissée entre deux pages
    [
      {
        question: "Why does the card tucked into the worn French paperback leave Léo frozen?",
        questionPt: "Por que a ficha colocada no romance de bolso gasto deixa Léo paralisado?",
        options: [
          "It mentions an old watchmaker along the Loire whom his family used to know.",
          "The slanted blue handwriting reminds him of a colleague from his office.",
          "Its words mirror his months-long hesitation about leaving his accounting job.",
          "It warns readers not to expect a famous masterpiece from the worn volume.",
        ],
        optionsPt: [
          "Ela menciona um velho relojoeiro do Loire que sua família costumava conhecer.",
          "A letra azul inclinada lembra a de um colega de seu escritório.",
          "Suas palavras refletem sua hesitação de meses em deixar o emprego de contador.",
          "Ela alerta os leitores para não esperarem uma obra-prima famosa do livro gasto.",
        ],
        correctIndex: 2,
        explanation:
          "The card speaks to someone who « hésite encore à changer de vie », and « depuis des mois, il songe à quitter son poste de comptable ».",
        explanationPt:
          "A ficha fala a quem « hésite encore à changer de vie », e « depuis des mois, il songe à quitter son poste de comptable ».",
      },
      {
        question: "What does Monsieur Vasseur reveal when Léo asks who writes the notes?",
        questionPt: "O que o senhor Vasseur revela quando Léo pergunta quem escreve os recados?",
        options: [
          "He says he no longer has the patience and hints at a devoted accomplice.",
          "He admits he writes a sentence for each book while sorting evening deliveries.",
          "He explains that regulars are invited to leave bookmarks inside used novels.",
          "He says the previous shop owner left the slips inside the stock years ago.",
        ],
        optionsPt: [
          "Ele diz que não tem mais paciência para isso e sugere uma cúmplice fiel.",
          "Ele admite que escreve uma frase para cada livro enquanto organiza as entregas.",
          "Ele explica que clientes assíduos são convidados a deixar recados nos romances.",
          "Ele diz que o antigo dono do sebo deixou as fichas no estoque anos atrás.",
        ],
        correctIndex: 0,
        explanation:
          "Smiling into his beard, the bookseller says « Disons que la boutique a une complice très fidèle ».",
        explanationPt:
          "Sorrindo na barba, o livreiro diz « Disons que la boutique a une complice très fidèle ».",
      },
    ],
    // Chapitre 3 : Une réponse sur papier crème
    [
      {
        question: "Why does Léo bring his cherished collection of stories about mountain craftspeople to the shop?",
        questionPt: "Por que Léo leva ao sebo sua querida coletânea de contos sobre artesãos da montanha?",
        options: [
          "He wants to clear room on his bookshelf before changing careers.",
          "Monsieur Vasseur asked for secondhand books about traditional handcrafts.",
          "He hopes to exchange it for another novel written by the same author.",
          "He wants to return the favor by leaving a recommendation and thank-you note.",
        ],
        optionsPt: [
          "Ele quer liberar espaço na estante antes de mudar de carreira.",
          "O senhor Vasseur pediu livros usados sobre ofícios artesanais tradicionais.",
          "Ele espera trocá-lo por outro romance escrito pelo mesmo autor.",
          "Ele quer retribuir o gesto deixando uma recomendação própria e um agradecimento.",
        ],
        correctIndex: 3,
        explanation:
          "After finishing the novel, « Léo éprouve le besoin de rendre la pareille » with his own slip and a P.S. of thanks.",
        explanationPt:
          "Depois de terminar o romance, « Léo éprouve le besoin de rendre la pareille » com sua própria ficha e um P.S. de agradecimento.",
      },
      {
        question: "What does Léo see when he glances back through the shop’s misted window?",
        questionPt: "O que Léo vê ao olhar para trás pela vitrine embaçada da livraria?",
        options: [
          "Monsieur Vasseur moving his donated collection into the front display.",
          "A young woman in a pine-green coat reading his slip and breaking into a smile.",
          "A hurried commuter buying the short-story book without noticing the card.",
          "A customer returning the watchmaker novel with a new note tucked inside.",
        ],
        optionsPt: [
          "O senhor Vasseur colocando o livro doado na vitrine principal.",
          "Uma jovem de casaco verde-pinheiro lendo sua ficha e abrindo um sorriso silencioso.",
          "Um passante apressado comprando o livro de contos sem notar o cartão.",
          "Um cliente devolvendo o romance do relojoeiro com um novo recado dentro.",
        ],
        correctIndex: 1,
        explanation:
          "Through the glass, the woman in a pine-green coat « saisit le recueil que Léo vient de déposer, lit la fiche… et éclate d’un sourire silencieux ».",
        explanationPt:
          "Pelo vidro, a jovem de casaco verde-pinheiro « saisit le recueil que Léo vient de déposer, lit la fiche… et éclate d’un sourire silencieux ».",
      },
    ],
    // Chapitre 4 : L’écriture à l’encre bleue
    [
      {
        question: "Who is Clara, and why does she leave handwritten notes in the shop’s books?",
        questionPt: "Quem é Clara e por que ela deixa recados manuscritos nos livros da loja?",
        options: [
          "She is Monsieur Vasseur’s niece who reads new arrivals to guide wandering readers.",
          "She is a bookbinder next door who catalogs rare editions on Saturday mornings.",
          "She is a regular tearoom patron who trades book blurbs for secondhand novels.",
          "She is an editor collecting reader reactions for an independent Paris press.",
        ],
        optionsPt: [
          "Ela é sobrinha do senhor Vasseur e lê os novos livros para guiar leitores perdidos.",
          "Ela é encadernadora da loja vizinha e cataloga edições raras aos sábados.",
          "Ela é cliente da casa de chá que troca sinopses escritas por romances usados.",
          "Ela é editora e reúne reações de leitores para uma editora independente de Paris.",
        ],
        correctIndex: 0,
        explanation:
          "Clara explains she is « la nièce de Monsieur Vasseur » who reads arrivals « pour laisser une petite boussole aux lecteurs égarés ».",
        explanationPt:
          "Clara explica ser « la nièce de Monsieur Vasseur » e ler as novidades « pour laisser une petite boussole aux lecteurs égarés ».",
      },
      {
        question: "What concrete action shows Léo has begun acting on his wish to change direction?",
        questionPt: "Que atitude concreta mostra que Léo começou a agir sobre seu desejo de mudar de rumo?",
        options: [
          "He resigned from accounting and offered to manage L’Encre Grise on Saturdays.",
          "He booked a weekend train along the Loire to visit old watchmakers’ workshops.",
          "He enrolled the evening before in a fine woodworking evening class.",
          "He started drafting short stories about Paris’s covered passages in blue ink.",
        ],
        optionsPt: [
          "Ele pediu demissão da contabilidade e se ofereceu para gerir a L’Encre Grise aos sábados.",
          "Ele comprou uma passagem de trem pelo Loire para visitar oficinas de relojoeiros.",
          "Ele se inscreveu na véspera em um curso noturno de marcenaria fina.",
          "Ele começou a escrever contos sobre as galerias cobertas de Paris em tinta azul.",
        ],
        correctIndex: 2,
        explanation:
          "Over tea, Léo tells Clara « qu’il s’est inscrit la veille à un atelier d’ébénisterie du soir ».",
        explanationPt:
          "Durante o chá, Léo conta a Clara « qu’il s’est inscrit la veille à un atelier d’ébénisterie du soir ».",
      },
    ],
  ],

  // =========================================================================
  // 3. Trois cartes postales de Bretagne (3 chapters × 2 questions)
  // =========================================================================
  "fr-book-lettres": [
    // Chapitre 1 : La boîte du grenier
    [
      {
        question: "What detail shows that the three July 1978 postcards were never mailed?",
        questionPt: "Qual detalhe mostra que os três cartões-postais de julho de 1978 nunca foram enviados?",
        options: [
          "They are still sealed inside an unaddressed envelope tied with twine.",
          "Their backs contain charcoal sketches instead of a mailing address.",
          "The name of the lighthouse on Pointe du Grouin was left blank.",
          "None of the three cards has a postage stamp on it.",
        ],
        optionsPt: [
          "Eles ainda estão lacrados dentro de um envelope sem endereço preso com barbante.",
          "O verso deles traz desenhos a carvão em vez de um endereço postal.",
          "O nome do farol na Pointe du Grouin ficou em branco.",
          "Nenhum dos três cartões tem selo postal.",
        ],
        correctIndex: 3,
        explanation:
          "The passage explicitly notes: « Aucune ne porte de timbre : elles n’ont jamais été envoyées ».",
        explanationPt:
          "O texto observa explicitamente: « Aucune ne porte de timbre : elles n’ont jamais été envoyées ».",
      },
      {
        question: "According to Inès’s mother, why might Odette never have sent the postcards?",
        questionPt: "Segundo a mãe de Inès, por que Odette talvez nunca tenha enviado os cartões-postais?",
        options: [
          "Solène moved away from the lighthouse cottage before summer ended.",
          "Odette had to leave early for a job in Rennes and may not have dared mail them later.",
          "The two friends lost touch after a fierce storm shut down the ferry.",
          "Odette forgot where she had hidden the tin biscuit box in the attic.",
        ],
        optionsPt: [
          "Solène se mudou da casa do farol antes de o verão terminar.",
          "Odette teve de partir cedo para trabalhar em Rennes e talvez não tenha ousado enviá-los depois.",
          "As duas amigas perderam contato depois que uma tempestade fechou a balsa.",
          "Odette esqueceu onde havia guardado a lata de biscoitos no sótão.",
        ],
        correctIndex: 1,
        explanation:
          "Her mother says « Odette a dû partir travailler à Rennes beaucoup plus tôt que prévu. Elle n’a peut-être jamais osé envoyer ces mots après coup ».",
        explanationPt:
          "A mãe explica: « Odette a dû partir travailler à Rennes beaucoup plus tôt que prévu. Elle n’a peut-être jamais osé envoyer ces mots après coup ».",
      },
    ],
    // Chapitre 2 : Le sentier des douaniers
    [
      {
        question: "Which two landmarks from Odette’s first two postcards does Inès find along the trail?",
        questionPt: "Quais dois lugares dos dois primeiros cartões de Odette Inès encontra ao longo da trilha?",
        options: [
          "A narrow pebble cove with a cliff shelter and a stone bench atop a headland.",
          "A wooden ferry dock at low tide and an old granite customs house.",
          "A sandy bay dotted with white boats and a ruined stone tower above the gulls.",
          "A sheltered harbor wall and a grassy hillside beside a village chapel.",
        ],
        optionsPt: [
          "Uma enseada estreita de seixos com abrigo no rochedo e um banco de pedra no alto de um promontório.",
          "Um píer de madeira na maré baixa e uma antiga casa de alfândega em granito.",
          "Uma baía arenosa cheia de barcos brancos e uma torre de pedra em ruínas acima das gaivotas.",
          "Um cais abrigado e uma encosta gramada ao lado de uma capela do vilarejo.",
        ],
        correctIndex: 0,
        explanation:
          "Inès reaches « une anse étroite, bordée de galets lisses » with « l’abri naturel creusé dans la falaise », then « le banc de pierre » atop a headland.",
        explanationPt:
          "Inès chega a « une anse étroite, bordée de galets lisses » com « l’abri naturel creusé dans la falaise », e depois ao « banc de pierre » no alto do promontório.",
      },
      {
        question: "What solemn promise did Odette add on the second postcard?",
        questionPt: "Que promessa solene Odette acrescentou no segundo cartão-postal?",
        options: [
          "To mail her charcoal drawings of the bay as soon as she settled in Rennes.",
          "To return every July so they could watch the coastal storms from the cliff.",
          "That if she left without saying goodbye, she would come back on a windy day.",
          "That Solène should keep the tin box and ferry ticket until they met again.",
        ],
        optionsPt: [
          "Enviar seus desenhos a carvão da baía assim que se instalasse em Rennes.",
          "Voltar todo mês de julho para observarem as tempestades costeiras do penhasco.",
          "Que, se partisse sem se despedir, voltaria para encontrá-la em um dia de vento forte.",
          "Que Solène guardasse a caixa de lata e o bilhete da balsa até se reencontrarem.",
        ],
        correctIndex: 2,
        explanation:
          "Odette wrote: « Si je pars sans te dire au revoir, garde ce phare pour nous deux, je reviendrai te trouver un jour de grand vent ».",
        explanationPt:
          "Odette escreveu: « Si je pars sans te dire au revoir, garde ce phare pour nous deux, je reviendrai te trouver un jour de grand vent ».",
      },
    ],
    // Chapitre 3 : La maison au bout de la pointe
    [
      {
        question: "How does Solène react upon recognizing Odette’s handwriting on the postcards?",
        questionPt: "Como Solène reage ao reconhecer a caligrafia de Odette nos cartões-postais?",
        options: [
          "She laughs gently and says she had already heard news of Odette from Rennes.",
          "She hesitates at the gate, unsure whether Inès is really Odette’s granddaughter.",
          "She falls speechless with emotion, admitting she long feared Odette had forgotten her.",
          "She apologizes for having painted over the old wooden slipway near the cove.",
        ],
        optionsPt: [
          "Ela ri suavemente e diz que já tinha recebido notícias de Odette vindas de Rennes.",
          "Ela hesita no portão, sem ter certeza se Inès é mesmo neta de Odette.",
          "Ela fica muda de emoção, admitindo ter temido por anos que Odette a houvesse esquecido.",
          "Ela pede desculpas por ter reformado a antiga rampa branca perto da enseada.",
        ],
        correctIndex: 2,
        explanation:
          "Solène « reste muette un long moment » and whispers « J’ai cru pendant des années qu’elle m’avait oubliée en partant à la ville ».",
        explanationPt:
          "Solène « reste muette un long moment » e sussurra « J’ai cru pendant des années qu’elle m’avait oubliée en partant à la ville ».",
      },
      {
        question: "What quiet conclusion does Inès draw as she walks back at dusk?",
        questionPt: "Qual conclusão serena Inès tira ao pegar o caminho de volta ao entardecer?",
        options: [
          "Even forty years later, promises made on a windy day still reach their destination.",
          "She should search her grandmother’s attic again for Solène’s missing replies.",
          "Breton customs like warm cider and prune cake have stayed unchanged since 1978.",
          "She will invite Solène to Saint-Malo so her mother can hear stories of the lighthouse.",
        ],
        optionsPt: [
          "Mesmo quarenta anos depois, promessas feitas em um dia de vento forte chegam a bom porto.",
          "Ela deve procurar de novo no sótão da avó pelas respostas perdidas de Solène.",
          "Costumes bretões como cidra morna e far breton permanecem iguais desde 1978.",
          "Ela vai convidar Solène a Saint-Malo para que sua mãe ouça histórias do farol.",
        ],
        correctIndex: 0,
        explanation:
          "Inès thinks that « même quarante ans plus tard, les promesses d’un jour de grand vent finissent toujours par arriver à bon port ».",
        explanationPt:
          "Inès pensa que « même quarante ans plus tard, les promesses d’un jour de grand vent finissent toujours par arriver à bon port ».",
      },
    ],
  ],

  // =========================================================================
  // 4. Le matin à la boulangerie (1 chapter × 3 questions)
  // =========================================================================
  "fr-short-boulangerie": [
    [
      {
        question: "What visual sign hints that the first batch of bread has just come out of the oven?",
        questionPt: "Qual sinal visual indica que a primeira fornada de pão acabou de sair do forno?",
        options: [
          "A chalkboard on the sidewalk announcing hot croissants and brioche.",
          "A light veil of steam clouding the bakery windows.",
          "A long line of regulars waiting outside before seven-fifteen.",
          "The baker lifting wooden shutters to let the scent reach the square.",
        ],
        optionsPt: [
          "Uma lousa na calçada anunciando croissants e brioches quentes.",
          "Uma leve camada de vapor embaçando as vitrines da padaria.",
          "Uma longa fila de clientes esperando do lado de fora antes das sete e quinze.",
          "A padeira abrindo as venezianas para o aroma chegar à praça.",
        ],
        correctIndex: 1,
        explanation:
          "The narrator notices « Les vitres de la boulangerie sont couvertes d’un peu de buée, comme un signe discret que la première fournée vient tout juste de sortir du four ».",
        explanationPt:
          "O narrador nota que « Les vitres de la boulangerie sont couvertes d’un peu de buée, comme un signe discret que la première fournée vient tout juste de sortir du four ».",
      },
      {
        question: "What detail best illustrates the friendly, neighborhood feel inside the bakery?",
        questionPt: "Qual detalhe melhor ilustra o clima acolhedor e de vizinhança dentro da padaria?",
        options: [
          "Neighbors linger over morning coffee at small tables near the window.",
          "Everyone in line debates local news before stepping up to the register.",
          "The baker sets aside extra pastries for regulars who oversleep.",
          "The baker already knows almost everyone’s preferred morning order.",
        ],
        optionsPt: [
          "Os vizinhos demoram tomando café da manhã em mesinhas perto da vitrine.",
          "Todos na fila comentam notícias do bairro antes de chegar ao caixa.",
          "A padeira separa doces extras para os clientes que perdem a hora.",
          "A padeira já conhece o pedido preferido de quase todo mundo.",
        ],
        correctIndex: 3,
        explanation:
          "The text highlights « la boulangère connaît les préférences de presque tout le monde », such as croissants for the third-floor neighbor and sliced brioche for Madame Leroy.",
        explanationPt:
          "O texto destaca que « la boulangère connaît les préférences de presque tout le monde », como os croissants do vizinho do terceiro andar e o brioche fatiado da senhora Leroy.",
      },
      {
        question: "What happens to the crispy end piece of the baguette (le quignon) on the walk home?",
        questionPt: "O que acontece com a pontinha crocante da baguete (le quignon) no caminho de volta?",
        options: [
          "The narrator snaps it off and eats it before even reaching the front door.",
          "The narrator saves it carefully to dip in coffee once back inside.",
          "The narrator shares it with a neighbor met at the corner of the street.",
          "The narrator leaves it wrapped tightly so the crust stays hazelnut-brown.",
        ],
        optionsPt: [
          "O narrador quebra e come a pontinha antes mesmo de chegar à porta de casa.",
          "O narrador guarda o pedaço com cuidado para molhar no café ao entrar.",
          "O narrador divide a ponta com um vizinho encontrado na esquina.",
          "O narrador mantém o pão bem embrulhado para preservar a casca dourada.",
        ],
        correctIndex: 0,
        explanation:
          "The narrator admits: « Avant même d’arriver devant ma porte, je casse doucement le quignon, ce petit bout croustillant qui ne survit jamais au trajet ».",
        explanationPt:
          "O narrador confessa: « Avant même d’arriver devant ma porte, je casse doucement le quignon, ce petit bout croustillant qui ne survit jamais au trajet ».",
      },
    ],
  ],

  // =========================================================================
  // 5. Le marché du samedi matin (1 chapter × 3 questions)
  // =========================================================================
  "fr-short-marche": [
    [
      {
        question: "What amused observation does the narrator make about shopping at the Saturday market?",
        questionPt: "Que observação bem-humorada o narrador faz sobre fazer compras na feira de sábado?",
        options: [
          "Vendors write prices in chalk even though regulars rarely read the slates.",
          "Most people arrive at eight o’clock only to wait until eleven to buy cheese.",
          "Shoppers arrive with a very short list yet are nearly certain to buy twice as much.",
          "Everyone carries a wicker basket even though vendors wrap everything in paper.",
        ],
        optionsPt: [
          "Os feirantes escrevem os preços a giz, embora os clientes raramente leiam as lousas.",
          "A maioria chega às oito horas só para esperar até as onze para comprar queijo.",
          "As pessoas chegam com uma lista bem curta, mas quase certas de comprar o dobro do previsto.",
          "Todos levam cesta de vime, embora os vendedores embrulhem tudo em papel.",
        ],
        correctIndex: 2,
        explanation:
          "The opening notes you come with « une liste très courte, et la certitude presque absolue d’acheter deux fois plus que prévu ».",
        explanationPt:
          "A abertura comenta que se vai com « une liste très courte, et la certitude presque absolue d’acheter deux fois plus que prévu ».",
      },
      {
        question: "What happens every time the narrator visits the cheesemonger’s van?",
        questionPt: "O que acontece sempre que o narrador para na van do queijeiro?",
        options: [
          "He immediately offers a thin sliver of eighteen-month aged comté on his knife tip.",
          "He recommends pairing honey-sweet peaches with fresh goat cheese in waxed paper.",
          "He wraps up the narrator’s regular wedge before asking which cheese is wanted.",
          "He invites passersby to guess the age of the comté before tasting its hazelnut flavor.",
        ],
        optionsPt: [
          "Ele oferece logo uma fatia fina de comté maturado por dezoito meses na ponta da faca.",
          "Ele recomenda combinar pêssegos doces como mel com queijo de cabra fresco.",
          "Ele já embrulha o pedaço de sempre antes de perguntar qual queijo o cliente quer.",
          "Ele desafia os clientes a adivinharem o tempo de cura do comté antes de prová-lo.",
        ],
        correctIndex: 0,
        explanation:
          "Before the narrator even chooses, « il coupe une fine lamelle de comté affiné et me la tend au bout de son couteau ».",
        explanationPt:
          "Antes mesmo de o narrador escolher, « il coupe une fine lamelle de comté affiné et me la tend au bout de son couteau ».",
      },
      {
        question: "How does the narrator close out the market morning around eleven o’clock?",
        questionPt: "Como o narrador encerra a manhã de feira por volta das onze horas?",
        options: [
          "By stopping back at the produce stall for fresh basil and strawberries.",
          "By hurrying straight home to put the heavy wicker basket in the kitchen.",
          "By inviting passing neighbors over for an early weekend lunch.",
          "By enjoying an espresso for fifteen minutes on the terrace of the café across the square.",
        ],
        optionsPt: [
          "Voltando à barraca de verduras para buscar manjericão fresco e morangos.",
          "Correndo direto para casa para guardar a cesta de vime pesada na cozinha.",
          "Convidando os vizinhos que passam para um almoço cedo de fim de semana.",
          "Tomando um expresso por quinze minutos na calçada do café em frente à praça.",
        ],
        correctIndex: 3,
        explanation:
          "Before heading home to cook, the narrator says « je m’accorde un quart d’heure à la terrasse du café d’en face » with an espresso.",
        explanationPt:
          "Antes de voltar para cozinhar, o narrador diz « je m’accorde un quart d’heure à la terrasse du café d’en face » com um expresso.",
      },
    ],
  ],

  // =========================================================================
  // 6. Les boîtes vertes de la Seine (1 chapter × 3 questions)
  // =========================================================================
  "fr-short-bouquiniste": [
    [
      {
        question: "According to the passage, what is the best mindset for browsing the Seine bookstalls?",
        questionPt: "Segundo o texto, qual é a melhor postura para explorar as bancas de livros do Sena?",
        options: [
          "Browsing at random without a rigid goal so chance discoveries can happen.",
          "Bringing a list of specific rare editions to compare prices along the quay.",
          "Arriving right as the padlocks open to find vintage movie posters first.",
          "Focusing only on bound nineteenth-century books rather than paperbacks.",
        ],
        optionsPt: [
          "Garimpar ao acaso sem uma ideia rígida para aproveitar descobertas inesperadas.",
          "Levar uma lista de edições raras específicas para comparar preços ao longo do cais.",
          "Chegar assim que os cadeados abrem para achar pôsteres antigos de cinema primeiro.",
          "Focar apenas em edições encadernadas antigas em vez de livros de bolso.",
        ],
        correctIndex: 0,
        explanation:
          "The author explains: « On ne vient pas ici avec une idée trop précise ; tout le plaisir consiste justement à chiner au hasard ».",
        explanationPt:
          "O autor explica: « On ne vient pas ici avec une idée trop précise ; tout le plaisir consiste justement à chiner au hasard ».",
      },
      {
        question: "How can the bouquinistes help if you are searching for an out-of-print book?",
        questionPt: "Como os livreiros do cais podem ajudar se você procura um livro fora de catálogo?",
        options: [
          "They can order a reprinted copy from an independent publisher within a week.",
          "They check a shared inventory notebook kept along the stone parapet.",
          "They often know which colleague a couple of bridges away has it in a specific box.",
          "They trade titles with passing river barges that collect books across Paris.",
        ],
        optionsPt: [
          "Eles podem encomendar uma reimpressão em uma editora independente em uma semana.",
          "Eles consultam um caderno de estoque compartilhado ao longo do parapeito de pedra.",
          "Eles costumam saber qual colega, duas pontes adiante, guarda o livro em certa caixa.",
          "Eles trocam títulos com barcos do rio que recolhem livros usados por Paris.",
        ],
        correctIndex: 2,
        explanation:
          "The passage notes « ils savent souvent quel collègue, deux ponts plus loin, le garde au fond de sa troisième boîte ».",
        explanationPt:
          "O texto destaca que « ils savent souvent quel collègue, deux ponts plus loin, le garde au fond de sa troisième boîte ».",
      },
      {
        question: "What does the writer describe as the “quiet magic” of the embankments?",
        questionPt: "O que o autor descreve como a “magia discreta” dos cais do Sena?",
        options: [
          "The distinctive dark-green paint nicknamed “railcar green” on every box.",
          "Giving forgotten stories a second life by placing them in a new reader’s hands.",
          "Watching the slanting afternoon light gild Notre-Dame while barges drift past.",
          "Finding expensive collector’s engravings hidden behind modest paperbacks.",
        ],
        optionsPt: [
          "A pintura verde-escura característica apelidada de “verde-vagão” em cada caixa.",
          "Dar uma segunda vida a histórias esquecidas ao colocá-las nas mãos de um novo leitor.",
          "Observar a luz dourada do fim de tarde em Notre-Dame enquanto as barcaças passam.",
          "Encontrar gravuras caras de colecionador escondidas atrás de livros simples.",
        ],
        correctIndex: 1,
        explanation:
          "The closing line defines this magic as « offrir une seconde vie aux histoires qui n’attendaient qu’un nouveau lecteur ».",
        explanationPt:
          "A frase final define essa magia como « offrir une seconde vie aux histoires qui n’attendaient qu’un nouveau lecteur ».",
      },
    ],
  ],

  // =========================================================================
  // 7. Un dimanche sans téléphone (1 chapter × 3 questions)
  // =========================================================================
  "fr-short-dimanche": [
    [
      {
        question: "Why does the narrator decide to turn off the phone and hide it in a kitchen drawer?",
        questionPt: "Por que o narrador decide desligar o telefone e guardá-lo em uma gaveta da cozinha?",
        options: [
          "Friends had been sending urgent work messages all weekend long.",
          "The narrator wanted to finish a thick novel before Monday morning.",
          "The phone’s battery was draining too fast from watching videos.",
          "Weekends felt chopped up by alerts, and the narrator wanted one uninterrupted day.",
        ],
        optionsPt: [
          "Os amigos vinham mandando mensagens urgentes de trabalho no fim de semana.",
          "O narrador queria terminar um romance longo antes da manhã de segunda-feira.",
          "A bateria do celular estava acabando rápido demais por causa dos vídeos.",
          "Os fins de semana pareciam picotados por alertas e ele queria um dia inteiro sem interrupção.",
        ],
        correctIndex: 3,
        explanation:
          "After weeks of weekends « découpés en dizaines de messages, d’alertes », the narrator wanted « retrouver le goût d’une journée entière, sans interruption ».",
        explanationPt:
          "Após semanas de fins de semana « découpés en dizaines de messages, d’alertes », o narrador queria « retrouver le goût d’une journée entière, sans interruption ».",
      },
      {
        question: "What comical habit catches the narrator off guard during the first hour?",
        questionPt: "Qual hábito cômico pega o narrador de surpresa durante a primeira hora?",
        options: [
          "Turning on the radio three times hoping to hear the afternoon weather report.",
          "Reaching across the table three times in a row for a screen that was not there.",
          "Opening the kitchen drawer twice to check if any notifications were waiting.",
          "Checking the wall clock every few minutes while waiting for the coffee to brew.",
        ],
        optionsPt: [
          "Ligar o rádio três vezes esperando ouvir a previsão do tempo para a tarde.",
          "Levar a mão à mesa três vezes seguidas procurando uma tela que não estava lá.",
          "Abrir a gaveta da cozinha duas vezes para ver se havia alguma notificação.",
          "Olhar o relógio de parede a cada poucos minutos enquanto o café ficava pronto.",
        ],
        correctIndex: 1,
        explanation:
          "As the narrator recalls, « Trois fois de suite, ma main droite s’est posée sur la table à la recherche d’un écran absent ».",
        explanationPt:
          "Como o narrador recorda, « Trois fois de suite, ma main droite s’est posée sur la table à la recherche d’un écran absent ».",
      },
      {
        question: "What insight does the narrator gain by the time evening arrives?",
        questionPt: "Que percepção o narrador tem quando a noite chega?",
        options: [
          "Listening to the radio and cooking soup are the best ways to pass a slow Sunday.",
          "Friends quickly understand when replies are delayed until Monday morning.",
          "Mild boredom is actually a precious quiet space where our thoughts can breathe.",
          "Looking out the window is more enjoyable than checking any weather forecast.",
        ],
        optionsPt: [
          "Ouvir rádio e fazer sopa são as melhores formas de passar um domingo calmo.",
          "Os amigos logo entendem quando as respostas ficam para a manhã de segunda-feira.",
          "O tédio leve é, na verdade, um luxo precioso onde nossas ideias finalmente respiram.",
          "Olhar pela janela é mais agradável do que consultar qualquer previsão do tempo.",
        ],
        correctIndex: 2,
        explanation:
          "The narrator realizes « l’ennui léger que nous fuyons toute la semaine est en réalité un luxe précieux : c’est l’espace silencieux où nos idées respirent enfin ».",
        explanationPt:
          "O narrador percebe que « l’ennui léger que nous fuyons toute la semaine est en réalité un luxe précieux : c’est l’espace silencieux où nos idées respirent enfin ».",
      },
    ],
  ],

  // =========================================================================
  // 8. La petite salle de quartier (1 chapter × 3 questions)
  // =========================================================================
  "fr-short-cinema": [
    [
      {
        question: "How does this neighborhood art-house cinema contrast with big commercial theaters?",
        questionPt: "Como esse pequeno cinema de bairro contrasta com grandes redes comerciais?",
        options: [
          "It changes its film schedule daily and welcomes only solo moviegoers.",
          "It projects silent films accompanied by live music on rainy Tuesday nights.",
          "It avoids noisy popcorn tubs and twenty minutes of deafening commercials.",
          "It replaces paper tickets with monthly passes sold at the nearby florist.",
        ],
        optionsPt: [
          "Ele muda a programação todos os dias e recebe apenas espectadores sozinhos.",
          "Ele exibe filmes mudos com música ao vivo nas noites chuvosas de terça-feira.",
          "Ele dispensa baldes barulhentos de pipoca e vinte minutos de anúncios ensurdecedores.",
          "Ele substitui ingressos de papel por passes mensais vendidos na floricultura vizinha.",
        ],
        correctIndex: 2,
        explanation:
          "The narrator appreciates that « Ici, pas de grands seaux de pop-corn bruyants ni vingt minutes de publicités assourdissantes ».",
        explanationPt:
          "O narrador valoriza o fato de que « Ici, pas de grands seaux de pop-corn bruyants ni vingt minutes de publicités assourdissantes ».",
      },
      {
        question: "What creates the “strange, gentle camaraderie” the narrator describes inside the auditorium?",
        questionPt: "O que cria a “camaradagem estranha e muito doce” descrita pelo narrador na sala?",
        options: [
          "Sharing the darkness with thirty strangers who laugh and hold their breath together.",
          "Chatting with the retired couple in the third row before the lights go down.",
          "Flipping through the monthly program alongside students in the lobby.",
          "Listening to the ticket seller discuss the film’s score before the screening starts.",
        ],
        optionsPt: [
          "Compartilhar a escuridão com trinta desconhecidos que riem e prendem a respiração juntos.",
          "Conversar com o casal de aposentados da terceira fileira antes de as luzes se apagarem.",
          "Folhear a programação do mês junto com os estudantes no saguão.",
          "Ouvir a atendente da bilheteria comentar a trilha sonora antes de a sessão começar.",
        ],
        correctIndex: 0,
        explanation:
          "The text notes: « Partager l’obscurité avec trente inconnus crée une camaraderie étrange et très douce : on rit au même instant, on retient son souffle ensemble ».",
        explanationPt:
          "O texto observa: « Partager l’obscurité avec trente inconnus crée une camaraderie étrange et très douce : on rit au même instant, on retient son souffle ensemble ».",
      },
      {
        question: "How does the audience behave as the movie comes to an end?",
        questionPt: "Como a plateia se comporta quando o filme chega ao fim?",
        options: [
          "Most viewers hurry up the five steps to catch the metro before it pours.",
          "Spectators applaud loudly and remain seated to debate the ending together.",
          "People leave quietly as soon as the final scene fades and the sconces brighten.",
          "Almost nobody rushes for the exit before the final note of the closing credits.",
        ],
        optionsPt: [
          "A maioria sobe depressa os cinco degraus para pegar o metrô antes da chuva apertar.",
          "Os espectadores aplaudem alto e ficam sentados debatendo o final juntos.",
          "As pessoas saem em silêncio assim que a última cena acaba e as luzes acendem.",
          "Quase ninguém corre para a saída antes da última nota dos créditos finais.",
        ],
        correctIndex: 3,
        explanation:
          "At the end of the screening, « presque personne ne se précipite vers la sortie avant la dernière note du générique ».",
        explanationPt:
          "Ao final da sessão, « presque personne ne se précipite vers la sortie avant la dernière note du générique ».",
      },
    ],
  ],

  // =========================================================================
  // 9. Première neige en Savoie (1 chapter × 3 questions)
  // =========================================================================
  "fr-short-savoie": [
    [
      {
        question: "How can the narrator tell it snowed overnight even before opening the shutters?",
        questionPt: "Como o narrador percebe que nevou durante a noite antes mesmo de abrir as venezianas?",
        options: [
          "Snow-heavy spruce branches tap softly against the chalet’s wooden roof.",
          "A muffled silence fills the valley and unusual white light filters through the wood.",
          "The beech logs in the stove burn out faster because of the freezing draft.",
          "Footsteps crunching along the path to the village fountain echo indoors.",
        ],
        optionsPt: [
          "Galhos de abetos carregados de neve batem de leve no telhado de madeira do chalé.",
          "Um silêncio abafado toma conta do vale e uma claridade branca incomum atravessa a madeira.",
          "As toras de faia no fogão se consomem mais rápido por causa da corrente de ar gelado.",
          "Passos rangendo no caminho até a fonte do vilarejo ecoam dentro do quarto.",
        ],
        correctIndex: 1,
        explanation:
          "The narrator notices « un calme feutré, profond » and « une clarté blanche et inhabituelle » filtering through the wooden slits.",
        explanationPt:
          "O narrador percebe « un calme feutré, profond » e « une clarté blanche et inhabituelle » filtrando pelas frestas da madeira.",
      },
      {
        question: "What delicate winter detail does the narrator spot at the village washhouse (le lavoir)?",
        questionPt: "Qual detalhe delicado de inverno o narrador observa no lavadouro do vilarejo (le lavoir)?",
        options: [
          "The stone basin has frozen solid beneath a deep layer of powdery snow.",
          "Ribbons of chimney smoke drifting down across the frozen fountain rim.",
          "Spruce needles trapped in clear ice along the edge of the village fountain.",
          "Crystal frost patterns framing a thin trickle of water that still refuses to freeze.",
        ],
        optionsPt: [
          "O tanque de pedra congelou completamente sob uma camada grossa de neve fofa.",
          "Fios de fumaça das chaminés descendo sobre a borda congelada da fonte.",
          "Agulhas de pinheiro presas no gelo transparente à beira da fonte do vilarejo.",
          "Desenhos de geada em cristal em torno de um fio d’água que ainda se recusa a congelar.",
        ],
        correctIndex: 3,
        explanation:
          "On the rim, « le givre dessine des fougères de cristal autour d’un mince filet d’eau qui refuse encore de geler ».",
        explanationPt:
          "Na borda, « le givre dessine des fougères de cristal autour d’un mince filet d’eau qui refuse encore de geler ».",
      },
      {
        question: "What is the narrator’s attitude toward winter’s arrival at the end of the text?",
        questionPt: "Qual é a atitude do narrador diante da chegada do inverno no final do texto?",
        options: [
          "Warmly welcoming, embracing the cozy season wholeheartedly despite the cold.",
          "Uneasy and reluctant, worrying that snow will cut off the hamlet from the valley.",
          "Wistful for autumn, regretting how quickly yesterday’s landscape disappeared.",
          "Restless indoors, hoping the fresh snowflakes stop falling before afternoon.",
        ],
        optionsPt: [
          "Calorosamente receptiva, acolhendo de bom grado a estação aconchegante apesar do frio.",
          "Inquieta e relutante, temendo que a neve isole o vilarejo do restante do vale.",
          "Nostálgica pelo outono, lamentando a rapidez com que a paisagem da véspera sumiu.",
          "Impaciente dentro de casa, esperando que os novos flocos parem de cair antes da tarde.",
        ],
        correctIndex: 0,
        explanation:
          "Curled beside the stove with hot chocolate, the narrator concludes « étrangement, on lui souhaite la bienvenue de bon cœur ».",
        explanationPt:
          "Aconchegado perto do fogão com chocolate quente, o narrador conclui que « étrangement, on lui souhaite la bienvenue de bon cœur ».",
      },
    ],
  ],

  // =========================================================================
  // 10. L’Énigme du carnet bleu (4 chapters × 2 questions)
  // =========================================================================
  "fr-book-bordeaux-mystery": [
    // Chapitre 1 : L’oubli de la librairie
    [
      {
        question: "Why can Clara not immediately contact the owner of the cobalt-blue notebook?",
        questionPt: "Por que Clara não consegue contatar imediatamente o dono do caderno azul-cobalto?",
        options: [
          "The first page bears no name, only a date and a puzzling sentence.",
          "Rainwater smudged the customer’s address written inside the cloth cover.",
          "The opening pages with the owner’s contact information were torn out.",
          "The sepia handwriting is too faded to read any street names in Bordeaux.",
        ],
        optionsPt: [
          "A primeira página não traz nenhum nome, apenas uma data e uma frase enigmática.",
          "A água da chuva borrou o endereço do cliente escrito na capa de tecido.",
          "As páginas iniciais com os dados de contato do dono foram arrancadas.",
          "A tinta sépia está apagada demais para ler qualquer nome de rua em Bordeaux.",
        ],
        correctIndex: 0,
        explanation:
          "When she opens it, « la première page ne porte aucun nom », showing only « 14 octobre » and a cryptic note.",
        explanationPt:
          "Ao abri-lo, « la première page ne porte aucun nom », mostrando apenas « 14 octobre » e uma frase misteriosa.",
      },
      {
        question: "What convinces Clara to spend her free afternoon looking for the notebook’s owner?",
        questionPt: "O que convence Clara a usar sua tarde livre para procurar o dono do caderno?",
        options: [
          "Her colleague warns her that the lost-and-found box is emptied every week.",
          "She recognizes the lily balcony as the courtyard where she buys her coffee.",
          "She cannot bear leaving such a delicate watercolor treasure in lost and found.",
          "She hopes to ask the artist to display the Bordeaux sketches in the bookshop.",
        ],
        optionsPt: [
          "Um colega a avisa de que a caixa de achados e perdidos é esvaziada toda semana.",
          "Ela reconhece a sacada de lírios como o pátio onde costuma comprar café.",
          "Ela não suporta a ideia de deixar esse tesouro de aquarelas nos achados e perdidos.",
          "Ela espera convidar o artista a expor os esboços de Bordeaux na livraria.",
        ],
        correctIndex: 2,
        explanation:
          "Over her break, « L’idée de laisser ce petit trésor dormir dans une boîte d’objets trouvés lui paraît soudain impossible ».",
        explanationPt:
          "Durante o intervalo, « L’idée de laisser ce petit trésor dormir dans une boîte d’objets trouvés lui paraît soudain impossible ».",
      },
    ],
    // Chapitre 2 : Les croquis de pierre blonde
    [
      {
        question: "What clue guides Clara through the olive-green gate on Rue Notre-Dame?",
        questionPt: "Qual pista leva Clara a atravessar o portão verde-oliva na rua Notre-Dame?",
        options: [
          "A wine merchant along Quai des Chartrons recognizes the sepia sketches.",
          "A tiny note beneath the balcony drawing mentions leaving a case at M. Henri’s workshop.",
          "The faint sound of violin music drifting out from behind the potted ferns.",
          "A brass sign hanging beneath the wrought-iron lilies advertising an art studio.",
        ],
        optionsPt: [
          "Um comerciante de vinhos do cais des Chartrons reconhece os desenhos em sépia.",
          "Uma nota minúscula sob o desenho da sacada cita um estojo deixado na oficina de M. Henri.",
          "O som suave de um violino vindo de trás das samambaias em vasos de barro.",
          "Uma placa de latão sob os lírios de ferro forjado anunciando um ateliê de arte.",
        ],
        correctIndex: 1,
        explanation:
          "She spots a missed line under the sketch: « Étui laissé chez M. Henri, atelier au fond de la cour ».",
        explanationPt:
          "Ela descobre uma linha sob o esboço: « Étui laissé chez M. Henri, atelier au fond de la cour ».",
      },
      {
        question: "What details through the glass doorway show what kind of craftsman M. Henri is?",
        questionPt: "Quais detalhes pela porta envidraçada revelam que tipo de artesão é M. Henri?",
        options: [
          "Iron grilles, charcoal sketches, and stacks of pale limestone tiles.",
          "Antique atlases, leather bindings, and pots of sepia calligraphy ink.",
          "Copper stills, wine bottles, and oak barrels lining a merchant’s cellar.",
          "Miniature planes, amber vials, hanging violins, and the scent of maple and resin.",
        ],
        optionsPt: [
          "Grades de ferro, esboços a carvão e pilhas de placas de calcário claro.",
          "Atlas antigos, encadernações em couro e frascos de tinta sépia de caligrafia.",
          "Alambiques de cobre, garrafas de vinho e barris de carvalho em uma adega.",
          "Plainas minúsculas, frascos âmbar, violinos pendurados e cheiro de bordo e resina.",
        ],
        correctIndex: 3,
        explanation:
          "Clara sees « rabots minuscules, de flacons ambrés et de violons suspendus par le manche » and smells « bois d’érable et de résine ».",
        explanationPt:
          "Clara vê « rabots minuscules, de flacons ambrés et de violons suspendus par le manche » e sente o cheiro de « bois d’érable et de résine ».",
      },
    ],
    // Chapitre 3 : Le luthier de la rue Notre-Dame
    [
      {
        question: "When did Éléonore usually paint the watercolor sketches of Bordeaux streets?",
        questionPt: "Quando Éléonore costumava pintar as aquarelas das ruas de Bordeaux?",
        options: [
          "During her summer vacations after moving permanently to Arcachon.",
          "On weekend walks with her grandfather along the Garonne riverfront.",
          "While waiting at the luthier’s shop for her cello to be adjusted.",
          "Between orchestra rehearsals held in the Chartrons bookshop courtyard.",
        ],
        optionsPt: [
          "Durante as férias de verão depois de se mudar definitivamente para Arcachon.",
          "Em caminhadas de fim de semana com o avô às margens do rio Garonne.",
          "Enquanto esperava na oficina do luthier que seu violoncelo fosse regulado.",
          "Entre os ensaios da orquestra realizados no pátio da livraria de Chartrons.",
        ],
        correctIndex: 2,
        explanation:
          "Henri explains that Éléonore « avait l’habitude de peindre les rues de Bordeaux en attendant que son instrument soit réglé ».",
        explanationPt:
          "Henri explica que Éléonore « avait l’habitude de peindre les rues de Bordeaux en attendant que son instrument soit réglé ».",
      },
      {
        question: "What precious item does Monsieur Henri discover tucked in the notebook’s back pocket?",
        questionPt: "Qual item precioso o senhor Henri descobre guardado no bolso traseiro do caderno?",
        options: [
          "A handwritten 1952 waltz composed by Éléonore’s grandfather that she thought lost.",
          "The original receipt and broken clasp for her antique sheet-music case.",
          "A concert program from her final performance with the Bordeaux orchestra.",
          "An unsigned letter explaining what sleeps behind the wrought-iron lily balcony.",
        ],
        optionsPt: [
          "Uma valsa manuscrita de 1952 composta pelo avô de Éléonore que ela julgava perdida.",
          "O recibo original e o fecho quebrado de seu antigo estojo de partituras.",
          "Um programa de concerto de sua última apresentação com a orquestra de Bordeaux.",
          "Uma carta sem assinatura explicando o que dorme atrás da sacada de lírios.",
        ],
        correctIndex: 0,
        explanation:
          "Inside the glued pocket lies « une valse manuscrite composée par le grand-père d’Éléonore en 1952, qu’elle croyait perdue à jamais ».",
        explanationPt:
          "No bolso colado à capa há « une valse manuscrite composée par le grand-père d’Éléonore en 1952, qu’elle croyait perdue à jamais ».",
      },
    ],
    // Chapitre 4 : La partition retrouvée
    [
      {
        question: "Where had Éléonore looked in vain for her notebook before Clara found it?",
        questionPt: "Onde Éléonore havia procurado em vão pelo caderno antes de Clara encontrá-lo?",
        options: [
          "At the Arcachon train station’s lost-and-found office.",
          "Along the benches facing the Miroir d’Eau where she often sketched.",
          "On the high shelves of Monsieur Henri’s courtyard workshop.",
          "Through three moving boxes, never guessing she had set it between two atlases.",
        ],
        optionsPt: [
          "No setor de achados e perdidos da estação de trem de Arcachon.",
          "Nos bancos em frente ao Miroir d’Eau onde ela costumava desenhar.",
          "Nas prateleiras altas da oficina no pátio do senhor Henri.",
          "Em três caixas de mudança, sem imaginar tê-lo deixado entre dois atlas.",
        ],
        correctIndex: 3,
        explanation:
          "Éléonore confides: « J’ai fouillé trois cartons de déménagement sans rien trouver... Je n’aurais jamais pensé l’avoir posé entre deux atlas ! »",
        explanationPt:
          "Éléonore confidencia: « J’ai fouillé trois cartons de déménagement sans rien trouver... Je n’aurais jamais pensé l’avoir posé entre deux atlas ! »",
      },
      {
        question: "What reflection stays with Clara as she walks back to the bookshop with her gifted watercolor?",
        questionPt: "Que reflexão acompanha Clara ao voltar à livraria com a aquarela que ganhou de presente?",
        options: [
          "That bookshops should inspect old atlases more often for lost keepsakes.",
          "That a little curiosity is sometimes enough to awaken a city’s sleeping music.",
          "That she ought to take cello lessons from Éléonore during autumn weekends.",
          "That Bordeaux’s quiet courtyards hide far more craftsmen than locals realize.",
        ],
        optionsPt: [
          "Que as livrarias deveriam checar atlas antigos com mais frequência em busca de lembranças.",
          "Que às vezes basta um pouco de curiosidade para despertar a música adormecida de uma cidade.",
          "Que ela deveria fazer aulas de violoncelo com Éléonore nos fins de semana de outono.",
          "Que os pátios silenciosos de Bordeaux escondem muito mais artesãos do que se imagina.",
        ],
        correctIndex: 1,
        explanation:
          "Clara reflects « qu’il suffit parfois d’un peu de curiosité pour réveiller la musique endormie d’une ville ».",
        explanationPt:
          "Clara pensa « qu’il suffit parfois d’un peu de curiosité pour réveiller la musique endormie d’une ville ».",
      },
    ],
  ],

  // =========================================================================
  // 11. La Serre au-dessus des nuages (4 chapters × 2 questions)
  // =========================================================================
  "fr-book-cloud-botanist": [
    // Chapitre 1 : L’archipel de verre
    [
      {
        question: "What is the mission of the floating Conservatory of Mistral?",
        questionPt: "Qual é a missão do Conservatório flutuante do Mistral?",
        options: [
          "To measure storm humidity across coastal valleys using solar gliders.",
          "To harvest fresh water from cumulus clouds for drought-hit towns.",
          "To transport rare soil samples between alpine botanical gardens.",
          "To shelter the planet’s most fragile plants high above a sea of clouds.",
        ],
        optionsPt: [
          "Medir a umidade das tempestades nos vales costeiros usando planadores solares.",
          "Colher água doce das nuvens cúmulos para vilarejos atingidos pela seca.",
          "Transportar amostras raras de solo entre jardins botânicos de altitude.",
          "Abrigar as plantas mais frágeis do planeta acima de um mar de nuvens.",
        ],
        correctIndex: 3,
        explanation:
          "The curved glass-and-brass greenhouse « abrite les plantes les plus fragiles de la planète, préservées au-dessus d’une mer de nuages blancs ».",
        explanationPt:
          "A estufa de vidro curvo e latão « abrite les plantes les plus fragiles de la planète, préservées au-dessus d’une mer de nuages blancs ».",
      },
      {
        question: "What arrives on the outer landing deck via the pale blue postal glider?",
        questionPt: "O que chega ao convés externo por meio do planador postal azul-claro?",
        options: [
          "A new supply of translucent ferns collected from a stormy mountain ridge.",
          "A sealed capsule from a coastal village struck by drought for three summers.",
          "A copper mister and ledger sent up from the valley botanical institute.",
          "A shipment of helium balloons needed to keep the conservatory aloft.",
        ],
        optionsPt: [
          "Um novo lote de samambaias translúcidas colhidas em uma crista montanhosa.",
          "Uma cápsula lacrada de um vilarejo costeiro atingido pela seca há três verões.",
          "Um borrifador de cobre e um livro de registros vindos do instituto do vale.",
          "Um carregamento de balões de hélio necessários para manter o conservatório no ar.",
        ],
        correctIndex: 1,
        explanation:
          "The glider delivers « une capsule scellée portant le sceau d’un village côtier frappé depuis trois étés par une sécheresse tenace ».",
        explanationPt:
          "O planador entrega « une capsule scellée portant le sceau d’un village côtier frappé depuis trois étés par une sécheresse tenace ».",
      },
    ],
    // Chapitre 2 : La graine silencieuse
    [
      {
        question: "Why would reviving the moon-mist orchid (la brume-lune) mean so much to a dry coast?",
        questionPt: "Por que reviver a bruma-lua (la brume-lune) teria tanto valor para um litoral seco?",
        options: [
          "Its petals used to capture night dew and cool entire parched hillsides.",
          "Its deep roots filtered salt water into drinkable springs near lighthouses.",
          "Its seeds could germinate in scorching heat without a drop of mist.",
          "Its scent drew autumn rainstorms directly over arid valley farms.",
        ],
        optionsPt: [
          "Suas pétalas costumavam captar o orvalho noturno e refrescar encostas áridas inteiras.",
          "Suas raízes profundas filtravam água salgada em fontes potáveis perto de faróis.",
          "Suas sementes podiam germinar no calor intenso sem uma gota de névoa.",
          "Seu perfume atraía chuvas de outono diretamente para as lavouras secas do vale.",
        ],
        correctIndex: 0,
        explanation:
          "Long ago, « ses pétales captaient la rosée nocturne et rafraîchissaient tout un coteau aride ».",
        explanationPt:
          "Outrora, « ses pétales captaient la rosée nocturne et rafraîchissaient tout un coteau aride ».",
      },
      {
        question: "According to the 1918 logbook entry Marin finds, why did his warm misting fail for two weeks?",
        questionPt: "Segundo o registro de 1918 encontrado por Marin, por que sua névoa morna falhou por duas semanas?",
        options: [
          "The sea minerals in his compost were too rich for a dormant century-old seed.",
          "The seed needed full direct sunlight rather than a glass-walled laboratory.",
          "The plant never blooms in warmth and waits instead for the barometer to drop.",
          "The lighthouse attic had damaged the opalescent shell beyond repair.",
        ],
        optionsPt: [
          "Os minerais marinhos do substrato eram fortes demais para uma semente centenária.",
          "A semente precisava de sol pleno direto em vez de um laboratório envidraçado.",
          "A planta nunca floresce no calor e espera que o barômetro desça.",
          "O sótão do farol havia danificado a casca opalescente de modo irreversível.",
        ],
        correctIndex: 2,
        explanation:
          "The blue-ink note from 1918 states plainly: « Ne fleurit jamais sous la chaleur. Attend que le baromètre descende ».",
        explanationPt:
          "A anotação de 1918 em tinta azul diz claramente: « Ne fleurit jamais sous la chaleur. Attend que le baromètre descende ».",
      },
    ],
    // Chapitre 3 : Le chant du baromètre
    [
      {
        question: "What daring step do Madame Solange and Marin take after reading the archives?",
        questionPt: "Que medida ousada a senhora Solange e Marin tomam depois de ler os arquivos?",
        options: [
          "They land the floating greenhouse beside the drought-stricken village lighthouse.",
          "They steer the conservatory straight into an approaching silver-gray cloud bank.",
          "They seal the north alcove completely to lower air pressure artificially.",
          "They cool the terracotta pot with ice gathered from the outer catwalks.",
        ],
        optionsPt: [
          "Eles pousam a estufa flutuante ao lado do farol do vilarejo atingido pela seca.",
          "Eles conduzem o conservatório direto para um vasto banco de nuvens cinza-prateadas.",
          "Eles vedam totalmente a alcova norte para reduzir a pressão de forma artificial.",
          "Eles resfriam o vaso de barro com gelo recolhido nas passarelas externas.",
        ],
        correctIndex: 1,
        explanation:
          "Madame Solange says « cessons de la protéger du mauvais temps... Allons plutôt à sa rencontre », steering toward the clouds.",
        explanationPt:
          "A senhora Solange diz « cessons de la protéger du mauvais temps... Allons plutôt à sa rencontre », rumando para as nuvens.",
      },
      {
        question: "Why does Marin hang three slender glass wind chimes above the seed?",
        questionPt: "Por que Marin pendura três finos sinos de vento de vidro acima da semente?",
        options: [
          "To wake himself up if he falls asleep during his overnight vigil.",
          "To check how fast the salty breeze is flowing through the north louvers.",
          "To deflect heavy mist droplets away from the fragile terracotta pot.",
          "To recreate the subtle sea-wind vibration described in the archives.",
        ],
        optionsPt: [
          "Para acordar caso adormeça durante sua vigília ao longo da noite.",
          "Para medir a velocidade da brisa salgada entrando pelas venezianas do norte.",
          "Para desviar gotas pesadas de névoa para longe do frágil vaso de barro.",
          "Para recriar a vibração sutil trazida pelo vento marinho descrita nos arquivos.",
        ],
        correctIndex: 3,
        explanation:
          "The archives noted « une vibration particulière portée par le vent marin », so Marin hangs « trois fins carillons de verre » that hum softly.",
        explanationPt:
          "Os arquivos citavam « une vibration particulière portée par le vent marin », então Marin pendura « trois fins carillons de verre » que soam suavemente.",
      },
    ],
    // Chapitre 4 : Pluie de pollen
    [
      {
        question: "What does Marin send back to the coastal village along with the twenty new seeds?",
        questionPt: "O que Marin envia de volta ao vilarejo costeiro junto com as vinte novas sementes?",
        options: [
          "A brass barometer and one of the glass wind chimes from the north alcove.",
          "A sealed vial of pure mist water collected from the orchid’s glowing petals.",
          "His botanical sketches and a neatly copied version of the 1918 note.",
          "A blueprint showing how to build a small brass greenhouse beside the lighthouse.",
        ],
        optionsPt: [
          "Um barômetro de latão e um dos sinos de vento de vidro da alcova norte.",
          "Um frasco lacrado de água pura condensada das pétalas luminosas da orquídea.",
          "Seus esboços botânicos e uma cópia caprichada da recomendação de 1918.",
          "Um projeto mostrando como construir uma pequena estufa ao lado do farol.",
        ],
        correctIndex: 2,
        explanation:
          "Marin packs the seeds « accompagnés de ses croquis et de la vieille recommandation de 1918 recopiée d’une écriture soignée ».",
        explanationPt:
          "Marin embala as sementes « accompagnés de ses croquis et de la vieille recommandation de 1918 recopiée d’une écriture soignée ».",
      },
      {
        question: "What broader lesson does Marin take away as the postal glider dives toward the coast?",
        questionPt: "Qual lição mais ampla Marin leva consigo enquanto o planador mergulha rumo à costa?",
        options: [
          "Some wonders need neither haste nor perfection, only patience to heed their right season.",
          "Ancient logbooks are always more trustworthy than modern botanical laboratories.",
          "Floating conservatories can survive droughts only by staying inside storm fronts.",
          "Rare orchids bloom best when tended by a single keeper working overnight.",
        ],
        optionsPt: [
          "Certas maravilhas não exigem pressa nem perfeição, apenas paciência para ouvir sua estação.",
          "Cadernos antigos são sempre mais confiáveis do que laboratórios botânicos modernos.",
          "Conservatórios flutuantes só vencem secas quando permanecem dentro de frentes frias.",
          "Orquídeas raras florescem melhor quando cuidadas por um único guardião durante a noite.",
        ],
        correctIndex: 0,
        explanation:
          "Marin realizes « certaines merveilles ne demandent ni hâte ni perfection, mais seulement qu’on prenne le temps d’écouter la saison qu’elles attendent ».",
        explanationPt:
          "Marin percebe que « certaines merveilles ne demandent ni hâte ni perfection, mais seulement qu’on prenne le temps d’écouter la saison qu’elles attendent ».",
      },
    ],
  ],

  // =========================================================================
  // 12. Le chat de la boulangerie du coin (1 chapter × 3 questions)
  // =========================================================================
  "fr-short-chat-boulangerie": [
    [
      {
        question: "Why does Brioche always stay on the stone step outside Madame Lemoine’s bakery?",
        questionPt: "Por que Brioche permanece sempre no degrau de pedra do lado de fora da padaria da senhora Lemoine?",
        options: [
          "He is startled by the morning crowd and prefers quiet corners.",
          "Madame Lemoine only opens the side door for him after noon.",
          "He knows the rules very well and never steps inside the shop.",
          "He waits exclusively to walk part of the way with schoolchildren.",
        ],
        optionsPt: [
          "Ele se assusta com a movimentação da manhã e prefere cantos sossegados.",
          "A senhora Lemoine só abre a porta lateral para ele depois do meio-dia.",
          "Ele conhece muito bem as regras e nunca entra na loja.",
          "Ele espera exclusivamente para acompanhar as crianças até a escola.",
        ],
        correctIndex: 2,
        explanation:
          "The passage explains: « Brioche n’entre jamais dans la boutique, parce qu’il connaît très bien les règles ».",
        explanationPt:
          "O texto explica: « Brioche n’entre jamais dans la boutique, parce qu’il connaît très bien les règles ».",
      },
      {
        question: "What happened to the narrator at the bakery on a very cold Saturday?",
        questionPt: "O que aconteceu com o narrador na padaria em um sábado muito frio?",
        options: [
          "The narrator arrived after the noon rush and found no baguettes left.",
          "The narrator borrowed coins from a neighbor standing behind in line.",
          "The narrator tripped on the stone step and dropped a warm baguette.",
          "The narrator forgot a wallet at home, and Brioche purred against the narrator’s shoes as if comforting them.",
        ],
        optionsPt: [
          "O narrador chegou depois do meio-dia e não encontrou mais baguetes.",
          "O narrador pediu moedas emprestadas a uma vizinha que estava atrás na fila.",
          "O narrador tropeçou no degrau de pedra e derrubou uma baguete quente.",
          "O narrador esqueceu a carteira em casa, e Brioche ronronou em seus sapatos como se o consolasse.",
        ],
        correctIndex: 3,
        explanation:
          "Having « oublié mon porte-monnaie à la maison », the narrator recalls Brioche rubbing against their shoes « en ronronnant très fort, comme pour me consoler ».",
        explanationPt:
          "Tendo « oublié mon porte-monnaie à la maison », o narrador lembra que Brioche se esfregou em seus sapatos « en ronronnant très fort, comme pour me consoler ».",
      },
      {
        question: "How does Madame Lemoine look after Brioche once the morning rush fades at noon?",
        questionPt: "Como a senhora Lemoine cuida de Brioche quando a movimentação da manhã passa ao meio-dia?",
        options: [
          "She invites him inside to nap beside the warm bakery ovens.",
          "She brings him a small bowl of fresh water and a green cushion by the door.",
          "She feeds him pieces of fresh brioche from behind the counter.",
          "She carries him upstairs to rest until the evening bread is baked.",
        ],
        optionsPt: [
          "Ela o convida para tirar uma soneca lá dentro, perto dos fornos quentes.",
          "Ela traz uma tigelinha de água fresca e uma almofada verde perto da porta.",
          "Ela dá pedaços de brioche fresco para ele por trás do balcão.",
          "Ela o leva para o andar de cima para descansar até a fornada da noite.",
        ],
        correctIndex: 1,
        explanation:
          "At midday, « Madame Lemoine apporte à Brioche un petit bol d’eau fraîche et un coussin vert près de la porte ».",
        explanationPt:
          "Ao meio-dia, « Madame Lemoine apporte à Brioche un petit bol d’eau fraîche et un coussin vert près de la porte ».",
      },
    ],
  ],

  // =========================================================================
  // 13. L’IA, les livres et notre temps d’attention (1 chapter × 3 questions)
  // =========================================================================
  "fr-short-ia-creativite": [
    [
      {
        question: "Why does the author compare extracting facts from a book to squeezing an orange?",
        questionPt: "Por que o autor compara extrair fatos de um livro a espremer uma laranja?",
        options: [
          "To show that reading isn’t just about extracting facts; its detours and pauses shape our thinking.",
          "To suggest that AI summaries keep the most nourishing essence of a four-hundred-page novel.",
          "To argue that long descriptions slow readers down without adding real meaning.",
          "To explain that taking short breaks helps readers absorb twice as much information.",
        ],
        optionsPt: [
          "Para mostrar que ler não é só extrair fatos; seus desvios e pausas moldam nosso pensamento.",
          "Para sugerir que resumos de IA mantêm a essência mais nutritiva de um romance longo.",
          "Para argumentar que descrições longas atrasam a leitura sem acrescentar sentido real.",
          "Para explicar que fazer pequenas pausas ajuda o leitor a absorver o dobro de informações.",
        ],
        correctIndex: 0,
        explanation:
          "The essay argues we do not read merely « pour en extraire des faits utiles », because « La lecture lente façonne notre manière de penser par ses détours mêmes ».",
        explanationPt:
          "O ensaio defende que não lemos apenas « pour en extraire des faits utiles », pois « La lecture lente façonne notre manière de penser par ses détours mêmes ».",
      },
      {
        question: "What balanced view of AI tools does the author present in the third paragraph?",
        questionPt: "Que visão equilibrada sobre ferramentas de IA o autor apresenta no terceiro parágrafo?",
        options: [
          "AI should be kept out of reading entirely because it weakens human imagination.",
          "AI has a valid place for clarifying tough passages or rare idioms, unless speed becomes our sole guide.",
          "AI works well for translating idioms but cannot help readers explore unfamiliar topics.",
          "AI helps repair fragmented attention spans by removing confusing sentences from books.",
        ],
        optionsPt: [
          "A IA deve ficar totalmente fora da leitura porque enfraquece a imaginação humana.",
          "A IA tem lugar legítimo para esclarecer trechos difíceis ou expressões raras, desde que a velocidade não seja nossa única bússola.",
          "A IA funciona bem para traduzir expressões, mas não ajuda a explorar assuntos novos.",
          "A IA ajuda a recuperar a atenção fragmentada eliminando frases confusas dos livros.",
        ],
        correctIndex: 1,
        explanation:
          "AI tools « ont toute leur place » for tricky passages or rare expressions; « Le piège commence seulement quand la vitesse devient notre unique boussole ».",
        explanationPt:
          "As ferramentas de IA « ont toute leur place » em trechos difíceis ou expressões raras; « Le piège commence seulement quand la vitesse devient notre unique boussole ».",
      },
      {
        question: "What does the closing metaphor about the “shortest route” and the “landscape” imply?",
        questionPt: "O que a metáfora final sobre o “caminho mais curto” e a “paisagem” sugere?",
        options: [
          "Paper books feel slower only until readers learn how to summarize chapters themselves.",
          "Walking outside without screens is the best way to understand a difficult novel.",
          "Instant answers have made slow reading an outdated habit reserved for rare moments.",
          "AI can point out the quickest path, but only moving slowly lets us truly experience the journey.",
        ],
        optionsPt: [
          "Livros de papel parecem mais lentos só até o leitor aprender a resumir capítulos sozinho.",
          "Caminhar ao ar livre sem telas é a melhor maneira de compreender um romance difícil.",
          "Respostas instantâneas tornaram a leitura lenta um hábito ultrapassado para momentos raros.",
          "A IA pode indicar o atalho mais rápido, mas só avançando devagar descobrimos de fato a paisagem.",
        ],
        correctIndex: 3,
        explanation:
          "The conclusion states: « L’IA peut certes nous indiquer le chemin le plus court, mais c’est en marchant lentement que nous découvrons vraiment le paysage ».",
        explanationPt:
          "A conclusão afirma: « L’IA peut certes nous indiquer le chemin le plus court, mais c’est en marchant lentement que nous découvrons vraiment le paysage ».",
      },
    ],
  ],

  // =========================================================================
  // 14. Pourquoi les cinémas de quartier résistent (1 chapter × 3 questions)
  // =========================================================================
  "fr-short-cinema-quartier": [
    [
      {
        question: "What cultural model allows small French cinemas to take programming risks?",
        questionPt: "Qual modelo cultural permite que pequenos cinemas franceses assumam riscos na programação?",
        options: [
          "Local towns cover their operating costs in return for free rural screenings.",
          "Streaming platforms contribute a share of subscriptions to independent theaters.",
          "Visiting film directors waive ticket fees whenever they host question-and-answer sessions.",
          "The “art et essai” label and a support system funded by every movie ticket sold nationwide.",
        ],
        optionsPt: [
          "As prefeituras cobrem os custos operacionais em troca de sessões gratuitas no interior.",
          "As plataformas de streaming repassam parte das assinaturas aos cinemas independentes.",
          "Os diretores convidados abrem mão da bilheteria quando participam de debates após o filme.",
          "O selo “art et essai” e um sistema de apoio financiado por cada ingresso vendido no país.",
        ],
        correctIndex: 3,
        explanation:
          "Small theaters take risks « Grâce au label « art et essai » et à un système de soutien financé par chaque billet vendu dans le pays ».",
        explanationPt:
          "As pequenas salas arriscam « Grâce au label « art et essai » et à un système de soutien financé par chaque billet vendu dans le pays ».",
      },
      {
        question: "Why does a hand-curated cinema schedule appeal to viewers compared with streaming catalogs?",
        questionPt: "Por que uma programação escolhida à mão atrai o público em comparação com catálogos de streaming?",
        options: [
          "Online platforms seldom offer subtitled foreign films or documentaries.",
          "Neighborhood theaters guarantee lower ticket prices than monthly subscriptions.",
          "Unlike an endless, tiring online catalog, a curated lineup reassures and sparks curiosity.",
          "Audiences get to vote each week on which restored classics will be screened.",
        ],
        optionsPt: [
          "As plataformas on-line raramente oferecem filmes estrangeiros legendados ou documentários.",
          "Os cinemas de bairro garantem ingressos mais baratos do que assinaturas mensais.",
          "Ao contrário do catálogo on-line infinito e cansativo, a curadoria tranquiliza e desperta curiosidade.",
          "O público pode votar toda semana em quais clássicos restaurados serão exibidos.",
        ],
        correctIndex: 2,
        explanation:
          "The passage contrasts them directly: « Contrairement au choix infini et parfois fatigant d’un catalogue en ligne, une programmation choisie à la main rassure et éveille la curiosité ».",
        explanationPt:
          "O texto contrapõe diretamente: « Contrairement au choix infini et parfois fatigant d’un catalogue en ligne, une programmation choisie à la main rassure et éveille la curiosité ».",
      },
      {
        question: "What increasingly rare pleasure does the author emphasize in the final paragraph?",
        questionPt: "Qual prazer cada vez mais raro o autor destaca no parágrafo final?",
        options: [
          "Sharing collective emotion in the dark away from phones, proving culture is about connection.",
          "Hearing live musicians accompany restored silent films in small rural towns.",
          "Discovering foreign directors long before recommendation algorithms notice them.",
          "Escaping crowded city evenings for a quiet sofa-like viewing experience.",
        ],
        optionsPt: [
          "Viver uma emoção coletiva no escuro, longe do celular, lembrando que cultura é encontro.",
          "Ouvir músicos ao vivo acompanhando filmes mudos restaurados em pequenas cidades.",
          "Descobrir diretores estrangeiros muito antes de os algoritmos de recomendação notá-los.",
          "Fugir das noites agitadas da cidade para uma sessão silenciosa parecida com a de casa.",
        ],
        correctIndex: 0,
        explanation:
          "Sitting in the dark away from one’s phone brings « celui de vivre une émotion collective », showing « la culture reste avant tout une histoire de rencontres ».",
        explanationPt:
          "Sentar no escuro longe do telefone oferece « celui de vivre une émotion collective », mostrando que « la culture reste avant tout une histoire de rencontres ».",
      },
    ],
  ],

  // =========================================================================
  // 15. La Chèvre de monsieur Seguin (3 chapters × 2 questions)
  // =========================================================================
  "fr-classic-seguin": [
    // Chapitre 1 : L’enclos de monsieur Seguin
    [
      {
        question: "Why did Monsieur Seguin carefully choose a very young goat when buying Blanquette?",
        questionPt: "Por que o senhor Seguin teve o cuidado de escolher uma cabra bem jovem ao comprar Blanquette?",
        options: [
          "Younger goats needed less grass and stayed calmer near hawthorn hedges.",
          "He hoped starting young would help her grow used to staying at his home.",
          "He believed a young goat would be too timid to climb up toward the mountain.",
          "His six older goats had broken their stakes simply because they were too strong.",
        ],
        optionsPt: [
          "Cabras mais jovens precisavam de menos pasto e ficavam mais calmas perto das cercas.",
          "Ele esperava que, por ser novinha, ela se acostumasse melhor a ficar em sua casa.",
          "Ele acreditava que uma cabra jovem seria tímida demais para subir a montanha.",
          "Suas seis cabras mais velhas haviam quebrado a estaca apenas por terem força demais.",
        ],
        correctIndex: 1,
        explanation:
          "After losing six goats, « il eut soin de la prendre toute jeune, pour qu’elle s’habituât mieux à demeurer chez lui ».",
        explanationPt:
          "Depois de perder seis cabras, « il eut soin de la prendre toute jeune, pour qu’elle s’habituât mieux à demeurer chez lui ».",
      },
      {
        question: "What warning does Monsieur Seguin give Blanquette when she begs to go to the mountain?",
        questionPt: "Qual advertência o senhor Seguin faz a Blanquette quando ela pede para ir à montanha?",
        options: [
          "He warns that the mountain grass is bitter and will make her lose her milk.",
          "He says none of his previous goats even survived the climb up the rocky slopes.",
          "He tells her about old Renaude, who fought the wolf all night yet was eaten at dawn.",
          "He reminds her that the mountain streams are too swift for a small white goat.",
        ],
        optionsPt: [
          "Ele avisa que a grama da montanha é amarga e fará seu leite secar.",
          "Ele diz que nenhuma de suas cabras anteriores sequer sobreviveu à subida rochosa.",
          "Ele cita a velha Renaude, que lutou contra o lobo a noite inteira e foi devorada ao amanhecer.",
          "Ele lembra que as torrentes da montanha são fortes demais para uma cabrinha branca.",
        ],
        correctIndex: 2,
        explanation:
          "Trying to persuade her, he warns of the wolf: « même la vieille Renaude, qui s’était battue toute une nuit, avait fini par être mangée au matin ».",
        explanationPt:
          "Tentando convencê-la, ele alerta sobre o lobo: « même la vieille Renaude, qui s’était battue toute une nuit, avait fini par être mangée au matin ».",
      },
    ],
    // Chapitre 2 : La liberté sur la montagne
    [
      {
        question: "How does Blanquette escape after Monsieur Seguin locks her inside the dark barn?",
        questionPt: "Como Blanquette consegue fugir depois que o senhor Seguin a tranca no estábulo escuro?",
        options: [
          "She chews through her rope and pushes the door before he locks it twice.",
          "She jumps over the hawthorn enclosure while he goes to fetch fresh hay.",
          "She waits until nightfall when wild chamois unlatch the barn from outside.",
          "She slips through a small back window he forgot as soon as his back is turned.",
        ],
        optionsPt: [
          "Ela rói a corda e empurra a porta antes que ele passe duas voltas na chave.",
          "Ela salta a cerca de espinheiros enquanto ele vai buscar feno fresco.",
          "Ela espera anoitecer para que as camurças abram o estábulo pelo lado de fora.",
          "Ela passa pela janelinha dos fundos que ele esqueceu assim que vira as costas.",
        ],
        correctIndex: 3,
        explanation:
          "Monsieur Seguin « avait oublié la petite fenêtre du fond, et à peine eut-il le dos tourné que la petite Blanquette s’y glissa ».",
        explanationPt:
          "O senhor Seguin « avait oublié la petite fenêtre du fond, et à peine eut-il le dos tourné que la petite Blanquette s’y glissa ».",
      },
      {
        question: "How is Blanquette’s daytime experience on the mountain portrayed?",
        questionPt: "Como é retratada a experiência de Blanquette na montanha durante o dia?",
        options: [
          "As a joyous celebration where trees, fragrant herbs, and chamois welcome her like a queen.",
          "As a tense climb in which she stays hidden among the fir trees watching for wolves.",
          "As a lonely adventure that makes her miss the tender grass of Monsieur Seguin’s meadow.",
          "As an exhausting scramble that leaves her too tired to enjoy the mountain springs.",
        ],
        optionsPt: [
          "Como uma festa encantadora em que árvores, ervas perfumadas e camurças a recebem como rainha.",
          "Como uma subida tensa na qual ela fica escondida entre os pinheiros vigiando o lobo.",
          "Como uma aventura solitária que a faz sentir falta da grama macia do cercado.",
          "Como uma escalada exaustiva que a deixa cansada demais para aproveitar as fontes.",
        ],
        correctIndex: 0,
        explanation:
          "The chapter portrays pure joy: « On la reçut comme une petite reine » and « Blanquette vécut ainsi la plus belle journée de sa vie ».",
        explanationPt:
          "O capítulo retrata pura alegria: « On la reçut comme une petite reine » e « Blanquette vécut ainsi la plus belle journée de sa vie ».",
      },
    ],
    // Chapitre 3 : Le combat jusqu’à l’aube
    [
      {
        question: "Why does Blanquette decide not to return when she hears Monsieur Seguin’s horn?",
        questionPt: "Por que Blanquette decide não voltar quando ouve a trompa do senhor Seguin?",
        options: [
          "The valley mist has already erased the trail leading down to the village.",
          "Remembering the stake, rope, and enclosure, she knows she could never bear that life again.",
          "The wolf is already blocking the rocky path between her and the pasture.",
          "She mistakes the distant horn for hunters passing through the forest below.",
        ],
        optionsPt: [
          "A névoa do vale já apagou a trilha que desce de volta para o vilarejo.",
          "Ao lembrar da estaca, da corda e da cerca, ela sabe que não suportaria mais aquela vida.",
          "O lobo já está bloqueando o caminho rochoso entre ela e o pasto.",
          "Ela confunde a trompa distante com caçadores passando pela floresta lá embaixo.",
        ],
        correctIndex: 1,
        explanation:
          "Despite feeling tempted, « en se rappelant le pieu, la corde, la haie du clos, elle pensa qu’elle ne pourrait plus supporter cette vie-là ».",
        explanationPt:
          "Apesar da tentação, « en se rappelant le pieu, la corde, la haie du clos, elle pensa qu’elle ne pourrait plus supporter cette vie-là ».",
      },
      {
        question: "What makes Blanquette’s final confrontation with the wolf so memorable?",
        questionPt: "O que torna o confronto final de Blanquette com o lobo tão marcante?",
        options: [
          "She manages to wound the wolf and drive him back into the forest at midnight.",
          "She escapes through the dry leaves until the farmhouse rooster scares the wolf off.",
          "Though knowing she is doomed, she fights valiantly all night and holds out until daybreak.",
          "The herd of chamois returns at dusk to help her defend her favorite patch of grass.",
        ],
        optionsPt: [
          "Ela consegue ferir o lobo e fazê-lo recuar para a floresta à meia-noite.",
          "Ela foge entre as folhas secas até o canto do galo espantar o lobo.",
          "Mesmo sabendo-se perdida, ela luta com bravura a noite inteira e resiste até o amanhecer.",
          "O bando de camurças volta ao anoitecer para ajudá-la a defender seu pasto favorito.",
        ],
        correctIndex: 2,
        explanation:
          "Forcing the wolf back over ten times, she dies with dignity at dawn, « qui n’attendait que le jour pour mourir... ayant tenu jusqu’au matin ».",
        explanationPt:
          "Fazendo o lobo recuar mais de dez vezes, ela cai com dignidade ao amanhecer, « qui n’attendait que le jour pour mourir... ayant tenu jusqu’au matin ».",
      },
    ],
  ],

  // =========================================================================
  // 16. La Parure (3 chapters × 2 questions)
  // =========================================================================
  "fr-classic-parure": [
    // Chapitre 1 : L’invitation au ministère
    [
      {
        question: "How does Mathilde react when her husband proudly presents the Ministry ball invitation?",
        questionPt: "Como Mathilde reage quando o marido apresenta orgulhosamente o convite para o baile do ministério?",
        options: [
          "She thanks him warmly and immediately starts altering an old silk dress.",
          "She refuses because she dislikes socializing with minor government clerks.",
          "She tosses it onto the table with resentment, saying she has no gown to wear.",
          "She asks him to decline unless they can afford both a dress and real diamonds.",
        ],
        optionsPt: [
          "Ela agradece com entusiasmo e começa logo a ajustar um vestido antigo de seda.",
          "Ela recusa porque não gosta de conviver com pequenos funcionários do governo.",
          "Ela joga o convite na mesa com despeito, dizendo que não tem vestido para usar.",
          "Ela pede que ele recuse, a menos que possam pagar tanto um vestido quanto diamantes.",
        ],
        correctIndex: 2,
        explanation:
          "Instead of being thrilled, « elle jeta l’invitation sur la table avec dépit » and protested « Je n’ai pas de toilette ».",
        explanationPt:
          "Em vez de ficar encantada, « elle jeta l’invitation sur la table avec dépit » e reclamou « Je n’ai pas de toilette ».",
      },
      {
        question: "What personal sacrifice does Monsieur Loisel make to buy Mathilde a suitable dress?",
        questionPt: "Que sacrifício pessoal o senhor Loisel faz para comprar um vestido adequado para Mathilde?",
        options: [
          "He borrows four hundred francs from Madame Forestier before the reception.",
          "He gives her the four hundred francs he had been saving for a hunting rifle.",
          "He sells a gold heirloom watch that his father had left to him.",
          "He takes on extra evening manuscript copying before January eighteenth.",
        ],
        optionsPt: [
          "Ele pega quatrocentos francos emprestados com a senhora Forestier antes da festa.",
          "Ele entrega os quatrocentos francos que vinha guardando para comprar uma espingarda de caça.",
          "Ele vende um relógio de ouro herdado do pai.",
          "Ele assume cópias extras de manuscritos à noite antes de dezoito de janeiro.",
        ],
        correctIndex: 1,
        explanation:
          "He turns pale because « il mettait justement cette somme de côté pour s’acheter un fusil de chasse », yet still hands her the money.",
        explanationPt:
          "Ele empalidece porque « il mettait justement cette somme de côté pour s’acheter un fusil de chasse », mas mesmo assim lhe dá o dinheiro.",
      },
    ],
    // Chapitre 2 : Une nuit de triomphe et de panique
    [
      {
        question: "Why does Mathilde rush away from the reception at four in the morning?",
        questionPt: "Por que Mathilde sai às pressas da recepção às quatro da manhã?",
        options: [
          "Her husband wakes up shivering after sleeping in a cold parlor since midnight.",
          "She notices on the steps that the clasp of the diamond necklace feels loose.",
          "She is worried no horse-drawn night cabs will be waiting along the Seine.",
          "She feels embarrassed by her modest wraps beside the other women’s rich furs.",
        ],
        optionsPt: [
          "O marido acorda tremendo de frio após dormir em um salão vazio desde a meia-noite.",
          "Ela percebe na escadaria que o fecho do colar de diamantes parece frouxo.",
          "Ela teme que não haja mais carruagens noturnas esperando ao longo do Sena.",
          "Ela sente vergonha de seus agasalhos modestos diante das peles ricas das outras mulheres.",
        ],
        correctIndex: 3,
        explanation:
          "Because her plain wraps clashed with her ball gown, she hurried off « pour ne pas être remarquée des autres femmes qui s’enveloppaient de riches fourrures ».",
        explanationPt:
          "Como os agasalhos simples destoavam do vestido, ela quis sair depressa « pour ne pas être remarquée des autres femmes qui s’enveloppaient de riches fourrures ».",
      },
      {
        question: "At what exact moment does Mathilde realize the diamond necklace is missing?",
        questionPt: "Em que momento exato Mathilde percebe que o colar de diamantes desapareceu?",
        options: [
          "When stepping out of the night cab in front of their door on Rue des Martyrs.",
          "In front of the mirror at home, taking off her shawl for one last look at herself.",
          "While her husband shakes out the folds of her dress and cloak on the stairs.",
          "At seven in the morning when preparing to return the black satin jewel case.",
        ],
        optionsPt: [
          "Ao descer da carruagem noturna em frente à porta deles na rua des Martyrs.",
          "Diante do espelho em casa, ao tirar o xale para se admirar uma última vez.",
          "Enquanto o marido sacode as dobras do vestido e do casaco na escada.",
          "Às sete da manhã, ao se preparar para devolver o estojo de cetim preto.",
        ],
        correctIndex: 1,
        explanation:
          "Back upstairs, « Devant la glace, elle ôta le châle... afin de se voir une dernière fois dans sa gloire », and cried out in panic.",
        explanationPt:
          "De volta ao apartamento, « Devant la glace, elle ôta le châle... afin de se voir une dernière fois dans sa gloire », e gritou em pânico.",
      },
    ],
    // Chapitre 3 : Dix années de dettes
    [
      {
        question: "How do the Loisels manage to pay thirty-six thousand francs for the replacement necklace?",
        questionPt: "Como os Loisel conseguem pagar trinta e seis mil francos pelo colar substituto?",
        options: [
          "Loisel uses his 18,000-franc inheritance, borrows the rest at ruinous rates, and they toil for ten years.",
          "They sell their apartment on Rue des Martyrs and repay the jeweler in five years.",
          "Loisel wins a promotion at the Ministry while Mathilde opens a small laundry shop.",
          "Madame Forestier lends them half the sum without realizing her jewel was replaced.",
        ],
        optionsPt: [
          "Loisel usa os 18 mil francos de herança do pai, toma o resto a juros ruinosos e eles trabalham por dez anos.",
          "Eles vendem o apartamento na rua des Martyrs e quitam a dívida com o joalheiro em cinco anos.",
          "Loisel consegue uma promoção no ministério enquanto Mathilde abre uma pequena lavanderia.",
          "A senhora Forestier empresta metade do valor sem saber que a joia havia sido trocada.",
        ],
        correctIndex: 0,
        explanation:
          "Loisel had « dix-huit mille francs que lui avait laissés son père ; il emprunta le reste à des taux ruineux », leading to ten years of poverty.",
        explanationPt:
          "Loisel tinha « dix-huit mille francs que lui avait laissés son père ; il emprunta le reste à des taux ruineux », resultando em dez anos de miséria.",
      },
      {
        question: "What devastating irony does Madame Forestier reveal after Mathilde finally confesses?",
        questionPt: "Que ironia devastadora a senhora Forestier revela quando Mathilde finalmente confessa tudo?",
        options: [
          "She had noticed the swap immediately when Mathilde returned the jewel case.",
          "A night cab driver had turned the lost necklace in to police headquarters weeks later.",
          "She had already given the replacement necklace away without knowing its true price.",
          "The original necklace was fake and worth at most five hundred francs.",
        ],
        optionsPt: [
          "Ela havia notado a troca imediatamente quando Mathilde devolveu o estojo.",
          "Um cocheiro noturno havia entregue o colar perdido à delegacia semanas depois.",
          "Ela já havia dado o colar substituto de presente sem saber seu verdadeiro valor.",
          "O colar original era falso e valia, no máximo, quinhentos francos.",
        ],
        correctIndex: 3,
        explanation:
          "Deeply moved, Jeanne tells Mathilde: « Mais la mienne était fausse. Elle valait au plus cinq cents francs ! »",
        explanationPt:
          "Profundamente comovida, Jeanne diz a Mathilde: « Mais la mienne était fausse. Elle valait au plus cinq cents francs ! »",
      },
    ],
  ],
};
