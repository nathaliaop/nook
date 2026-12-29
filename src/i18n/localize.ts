import type { LessonRecap } from "@/data/lesson-recaps";
import type {
  ClozePayload,
  CurriculumUnit,
  KanjiPayload,
  ListenPayload,
  NuancePayload,
  ProducePayload,
  ReadingPayload,
  SpeakPayload,
  StudyItem,
  TransformPayload,
  UiLocale,
  VocabPayload,
} from "@/types/nook";
import type {
  GradedReadingPtOverlay,
  LessonRecapPtOverlay,
  StudyItemPtOverlay,
  VocabPtTuple,
} from "./types";
import { PT_UNIT_TITLES } from "./overlays/pt-unit-titles";

const BUNDLED_READER_VOCAB_PT_OVERLAYS: Record<string, StudyItemPtOverlay> = {
  "read-vocab-jp-1796900001000-hanamizu": {
    meaning: "coriza",
    exampleTranslation: "Peguei um resfriado e estou com coriza desde de manhã.",
  },
  "read-vocab-fr-1797681840000-recul": {
    meaning:
      "distanciamento, perspectiva, passo atrás (prendre du recul = dar um passo atrás)",
    exampleTranslation: "É preciso dar um passo atrás para analisar bem a situação.",
    askHint:
      "Vem de reculer (recuar). Muito comum em prendre du recul (dar um passo atrás / ganhar perspectiva) e avec le recul (olhando em retrospectiva).",
  },
  "read-vocab-jp-1797769440000-houkokusho-repoto": {
    prompt:
      "Você está entregando um relatório semanal formal ao seu gerente no trabalho. Qual frase soa mais natural em um escritório japonês?",
    optionExplanations: [
      "レポート é usado principalmente para trabalhos escolares, redações universitárias ou textos de pesquisa. Usá-lo para um documento rotineiro de trabalho pode soar como tarefa de escola.",
      "報告書 (ほうこくしょ) é o termo corporativo padrão para documentos formais de trabalho, como relatórios de progresso, registros semanais, resumos de viagem a negócios ou relatórios de incidentes.",
    ],
    askHint:
      "Documento de escritório = 報告書 (ほうこくしょ, ou 週報 しゅうほう para relatório semanal). Trabalho escolar, redação universitária ou texto de pesquisa = レポート.",
  },
  "read-vocab-fr-1797856000000-libraire-librairie": {
    prompt:
      "Você quer dizer que o livreiro (a pessoa) anunciou uma troca de livros para sábado. Qual frase está correta?",
    optionExplanations: [
      "La librairie é a livraria (o lugar), não a pessoa que trabalha lá, e por ser feminino também entra em conflito com il.",
      "Le libraire (ou la libraire) é o livreiro ou a livreira (a pessoa), combinando com o pronome il (ou elle para la libraire).",
    ],
    askHint:
      "Pessoa = le/la libraire (livreiro ou livreira). Loja = la librairie (livraria). Biblioteca = la bibliothèque.",
  },
  "read-vocab-fr-1797856060000-allaient-aillent": {
    prompt:
      "Você está relatando uma fala no passado: seus amigos disseram que iam reduzir as compras online. Qual frase usa a forma certa de aller?",
    optionExplanations: [
      "Aillent é o presente do subjuntivo de aller. Uma afirmação relatada depois de ont dit que usa indicativo, não subjuntivo.",
      "Depois de um verbo de relato no passado como ont dit que, o futur proche (allons réduire) passa para aller no imparfait (allaient) + infinitivo.",
    ],
    askHint:
      "Fala relatada (ont dit que) pede imparfait do indicativo: allaient. Desejo, pedido ou obrigação (veulent que, il faut que) pede subjuntivo: aillent.",
  },
  "read-vocab-jp-1797866100000-kippu-chiketto": {
    prompt:
      "Você está em uma estação da JR e quer perguntar onde comprar uma passagem comum de trem. Qual frase soa mais natural?",
    optionExplanations: [
      "チケット é usado principalmente para entretenimento e eventos (shows, cinema, museus) e passagens aéreas. No Shinkansen pode aparecer para reservas digitais ou QR codes no app, mas 切符 continua sendo a palavra padrão do dia a dia para passagens de trem.",
      "切符 (きっぷ) é usado para transporte terrestre como trens, ônibus e metrô. Por isso as estações da JR identificam seus guichês e máquinas como きっぷうりば.",
    ],
    askHint:
      "Transporte terrestre (trens, ônibus, metrô) = 切符 (きっぷ, como em きっぷうりば na JR). Shows, cinema, museus, voos (e reservas digitais/QR do Shinkansen) = チケット.",
  },
  "read-vocab-jp-1797866200000-spell-chiketto": {
    cue: "Escreva a palavra em katakana para “ingresso / bilhete” (show, cinema, museu, voo)",
    baseVerb: "ingresso (katakana)",
    explanation:
      "チケット usa チ + ケ + ッ pequeno + ト (não ティケット nem チケト).",
    askHint:
      "Pegadinha de katakana: チ (chi) + ケ (ke) + ッ pequeno + ト (to) = チケット.",
  },
  "read-vocab-jp-1797866260000-spell-ryokou": {
    cue: "Escreva “viagem” em hiragana",
    baseVerb: "viagem (hiragana)",
    explanation:
      "りょこう tem ょ pequeno (りょ) e vogal longa こう (não りょこ nem りょうこう).",
    askHint:
      "Pegadinha de hiragana: りょ (curto) + こう (vogal longa com う) = りょこう.",
  },
  "read-vocab-fr-1797872800000-sans-avec-corps": {
    prompt:
      "Você quer dizer que nunca chega de mãos vazias na casa de amigos. Qual frase soa natural em francês?",
    optionExplanations: [
      "O francês omite avec quando uma parte do corpo descreve postura, estado ou modo de fazer algo. Colocar avec faz as mãos parecerem um acessório externo.",
      "Em francês, partes do corpo que descrevem o modo da ação vêm sem avec: rentrer les mains vides, marcher les pieds nus, dormir les yeux ouverts, écouter la bouche bée.",
    ],
    askHint:
      "Sem avec antes de partes do corpo que descrevem postura ou modo: les mains vides, les pieds nus, les yeux ouverts, la bouche bée.",
  },
  "read-vocab-fr-1797872860000-sentir-bon-direct": {
    prompt:
      "Você quer dizer que este bolo de pera cheira muito bem a canela. Qual frase soa natural em francês?",
    optionExplanations: [
      "Cuidado com o falso decalque do português (cheira a). Em francês, sentir bon pede objeto direto com artigo definido, sem à nem de.",
      "Em francês, usa-se sentir bon + le/la/les + substantivo direto: sentir bon la cannelle, sentir bon le café, sentir bon le pain chaud, sentir bon les vacances.",
    ],
    askHint:
      "Estrutura: sentir bon + le/la/les + substantivo (sem à e sem de). Exemplos: sentir bon la cannelle, ça sent bon le café, ça sent bon les vacances.",
  },
  "read-vocab-fr-1797872920000-tasse-verre": {
    prompt:
      "Você está em um restaurante e quer pedir uma taça de vinho tinto. Qual frase está correta em francês?",
    optionExplanations: [
      "Falso cognato com taça em português. Em francês, une tasse significa xícara (para bebidas quentes como café ou chá), nunca taça de vinho.",
      "Un verre serve tanto para copo quanto para taça de vinho: un verre d'eau, un verre de vin rouge (e une coupe para champanhe).",
    ],
    askHint:
      "Falso cognato: une tasse = xícara (chá, café, chocolate quente), não taça. Copo ou taça de vinho = un verre (un verre d'eau, un verre de vin).",
  },
  "read-vocab-fr-1797872980000-tout-sans-article": {
    prompt:
      "Você quer dizer que qualquer problema deve ser informado imediatamente na recepção. Qual frase expressa “qualquer problema” em francês?",
    optionExplanations: [
      "Com o artigo le, tout le problème significa “o problema inteiro” (um problema específico por completo), não “qualquer problema”.",
      "Quando tout ou toute vem direto antes de um substantivo no singular sem artigo (sem le nem un), significa “qualquer” ou “todo tipo de”: tout problème (qualquer problema), toute personne (qualquer pessoa), à tout moment (a qualquer momento).",
    ],
    askHint:
      "tout/toute + substantivo singular (sem artigo) = “qualquer” ou “todo tipo de” (tout problème, toute question). Com le/la, vira “inteiro / todo o” (tout le problème).",
  },
  "read-vocab-fr-1797873040000-tout-sans-article-cloze": {
    cue: "Diga “qualquer correspondência” (tout + substantivo singular, sem artigo)",
    baseVerb: "tout + courrier",
    explanation:
      "Coloque tout direto antes de um substantivo no singular sem le nem un para dizer “qualquer” ou “todo tipo de”: débarrassé de tout courrier (livre de qualquer correspondência), tout retard (qualquer atraso), tout problème (qualquer problema).",
    askHint:
      "Sem artigo depois de tout/toute significa “qualquer / todo tipo de”: débarrassé de tout courrier (sem le nem un).",
  },
  "read-vocab-jp-1797873100000-nureru": {
    meaning: "molhar-se, ficar molhado",
    exampleTranslation: "Esqueci meu guarda-chuva e acabei me molhando na chuva.",
    askHint:
      "Verbo do Grupo II: 濡れる (ぬれる), 濡れます, 濡れて. Muito comum com 〜てしまう para expressar o azar de se molhar na chuva (雨で濡れてしまいました). Antônimo: 乾く (かわく, secar).",
  },
  "read-vocab-jp-1797873160000-noriokureru": {
    meaning: "perder (o trem, ônibus ou voo)",
    exampleTranslation: "A chuva estava forte e acabei perdendo o trem.",
    askHint:
      "Verbo composto do Grupo II: 乗る (embarcar) + 遅れる (atrasar-se). Sempre usa a partícula に para o transporte que você perdeu (電車に乗り遅れる, バスに乗り遅れる).",
  },
  "read-vocab-jp-1797873220000-noriokureru-nureru-cloze": {
    cue: "Complete a partícula + verbo para “perdi o trem” (forma て antes de しまいました)",
    baseVerb: "partícula + 乗り遅れる (forma て)",
    explanation:
      "乗り遅れる (のりおくれる, perder o trem ou ônibus) sempre pede a partícula に para o transporte perdido, nunca を. Como é um verbo do Grupo II, sua forma て é 乗り遅れて.",
    askHint:
      "Use に + 乗り遅れる (Grupo II: tire る e coloque て para 乗り遅れて) antes de しまいました.",
  },
  "read-vocab-fr-1797873280000-phalene": {
    meaning: "mariposa, falena (plural les phalènes)",
    exampleTranslation: "À noite, as mariposas voam em volta da lâmpada do jardim.",
    askHint:
      "Normalmente feminino (une phalène, la phalène), plural les phalènes. Palavra mais literária para mariposa. No dia a dia se diz un papillon de nuit, e un papillon sozinho é borboleta.",
  },
  "read-vocab-fr-1797873340000-ensoleille": {
    meaning: "ensolarado, ensolarada",
    exampleTranslation: "Passamos um dia ensolarado à beira-mar.",
    askHint:
      "Vem de le soleil (o sol). Concorda como qualquer adjetivo: un temps ensoleillé, une journée ensoleillée, des matins ensoleillés. Também vale para lugares que pegam muito sol: un appartement ensoleillé.",
  },
  "read-vocab-fr-1797873400000-apprendre-enseigner": {
    prompt:
      "Você está na queijaria e quer dizer que a Madame Bernard lhe ensina (ou conta) que o sabor muda conforme a estação. Qual frase está correta em francês?",
    optionExplanations: [
      "Falso cognato com aprender em português. Em francês, apprendre quelque chose à quelqu'un significa ensinar ou contar algo a alguém, nunca aprender com alguém. Essa frase diz que você está ensinando ou contando isso para a Madame Bernard.",
      "Com objeto indireto (m', te, lui, nous, vous, leur, ou à quelqu'un), apprendre muda de “aprender” para “ensinar” ou “contar/informar” (o equivalente natural do dia a dia para o mais formal enseigner). Sem objeto indireto, apprendre significa aprender (j'apprends le français) ou ficar sabendo/descobrir (j'ai appris la nouvelle).",
    ],
    askHint:
      "Falso cognato com aprender em português: apprendre quelque chose = aprender ou ficar sabendo/descobrir (j'ai appris la nouvelle), enquanto apprendre quelque chose à quelqu'un (m'apprend, lui apprend) = ensinar ou contar/avisar. Para “aprender com alguém”, use apprendre avec ou apprendre de.",
  },
  "read-vocab-fr-1797873460000-tiens-a-souligner": {
    meaning: "faço questão de destacar, quero ressaltar (enfatizar)",
    exampleTranslation: "Faço questão de destacar que toda a equipe trabalhou duro neste projeto.",
    askHint:
      "Combina tenir à + infinitivo (fazer questão de) com souligner (literalmente sublinhar, no sentido figurado destacar ou ressaltar). Pede que + indicativo (je tiens à souligner que...) ou objeto direto (je tiens à souligner l'importance de...). Mesmo padrão útil de je tiens à vous remercier e je tiens à préciser.",
  },
  "read-vocab-fr-1797873520000-ne-pas-que": {
    prompt:
      "Você quer concluir uma redação dizendo que a publicidade não tem só efeitos negativos sobre as crianças (ela também tem efeitos positivos). Qual frase está correta em francês?",
    optionExplanations: [
      "Sem pas, ne... que significa “só / apenas” (seulement). Essa frase diz o oposto: que a publicidade só tem efeitos negativos.",
      "O ne... pas que (“não só”) está certo, mas depois de pas que o artigo continua des (não de/d'), porque pas nega o que, e não o substantivo. Compare: n'a pas d'effets (não tem efeitos) vs n'a pas que des effets (não tem só efeitos negativos).",
      "ne... que significa “só / apenas” (seulement), então colocar pas forma ne... pas que (“não só”). Mantenha o artigo completo des/du/de la depois de que: n'a pas que des effets négatifs, il n'y a pas que du mauvais.",
    ],
    askHint:
      "ne... que = só / apenas. ne... pas que = não só (pas seulement). Mantenha des/du/de la depois de que (n'a pas que des défauts, nunca pas que de défauts).",
  },
  "read-vocab-fr-1797873580000-faute-de-frappe": {
    meaning: "erro de digitação",
    exampleTranslation: "Desculpe pelo erro de digitação na minha última mensagem.",
    askHint:
      "Literalmente “erro de toque/batida” no teclado (de frapper, bater nas teclas). Diferente de une faute d'orthographe (erro de ortografia) e une faute de grammaire (erro de gramática).",
  },
  "read-vocab-fr-1797873640000-en-effet-consequence": {
    prompt:
      "« En effet » introduz uma justificativa ou prova do que você acabou de dizer (não um resultado). Qual frase usa « en effet » corretamente?",
    optionExplanations: [
      "Armadilha de falso cognato! En effet nunca introduz um resultado ou consequência (“como efeito / portanto”). Aqui o piquenique cancelado é consequência da chuva, então o francês usa donc ou par conséquent (não en effet).",
      "En effet introduz uma justificativa, prova ou confirmação do que você acabou de dizer (como “de fato” ou “é que”). Nunca use para consequência ou resultado (para isso, use donc ou par conséquent).",
    ],
    askHint:
      "Falso cognato com “com efeito” no sentido de resultado: en effet = de fato / é que, sempre trazendo prova ou justificativa do que acabou de ser dito. Para resultado ou consequência, use donc ou par conséquent.",
  },
  "read-vocab-fr-1797873700000-reglement-regulation": {
    prompt:
      "Você está escrevendo ao prefeito sobre uma norma oficial da cidade sobre barulho. Qual frase em francês usa a palavra certa (evitando o falso cognato « régulation »)?",
    optionExplanations: [
      "Armadilha de falso cognato! Em francês, la régulation significa o processo contínuo de equilibrar ou controlar um sistema (como o trânsito ou a temperatura), não uma lei ou norma escrita.",
      "Un règlement (ou la réglementation) é um regulamento oficial, norma ou conjunto de regras de uma autoridade. Use une règle para regra geral (les règles de tri) e reserve la régulation para controle de fluxo ou equilíbrio de um sistema (la régulation du trafic).",
    ],
    askHint:
      "Falso cognato com “regulation” do inglês: un règlement / la réglementation = regulamento ou norma oficial escrita. une règle = regra geral. la régulation = processo contínuo de regular ou equilibrar um sistema (la régulation du trafic, la régulation thermique).",
  },
  "read-vocab-fr-1797873760000-en-dehors-de": {
    prompt:
      "Você quer dizer “fora do bairro” (ligando diretamente a um substantivo). Qual frase está correta em francês?",
    optionExplanations: [
      "dehors é um advérbio que fica sozinho (“lá fora / do lado de fora”, como em Il fait froid dehors) e não pode se ligar diretamente a um substantivo.",
      "Mesmo com du, dehors não funciona como preposição antes de um substantivo. O francês exige a locução completa en dehors de.",
      "Use en dehors de (+ substantivo) sempre que houver um limite físico, de tempo ou figurado (en dehors du quartier, en dehors des heures de bureau). Use dehors sozinho apenas como advérbio (Les enfants jouent dehors).",
    ],
    askHint:
      "dehors = advérbio sozinho (Il fait froid dehors, Les enfants jouent dehors). en dehors de (+ substantivo) = preposição para limite físico, de tempo ou figurado (en dehors du quartier, en dehors des heures d'ouverture).",
  },
  "read-vocab-jp-1798167900000-spell-tanjoubi": {
    cue: "Escreva “aniversário” em hiragana",
    baseVerb: "aniversário (hiragana)",
    explanation:
      "たんじょうび tem ょ pequeno e vogal longa じょう (た・ん・じょ・う・び, não たんじょび).",
    askHint:
      "Pegadinha de hiragana: たん + じょう (vogal longa com う) + び = たんじょうび.",
  },
  "read-vocab-jp-1798512000000-noun-ability-transform": {
    cue: "Reescreva na forma nominal mais curta (N₁ の N₂ ができます)",
    placeholder: "Digite a frase mais curta em japonês...",
    explanation:
      "Troque を por の e retire すること para transformar ホテルを予約することができます na forma nominal mais direta ホテルの予約ができます. Esse padrão N₁ の N₂ ができます é muito comum para serviços e possibilidades.",
    askHint:
      "N₁ を N₂ することができます → N₁ の N₂ ができます (troque を por の e tire すること). Vale para habilidades (車の運転ができます) e para serviços ou possibilidades (ホテルの予約ができます).",
  },
  "read-vocab-jp-1798512060000-noun-ability-cloze": {
    cue: "Expresse habilidade com substantivo (N₁ の N₂ ができます)",
    explanation:
      "Transforme パソコンを修理することができます na forma nominal mais curta パソコンの修理ができます trocando を por の e retirando すること.",
    askHint:
      "Habilidade com substantivo: N₁ を N₂ することができます → N₁ の N₂ ができます (パソコンの修理ができます, 車の運転ができます).",
    clozeVariants: [
      {
        cue: "Expresse habilidade com substantivo (N₁ の N₂ ができます)",
        explanation:
          "Transforme 英語を翻訳することができます na forma nominal mais curta 英語の翻訳ができます trocando を por の e retirando すること.",
        askHint:
          "N₁ を N₂ することができます → N₁ の N₂ ができます (英語の翻訳ができます).",
      },
    ],
  },
  "read-vocab-jp-1798512120000-noun-ability-particle-trap": {
    prompt:
      "Você quer dizer de forma concisa que sabe dirigir carro usando o substantivo 運転 (sem 運転すること). Qual frase usa a partícula certa?",
    optionExplanations: [
      "Pegadinha! を marca o objeto direto de um verbo (車を運転する), então não dá para ligar 車を diretamente ao substantivo 運転ができます. Troque を por の para ligar dois substantivos.",
      "Ao transformar 車を運転する em substantivo antes de ができます, ligue os dois substantivos com の (車の運転ができます). Você também pode usar o verbo potencial 車が運転できます, mas nunca misturar を com um substantivo solto.",
      "に não liga um substantivo a um substantivo de ação aqui. Use の para conectar dois substantivos (車の運転ができます).",
    ],
    askHint:
      "Três formas naturais de dizer “sei dirigir carro”: 車を運転することができます (verbo + こと), 車が運転できます (verbo potencial) e 車の運転ができます (substantivo com の). Nunca 車を運転ができます.",
    nuanceVariants: [
      {
        prompt:
          "Você quer avisar um hóspede que dá para reservar hotel neste site usando a forma nominal concisa. Qual frase está correta?",
        optionExplanations: [
          "Não se usa を diretamente antes do substantivo 予約ができます. Ou mantenha o verbo (ホテルを予約することができます), ou use a forma potencial (ホテルが予約できます), ou ligue os substantivos com の (ホテルの予約ができます).",
          "ホテルの予約 liga os dois substantivos com の antes de ができます — é a forma curta padrão em sites, placas e conversas do dia a dia.",
          "できます sempre marca com が o que é possível fazer (nunca com を), então o certo é ホテルの予約ができます.",
        ],
        askHint:
          "Substantivo + ができます usa の entre os dois substantivos e が antes de できます: ホテルの予約ができます (nunca を…ができます nem …をできます).",
      },
    ],
  },
};

let vocabPtTuples: Record<string, VocabPtTuple> = {};
let itemPtOverlays: Record<string, StudyItemPtOverlay> = {
  ...BUNDLED_READER_VOCAB_PT_OVERLAYS,
};
let recapPtOverlays: Record<string, LessonRecapPtOverlay> = {};
let recapFormationPt: {
  localizeRelatedLessonLabelPt: (label: string) => string;
  localizeFormationExampleVerbPt: (value: string) => string;
  localizeFormationRowLabelPt: (label: string) => string;
  localizeFormationRowValuePt: (value: string) => string;
  localizeFormationIrregularsPt: (value: string) => string;
  localizeFormationDrillHintPt: (hint: string) => string;
  localizeFormationDrillPromptPt: (text: string) => string;
} | null = null;
let readingPtOverlays: Record<string, GradedReadingPtOverlay> = {};

let studyItemPtLoaded = false;
let recapPtLoaded = false;
let readingPtLoaded = false;

let studyItemPtPromise: Promise<void> | null = null;
let recapPtPromise: Promise<void> | null = null;
let readingPtPromise: Promise<void> | null = null;

export function areStudyItemPtOverlaysLoaded(): boolean {
  return studyItemPtLoaded;
}

export function areLessonRecapPtOverlaysLoaded(): boolean {
  return recapPtLoaded;
}

export function areGradedReadingPtOverlaysLoaded(): boolean {
  return readingPtLoaded;
}

/**
 * Dynamically load PT-BR overlays for study cards (MNN, BKB, Défi) only when
 * locale === "pt", keeping ~900 KB of PT data out of the English JS bundle.
 */
export function loadStudyItemPtOverlays(): Promise<void> {
  if (studyItemPtLoaded) return Promise.resolve();
  if (!studyItemPtPromise) {
    studyItemPtPromise = Promise.all([
      import("./overlays/pt-items-mnn-1"),
      import("./overlays/pt-items-mnn-2"),
      import("./overlays/pt-items-kana"),
      import("./overlays/pt-items-defi-1"),
      import("./overlays/pt-items-defi"),
      import("./overlays/pt-gender-traps"),
      import("./overlays/pt-avoir-agreement"),
      import("./overlays/pt-listening-defi-2"),
      import("./overlays/pt-vocab-mnn-1.json"),
      import("./overlays/pt-vocab-mnn-2.json"),
      import("./overlays/pt-vocab-mnn-3.json"),
      import("./overlays/pt-vocab-mnn-4.json"),
      import("./overlays/pt-vocab-bkb-1.json"),
      import("./overlays/pt-vocab-bkb-2.json"),
      import("./overlays/pt-vocab-defi-1.json"),
      import("./overlays/pt-vocab-defi-2.json"),
      import("./overlays/pt-vocab-defi-3.json"),
    ])
      .then(
        ([
          mnn1Items,
          mnn2Items,
          kanaItems,
          defi1Items,
          defiItems,
          defiGenderTraps,
          defiAvoirAgreement,
          defiExtraListening,
          vocabMnn1,
          vocabMnn2,
          vocabMnn3,
          vocabMnn4,
          vocabBkb1,
          vocabBkb2,
          vocabDefi1,
          vocabDefi2,
          vocabDefi3,
        ]) => {
          itemPtOverlays = {
            ...BUNDLED_READER_VOCAB_PT_OVERLAYS,
            ...mnn1Items.PT_MNN_1_AND_KANJI_OVERLAYS,
            ...mnn2Items.PT_MNN_2_ITEM_OVERLAYS,
            ...kanaItems.PT_KANA_ITEM_OVERLAYS,
            ...defi1Items.PT_DEFI_1_ITEM_OVERLAYS,
            ...defiItems.PT_DEFI_ITEM_OVERLAYS,
            ...defiGenderTraps.PT_DEFI_GENDER_TRAP_OVERLAYS,
            ...defiAvoirAgreement.PT_DEFI_AVOIR_AGREEMENT_OVERLAYS,
            ...defiExtraListening.PT_DEFI_EXTRA_LISTENING_OVERLAYS,
          };
          vocabPtTuples = {
            ...(vocabMnn1.default as unknown as Record<string, VocabPtTuple>),
            ...(vocabMnn2.default as unknown as Record<string, VocabPtTuple>),
            ...(vocabMnn3.default as unknown as Record<string, VocabPtTuple>),
            ...(vocabMnn4.default as unknown as Record<string, VocabPtTuple>),
            ...(vocabBkb1.default as unknown as Record<string, VocabPtTuple>),
            ...(vocabBkb2.default as unknown as Record<string, VocabPtTuple>),
            ...(vocabDefi1.default as unknown as Record<string, VocabPtTuple>),
            ...(vocabDefi2.default as unknown as Record<string, VocabPtTuple>),
            ...(vocabDefi3.default as unknown as Record<string, VocabPtTuple>),
          };
          studyItemPtLoaded = true;
        }
      )
      .catch((err) => {
        studyItemPtPromise = null;
        throw err;
      });
  }
  return studyItemPtPromise;
}

/**
 * Dynamically load PT-BR Lesson Recap overlays only when viewing /lessons/[unitId] in PT.
 */
export function loadLessonRecapPtOverlays(): Promise<void> {
  if (recapPtLoaded) return Promise.resolve();
  if (!recapPtPromise) {
    recapPtPromise = Promise.all([
      import("./overlays/pt-recaps-mnn"),
      import("./overlays/pt-recaps-defi"),
      import("./overlays/pt-recaps-defi-1"),
      import("./overlays/pt-recap-formations"),
    ])
      .then(([mnnRecaps, defiRecaps, defi1Recaps, recapFormations]) => {
        recapPtOverlays = {
          ...mnnRecaps.PT_MNN_RECAP_OVERLAYS,
          ...defi1Recaps.PT_DEFI_1_RECAP_OVERLAYS,
          ...defiRecaps.PT_DEFI_RECAP_OVERLAYS,
        };
        recapFormationPt = recapFormations;
        recapPtLoaded = true;
      })
      .catch((err) => {
        recapPtPromise = null;
        throw err;
      });
  }
  return recapPtPromise;
}

/**
 * Dynamically load PT-BR Graded Reading overlays only when visiting Desk -> Read in PT.
 */
export function loadGradedReadingPtOverlays(): Promise<void> {
  if (readingPtLoaded) return Promise.resolve();
  if (!readingPtPromise) {
    readingPtPromise = Promise.all([
      import("./overlays/pt-units-and-reading"),
      import("./overlays/pt-reading-expansion"),
      import("./overlays/pt-reading-wave3-jp"),
      import("./overlays/pt-reading-wave3-fr"),
    ])
      .then(([baseReading, expandedReading, wave3JpReading, wave3FrReading]) => {
        readingPtOverlays = {
          ...baseReading.PT_GRADED_READING_OVERLAYS,
          ...expandedReading.PT_GRADED_READING_EXPANSION_OVERLAYS,
          ...wave3JpReading.PT_GRADED_READING_WAVE3_JP_OVERLAYS,
          ...wave3FrReading.PT_GRADED_READING_WAVE3_FR_OVERLAYS,
        };
        readingPtLoaded = true;
      })
      .catch((err) => {
        readingPtPromise = null;
        throw err;
      });
  }
  return readingPtPromise;
}

export function preloadAllPtOverlays(): Promise<void> {
  return Promise.all([
    loadStudyItemPtOverlays(),
    loadLessonRecapPtOverlays(),
    loadGradedReadingPtOverlays(),
  ]).then(() => {});
}

export function getGradedReadingPtOverlay(
  readingId: string,
  locale: UiLocale
): GradedReadingPtOverlay | undefined {
  if (locale !== "pt") return undefined;
  return Object.hasOwn(readingPtOverlays, readingId) ? readingPtOverlays[readingId] : undefined;
}

export function getStudyItemPtOverlay(itemId: string): StudyItemPtOverlay | undefined {
  const direct = Object.hasOwn(itemPtOverlays, itemId) ? itemPtOverlays[itemId] : undefined;
  if (direct) return direct;
  const tuple = Object.hasOwn(vocabPtTuples, itemId) ? vocabPtTuples[itemId] : undefined;
  if (!tuple) return undefined;
  return {
    meaning: tuple[0],
    exampleTranslation: tuple[1],
    ...(tuple[2] ? { askHint: tuple[2] } : {}),
  };
}

/**
 * Localize a curriculum unit title directly into Brazilian Portuguese when locale === "pt".
 */
export function localizeUnit(unit: CurriculumUnit, locale: UiLocale): CurriculumUnit {
  if (locale !== "pt") return unit;
  const ptTitle = Object.hasOwn(PT_UNIT_TITLES, unit.id) ? PT_UNIT_TITLES[unit.id] : undefined;
  if (!ptTitle) return unit;
  return {
    ...unit,
    title: ptTitle,
  };
}

/**
 * Apply direct JP->PT-BR / FR->PT-BR overlays to a StudyItem while preserving all
 * target-language Japanese/French source text, accepted answers, keywords, and audio.
 */
export function localizeStudyItem(item: StudyItem, locale: UiLocale): StudyItem {
  if (locale !== "pt") return item;
  const overlay = getStudyItemPtOverlay(item.id);
  if (!overlay) return item;

  switch (item.exerciseType) {
    case "vocab":
    case "kanji_read": {
      const p = item.payload as VocabPayload;
      const next: VocabPayload = {
        ...p,
        meaning: overlay.meaning ?? p.meaning,
        exampleEnglish: overlay.exampleTranslation ?? p.exampleEnglish,
        ...(overlay.askHint ? { askHint: overlay.askHint } : {}),
      };
      return { ...item, payload: next };
    }

    case "kanji": {
      const p = item.payload as KanjiPayload;
      const next: KanjiPayload = {
        ...p,
        promptMeaning: overlay.promptMeaning ?? overlay.meaning ?? p.promptMeaning,
        ...(overlay.askHint ? { askHint: overlay.askHint } : {}),
      };
      return { ...item, payload: next };
    }

    case "cloze": {
      const p = item.payload as ClozePayload;
      const localizedVariants =
        Array.isArray(p.variants) &&
        Array.isArray(overlay.clozeVariants) &&
        overlay.clozeVariants.length === p.variants.length
          ? p.variants.map((v, idx) => {
              const ov = overlay.clozeVariants?.[idx];
              if (!ov) return v;
              return {
                ...v,
                cue: ov.cue ?? v.cue,
                baseVerb: ov.baseVerb ?? v.baseVerb,
                explanation: ov.explanation ?? v.explanation,
                ...(ov.askHint ? { askHint: ov.askHint } : {}),
              };
            })
          : undefined;
      const next: ClozePayload = {
        ...p,
        cue: overlay.cue ?? p.cue,
        baseVerb: overlay.baseVerb ?? p.baseVerb,
        explanation: overlay.explanation ?? p.explanation,
        variants: localizedVariants,
        ...(overlay.askHint ? { askHint: overlay.askHint } : {}),
      };
      return { ...item, payload: next };
    }

    case "nuance": {
      const p = item.payload as NuancePayload;
      const localizedVariants =
        Array.isArray(p.variants) &&
        Array.isArray(overlay.nuanceVariants) &&
        overlay.nuanceVariants.length === p.variants.length
          ? p.variants.map((v, idx) => {
              const vo = overlay.nuanceVariants?.[idx];
              if (!vo) return v;
              return {
                ...v,
                prompt: vo.prompt ?? v.prompt,
                options: v.options.map((opt, optIdx) => ({
                  ...opt,
                  explanation: vo.optionExplanations?.[optIdx] ?? opt.explanation,
                })),
                ...(vo.askHint ? { askHint: vo.askHint } : {}),
              };
            })
          : undefined;
      const next: NuancePayload = {
        ...p,
        prompt: overlay.prompt ?? p.prompt,
        options: p.options.map((opt, idx) => ({
          ...opt,
          explanation: overlay.optionExplanations?.[idx] ?? opt.explanation,
        })),
        variants: localizedVariants,
        ...(overlay.askHint ? { askHint: overlay.askHint } : {}),
      };
      return { ...item, payload: next };
    }

    case "reading": {
      const p = item.payload as ReadingPayload;
      const next: ReadingPayload = {
        ...p,
        instruction: overlay.instruction ?? p.instruction,
        translation: overlay.translation ?? p.translation,
        ...(overlay.askHint ? { askHint: overlay.askHint } : {}),
      };
      return { ...item, payload: next };
    }

    case "transform": {
      const p = item.payload as TransformPayload;
      const next: TransformPayload = {
        ...p,
        cue: overlay.cue ?? p.cue,
        placeholder: overlay.placeholder ?? p.placeholder,
        explanation: overlay.explanation ?? p.explanation,
        variants: undefined,
        ...(overlay.askHint ? { askHint: overlay.askHint } : {}),
      };
      return { ...item, payload: next };
    }

    case "produce": {
      const p = item.payload as ProducePayload;
      const next: ProducePayload = {
        ...p,
        cue: overlay.cue ?? p.cue,
        placeholder: overlay.placeholder ?? p.placeholder,
        explanation: overlay.explanation ?? p.explanation,
        variants: undefined,
        ...(overlay.askHint ? { askHint: overlay.askHint } : {}),
      };
      return { ...item, payload: next };
    }

    case "speak": {
      const p = item.payload as SpeakPayload;
      const next: SpeakPayload = {
        ...p,
        cue: overlay.cue ?? p.cue,
        englishGloss: overlay.englishGloss ?? p.englishGloss,
        ...(overlay.askHint ? { askHint: overlay.askHint } : {}),
      };
      return { ...item, payload: next };
    }

    case "listen": {
      const p = item.payload as ListenPayload;
      const next: ListenPayload = {
        ...p,
        variants: p.variants.map((v, idx) => {
          const ov = overlay.variants?.[idx];
          if (!ov) return v;
          return {
            ...v,
            english: ov.translation || v.english,
            note: ov.note ?? v.note,
          };
        }),
        ...(overlay.askHint ? { askHint: overlay.askHint } : {}),
      };
      return { ...item, payload: next };
    }

    default:
      return item;
  }
}

/**
 * Localize a LessonRecap directly into Brazilian Portuguese while preserving Japanese/French
 * grammar patterns and original Défi prerequisite matching labels.
 */
export function localizeLessonRecap(
  unitId: string,
  recap: LessonRecap | null,
  locale: UiLocale
): LessonRecap | null {
  if (!recap || locale !== "pt") return recap;
  const overlay = Object.hasOwn(recapPtOverlays, unitId) ? recapPtOverlays[unitId] : undefined;
  const fm = recapFormationPt;
  if (!overlay && !fm) return recap;

  return {
    ...recap,
    grammarPoints: recap.grammarPoints.map((pt, idx) => {
      const ov = overlay?.grammarPoints[idx];
      const nextFormation = pt.formation
        ? {
            ...pt.formation,
            rule: ov?.formation || pt.formation.rule,
            ...(pt.formation.exampleVerb
              ? {
                  exampleVerb: fm
                    ? fm.localizeFormationExampleVerbPt(pt.formation.exampleVerb)
                    : pt.formation.exampleVerb,
                }
              : {}),
            rows: fm
              ? pt.formation.rows.map((row) => ({
                  label: fm.localizeFormationRowLabelPt(row.label),
                  value: fm.localizeFormationRowValuePt(row.value),
                }))
              : pt.formation.rows,
            ...(pt.formation.irregulars
              ? {
                  irregulars: fm
                    ? fm.localizeFormationIrregularsPt(pt.formation.irregulars)
                    : pt.formation.irregulars,
                }
              : {}),
            ...(pt.formation.drills
              ? {
                  drills: fm
                    ? pt.formation.drills.map((drill) => ({
                        ...drill,
                        prompt: fm.localizeFormationDrillPromptPt(drill.prompt),
                        ...(drill.promptRuby
                          ? {
                              promptRuby: fm.localizeFormationDrillPromptPt(
                                drill.promptRuby
                              ),
                            }
                          : {}),
                        ...(drill.hint
                          ? { hint: fm.localizeFormationDrillHintPt(drill.hint) }
                          : {}),
                      }))
                    : pt.formation.drills,
                }
              : {}),
          }
        : undefined;

      const nextRelatedLessons = pt.relatedLessons
        ? pt.relatedLessons.map((rel) => {
            const sourceLabel = rel.sourceLabel ?? rel.label;
            return {
              ...rel,
              sourceLabel,
              label: fm ? fm.localizeRelatedLessonLabelPt(sourceLabel) : rel.label,
            };
          })
        : undefined;

      return {
        ...pt,
        summary: ov?.summary || pt.summary,
        formation: nextFormation,
        ...(nextRelatedLessons ? { relatedLessons: nextRelatedLessons } : {}),
        examples: pt.examples.map((ex, exIdx) => ({
          ...ex,
          translation: ov?.exampleTranslations[exIdx] || ex.translation,
        })),
      };
    }),
  };
}

export function getLocalizationStats() {
  return {
    unitTitleCount: Object.keys(PT_UNIT_TITLES).length,
    itemOverlayCount:
      Object.keys(itemPtOverlays).length + Object.keys(vocabPtTuples).length,
    recapOverlayCount: Object.keys(recapPtOverlays).length,
    gradedReadingOverlayCount: Object.keys(readingPtOverlays).length,
  };
}

export function isBrowserNetworkErrorText(trimmed: string): boolean {
  return (
    /^(?:failed to fetch|load failed|networkerror|network request failed|the internet connection appears to be offline|fetch failed|offline)$/i.test(
      trimmed
    ) || /networkerror when attempting to fetch/i.test(trimmed)
  );
}

export function localizeKnownSyncError(message: string | null, isPt: boolean): string | null {
  if (!message || !isPt) return message;
  const trimmed = message.trim();
  switch (trimmed) {
    case "Queued offline for retry":
      return "Salvo na fila offline para tentar novamente";
    case "Unable to queue change for cloud sync":
      return "Não foi possível colocar a alteração na fila de sincronização";
    case "Some changes remain queued offline for retry":
      return "Algumas alterações continuam na fila offline para nova tentativa";
    case "Unable to sync with cloud":
      return "Não foi possível sincronizar com a nuvem";
    case "Unable to sync restored backup":
      return "Não foi possível sincronizar o backup restaurado";
    default:
      if (isBrowserNetworkErrorText(trimmed)) {
        return "Erro de conexão. Verifique sua internet e tente novamente.";
      }
      return null;
  }
}

export function localizeSyncError(message: string | null, isPt: boolean): string | null {
  if (!message || !isPt) return message;
  const trimmed = message.trim();
  if (!trimmed) return null;
  return (
    localizeKnownSyncError(trimmed, true) ??
    "Não foi possível sincronizar com a nuvem. Tente novamente."
  );
}
