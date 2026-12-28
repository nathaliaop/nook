import type { StudyItemPtOverlay } from "../types";

/**
 * PT-BR overlays for all 4 avoir past-participle agreement cards and all 16
 * rotating variants (clozeVariants and nuanceVariants aligned 1:1 with
 * FR_AVOIR_AGREEMENT_VARIANTS).
 */
export const PT_DEFI_AVOIR_AGREEMENT_OVERLAYS: Record<string, StudyItemPtOverlay> = {
  "defi24-pp-avoir-cod-pronouns": {
    cue: "Forme o particípio passado de écrire com avoir (l’ = cette lettre, f.sg.)",
    explanation:
      "Com avoir, quando o pronome objeto direto (l’ = cette lettre, feminino singular) vem antes do verbo, o particípio concorda: écrite (e você até ouve o /t/ final).",
    askHint:
      "Veja o que o pronome COD substitui antes de avoir: l’ (cette lettre, f.sg.) -> écrite, les (ces photos, f.pl.) -> prises.",
    clozeVariants: [
      {
        cue: "Forme o particípio passado de prendre com avoir (les = ces photos, f.pl.)",
        explanation:
          "O pronome COD les antes do verbo substitui ces photos (feminino plural), então pris concorda e vira prises (com /z/ audível).",
      },
      {
        cue: "Forme o particípio passado de faire com avoir (l’ = ta tarte, f.sg.)",
        explanation:
          "O pronome COD l’ antes do verbo substitui ta tarte (feminino singular), então fait concorda e vira faite (com /t/ audível).",
      },
      {
        cue: "Forme o particípio passado de ouvrir com avoir (l’ = la fenêtre, f.sg.)",
        explanation:
          "O pronome COD l’ antes do verbo substitui la fenêtre (feminino singular), então ouvert concorda e vira ouverte (com /t/ audível).",
      },
      {
        cue: "Forme o particípio passado de mettre com avoir (les = mes clés, f.pl.)",
        explanation:
          "O pronome COD les antes do verbo substitui mes clés (feminino plural), então mis concorda e vira mises (com /z/ audível).",
      },
    ],
  },

  "defi31-pp-avoir-position-contrast": {
    cue: "Forme o particípio passado de garder com avoir (observe onde está o objeto direto)",
    explanation:
      "Aqui NÃO concorda! O objeto direto (toutes ces lettres) vem DEPOIS do verbo a gardé, então o particípio fica invariável: gardé. Compare com « Les lettres qu’elle a gardées ».",
    askHint:
      "Pergunte « o quê? » depois de avoir: se a resposta vier DEPOIS do verbo, nunca concorde. Se já apareceu ANTES do verbo, concorde em gênero e número.",
    clozeVariants: [
      {
        cue: "Forme o particípio passado de prendre com avoir (observe onde está o objeto direto)",
        explanation:
          "Aqui concorda! O objeto direto (la décision, feminino singular) veio ANTES do verbo via qu’, então pris vira prise.",
      },
      {
        cue: "Forme o particípio passado de écrire com avoir (observe onde está o objeto direto)",
        explanation:
          "Aqui NÃO concorda! O objeto direto (une longue lettre) vem DEPOIS de avons écrit, então o particípio fica invariável: écrit.",
      },
      {
        cue: "Forme o particípio passado de découvrir com avoir (observe onde está o objeto direto)",
        explanation:
          "Aqui concorda! O pronome objeto direto les (ces chansons, feminino plural) veio ANTES de ai découvert, dando découvertes.",
      },
      {
        cue: "Forme o particípio passado de ouvrir com avoir (observe onde está o objeto direto)",
        explanation:
          "Aqui NÃO concorda! O objeto direto (les deux fenêtres) vem DEPOIS de a ouvert, então o particípio fica invariável: ouvert.",
      },
    ],
  },

  "defi31-pp-avoir-no-agree-traps": {
    prompt:
      "Você quer dizer “Escrevi para os meus pais ontem à noite” usando leur (écrire à quelqu’un). Qual frase está correta?",
    optionExplanations: [
      "Correto! leur é objeto indireto (COI, écrire à mes parents), nunca objeto direto, então o particípio com avoir fica invariável: écrit.",
      "Com avoir, a concordância só acontece com objeto direto (COD) antes do verbo. Como écrire pede à (COI = lui / leur), écrit nunca leva -s.",
    ],
    askHint:
      "Sem concordância com avoir para pronomes COI (lui, leur) nem para o pronome en. Só objeto direto antes do verbo (le, la, l’, les, que, quel) faz concordar.",
    nuanceVariants: [
      {
        prompt:
          "Um amigo pergunta se você tirou fotos em Lyon e você responde “Sim, tirei muitas!” usando en. Qual frase é a forma padrão?",
        optionExplanations: [
          "Mesmo que en se refira a des photos (feminino plural), o particípio passado com avoir fica invariável depois de en: pris.",
          "Correto! Depois do pronome en, o francês padrão mantém o particípio invariável: j’en ai pris beaucoup.",
        ],
      },
      {
        prompt:
          "Você quer dizer “Falei com a Claire hoje de manhã” usando lui (parler à quelqu’un). Qual frase está certa?",
        optionExplanations: [
          "Mesmo Claire sendo feminino, parler à pede objeto indireto (COI = lui), então parlé nunca concorda.",
          "Correto! lui é COI (parler à Claire), por isso o particípio passado com avoir fica invariável: parlé.",
        ],
      },
      {
        prompt:
          "Você quer dizer “Li essas cartas até o fim” (substituindo ces lettres diretamente por les). Qual frase está correta?",
        optionExplanations: [
          "Correto! Diferente de lui/leur ou en, les antes de avoir é um objeto direto real (COD = ces lettres, f.pl.), então lu concorda e vira lues.",
          "Como les substitui ces lettres (feminino plural) como objeto direto (COD) antes de avoir, o particípio precisa concordar: lues.",
        ],
      },
      {
        prompt:
          "Você quer dizer “Liguei para as minhas irmãs ontem” usando leur (téléphoner à quelqu’un). Qual frase está correta?",
        optionExplanations: [
          "Correto! téléphoner à pede objeto indireto (COI = leur), então mesmo com mes sœurs no feminino plural, téléphoné fica invariável.",
          "Não se deixe enganar por mes sœurs no feminino plural: leur é COI (téléphoner à), não COD, então não há concordância.",
        ],
      },
    ],
  },

  "defi31-pp-avoir-quel-combien": {
    cue: "Forme o particípio passado de mettre com avoir (atenção ao objeto no início da pergunta)",
    explanation:
      "Em perguntas com Quel(le)(s) ou Combien de, o objeto direto (quelles chaussures, feminino plural) aparece ANTES do verbo, então mis concorda e vira mises.",
    askHint:
      "Substantivos puxados para o início na pergunta contam como COD antes do verbo: Quelles chaussures (f.pl.) -> mises, Combien de pages (f.pl.) -> lues.",
    clozeVariants: [
      {
        cue: "Forme o particípio passado de lire com avoir (atenção a Combien de pages, f.pl.)",
        explanation:
          "Combien de pages (une page, feminino plural) é o objeto direto antes de as lu, então o particípio concorda: lues.",
      },
      {
        cue: "Forme o particípio passado de choisir com avoir (atenção a Quelle série, f.sg.)",
        explanation:
          "Quelle série (feminino singular) é o objeto direto antes de avez choisi, então o particípio concorda: choisie.",
      },
      {
        cue: "Forme o particípio passado de acheter com avoir (atenção a Quels livres, m.pl.)",
        explanation:
          "Quels livres (masculino plural) é o objeto direto antes de as acheté, então o particípio recebe -s: achetés.",
      },
      {
        cue: "Forme o particípio passado de prendre com avoir (atenção a Combien de photos, f.pl.)",
        explanation:
          "Combien de photos (une photo, feminino plural) é o objeto direto antes de ont pris, então pris concorda e vira prises.",
      },
    ],
  },
};
