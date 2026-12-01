import type { ReadingComprehensionQuestion } from "../graded-reading-types";

export const JP_WAVE3_COMPREHENSION: Record<string, ReadingComprehensionQuestion[][]> = {
  // =========================================================================
  // JAPANESE PUBLIC-DOMAIN CLASSICS — AOZORA BUNKO (4 Mini-Books, 3 chapters each)
  // =========================================================================
  "jp-classic-gon": [
    // Chapter 1
    [
      {
        question:
          "What did Gon do with the fish in Hyoju's basket while Hyoju was not looking?",
        questionPt:
          "O que Gon fez com os peixes na cesta de Hyoju enquanto ele não estava olhando?",
        options: [
          "He hid the basket deep inside the tall riverside grass.",
          "He carried the entire basket back to his hillside burrow.",
          "He scooped out the fish and threw them back into the river.",
          "He ate the small fish quickly beside the muddy riverbank.",
        ],
        optionsPt: [
          "Ele escondeu a cesta no meio do capim alto da margem.",
          "Ele carregou a cesta inteira de volta para sua toca na colina.",
          "Ele tirou os peixes da cesta e os jogou de volta no rio.",
          "Ele comeu os peixinhos rapidamente à beira do rio barrento.",
        ],
        correctIndex: 2,
        explanation:
          "While Hyoju looked away, Gon mischievously threw the fish back into the stream (「びくの魚をつかみ出して、次々と川へ投げ込みました」).",
        explanationPt:
          "Enquanto Hyoju estava distraído, Gon jogou os peixes de volta no riacho por travessura (「びくの魚をつかみ出して、次々と川へ投げ込みました」).",
      },
      {
        question: "What happened when Gon tried to grab the plump eel last?",
        questionPt: "O que aconteceu quando Gon tentou agarrar a enguia gorda por último?",
        options: [
          "It slipped through his paws and coiled tightly around his neck as he fled.",
          "It splashed back into the muddy current before he could touch it.",
          "It tangled itself inside Hyoju's fishing net on the riverbank.",
          "It bit his paw and forced him to hide behind the tall grass.",
        ],
        optionsPt: [
          "Ela escorregou de suas patas e se enrolou firme no seu pescoço enquanto ele fugia.",
          "Ela mergulhou de volta na correnteza barrenta antes que ele pudesse tocá-la.",
          "Ela se enroscou na rede de pesca de Hyoju na margem do rio.",
          "Ela mordeu sua pata e o obrigou a se esconder atrás do capim alto.",
        ],
        correctIndex: 0,
        explanation:
          "The slippery eel wrapped tightly around Gon's neck (「ぬるぬる滑って首にきゅっと巻きついてしまいました」), and he ran home with it still coiled there.",
        explanationPt:
          "A enguia escorregadia se enrolou firme no pescoço de Gon (「ぬるぬる滑って首にきゅっと巻きついてしまいました」), e ele fugiu para casa com ela ainda ali.",
      },
    ],
    // Chapter 2
    [
      {
        question:
          "Why did Gon stop leaving sardines and start gathering chestnuts and mushrooms from the hills instead?",
        questionPt:
          "Por que Gon parou de levar sardinhas e passou a colher castanhas e cogumelos nas colinas?",
        options: [
          "The fishmonger stopped passing through the village after the funeral.",
          "Hyoju left the sardines untouched outside his back door.",
          "Gon realized Hyoju preferred autumn mushrooms over fresh fish.",
          "Hyoju had been wrongly suspected of stealing the sardines and beaten.",
        ],
        optionsPt: [
          "O peixeiro parou de passar pela aldeia depois do funeral.",
          "Hyoju deixou as sardinhas intocadas do lado de fora da porta dos fundos.",
          "Gon percebeu que Hyoju preferia cogumelos de outono a peixe fresco.",
          "Hyoju foi acusado injustamente de roubar as sardinhas e acabou apanhando.",
        ],
        correctIndex: 3,
        explanation:
          "Gon felt even more remorseful after learning Hyoju was suspected of theft and beaten (「兵十が盗んだと疑われて殴られたのを知り」), so he began foraging in the hills himself.",
        explanationPt:
          "Gon sentiu ainda mais remorso ao saber que Hyoju foi acusado de roubo e agredido (「兵十が盗んだと疑われて殴られたのを知り」), então passou a colher alimentos na montanha por conta própria.",
      },
      {
        question:
          "How did Gon feel about Hyoju after learning that Hyoju's mother had passed away?",
        questionPt:
          "Como Gon se sentiu em relação a Hyoju depois de saber que a mãe dele havia falecido?",
        options: [
          "He feared Hyoju would set traps near his hillside burrow.",
          "He felt deep remorse and a quiet kinship with Hyoju's loneliness.",
          "He felt annoyed that Hyoju did not recognize his secret visits.",
          "He felt relieved that Hyoju had forgotten about the stolen eel.",
        ],
        optionsPt: [
          "Ele temeu que Hyoju colocasse armadilhas perto de sua toca na colina.",
          "Ele sentiu profundo remorso e uma afinidade silenciosa com a solidão de Hyoju.",
          "Ele se irritou porque Hyoju não percebia suas visitas secretas.",
          "Ele se sentiu aliviado por Hyoju ter esquecido a enguia roubada.",
        ],
        correctIndex: 1,
        explanation:
          "Regretting his prank, Gon felt that lonely Hyoju and lonely himself were somehow very much alike (「ひとりぼっちの兵十も、ひとりぼっちの自分も、どこか似ているように思えました」).",
        explanationPt:
          "Arrependido de sua travessura, Gon sentiu que o solitário Hyoju e ele próprio eram de algum modo parecidos (「ひとりぼっちの兵十も、ひとりぼっちの自分も、どこか似ているように思えました」).",
      },
    ],
    // Chapter 3
    [
      {
        question:
          "How did Gon react after overhearing that Hyoju planned to thank God for the daily gifts?",
        questionPt:
          "Como Gon reagiu ao ouvir que Hyoju pretendia agradecer a Deus pelos presentes diários?",
        options: [
          "He immediately stepped out of the shadows to reveal himself.",
          "He decided to stop visiting Hyoju's house from the next day.",
          "He felt a bit lonely and unappreciated, yet kept bringing chestnuts anyway.",
          "He felt proud that Kasuke called his gifts a miracle from heaven.",
        ],
        optionsPt: [
          "Ele saiu imediatamente das sombras para se revelar.",
          "Ele decidiu parar de visitar a casa de Hyoju a partir do dia seguinte.",
          "Ele se sentiu um pouco solitário e pouco reconhecido, mas continuou levando castanhas.",
          "Ele se sentiu orgulhoso por Kasuke chamar seus presentes de obra divina.",
        ],
        correctIndex: 2,
        explanation:
          "Though Gon felt a pang of loneliness hearing God get the credit, he still brought fresh chestnuts the next day (「少しさびしい気持ちになりました。それでも翌日も、ごんはまた新しい栗を抱えて」).",
        explanationPt:
          "Embora tenha ficado um pouco triste ao ouvir que Deus receberia os agradecimentos, Gon voltou no dia seguinte com novas castanhas (「少しさびしい気持ちになりました。それでも翌日も、ごんはまた新しい栗を抱えて」).",
      },
      {
        question:
          "What made Hyoju finally realize that Gon had been leaving the gifts all along?",
        questionPt:
          "O que fez Hyoju finalmente perceber que era Gon quem deixava os presentes o tempo todo?",
        options: [
          "He spotted a neat pile of chestnuts stacked in the corner of the entryway.",
          "Kasuke arrived and told him he had seen Gon carrying mushrooms.",
          "Gon dropped a woven basket of chestnuts right in front of the barn.",
          "He noticed a trail of chestnut shells leading from his shed to the hills.",
        ],
        optionsPt: [
          "Ele viu uma pilha arrumada de castanhas no canto do saguão de terra.",
          "Kasuke chegou e contou que tinha visto Gon carregando cogumelos.",
          "Gon derrubou uma cesta de castanhas bem na frente do celeiro.",
          "Ele reparou em cascas de castanha formando uma trilha até as colinas.",
        ],
        correctIndex: 0,
        explanation:
          "After shooting Gon, Hyoju gasped when he saw the neatly stacked chestnuts in the corner of the entryway (「土間の隅にきちんと積まれた栗の山を見て、はっと息をのんだのです」).",
        explanationPt:
          "Depois de atirar em Gon, Hyoju prendeu a respiração ao ver as castanhas bem empilhadas no canto da entrada (「土間の隅にきちんと積まれた栗の山を見て、はっと息をのんだのです」).",
      },
    ],
  ],

  "jp-classic-chuumon": [
    // Chapter 1
    [
      {
        question: "Why were the two gentlemen so eager to enter Wildcat House?",
        questionPt: "Por que os dois cavalheiros ficaram tão animados para entrar na Casa do Gato-do-Mato?",
        options: [
          "Their local hunting guide had recommended it as a famous mountain inn.",
          "They had lost their way, their dogs had collapsed, and they were cold and hungry.",
          "A sudden mountain downpour forced them to seek shelter before dusk.",
          "They hoped to buy fresh ammunition and ask about nearby hunting trails.",
        ],
        optionsPt: [
          "O guia local de caça havia recomendado o lugar como uma pousada famosa.",
          "Eles haviam se perdido, seus cães desmaiaram, e estavam com frio e fome.",
          "Uma tempestade repentina na montanha os obrigou a procurar abrigo antes do anoitecer.",
          "Eles queriam comprar munição nova e perguntar sobre trilhas de caça próximas.",
        ],
        correctIndex: 1,
        explanation:
          "After losing their guide and seeing their dogs collapse, the two men were starving, freezing, and completely lost (「すっかりおなかがすいて寒くなった二人は、帰ろうとしても道がわかりません」).",
        explanationPt:
          "Depois de perderem o guia e verem os cães desmaiarem, os dois estavam famintos, com frio e sem saber o caminho de volta (「すっかりおなかがすいて寒くなった二人は、帰ろうとしても道がわかりません」).",
      },
      {
        question:
          "What unusual welcome message was written on the inner side of the glass door?",
        questionPt:
          "Que mensagem incomum de boas-vindas estava escrita na parte interna da porta de vidro?",
        options: [
          "That hunters carrying rifles received a complimentary hot meal.",
          "That visitors from Tokyo would be served in a private dining room.",
          "That guests traveling with hounds could warm themselves by the hearth.",
          "That plump and young guests were especially welcome inside.",
        ],
        optionsPt: [
          "Que caçadores com rifles ganhavam uma refeição quente de cortesia.",
          "Que visitantes de Tóquio seriam atendidos em uma sala privativa.",
          "Que clientes viajando com cães podiam se aquecer perto da lareira.",
          "Que clientes rechonchudos e jovens eram especialmente bem-vindos.",
        ],
        correctIndex: 3,
        explanation:
          "The back of the glass door ominously noted that plump and young guests were especially welcome (「ことに太った方や若い方は大歓迎いたします」).",
        explanationPt:
          "O verso da porta de vidro trazia o aviso sinistro de que pessoas rechonchudas e jovens eram muito bem-vindas (「ことに太った方や若い方は大歓迎いたします」).",
      },
    ],
    // Chapter 2
    [
      {
        question:
          "What did the two gentlemen first think the phrase 'restaurant of many orders' meant?",
        questionPt:
          "O que os dois cavalheiros pensaram inicialmente que significava 'restaurante de muitos pedidos'?",
        options: [
          "That it was a famous, thriving restaurant with lots of customer demand.",
          "That the menu offered dozens of expensive Western courses.",
          "That diners had to order all their dishes before reaching the hall.",
          "That guests were expected to follow strict British dining etiquette.",
        ],
        optionsPt: [
          "Que era um restaurante famoso e movimentado, com muitos pedidos de clientes.",
          "Que o cardápio oferecia dezenas de pratos ocidentais caros.",
          "Que os clientes precisavam fazer todos os pedidos antes de entrar no salão.",
          "Que os visitantes deveriam seguir regras rígidas de etiqueta britânica.",
        ],
        correctIndex: 0,
        explanation:
          "Misreading the notice, they admired the place and assumed it must be a wildly popular restaurant (「きっと繁盛している有名な店なんだろう」).",
        explanationPt:
          "Interpretando mal o aviso, eles ficaram impressionados e imaginaram que fosse um restaurante famoso e muito movimentado (「きっと繁盛している有名な店なんだろう」).",
      },
      {
        question:
          "Which instruction finally made the two men realize they were about to be eaten?",
        questionPt:
          "Qual instrução finalmente fez os dois homens perceberem que seriam devorados?",
        options: [
          "Leaving their rifles, bullets, and metal belongings on a shelf.",
          "Rubbing thick cream from a jar onto their faces and hands.",
          "Rubbing salt from a large jar thoroughly all over their bodies.",
          "Removing their muddy boots and overcoats in the hallway.",
        ],
        optionsPt: [
          "Deixar seus rifles, balas e objetos de metal em uma prateleira.",
          "Passar bastante creme de um pote no rosto, nas mãos e nos pés.",
          "Esfregar bem o sal de um pote grande pelo corpo inteiro.",
          "Tirar as botas enlameadas e os sobretudos no corredor.",
        ],
        correctIndex: 2,
        explanation:
          "Color drained from their faces when the final sign instructed them to rub salt all over their bodies (「壺の塩をからだじゅうによくもみ込んでください」).",
        explanationPt:
          "Eles empalideceram quando o último aviso mandou esfregar sal de um pote pelo corpo inteiro (「壺の塩をからだじゅうによくもみ込んでください」).",
      },
    ],
    // Chapter 3
    [
      {
        question: "How did the two gentlemen escape from the mysterious restaurant?",
        questionPt: "Como os dois cavalheiros escaparam do restaurante misterioso?",
        options: [
          "They forced the rear door open using their gleaming hunting rifles.",
          "Their hunting guide arrived just in time and chased the wildcats away.",
          "They tricked the whispering voices and slipped out through a window.",
          "Their two dogs burst through the door, causing the house to vanish like smoke.",
        ],
        optionsPt: [
          "Eles arrombaram a porta de trás usando seus rifles de caça.",
          "O guia de caça chegou a tempo e espantou os gatos-do-mato.",
          "Eles enganaram as vozes sussurrantes e escaparam por uma janela.",
          "Seus dois cães arrebentaram a porta, fazendo a casa desaparecer como fumaça.",
        ],
        correctIndex: 3,
        explanation:
          "Their two bear-like hounds smashed through the rear door and lunged ahead (「二匹の白熊のような犬が扉を突き破って飛び込んできました」), making the room vanish like smoke.",
        explanationPt:
          "Seus dois cães enormes arrombaram a porta de trás e avançaram (「二匹の白熊のような犬が扉を突き破って飛び込んできました」), fazendo o cômodo sumir como fumaça.",
      },
      {
        question:
          "What lasting effect did the terrifying ordeal leave on the two men after they returned to Tokyo?",
        questionPt:
          "Que efeito duradouro a experiência aterrorizante deixou nos dois homens depois que voltaram a Tóquio?",
        options: [
          "They refused to eat Western food or visit the mountains ever again.",
          "Their crumpled, paper-like faces never returned to normal, even after hot baths.",
          "They never recovered the coats, boots, and rifles they had left behind.",
          "Their two hounds refused to hunt in deep forests from that day on.",
        ],
        optionsPt: [
          "Eles se recusaram a comer comida ocidental ou visitar montanhas novamente.",
          "Seus rostos amassados como papel nunca mais voltaram ao normal, nem com banhos quentes.",
          "Eles nunca recuperaram os casacos, botas e rifles deixados para trás.",
          "Seus dois cães se recusaram a caçar em florestas densas a partir daquele dia.",
        ],
        correctIndex: 1,
        explanation:
          "Even soaking in hot baths back in Tokyo could not restore their crumpled, paper-like faces (「紙屑のようになった二人の顔だけは、熱いお湯に入っても二度と元には戻りませんでした」).",
        explanationPt:
          "Nem mesmo banhos bem quentes em Tóquio conseguiram fazer seus rostos amassados como papel voltarem ao normal (「紙屑のようになった二人の顔だけは、熱いお湯に入っても二度と元には戻りませんでした」).",
      },
    ],
  ],

  "jp-classic-toshishun": [
    // Chapter 1
    [
      {
        question:
          "How did Toshishun find the buried gold after meeting the one-eyed old man?",
        questionPt:
          "Como Toshishun encontrou o ouro enterrado após encontrar o velho caolho?",
        options: [
          "He followed a hidden map beneath the West Gate of Luoyang.",
          "He dug beneath an old stone wall behind his former mansion.",
          "He dug at the spot where the head of his shadow fell in the moonlight.",
          "He traded a magical bamboo staff for a cartload of gold coins.",
        ],
        optionsPt: [
          "Ele seguiu um mapa escondido sob o Portão Oeste de Luoyang.",
          "Ele cavou sob um muro antigo atrás de sua antiga mansão.",
          "Ele cavou no ponto onde a cabeça de sua sombra caía sob o luar.",
          "Ele trocou um cajado mágico de bambu por uma carroça cheia de ouro.",
        ],
        correctIndex: 2,
        explanation:
          "Following the old man's instruction, Toshishun dug where the head of his shadow fell under the moonlight (「今夜の月明かりの下で、お前の影の頭にあたる場所を掘ってみなさい」).",
        explanationPt:
          "Seguindo a orientação do velho, Toshishun cavou onde a cabeça de sua sombra caía à luz da lua (「今夜の月明かりの下で、お前の影の頭にあたる場所を掘ってみなさい」).",
      },
      {
        question:
          "Why did Toshishun refuse money the third time and ask to become Tekkanshi's disciple?",
        questionPt:
          "Por que Toshishun recusou dinheiro na terceira vez e pediu para se tornar discípulo de Tekkanshi?",
        options: [
          "He had grown thoroughly disillusioned with human fickleness.",
          "He feared another fortune would attract thieves in Luoyang.",
          "He wanted to travel across the clouds using immortal magic.",
          "He had promised the old man to repay his kindness through training.",
        ],
        optionsPt: [
          "Ele havia se cansado completamente da frieza e falsidade humana.",
          "Ele temia que outra fortuna atraísse ladrões em Luoyang.",
          "Ele desejava viajar pelas nuvens usando magia de imortal.",
          "Ele havia prometido ao velho retribuir sua ajuda com treinamento.",
        ],
        correctIndex: 0,
        explanation:
          "After fair-weather friends abandoned him twice, Toshishun said he was utterly fed up with human heartlessness (「人間というものの薄情さに愛想が尽きました」).",
        explanationPt:
          "Depois de ser abandonado duas vezes por falsos conhecidos, Toshishun disse estar completamente farto da frieza humana (「人間というものの薄情さに愛想が尽きました」).",
      },
    ],
    // Chapter 2
    [
      {
        question:
          "What strict rule did Tekkanshi give Toshishun before ascending to heaven?",
        questionPt:
          "Que regra rigorosa Tekkanshi deu a Toshishun antes de subir aos céus?",
        options: [
          "Not to close his eyes until sunrise on the mountain cliff.",
          "Not to utter a single word no matter what happened.",
          "Not to let go of the bamboo staff during the night.",
          "Not to look directly at any spirit or demon that appeared.",
        ],
        optionsPt: [
          "Não fechar os olhos até o nascer do sol no penhasco.",
          "Não pronunciar uma única palavra, acontecesse o que acontecesse.",
          "Não soltar o cajado de bambu durante toda a noite.",
          "Não olhar diretamente para nenhum espírito ou demônio que surgisse.",
        ],
        correctIndex: 1,
        explanation:
          "Tekkanshi commanded him to sit on the rock and never make a single sound no matter what occurred (「何が起ころうとも、決して一言も声を出してはならぬ」).",
        explanationPt:
          "Tekkanshi ordenou que ele permanecesse sentado na rocha sem emitir uma única palavra, ocorresse o que ocorresse (「何が起ころうとも、決して一言も声を出してはならぬ」).",
      },
      {
        question:
          "What finally caused Toshishun's iron resolve to waver during his ordeal in the underworld?",
        questionPt:
          "O que finalmente fez a determinação de ferro de Toshishun vacilar durante a provação no submundo?",
        options: [
          "Being threatened with a spear by a towering warrior in golden armor.",
          "Hearing King Enma's thunderous voice echo across the dark hall.",
          "Being thrown onto the mountain of blades and scorched by flames.",
          "Hearing King Enma order that his father and mother be brought before him.",
        ],
        optionsPt: [
          "Ser ameaçado com uma lança por um guerreiro de armadura dourada.",
          "Ouvir a voz trovejante do Rei Enma ecoar pelo salão escuro.",
          "Ser lançado na montanha de lâminas e queimado por chamas.",
          "Ouvir o Rei Enma ordenar que trouxessem seu pai e sua mãe diante dele.",
        ],
        correctIndex: 3,
        explanation:
          "Toshishun's unyielding heart trembled for the first time when King Enma commanded that his parents be brought in (「お前の父親と母親をここへ連れてまいれ」).",
        explanationPt:
          "O coração firme de Toshishun estremeceu pela primeira vez quando o Rei Enma mandou trazer seus pais (「お前の父親と母親をここへ連れてまいれ」).",
      },
    ],
    // Chapter 3
    [
      {
        question:
          "What finally pushed Toshishun to break his silence and cry out 'Mother!'?",
        questionPt:
          "O que finalmente levou Toshishun a quebrar o silêncio e gritar 'Mãe!'?",
        options: [
          "The demons threatened to turn him into a horse unless he answered.",
          "His father begged him to plead with King Enma for mercy.",
          "His beaten mother gently told him to stay silent for his own happiness.",
          "Tekkanshi appeared in the underworld and released him from the vow.",
        ],
        optionsPt: [
          "Os demônios ameaçaram transformá-lo em cavalo caso não respondesse.",
          "Seu pai implorou que ele pedisse misericórdia ao Rei Enma.",
          "Sua mãe ferida disse com ternura que ele permanecesse calado pela própria felicidade.",
          "Tekkanshi surgiu no submundo e o liberou do juramento.",
        ],
        correctIndex: 2,
        explanation:
          "Hearing his suffering mother selflessly tell him to stay silent if it brought him happiness broke his resolve (「お前が幸せになれるのなら、そのまま黙っておいで」).",
        explanationPt:
          "Ouvir sua mãe sofrendo pedir com ternura que ele continuasse calado se isso o fizesse feliz quebrou sua resistência (「お前が幸せになれるのなら、そのまま黙っておいで」).",
      },
      {
        question:
          "What did Toshishun decide to do after failing to become an immortal?",
        questionPt:
          "O que Toshishun decidiu fazer após não conseguir se tornar um imortal?",
        options: [
          "To live honestly as a true human being, accepting a home and peach orchard.",
          "To return to Mount Emei and attempt the silent trial a second time.",
          "To search Luoyang for the acquaintances who had abandoned him earlier.",
          "To ask Tekkanshi for one last cartload of gold to start a modest trade.",
        ],
        optionsPt: [
          "Viver com honestidade como um verdadeiro ser humano, aceitando uma casa e um pomar de pêssegos.",
          "Voltar ao Monte Emei e tentar a prova do silêncio uma segunda vez.",
          "Procurar em Luoyang os conhecidos que o haviam abandonado antes.",
          "Pedir a Tekkanshi uma última carroça de ouro para abrir um pequeno comércio.",
        ],
        correctIndex: 0,
        explanation:
          "Toshishun serenely declared his wish to live honestly as a true human being (「これから人間らしく正直に暮らしていくつもりです」), and Tekkanshi gifted him a house and peach orchard.",
        explanationPt:
          "Toshishun declarou serenamente que viveria de forma honesta e verdadeiramente humana (「これから人間らしく正直に暮らしていくつもりです」), e Tekkanshi lhe presenteou uma casa e um pomar de pêssegos.",
      },
    ],
  ],

  "jp-classic-akai-rousoku": [
    // Chapter 1
    [
      {
        question:
          "Why did the mother mermaid leave her newborn baby near the seaside shrine?",
        questionPt:
          "Por que a mãe sereia deixou sua filha recém-nascida perto do santuário à beira-mar?",
        options: [
          "She was being pursued by fishermen along the rocky northern coast.",
          "She believed humans were kind and wanted a happier life for her child than the dark, cold sea.",
          "She knew the elderly candle-makers personally and trusted them with her baby.",
          "She planned to return for her daughter as soon as the winter storms ended.",
        ],
        optionsPt: [
          "Ela estava sendo perseguida por pescadores na costa rochosa do norte.",
          "Ela acreditava que os humanos eram bondosos e queria uma vida mais feliz para a filha do que o mar frio e escuro.",
          "Ela conhecia o casal de fabricantes de velas e confiava a criança a eles.",
          "Ela planejava voltar para buscar a filha assim que o inverno terminasse.",
        ],
        correctIndex: 1,
        explanation:
          "Believing humans had kind hearts, the mother felt it was too pitiful to raise her baby in the dark, cold sea (「暗く冷たい海の中で育てるのはかわいそうだと考えた母親は」).",
        explanationPt:
          "Acreditando na bondade humana, a mãe achou cruel demais criar a filha no mar escuro e gelado (「暗く冷たい海の中で育てるのはかわいそうだと考えた母親は」).",
      },
      {
        question:
          "How did the elderly couple react when they discovered the baby had a fish's tail?",
        questionPt:
          "Como o casal de idosos reagiu ao descobrir que o bebê tinha cauda de peixe?",
        options: [
          "They hurried back to the shrine to ask the priest for guidance.",
          "They worried the child might bring bad storms to the harbor town.",
          "They immediately tried to return her to the northern shore.",
          "They rejoiced at her as a gift from the gods and raised her privately with care.",
        ],
        optionsPt: [
          "Eles voltaram correndo ao santuário para pedir orientação ao sacerdote.",
          "Eles temeram que a criança trouxesse tempestades para a cidade portuária.",
          "Eles tentaram devolvê-la imediatamente à praia do norte.",
          "Eles se alegraram como se fosse uma dádiva dos deuses e a criaram com carinho longe dos olhares.",
        ],
        correctIndex: 3,
        explanation:
          "Having no children of their own, the couple rejoiced at her as a blessing from the gods (「神様からの授かりものだ」) and began raising her carefully out of sight.",
        explanationPt:
          "Sem filhos próprios, o casal a recebeu com alegria como uma dádiva dos deuses (「神様からの授かりものだ」) e passou a criá-la com carinho longe de olhares alheios.",
      },
    ],
    // Chapter 2
    [
      {
        question:
          "Why did sailors travel from distant ports to buy the couple's red-painted candles?",
        questionPt:
          "Por que marinheiros viajavam de portos distantes para comprar as velas pintadas de vermelho do casal?",
        options: [
          "Carrying the burnt stub after offering one at the shrine was rumored to keep ships from sinking in storms.",
          "The crimson paint was said to glow brightly enough to guide ships through thick fog.",
          "The candles burned twice as long as ordinary white candles sold in southern ports.",
          "Mariners hoped to catch a glimpse of the mysterious artist behind the shop.",
        ],
        optionsPt: [
          "Corria a fama de que levar o toco queimado após ofertar a vela no santuário impedia navios de afundar em tempestades.",
          "Dizia-se que a tinta vermelha brilhava o bastante para guiar navios em meio à neblina.",
          "As velas duravam o dobro do tempo das velas brancas comuns vendidas no sul.",
          "Os marinheiros esperavam ver de relance a artista misteriosa nos fundos da loja.",
        ],
        correctIndex: 0,
        explanation:
          "Word spread that keeping the stub of an offered red-painted candle as a charm prevented ships from sinking in any storm (「燃えさしをお守りとして持っていると、どんな大嵐の日でも船が沈まない」).",
        explanationPt:
          "Espalhou-se o rumor de que guardar o toco da vela ofertada como amuleto impedia que navios afundassem mesmo nas piores tempestades (「燃えさしをお守りとして持っていると、どんな大嵐の日でも船が沈まない」).",
      },
      {
        question:
          "What led the once-gentle foster parents to agree to sell the mermaid girl?",
        questionPt:
          "O que levou os pais adotivos, antes tão gentis, a aceitar vender a jovem sereia?",
        options: [
          "The girl herself asked to travel south to see the warmer ocean.",
          "Their candle shop had fallen into debt during a quiet winter.",
          "They became blinded by greed at the sight of the showman's pile of gold.",
          "Townspeople threatened to report them unless the mermaid left.",
        ],
        optionsPt: [
          "A própria jovem pediu para viajar ao sul e conhecer o mar mais quente.",
          "A loja de velas havia ficado endividada durante um inverno parado.",
          "Eles foram cegados pela ganância ao ver a pilha de ouro do mercador.",
          "Os moradores ameaçaram denunciá-los caso a sereia não partisse.",
        ],
        correctIndex: 2,
        explanation:
          "Although they refused at first, staring at the gleaming pile of gold coins gradually blinded them with greed (「男が積み上げた黄金の輝きを見ているうちに、だんだん欲に目がくらんでしまいました」).",
        explanationPt:
          "Embora tenham recusado no início, olhar para a pilha reluzente de ouro acabou cegando o casal de ganância (「男が積み上げた黄金の輝きを見ているうちに、だんだん欲に目がくらんでしまいました」).",
      },
    ],
    // Chapter 3
    [
      {
        question:
          "What did the mermaid daughter leave behind on the night before she was taken away?",
        questionPt:
          "O que a filha sereia deixou para trás na noite anterior a ser levada embora?",
        options: [
          "A farewell note explaining where her real mother lived in the north.",
          "Her favorite brushes and jars of red paint beside the shrine steps.",
          "A large candle painted with a detailed picture of the showman's ship.",
          "Two or three candles painted completely solid red with no pictures at all.",
        ],
        optionsPt: [
          "Uma carta de despedida explicando onde sua verdadeira mãe vivia no norte.",
          "Seus pincéis favoritos e potes de tinta vermelha junto aos degraus do santuário.",
          "Uma vela grande pintada com um desenho detalhado do navio do mercador.",
          "Duas ou três velas pintadas inteiramente de vermelho sólido, sem desenho algum.",
        ],
        correctIndex: 3,
        explanation:
          "Weeping on her last night, she painted two or three candles completely solid red from top to bottom without any pictures (「二、三本の蝋燭を、絵も描かず上から下まで真っ赤に塗りつぶして残しました」).",
        explanationPt:
          "Chorando em sua última noite, ela pintou duas ou três velas inteiramente de vermelho, sem nenhum desenho (「二、三本の蝋燭を、絵も描かず上から下まで真っ赤に塗りつぶして残しました」).",
      },
      {
        question:
          "What happened right after the wet-haired stranger lit one of the solid-red candles at the shrine?",
        questionPt:
          "O que aconteceu logo depois que a estranha de cabelos molhados acendeu uma das velas totalmente vermelhas no santuário?",
        options: [
          "The candle shop caught fire and forced the elderly couple to flee.",
          "A sudden, violent storm erupted and swallowed the showman's ship at sea.",
          "The iron cage broke open and the mermaid swam safely back to port.",
          "All the fishing boats in the harbor hurried ashore before nightfall.",
        ],
        optionsPt: [
          "A loja de velas pegou fogo e obrigou o casal de idosos a fugir.",
          "Uma tempestade violenta surgiu de repente e engoliu o navio do mercador no mar.",
          "A jaula de ferro se abriu e a sereia nadou em segurança de volta ao porto.",
          "Todos os barcos de pesca correram de volta ao porto antes do anoitecer.",
        ],
        correctIndex: 1,
        explanation:
          "As soon as the red flame rose, fierce thunder and giant waves struck, and the showman's ship vanished into the stormy sea (「凄まじい雷と大波が町を襲い、沖へ出たばかりの香具師の船は、あっという間に荒海の中へ呑み込まれてしまったのです」).",
        explanationPt:
          "Assim que a chama vermelha subiu, trovões e ondas gigantes atingiram a costa, e o navio do mercador foi engolido pelo mar revolto (「凄まじい雷と大波が町を襲い、沖へ出たばかりの香具師の船は、あっという間に荒海の中へ呑み込まれてしまったのです」).",
      },
    ],
  ],

  // =========================================================================
  // JAPANESE ORIGINAL MINI-BOOKS (2 Multi-Genre Stories, 4 chapters each)
  // =========================================================================
  "jp-orig-komorebi-inn": [
    // Chapter 1
    [
      {
        question: "Where did the narrator find the brass key labeled '304 · Akari'?",
        questionPt: "Onde a narradora encontrou a chave de latão com a etiqueta '304 · Akari'?",
        options: [
          "Tucked inside an old guest ledger in the sitting room.",
          "Hanging from a branch of the great ginkgo tree in the garden.",
          "Behind a box of old floor cushions while tidying the storehouse.",
          "Inside a locked wooden drawer behind the front reception desk.",
        ],
        optionsPt: [
          "Guardada dentro de um antigo livro de registros na sala de estar.",
          "Pendurada em um galho da grande árvore de ginkgo no jardim.",
          "Atrás de uma caixa de almofadas antigas enquanto arrumava o depósito.",
          "Dentro de uma gaveta trancada atrás do balcão da recepção.",
        ],
        correctIndex: 2,
        explanation:
          "While helping tidy the storehouse, the narrator moved a box of old cushions and the brass key rolled out from the back of the shelf (「古い座布団の箱を動かすと、棚の奥から小さな真鍮の鍵がころんと落ちてきました」).",
        explanationPt:
          "Enquanto ajudava a arrumar o depósito, a narradora moveu uma caixa de almofadas antigas e a chave de latão caiu do fundo da prateleira (「古い座布団の箱を動かすと、棚の奥から小さな真鍮の鍵がころんと落ちてきました」).",
      },
      {
        question: "Why did the room number on the wooden tag puzzle the narrator?",
        questionPt: "Por que o número do quarto na etiqueta de madeira intrigou a narradora?",
        options: [
          "The inn's guest rooms only went up to Room 303 on the third floor.",
          "Room 304 had always been reserved exclusively for family members.",
          "The inn used seasonal flower names instead of room numbers.",
          "The wooden tag carried the exact same name as her grandmother.",
        ],
        optionsPt: [
          "Os quartos da pousada só iam até o quarto 303, no terceiro andar.",
          "O quarto 304 sempre havia sido reservado apenas para a família.",
          "A pousada usava nomes de flores da estação em vez de números.",
          "A etiqueta de madeira tinha exatamente o mesmo nome de sua avó.",
        ],
        correctIndex: 0,
        explanation:
          "She tilted her head in puzzlement because Komorebi Inn's guest rooms only went up to Room 303 (「木漏れ日旅館の客室は三階の303号室までしかないはずだからです」).",
        explanationPt:
          "Ela ficou intrigada porque os quartos da Pousada Komorebi só iam até o 303 no terceiro andar (「木漏れ日旅館の客室は三階の303号室までしかないはずだからです」).",
      },
    ],
    // Chapter 2
    [
      {
        question: "What was 'Room 304' actually?",
        questionPt: "O que era, na verdade, o 'Quarto 304'?",
        options: [
          "A sunlit corner studio built inside the inn's traditional storehouse.",
          "A small cedar detached pavilion beyond the bamboo grove behind the open-air bath.",
          "A fourth-floor attic suite that had been removed during renovations.",
          "A quiet riverside tea room overlooking the valley's hot springs.",
        ],
        optionsPt: [
          "Um ateliê ensolarado construído dentro do depósito tradicional da pousada.",
          "Um pequeno pavilhão separado de cedro além do bambuzal, atrás do banho ao ar livre.",
          "Uma suíte no sótão do quarto andar removida em uma reforma.",
          "Uma sala de chá silenciosa com vista para as fontes termais do vale.",
        ],
        correctIndex: 1,
        explanation:
          "Her grandmother explained it was a small cedar annex beyond the bamboo grove that her grandfather playfully called '304' (「昔、あの向こうに小さな杉造りの離れがあったんだよ」).",
        explanationPt:
          "A avó explicou que era um pequeno pavilhão de cedro além do bambuzal, apelidado de '304' pelo avô (「昔、あの向こうに小さな杉造りの離れがあったんだよ」).",
      },
      {
        question: "Why had the pavilion been closed up in the fourth autumn?",
        questionPt: "Por que o pavilhão havia sido fechado no quarto outono?",
        options: [
          "Her grandfather retired and stopped taking autumn reservations.",
          "Fewer travelers visited the Izu hills during foliage season.",
          "Akari asked the innkeepers never to let anyone else stay there.",
          "A major typhoon caused the garden path leading to it to collapse.",
        ],
        optionsPt: [
          "O avô se aposentou e deixou de aceitar reservas de outono.",
          "Menos viajantes visitavam as montanhas de Izu na estação das folhas.",
          "Akari pediu aos donos que nunca deixassem ninguém mais se hospedar lá.",
          "Um grande tufão fez o caminho que levava ao pavilhão desabar.",
        ],
        correctIndex: 3,
        explanation:
          "A fierce typhoon in the fourth autumn damaged the path, leaving the pavilion closed ever since (「四年目の秋、大きな台風で小道が崩れ、離れはそのまま閉じられてしまいました」).",
        explanationPt:
          "Um forte tufão no quarto outono destruiu a trilha, e o pavilhão acabou permanecendo fechado desde então (「四年目の秋、大きな台風で小道が崩れ、離れはそのまま閉じられてしまいました」).",
      },
    ],
    // Chapter 3
    [
      {
        question:
          "What did the narrator discover inside the small paulownia box in the pavilion?",
        questionPt:
          "O que a narradora descobriu dentro da pequena caixa de paulônia no pavilhão?",
        options: [
          "A thick sketchbook of unfaded paintings and a single letter.",
          "A set of watercolor brushes and a spare wooden room tag.",
          "A framed portrait of Akari and an old autumn guest ledger.",
          "Pressed golden ginkgo leaves tucked inside a travel diary.",
        ],
        optionsPt: [
          "Um caderno grosso de esboços com pinturas vívidas e uma carta.",
          "Um conjunto de pincéis de aquarela e uma etiqueta reserva de madeira.",
          "Um retrato emoldurado de Akari e um antigo livro de hóspedes.",
          "Folhas douradas de ginkgo prensadas dentro de um diário de viagem.",
        ],
        correctIndex: 0,
        explanation:
          "Opening the paulownia box on the tatami revealed a thick sketchbook and one letter (「中には厚手のスケッチブックと一通の手紙が納められていました」).",
        explanationPt:
          "Ao abrir a caixa de paulônia no tatame, ela encontrou um caderno grosso de esboços e uma carta (「中には厚手のスケッチブックと一通の手紙が納められていました」).",
      },
      {
        question:
          "Why had Akari left her sketchbook behind in Room 304 forty years earlier?",
        questionPt:
          "Por que Akari havia deixado seu caderno de esboços no Quarto 304 quarenta anos antes?",
        options: [
          "She accidentally forgot it while rushing to leave for her trip abroad.",
          "She wanted the grandparents to frame and hang every page in the lobby.",
          "She wanted it kept safe at the origin of her art until she returned as an accomplished painter.",
          "She planned to stop painting watercolors while studying overseas.",
        ],
        optionsPt: [
          "Ela o esqueceu por engano ao sair com pressa para estudar no exterior.",
          "Ela queria que os avós emoldurassem todas as páginas no saguão.",
          "Ela queria deixá-lo guardado na origem de sua arte até voltar como pintora realizada.",
          "Ela pretendia abandonar a aquarela enquanto estudava fora do país.",
        ],
        correctIndex: 2,
        explanation:
          "Her letter asked the inn to let the sketchbook rest in Room 304 until the day she returned as an accomplished artist (「いつか立派な画家になって帰ってくる日まで、このスケッチブックを304号室で眠らせてください」).",
        explanationPt:
          "Na carta, ela pediu que o caderno ficasse guardado no Quarto 304 até o dia em que voltasse como uma pintora realizada (「いつか立派な画家になって帰ってくる日まで、このスケッチブックを304号室で眠らせてください」).",
      },
    ],
    // Chapter 4
    [
      {
        question:
          "How did Akari react when she was handed the paulownia box and brass key in the lobby?",
        questionPt:
          "Como Akari reagiu ao receber a caixa de paulônia e a chave de latão no saguão?",
        options: [
          "She laughed shyly in embarrassment at seeing her early student drawings.",
          "She thanked them calmly and asked to spend the night in the old pavilion.",
          "She looked puzzled at first because she had forgotten leaving them behind.",
          "She was deeply moved to tears and clasped the grandmother's hands tightly.",
        ],
        optionsPt: [
          "Ela riu envergonhada ao rever seus desenhos antigos de estudante.",
          "Ela agradeceu com calma e pediu para passar a noite no antigo pavilhão.",
          "Ela pareceu confusa no início por ter esquecido que os deixara lá.",
          "Ela se emocionou até as lágrimas e apertou com força as mãos da avó.",
        ],
        correctIndex: 3,
        explanation:
          "Amazed they had kept it safe for forty years, Akari wiped away glistening tears and gripped the grandmother's hands tightly (「目尻に光る涙を拭いながら、彼女は祖母の手をぎゅっと握りしめました」).",
        explanationPt:
          "Emocionada por terem guardado tudo por quarenta anos, Akari enxugou as lágrimas e segurou firme as mãos da avó (「目尻に光る涙を拭いながら、彼女は祖母の手をぎゅっと握りしめました」).",
      },
      {
        question: "What gift did Akari create for the inn the next morning?",
        questionPt: "Que presente Akari criou para a pousada na manhã seguinte?",
        options: [
          "A portrait of the narrator and her grandmother serving tea in the lobby.",
          "A new watercolor painting of the inn bathed in sunlight through the ginkgo leaves.",
          "A hand-painted wooden signboard bearing the name 'Komorebi Inn.'",
          "A fresh sketchbook filled with drawings of the cedar bamboo pavilion.",
        ],
        optionsPt: [
          "Um retrato da narradora e de sua avó servindo chá no saguão.",
          "Uma nova aquarela da pousada banhada pela luz do sol através das folhas de ginkgo.",
          "Uma placa de madeira pintada à mão com o nome 'Pousada Komorebi'.",
          "Um novo caderno cheio de desenhos do pavilhão de cedro no bambuzal.",
        ],
        correctIndex: 1,
        explanation:
          "Sitting on the garden bench, Akari painted a watercolor of the inn bathed in ginkgo sunlight (「銀杏の木漏れ日を浴びる旅館の絵を一枚描き上げてくれました」), which now hangs in the entrance hall.",
        explanationPt:
          "Sentada no banco do jardim, Akari pintou uma aquarela da pousada iluminada pelo sol através do ginkgo (「銀杏の木漏れ日を浴びる旅館の絵を一枚描き上げてくれました」), que hoje enfeita a entrada.",
      },
    ],
  ],

  "jp-orig-sky-post": [
    // Chapter 1
    [
      {
        question:
          "How does Sora make his old blue bicycle lift off into the evening sky?",
        questionPt:
          "Como Sora faz sua velha bicicleta azul levantar voo para o céu do entardecer?",
        options: [
          "He pedals at full speed down the hill toward the quiet sea.",
          "He switches on a warm golden lamp attached to the front basket.",
          "He goes to the hilltop square and rings its silver bell.",
          "He waits for the owl postmaster to send a gust of evening wind.",
        ],
        optionsPt: [
          "Ele pedala a toda velocidade colina abaixo em direção ao mar.",
          "Ele acende uma lanterna dourada presa na cesta da frente.",
          "Ele vai à praça no alto da colina e toca a campainha prateada.",
          "Ele espera o diretor coruja enviar uma rajada de vento noturno.",
        ],
        correctIndex: 2,
        explanation:
          "At sunset, Sora visits the hilltop square and rings the silver bell on his blue bicycle (「丘の上の広場へ行き、古い青い自転車の銀色のベルをちりんと鳴らしました」), lifting the wheels off the ground.",
        explanationPt:
          "Ao pôr do sol, Sora vai à praça no alto da colina e toca a campainha prateada da bicicleta azul (「丘の上の広場へ行き、古い青い自転車の銀色のベルをちりんと鳴らしました」), fazendo as rodas subirem ao céu.",
      },
      {
        question: "What awaits Sora when he lands atop the fluffy white cloud?",
        questionPt: "O que espera por Sora quando ele pousa sobre a nuvem branca e fofa?",
        options: [
          "A tiny red-roofed post office glowing with a warm lamp.",
          "A bustling sky station filled with other flying postmen.",
          "A quiet wooden mailbox standing beside a starry lake.",
          "A tall hilltop lighthouse guiding deliveries over the sea.",
        ],
        optionsPt: [
          "Um pequeno correio de telhado vermelho iluminado por uma lâmpada acolhedora.",
          "Uma estação aérea movimentada cheia de outros carteiros voadores.",
          "Uma caixa de correio de madeira silenciosa junto a um lago estrelado.",
          "Um farol alto que orienta entregas noturnas sobre o mar.",
        ],
        correctIndex: 0,
        explanation:
          "On the fluffy white cloud stands a tiny red-roofed post office with a warm lamp lit inside (「赤い屋根の小さな郵便局が建っています」).",
        explanationPt:
          "Sobre a nuvem fofa há um pequeno correio de telhado vermelho com uma lâmpada aconchegante acesa (「赤い屋根の小さな郵便局が建っています」).",
      },
    ],
    // Chapter 2
    [
      {
        question: "What kind of letters gather at the Post Office Above the Clouds?",
        questionPt: "Que tipo de cartas se reúne no Correio Acima das Nuvens?",
        options: [
          "Ordinary postcards whose addresses were smudged by heavy rain.",
          "Birthday cards sent from distant towns across the sea.",
          "Secret notes dropped into red neighborhood mailboxes after midnight.",
          "Unspoken messages that people wrote only inside their hearts.",
        ],
        optionsPt: [
          "Cartões-postais comuns cujos endereços foram apagados pela chuva.",
          "Cartões de aniversário enviados de cidades distantes do outro lado do mar.",
          "Bilhetes secretos colocados nas caixas vermelhas depois da meia-noite.",
          "Mensagens não ditas que as pessoas escreveram apenas dentro do coração.",
        ],
        correctIndex: 3,
        explanation:
          "The passage explains that the letters drifting up on the night breeze are ones people wrote only in their hearts (「この郵便局に届くのは、人が心の中だけで書いた手紙です」).",
        explanationPt:
          "O texto explica que as cartas trazidas pela brisa noturna são aquelas que as pessoas escreveram apenas no coração (「この郵便局に届くのは、人が心の中だけで書いた手紙です」).",
      },
      {
        question: "Who sent the glowing yellow envelope, and who was it meant for?",
        questionPt: "Quem enviou o envelope amarelo brilhante, e para quem ele se destinava?",
        options: [
          "Yuto sent it to Mei after she forgot to leave her new address.",
          "Mei, who had moved away last month, sent it to her best friend Yuto.",
          "The owl postmaster wrote it to cheer up a lonely boy in town.",
          "Mei sent it to her former schoolteacher in the seaside town.",
        ],
        optionsPt: [
          "Yuto o enviou para Mei depois que ela esqueceu de deixar o novo endereço.",
          "Mei, que havia se mudado no mês passado, o enviou para seu melhor amigo Yuto.",
          "O diretor coruja o escreveu para animar um menino solitário da cidade.",
          "Mei o enviou para sua antiga professora na cidade litorânea.",
        ],
        correctIndex: 1,
        explanation:
          "The sender was Mei, who moved to a distant town last month, and the recipient was her best friend Yuto (「差出人は、先月遠い町へ引っ越しためいちゃんという女の子でした。宛先は、前の町に住む一番の友達、ゆうと君です」).",
        explanationPt:
          "A remetente era Mei, que se mudou para longe no mês anterior, e o destinatário era seu melhor amigo Yuto (「差出人は、先月遠い町へ引っ越しためいちゃんという女の子でした。宛先は、前の町に住む一番の友達、ゆうと君です」).",
      },
    ],
    // Chapter 3
    [
      {
        question:
          "What obstacle did Sora encounter on the way to Yuto's town, and how did he get through it?",
        questionPt:
          "Que obstáculo Sora encontrou a caminho da cidade de Yuto, e como ele o superou?",
        options: [
          "He hit a dark rain cloud and pedaled hard with his handlebar lantern lit.",
          "A fierce gale blew him off course until the owl postmaster guided him.",
          "Thick fog hid the rooftops until his silver bell cleared the air.",
          "His wheels froze in the night air and he had to glide down early.",
        ],
        optionsPt: [
          "Ele entrou em uma nuvem escura de chuva e pedalou firme com a lanterna do guidão acesa.",
          "Uma ventania forte o desviou da rota até o diretor coruja guiá-lo.",
          "Uma neblina espessa escondeu os telhados até a campainha prateada limpar o céu.",
          "Suas rodas congelaram no ar noturno e ele precisou descer mais cedo.",
        ],
        correctIndex: 0,
        explanation:
          "Facing a huge dark rain cloud, Sora switched on his handlebar lantern and pedaled with all his strength (「ハンドルにつけたランタンを明るく灯し、一生懸命ペダルをこぎました」).",
        explanationPt:
          "Diante de uma grande nuvem escura de chuva, Sora acendeu a lanterna no guidão e pedalou com toda a força (「ハンドルにつけたランタンを明るく灯し、一生懸命ペダルをこぎました」).",
      },
      {
        question: "How did Mei's yellow letter finally reach Yuto?",
        questionPt: "Como a carta amarela de Mei finalmente chegou até Yuto?",
        options: [
          "Sora slipped it quietly into the red mailbox outside Yuto's gate.",
          "Yuto woke up by the window and took the envelope from Sora's hand.",
          "It dissolved into golden motes of light on the windowsill and entered Yuto's dream.",
          "It drifted onto Yuto's desk as a folded postcard waiting for morning.",
        ],
        optionsPt: [
          "Sora a colocou silenciosamente na caixa vermelha do portão de Yuto.",
          "Yuto acordou perto da janela e pegou o envelope da mão de Sora.",
          "Ela virou pequenas luzes douradas no parapeito da janela e entrou no sonho de Yuto.",
          "Ela pousou na escrivaninha de Yuto como um cartão-postal dobrado para a manhã.",
        ],
        correctIndex: 2,
        explanation:
          "Set gently on the windowsill, the letter became tiny golden motes of light that slipped through the curtains into Yuto's dream (「手紙は金色の小さな光の粒になって、カーテンをすり抜け、眠っているゆうと君の夢の中へと届いたのです」).",
        explanationPt:
          "Colocada no parapeito da janela, a carta se transformou em pontinhos dourados de luz que atravessaram a cortina e entraram no sonho de Yuto (「手紙は金色の小さな光の粒になって、カーテンをすり抜け、眠っているゆうと君の夢の中へと届いたのです」).",
      },
    ],
    // Chapter 4
    [
      {
        question:
          "What did Yuto do right after waking up from his warm dream about Mei?",
        questionPt:
          "O que Yuto fez logo depois de acordar de seu sonho acolhedor com Mei?",
        options: [
          "He ran up to the hilltop square to look for the flying blue bicycle.",
          "He drew a blue sea and sunflowers on a postcard and wrote a reply to Mei.",
          "He searched his bedroom windowsill for the glowing yellow envelope.",
          "He asked his parents to call Mei's new school that morning.",
        ],
        optionsPt: [
          "Ele correu até a praça da colina para procurar a bicicleta azul voadora.",
          "Ele desenhou um mar azul e girassóis em um postal e escreveu uma resposta para Mei.",
          "Ele procurou o envelope amarelo brilhante no parapeito da janela.",
          "Ele pediu aos pais que ligassem para a nova escola de Mei naquela manhã.",
        ],
        correctIndex: 1,
        explanation:
          "Yuto immediately hurried to his desk, drew a blue sea and sunflowers in crayon, and wrote a cheerful message to Mei (「クレヨンで青い海とひまわりの絵を描き、「めいちゃん、元気？　夏休みにまた遊ぼうね」と大きな字で書きました」).",
        explanationPt:
          "Yuto correu para a escrivaninha, desenhou um mar azul e girassóis com giz de cera e escreveu um recado carinhoso para Mei (「クレヨンで青い海とひまわりの絵を描き、「めいちゃん、元気？　夏休みにまた遊ぼうね」と大きな字で書きました」).",
      },
      {
        question:
          "Why did Sora smile happily when collecting mail from the red mailbox at noon?",
        questionPt:
          "Por que Sora sorriu feliz ao recolher as correspondências da caixa vermelha ao meio-dia?",
        options: [
          "The mailbox was empty, meaning he could finish his daytime route early.",
          "He found a thank-you letter addressed directly to the sky post office.",
          "Mei had already sent a second postcard back to Yuto that morning.",
          "He saw Yuto's colorful crayon postcard and knew Mei's heartfelt message had reached him.",
        ],
        optionsPt: [
          "A caixa estava vazia, então ele poderia terminar sua rota diurna mais cedo.",
          "Ele encontrou uma carta de agradecimento endereçada ao correio nas nuvens.",
          "Mei já havia enviado um segundo cartão-postal para Yuto naquela manhã.",
          "Ele viu o postal colorido feito por Yuto e soube que a mensagem de Mei havia chegado.",
        ],
        correctIndex: 3,
        explanation:
          "Seeing Yuto's colorful crayon drawing on the postcard made Sora break into a happy smile (「色とりどりのクレヨンの絵を見て、そらはうれしくなって思わずにっこり笑いました」).",
        explanationPt:
          "Ver o desenho colorido de giz de cera no cartão-postal de Yuto deixou Sora radiante e o fez sorrir (「色とりどりのクレヨンの絵を見て、そらはうれしくなって思わずにっこり笑いました」).",
      },
    ],
  ],

  // =========================================================================
  // JAPANESE ORIGINAL SHORT READS (6 Multi-Genre Pieces, 1 chapter each)
  // =========================================================================
  "jp-short-cat-stationmaster": [
    [
      {
        question: "What does Mikan do every morning at eight o'clock?",
        questionPt: "O que Mikan faz todas as manhãs às oito horas?",
        options: [
          "She puts on a tiny navy cap and sits beside the ticket gate.",
          "She walks along the platform to inspect the arriving local train.",
          "She greets commuters from inside the station kiosk window.",
          "She naps on a sunny bench until the morning rush ends.",
        ],
        optionsPt: [
          "Ela coloca um pequeno quepe azul-marinho e se senta ao lado da catraca.",
          "Ela caminha pela plataforma para inspecionar o trem local que chega.",
          "Ela cumprimenta os passageiros da janela da banca da estação.",
          "Ela tira uma soneca no banco ensolarado até o fim da hora do rush.",
        ],
        correctIndex: 0,
        explanation:
          "At eight every morning, Mikan wears her small navy cap and takes her place next to the ticket gate (「朝八時になると、みかんは小さな紺色の帽子をかぶって改札の横にすわります」).",
        explanationPt:
          "Às oito da manhã, Mikan coloca seu pequeno quepe azul-marinho e se senta ao lado da catraca (「朝八時になると、みかんは小さな紺色の帽子をかぶって改札の横にすわります」).",
      },
      {
        question:
          "How did the quiet station change after Mikan became its official stationmaster?",
        questionPt:
          "Como a estação tranquila mudou depois que Mikan se tornou oficialmente chefe da estação?",
        options: [
          "The railway replaced the old wooden building with a modern terminal.",
          "Local commuters began arriving earlier to bring Mikan breakfast.",
          "More visitors began riding the train from afar on weekends to see her.",
          "The mountain line added express trains that stopped only in autumn.",
        ],
        optionsPt: [
          "A ferrovia substituiu o antigo prédio de madeira por um terminal moderno.",
          "Os passageiros locais passaram a chegar mais cedo para levar comida a Mikan.",
          "Mais visitantes passaram a viajar de trem de longe nos fins de semana para vê-la.",
          "A linha da montanha adicionou trens expressos apenas no outono.",
        ],
        correctIndex: 2,
        explanation:
          "Once stray Mikan became official stationmaster, weekend visitors riding the train from afar increased (「週末に遠くから電車に乗って会いに来るお客さんが増えました」).",
        explanationPt:
          "Depois que a gata de rua Mikan virou chefe oficial, aumentou o número de visitantes que vêm de longe de trem nos fins de semana para conhecê-la (「週末に遠くから電車に乗って会いに来るお客さんが増えました」).",
      },
      {
        question: "What makes Mikan pop her eyes open during her afternoon nap?",
        questionPt: "O que faz Mikan abrir bem os olhos durante sua soneca da tarde?",
        options: [
          "The kiosk woman calling her inside for an afternoon treat.",
          "High school students returning home and petting her back.",
          "Weekend tourists taking photographs beside the wooden bench.",
          "The clackety-clack sound of a train arriving at the station.",
        ],
        optionsPt: [
          "A senhora da banca chamando-a para um petisco da tarde.",
          "Estudantes do ensino médio voltando para casa e fazendo carinho nela.",
          "Turistas de fim de semana tirando fotos perto do banco de madeira.",
          "O som característico do trem chegando à estação.",
        ],
        correctIndex: 3,
        explanation:
          "Whenever she hears the clatter of an arriving train, Mikan immediately opens her eyes to watch the platform (「ガタンゴトンと電車が着く音が聞こえると、またぱっと目を開けてホームを見つめます」).",
        explanationPt:
          "Sempre que ouve o barulho de um trem chegando, Mikan abre logo os olhos para observar a plataforma (「ガタンゴトンと電車が着く音が聞こえると、またぱっと目を開けてホームを見つめます」).",
      },
    ],
  ],

  "jp-short-kyoto-books": [
    [
      {
        question:
          "What slipped out of page eighty-four when the narrator read the essay collection at home?",
        questionPt:
          "O que escorregou da página oitenta e quatro quando a narradora leu a coletânea de ensaios em casa?",
        options: [
          "An old photograph of two college friends by the Kamo River.",
          "A pressed maple leaf and a folded note dated thirty years earlier.",
          "A faded Kyoto bookshop receipt bearing the initials 'S.M.'",
          "A handwritten bookmark mentioning a sudden job transfer.",
        ],
        optionsPt: [
          "Uma fotografia antiga de dois amigos universitários junto ao rio Kamo.",
          "Uma folha seca de bordo e um bilhete dobrado datado de trinta anos atrás.",
          "Um recibo desbotado de um sebo de Kyoto com as iniciais 'S.M.'.",
          "Um marcador de página manuscrito mencionando uma transferência de trabalho.",
        ],
        correctIndex: 1,
        explanation:
          "From page eighty-four fell a dried maple leaf and a folded letter dated thirty years earlier (「一枚の乾いたもみじの葉と、折りたたまれた便箋がすべり落ちました」).",
        explanationPt:
          "Da página oitenta e quatro caíram uma folha seca de bordo e uma folha de carta dobrada de trinta anos atrás (「一枚の乾いたもみじの葉と、折りたたまれた便箋がすべり落ちました」).",
      },
      {
        question:
          "Why did the narrator return to the secondhand bookshop the following week?",
        questionPt:
          "Por que a narradora voltou ao sebo na semana seguinte?",
        options: [
          "To look for another essay collection by the same author.",
          "To ask whether a customer named Kenta still visited the shop.",
          "To exchange the book because a few pages were sun-faded.",
          "Out of curiosity after seeing the note and the faint 'S.M.' initials inside.",
        ],
        optionsPt: [
          "Para procurar outra coletânea de ensaios do mesmo autor.",
          "Para perguntar se um cliente chamado Kenta ainda frequentava a loja.",
          "Para trocar o livro porque algumas páginas estavam desbotadas.",
          "Por curiosidade depois de ver o bilhete e as iniciais apagadas 'S.M.' na contracapa.",
        ],
        correctIndex: 3,
        explanation:
          "Intrigued by the letter and the penciled initials, the narrator returned to show the note to the shopkeeper (「気になった私はその古本屋を再訪し、白髪の優しそうな店主にそっと手紙を見せてみました」).",
        explanationPt:
          "Curiosa por causa da carta e das iniciais a lápis, a narradora voltou ao sebo para mostrar o bilhete ao dono (「気になった私はその古本屋を再訪し、白髪の優しそうな店主にそっと手紙を見せてみました」).",
      },
      {
        question:
          "What surprising connection did the shopkeeper reveal after reading the letter?",
        questionPt:
          "Que conexão surpreendente o dono do sebo revelou depois de ler a carta?",
        options: [
          "It was his own book lent long ago to a close college friend with whom he lost touch.",
          "Kenta was the former owner who had originally founded the bookshop in Kyoto.",
          "He had written the note himself and hidden it inside the book before graduating.",
          "His old college friend had dropped the book off at the counter just a week earlier.",
        ],
        optionsPt: [
          "Era o seu próprio livro, emprestado há muito tempo a um grande amigo de faculdade com quem perdeu contato.",
          "Kenta era o antigo proprietário que havia fundado o sebo em Kyoto.",
          "Ele mesmo havia escrito o bilhete e o escondido no livro antes da formatura.",
          "Seu antigo amigo de faculdade havia deixado o livro no balcão apenas uma semana antes.",
        ],
        correctIndex: 0,
        explanation:
          "Astonished, the proprietor explained it was his own book that he had lent to his closest college friend (「これは学生時代の親友に貸した私の本ですよ」).",
        explanationPt:
          "Surpreso, o dono explicou que aquele era o seu próprio livro, emprestado ao melhor amigo dos tempos de faculdade (「これは学生時代の親友に貸した私の本ですよ」).",
      },
    ],
  ],

  "jp-short-matcha-craft": [
    [
      {
        question:
          "Why are the tea leaves shaded from direct sunlight for two to three weeks before harvest?",
        questionPt:
          "Por que as folhas de chá ficam protegidas da luz direta do sol por duas a três semanas antes da colheita?",
        options: [
          "To protect the tender shoots from heavy May rain and river mist.",
          "To keep the leaves small enough to fit smoothly into stone mills.",
          "To reduce bitterness while developing deep umami and a vivid green color.",
          "To delay the harvest so the stems and veins soften naturally.",
        ],
        optionsPt: [
          "Para proteger os brotos macios das chuvas fortes de maio e da neblina do rio.",
          "Para manter as folhas pequenas o bastante para caber nos moinhos de pedra.",
          "Para reduzir o amargor e desenvolver umami intenso e cor verde vibrante.",
          "Para atrasar a colheita até que os caules e nervuras fiquem macios.",
        ],
        correctIndex: 2,
        explanation:
          "Blocking direct sunlight lowers astringency and produces rich umami and vivid green leaves (「太陽の光を抑えることで渋みが少なくなり、深いうま味と鮮やかな緑色が生まれる」).",
        explanationPt:
          "Reduzir a luz solar diminui o amargor e gera umami profundo e um verde vibrante (「太陽の光を抑えることで渋みが少なくなり、深いうま味と鮮やかな緑色が生まれる」).",
      },
      {
        question:
          "What happens to the tea leaves right after artisans pluck them by hand?",
        questionPt:
          "O que acontece com as folhas de chá logo depois de serem colhidas à mão pelos artesãos?",
        options: [
          "They are fed directly into stone mills while still fresh and moist.",
          "They are promptly steamed, dried, and stripped of stems and veins.",
          "They are aged inside dark cedar boxes for two to three weeks.",
          "They are rinsed in cold Uji River water and spread out in the sun.",
        ],
        optionsPt: [
          "Elas vão direto para os moinhos de pedra ainda frescas e úmidas.",
          "Elas são imediatamente cozidas no vapor, secas e separadas dos caules e nervuras.",
          "Elas descansam em caixas escuras de cedro por duas a três semanas.",
          "Elas são lavadas na água fria do rio Uji e espalhadas ao sol.",
        ],
        correctIndex: 1,
        explanation:
          "Freshly picked leaves are immediately steamed, dried, and carefully stripped of stems and veins (「摘んだ葉はすぐに蒸して乾燥させ、茎や葉脈を丁寧に取り除きます」).",
        explanationPt:
          "As folhas recém-colhidas são logo cozidas no vapor, secas e limpas dos caules e nervuras (「摘んだ葉はすぐに蒸して乾燥させ、茎や葉脈を丁寧に取り除きます」).",
      },
      {
        question:
          "What does the author emphasize at the end of the passage about a bowl of matcha?",
        questionPt:
          "O que o autor destaca no final do texto sobre uma tigela de matcha?",
        options: [
          "That its fresh aroma reflects both Uji's morning mist and painstaking human craft.",
          "That faster machines will soon replace traditional stone mills across Kyoto.",
          "That Uji matcha tastes best when whisked outdoors during early May.",
          "That only veteran tea farmers can tell the difference in grinding speed.",
        ],
        optionsPt: [
          "Que seu aroma fresco carrega tanto a névoa matinal de Uji quanto o cuidado paciente dos artesãos.",
          "Que máquinas mais rápidas logo substituirão os moinhos de pedra em Kyoto.",
          "Que o matcha de Uji tem melhor sabor quando preparado ao ar livre em maio.",
          "Que apenas agricultores experientes notam a diferença na velocidade da moagem.",
        ],
        correctIndex: 0,
        explanation:
          "The closing line highlights that both morning mist and artisans' patient effort live quietly inside the tea's aroma (「茶碗から立ちのぼる爽やかな香りの奥には、朝霧と職人の手間ひまが静かに息づいています」).",
        explanationPt:
          "A frase final destaca que a névoa da manhã e o trabalho cuidadoso dos artesãos vivem no aroma do chá (「茶碗から立ちのぼる爽やかな香りの奥には、朝霧と職人の手間ひまが静かに息づいています」).",
      },
    ],
  ],

  "jp-short-ramen-midnight": [
    [
      {
        question:
          "What led the narrator to notice the ramen stall on that rainy Friday night?",
        questionPt:
          "O que fez o narrador notar a barraquinha de lámen naquela sexta-feira chuvosa à noite?",
        options: [
          "The sound of lively conversation coming from beneath a bridge.",
          "A college student walking ahead along the quiet riverside path.",
          "A wooden signboard standing right outside the train station exit.",
          "The warm glow of a red paper lantern shining along the riverside road.",
        ],
        optionsPt: [
          "O som de conversas animadas vindo debaixo de uma ponte.",
          "Um universitário caminhando à frente pelo caminho à beira do rio.",
          "Uma placa de madeira logo na saída da estação de trem.",
          "A luz acolhedora de uma lanterna vermelha brilhando na estrada junto ao rio.",
        ],
        correctIndex: 3,
        explanation:
          "Walking under an umbrella along the river road, the narrator spotted the glow of a red lantern ahead (「川のそばの道を傘をさして歩いていると、向こうに赤い提灯の明かりが見えました」).",
        explanationPt:
          "Caminhando de guarda-chuva pela rua à beira do rio, o narrador avistou a luz de uma lanterna vermelha adiante (「川のそばの道を傘をさして歩いていると、向こうに赤い提灯の明かりが見えました」).",
      },
      {
        question: "Who was sitting beside the narrator inside the ramen stall?",
        questionPt: "Quem estava sentado ao lado do narrador dentro da barraquinha de lámen?",
        options: [
          "A tired coworker who had taken the same late Friday train.",
          "A college student happily slurping hot noodles after a part-time job.",
          "A local neighbor waiting out the cold rain with a cup of tea.",
          "A regular customer chatting quietly with the friendly old master.",
        ],
        optionsPt: [
          "Um colega de trabalho cansado que pegou o mesmo trem tarde na sexta.",
          "Um universitário saboreando feliz o macarrão quente na volta do trabalho de meio período.",
          "Um vizinho esperando a chuva fria passar com uma xícara de chá.",
          "Um cliente antigo conversando baixo com o simpático dono da barraca.",
        ],
        correctIndex: 1,
        explanation:
          "On the next stool, a college student returning from a part-time job was happily eating piping-hot noodles (「隣の席では、アルバイト帰りの大学生が熱々の麺をうれしそうにすすっています」).",
        explanationPt:
          "No banco ao lado, um universitário voltando do trabalho de meio período comia feliz o macarrão bem quente (「隣の席では、アルバイト帰りの大学生が熱々の麺をうれしそうにすすっています」).",
      },
      {
        question: "How did the narrator feel when stepping back out of the stall?",
        questionPt: "Como o narrador se sentiu ao sair da barraquinha de lámen?",
        options: [
          "Worried about walking the rest of the way home in heavier rain.",
          "Surprised that such a tiny riverside stall had stayed open so late.",
          "Warmed to the core, with all the day's fatigue feeling much lighter.",
          "Regretful about not ordering an extra serving of roast pork.",
        ],
        optionsPt: [
          "Preocupado em percorrer o resto do caminho de volta sob chuva mais forte.",
          "Surpreso por uma barraca tão pequena à beira do rio ficar aberta até tão tarde.",
          "Aquecido por dentro, sentindo todo o cansaço do dia bem mais leve.",
          "Arrependido por não ter pedido uma porção extra de carne de porco assada.",
        ],
        correctIndex: 2,
        explanation:
          "After the broth warmed the narrator to the core, stepping outside felt refreshing because the earlier fatigue had completely lifted (「さっきまでの疲れがすっかり軽くなっていました」).",
        explanationPt:
          "Depois que o caldo aqueceu o narrador por inteiro, ele saiu sentindo todo o cansaço anterior bem mais leve (「さっきまでの疲れがすっかり軽くなっていました」).",
      },
    ],
  ],

  "jp-short-robot-barista": [
    [
      {
        question: "How does the robotic arm brew such clean, delicious coffee?",
        questionPt: "Como o braço robótico consegue preparar um café tão limpo e saboroso?",
        options: [
          "It accurately reproduces water temperature, blooming time, and pouring motion from master barista data.",
          "It brews the beans under high pressure instead of using a hand-drip filter.",
          "Human staff manually adjust the water temperature for every cup it pours.",
          "It roasts each guest's selected coffee beans fresh at the center of the counter.",
        ],
        optionsPt: [
          "Ele reproduz com precisão a temperatura da água, o tempo de pré-infusão e o movimento do despejo com base em dados de baristas experientes.",
          "Ele extrai os grãos sob alta pressão em vez de usar filtro de coagem manual.",
          "Os funcionários humanos ajustam manualmente a temperatura da água para cada xícara.",
          "Ele torra na hora os grãos escolhidos por cada cliente no centro do balcão.",
        ],
        correctIndex: 0,
        explanation:
          "Water temperature, blooming seconds, and spiral pouring are faithfully reproduced from veteran baristas' data (「熟練バリスタのデータをもとに正確に再現されているという」).",
        explanationPt:
          "A temperatura da água, os segundos de infusão e o movimento circular do despejo são reproduzidos fielmente a partir de dados de baristas experientes (「熟練バリスタのデータをもとに正確に再現されているという」).",
      },
      {
        question:
          "According to the staff, how does the robot affect the human workers' role at the café?",
        questionPt:
          "Segundo os funcionários, como o robô afeta o papel dos atendentes humanos na cafeteria?",
        options: [
          "It lets the café stay open late without hiring an evening shift.",
          "It trains new baristas by measuring the speed of their pouring technique.",
          "By handling precise brewing, it gives human staff more breathing room to care for guests.",
          "It allows staff to focus solely on sourcing beans and maintaining tablets.",
        ],
        optionsPt: [
          "Ele permite que a cafeteria fique aberta até tarde sem contratar turno noturno.",
          "Ele treina novos baristas medindo a velocidade da técnica de extração.",
          "Ao cuidar da extração precisa, dá aos humanos mais tranquilidade para atender os clientes.",
          "Ele deixa a equipe focada apenas em escolher grãos e cuidar dos tablets.",
        ],
        correctIndex: 2,
        explanation:
          "A staff member explained that because the robot handles precise extraction, humans actually gain more breathing room for hospitality (「ロボットが正確な抽出を担うことで、かえって人が接客に余裕を持てるようになった」).",
        explanationPt:
          "O funcionário explicou que, como o robô cuida da extração precisa, os humanos ganham mais folga para dar atenção aos clientes (「ロボットが正確な抽出を担うことで、かえって人が接客に余裕を持てるようになった」).",
      },
      {
        question:
          "What conclusion does the narrator reach by the end of the café visit?",
        questionPt:
          "A que conclusão o narrador chega ao final da visita à cafeteria?",
        options: [
          "Office workers will eventually prefer fully unmanned cafés to traditional ones.",
          "Advances in robotics will inevitably take away most hospitality jobs.",
          "Hand-drip coffee still tastes noticeably richer when poured by human hands.",
          "Mechanical precision and human warmth can complement each other rather than clash.",
        ],
        optionsPt: [
          "Os trabalhadores de escritório acabarão preferindo cafeterias totalmente sem humanos.",
          "O avanço da robótica inevitavelmente tirará a maioria dos empregos de atendimento.",
          "O café coado ainda tem sabor bem melhor quando feito apenas por mãos humanas.",
          "A precisão das máquinas e o calor humano podem se complementar em vez de competir.",
        ],
        correctIndex: 3,
        explanation:
          "Savoring the precision-brewed cup while chatting with staff, the narrator felt mechanical accuracy and human warmth can complement each other (「機械の正確さと人間の温かさは、対立するのではなく補い合えるものなのかもしれない」).",
        explanationPt:
          "Saboreando o café preciso enquanto conversava com o atendente, o narrador sentiu que a exatidão da máquina e o calor humano podem se complementar (「機械の正確さと人間の温かさは、対立するのではなく補い合えるものなのかもしれない」).",
      },
    ],
  ],

  "jp-short-autumn-shrine": [
    [
      {
        question: "What made the climb up to the shrine memorable for the narrator?",
        questionPt: "O que tornou a subida até o santuário memorável para o narrador?",
        options: [
          "Stone lanterns lit both sides of the winding forest path.",
          "The 108 stone steps were covered in crimson maple leaves like a soft carpet.",
          "The clear chime of the bronze bell echoed continuously during the climb.",
          "Thick autumn mist hid the hall of worship until the final step.",
        ],
        optionsPt: [
          "Lanternas de pedra iluminavam os dois lados da trilha sinuosa na floresta.",
          "Os 108 degraus de pedra estavam cobertos de folhas vermelhas de bordo como um tapete macio.",
          "O som cristalino do sino de bronze ecoava sem parar durante a subida.",
          "Uma névoa espessa de outono escondia o salão principal até o último degrau.",
        ],
        correctIndex: 1,
        explanation:
          "The 108 stone steps leading to the grounds were blanketed in fallen red maple leaves like a soft carpet (「百八段の石段は、散り敷いた真っ赤なもみじの葉で、まるでやわらかな絨毯のように覆われています」).",
        explanationPt:
          "Os 108 degraus de pedra estavam cobertos de folhas vermelhas de bordo caídas, como um tapete macio (「百八段の石段は、散り敷いた真っ赤なもみじの葉で、まるでやわらかな絨毯のように覆われています」).",
      },
      {
        question:
          "What local legend did the elderly shrine caretaker share about the old bronze bell?",
        questionPt:
          "Que lenda local o idoso zelador do santuário contou sobre o antigo sino de bronze?",
        options: [
          "Ringing it in November was said to bring the first snow to the valley.",
          "Villagers once rang it at sunset to signal the end of the harvest day.",
          "Anyone who climbed all 108 steps without pausing was granted a wish.",
          "Before streetlights existed, its pure chime guided lost travelers safely back at dusk.",
        ],
        optionsPt: [
          "Dizia-se que tocá-lo em novembro trazia a primeira neve ao vale.",
          "Os moradores costumavam tocá-lo ao pôr do sol para marcar o fim da colheita.",
          "Quem subisse os 108 degraus sem descansar tinha um desejo realizado.",
          "Antes de existirem postes de luz, seu som puro guiava viajantes perdidos de volta ao anoitecer.",
        ],
        correctIndex: 3,
        explanation:
          "The caretaker explained the legend that travelers lost in the mountains at dusk were guided safely home by the bell's pure sound (「日暮れに山で道に迷った旅人が、この鈴の清らかな音に導かれて無事に里へ戻れた」).",
        explanationPt:
          "O zelador contou a lenda de que viajantes perdidos na montanha ao entardecer encontravam o caminho de volta guiados pelo som puro do sino (「日暮れに山で道に迷った旅人が、この鈴の清らかな音に導かれて無事に里へ戻れた」).",
      },
      {
        question:
          "What impression did the narrator get when glancing back at the bell on the way down?",
        questionPt:
          "Que impressão o narrador teve ao olhar para trás em direção ao sino na descida?",
        options: [
          "That the sunset-lit bell was quietly watching over the road ahead.",
          "That the shrine grounds looked lonely once the caretaker went inside.",
          "That twilight was falling too fast to reach the village before dark.",
          "That the evening breeze was about to ring the bronze bell on its own.",
        ],
        optionsPt: [
          "Que o sino iluminado pelo pôr do sol estava vigiando silenciosamente o caminho à frente.",
          "Que o pátio do santuário parecia solitário depois que o zelador entrou.",
          "Que o crepúsculo caía rápido demais para chegar à aldeia antes de escurecer.",
          "Que a brisa da tarde estava prestes a fazer o sino de bronze tocar sozinho.",
        ],
        correctIndex: 0,
        explanation:
          "Looking back halfway down the steps, the narrator saw the sunset-bathed bell gleaming softly as if watching over the way ahead (「夕日を浴びた古い鈴が、まるで行く先を見守ってくれているように静かに光っていました」).",
        explanationPt:
          "Ao olhar para trás no meio da escada, o narrador viu o sino banhado pelo pôr do sol brilhando em silêncio, como se guardasse seu caminho (「夕日を浴びた古い鈴が、まるで行く先を見守ってくれているように静かに光っていました」).",
      },
    ],
  ],
};
