import type { CurriculumUnit, Language, UnitStatus } from "@/types/nook";

export type SpeakTier = "early" | "mid" | "upper";

export interface SpeakStepGoal {
  minSec: number;
  maxSec: number;
  barMaxSec: number;
  hardMaxSec: number;
}

export interface SpeakStepPrompt {
  stepIndex: number;
  kickerEn: string;
  kickerPt: string;
  /** Target-language prompt text (JP may include bracketed furigana for RubyText). */
  prompt: string;
  /** Plain target-language text with bracketed furigana stripped, ready for TTS playback. */
  speechText: string;
  translationEn: string;
  translationPt: string;
  goal: SpeakStepGoal;
}

export interface SpeakThemeQuestion {
  prompt: string;
  translationEn: string;
  translationPt: string;
}

export interface SpeakTopic {
  id: string;
  title: string;
  titlePt: string;
  targetGrammar?: string;
  unitIds?: string[];
  /** Three pre-authored theme prompts (Step 1 main prompt + Steps 2 and 3 follow-ups). */
  questions: [SpeakThemeQuestion, SpeakThemeQuestion, SpeakThemeQuestion];
  usefulWords?: Array<{ term: string; meaning: string; meaningPt: string }>;
}

export interface SpeakTierMeta {
  tier: SpeakTier;
  badge: string;
  stepGoals: [SpeakStepGoal, SpeakStepGoal, SpeakStepGoal];
  stepKickersEn: [string, string, string];
  stepKickersPt: [string, string, string];
}

export function stripRubyBrackets(text: string): string {
  return text.replace(/\[[^\]]+\]/g, "");
}

function isUnitStudied(status: UnitStatus | undefined): boolean {
  return status === "sprint" || status === "maintenance";
}

export interface SpeakProfile {
  tier: SpeakTier;
  badge: string;
}

/**
 * Resolve both the speaking tier and exact level badge from the learner's highest
 * studied curriculum unit, aligned strictly with CEFR across FR and JP:
 * - Tier 1 (A1-A2): Défi 1-2 (A1/A2) and Minna no Nihongo I-II (N5/N4)
 * - Tier 2 (B1):    Défi 3 (B1) and future JLPT N3 books (N3)
 * - Tier 3 (B2-C1): Future Défi 4-5 (B2/C1) and future JLPT N2/N1 books (N2/N1)
 */
export function resolveSpeakProfile(
  language: Language,
  units: CurriculumUnit[],
  unitStates: Record<string, UnitStatus>
): SpeakProfile {
  const studied = units.filter(
    (u) => u.language === language && isUnitStudied(unitStates[u.id])
  );
  if (studied.length === 0) {
    return { tier: "early", badge: language === "FR" ? "A1" : "N5" };
  }

  if (language === "FR") {
    let maxBook = 0;
    let maxSort = 0;
    for (const u of studied) {
      if (u.sortOrder > maxSort) maxSort = u.sortOrder;
      const m = /^defi-(\d+)-/i.exec(u.id);
      if (m) {
        const bookNum = Number(m[1]);
        if (Number.isFinite(bookNum) && bookNum > maxBook) {
          maxBook = bookNum;
        }
      }
    }
    if (maxBook >= 5 || maxSort >= 50) return { tier: "upper", badge: "C1" };
    if (maxBook >= 4 || maxSort >= 40) return { tier: "upper", badge: "B2" };
    if (maxBook >= 3 || maxSort >= 30) return { tier: "mid", badge: "B1" };
    if (maxBook >= 2 || maxSort >= 20) return { tier: "early", badge: "A2" };
    return { tier: "early", badge: "A1" };
  }

  let maxMnnLesson = 0;
  let hasN1 = false;
  let hasN2 = false;
  let hasN3 = false;
  for (const u of studied) {
    const id = u.id;
    if (/^(?:jlpt-n1|shinkanzen-n1|soumatome-n1)/i.test(id)) {
      hasN1 = true;
    } else if (
      /^(?:jlpt-n2|quartet-2|shinkanzen-n2|soumatome-n2|mnn-chukyu-2)/i.test(id)
    ) {
      hasN2 = true;
    } else if (
      /^(?:jlpt-n3|tobira|quartet-1|quartet|shinkanzen-n3|soumatome-n3|mnn-chukyu-1)/i.test(id)
    ) {
      hasN3 = true;
    }
    const m = /^mnn-(\d+)$/i.exec(id);
    if (m) {
      const lessonNum = Number(m[1]);
      if (Number.isFinite(lessonNum) && lessonNum > maxMnnLesson) {
        maxMnnLesson = lessonNum;
      }
    } else if (u.track !== "kana" && u.track !== "bkb") {
      if (u.sortOrder >= 80) hasN2 = true;
      else if (u.sortOrder > 50) hasN3 = true;
    }
  }
  if (hasN1) return { tier: "upper", badge: "N1" };
  if (hasN2 || maxMnnLesson >= 80) return { tier: "upper", badge: "N2" };
  if (hasN3 || maxMnnLesson > 50) return { tier: "mid", badge: "N3" };
  if (maxMnnLesson >= 26) return { tier: "early", badge: "N4" };
  return { tier: "early", badge: "N5" };
}

export function resolveSpeakTier(
  language: Language,
  units: CurriculumUnit[],
  unitStates: Record<string, UnitStatus>
): SpeakTier {
  return resolveSpeakProfile(language, units, unitStates).tier;
}

export function getSpeakTierMeta(tier: SpeakTier, language: Language): SpeakTierMeta {
  if (tier === "early") {
    return {
      tier,
      badge: language === "FR" ? "A1 / A2" : "N5 / N4",
      stepGoals: [
        { minSec: 20, maxSec: 40, barMaxSec: 55, hardMaxSec: 75 },
        { minSec: 20, maxSec: 40, barMaxSec: 55, hardMaxSec: 75 },
        { minSec: 20, maxSec: 40, barMaxSec: 55, hardMaxSec: 75 },
      ],
      stepKickersEn: ["Prompt 1 of 3", "Prompt 2 of 3", "Prompt 3 of 3"],
      stepKickersPt: ["Pergunta 1 de 3", "Pergunta 2 de 3", "Pergunta 3 de 3"],
    };
  }
  if (tier === "mid") {
    return {
      tier,
      badge: language === "FR" ? "B1" : "N3",
      stepGoals: [
        { minSec: 45, maxSec: 90, barMaxSec: 120, hardMaxSec: 150 },
        { minSec: 30, maxSec: 45, barMaxSec: 65, hardMaxSec: 90 },
        { minSec: 30, maxSec: 45, barMaxSec: 65, hardMaxSec: 90 },
      ],
      stepKickersEn: ["1. Monologue", "2. Follow-up", "3. Final follow-up"],
      stepKickersPt: ["1. Monólogo", "2. Pergunta extra", "3. Pergunta final"],
    };
  }
  return {
    tier,
    badge: language === "FR" ? "B2 / C1" : "N2+",
    stepGoals: [
      { minSec: 90, maxSec: 180, barMaxSec: 210, hardMaxSec: 240 },
      { minSec: 45, maxSec: 60, barMaxSec: 85, hardMaxSec: 110 },
      { minSec: 45, maxSec: 60, barMaxSec: 85, hardMaxSec: 110 },
    ],
    stepKickersEn: ["1. Monologue", "2. Counter-argument", "3. Final nuance"],
    stepKickersPt: ["1. Monólogo", "2. Contraponto", "3. Nuance final"],
  };
}

export function buildSpeakSessionSteps(
  topic: SpeakTopic,
  language: Language,
  tier: SpeakTier
): SpeakStepPrompt[] {
  const meta = getSpeakTierMeta(tier, language);
  return topic.questions.map((q, idx) => ({
    stepIndex: idx,
    kickerEn: meta.stepKickersEn[idx],
    kickerPt: meta.stepKickersPt[idx],
    prompt: q.prompt,
    speechText: stripRubyBrackets(q.prompt),
    translationEn: q.translationEn,
    translationPt: q.translationPt,
    goal: meta.stepGoals[idx],
  }));
}

export function buildCustomTopicSteps(
  customTitle: string,
  language: Language,
  tier: SpeakTier
): SpeakStepPrompt[] {
  const clean = customTitle.trim();
  const questions: [SpeakThemeQuestion, SpeakThemeQuestion, SpeakThemeQuestion] =
    language === "FR"
      ? [
          {
            prompt: `Que pensez-vous de ce sujet : « ${clean} » ? Présentez votre point de vue avec un exemple concret.`,
            translationEn: `What do you think about "${clean}"? Share your viewpoint with a concrete example.`,
            translationPt: `O que você pensa sobre "${clean}"? Apresente seu ponto de vista com um exemplo concreto.`,
          },
          {
            prompt:
              "Certaines personnes ont un avis opposé sur ce sujet. Quel argument pourraient-elles donner, et que leur répondriez-vous ?",
            translationEn:
              "Some people have the opposite view on this topic. What argument might they make, and how would you reply?",
            translationPt:
              "Algumas pessoas têm a opinião oposta sobre esse tema. Que argumento elas dariam, e o que você responderia?",
          },
          {
            prompt:
              "Pour conclure, quel changement ou conseil concret recommanderiez-vous autour de ce sujet ?",
            translationEn:
              "To wrap up, what concrete change or advice would you recommend around this topic?",
            translationPt:
              "Para concluir, que mudança ou conselho concreto você recomendaria sobre esse tema?",
          },
        ]
      : [
          {
            prompt: `「${clean}」について、あなたはどう思[おも]いますか。具体例[ぐたいれい]を一つあげて話[はな]してください。`,
            translationEn: `What do you think about "${clean}"? Share your view with one concrete example.`,
            translationPt: `O que você acha sobre "${clean}"? Fale sua opinião com um exemplo concreto.`,
          },
          {
            prompt:
              "反対[はんたい]の意見[いけん]を持[も]つ人[ひと]もいると思[おも]いますが、その点[てん]についてはどう考[かんが]えますか。",
            translationEn:
              "Some people may hold a different view. What do you think about that side?",
            translationPt:
              "Algumas pessoas podem ter uma opinião diferente. O que você pensa sobre esse outro lado?",
          },
          {
            prompt:
              "最後[さいご]に、これからどうなってほしいか、あなたの考[かんが]えをまとめてください。",
            translationEn:
              "Finally, summarize what you hope to see or what you would recommend going forward.",
            translationPt:
              "Por fim, resuma o que você gostaria que acontecesse ou o que recomendaria daqui para frente.",
          },
        ];

  return buildSpeakSessionSteps(
    {
      id: "custom",
      title: clean,
      titlePt: clean,
      questions,
    },
    language,
    tier
  );
}

export const SPEAK_TOPICS: Record<Language, SpeakTopic[]> = {
  FR: [
    {
      id: "fr-pub-enfants",
      title: "La publicité et les enfants",
      titlePt: "A publicidade e as crianças",
      questions: [
        {
          prompt:
            "Pensez-vous que la publicité n'a que des effets négatifs sur les enfants ? Donnez votre avis avec un exemple.",
          translationEn:
            "Do you think advertising only has negative effects on children? Share your view with an example.",
          translationPt:
            "Você acha que a publicidade só tem efeitos negativos sobre as crianças? Dê sua opinião com um exemplo.",
        },
        {
          prompt:
            "Faudrait-il interdire la publicité dans les programmes pour enfants, ou plutôt apprendre aux jeunes à avoir un esprit critique ?",
          translationEn:
            "Should ads in children's programs be banned, or should kids be taught critical thinking instead?",
          translationPt:
            "Deveríamos proibir anúncios em programas infantis ou ensinar as crianças a ter senso crítico?",
        },
        {
          prompt:
            "Quel rôle concret les parents devraient-ils jouer face aux réseaux sociaux et aux influenceurs ?",
          translationEn:
            "What concrete role should parents play when it comes to social media and influencers?",
          translationPt:
            "Qual papel concreto os pais deveriam ter diante das redes sociais e dos influenciadores?",
        },
      ],
      usefulWords: [
        { term: "je tiens à souligner", meaning: "I want to emphasize", meaningPt: "faço questão de destacar" },
        { term: "en revanche", meaning: "on the other hand", meaningPt: "por outro lado" },
        { term: "en effet", meaning: "indeed, in fact", meaningPt: "de fato" },
        { term: "pourtant", meaning: "however, yet", meaningPt: "porém" },
      ],
    },
    {
      id: "fr-teletravail",
      title: "Le télétravail au quotidien",
      titlePt: "O trabalho remoto no dia a dia",
      questions: [
        {
          prompt:
            "Quels sont, selon vous, les principaux avantages et les limites du télétravail au quotidien ?",
          translationEn:
            "In your view, what are the main advantages and limits of remote work day to day?",
          translationPt:
            "Na sua opinião, quais são as principais vantagens e limites do trabalho remoto no dia a dia?",
        },
        {
          prompt:
            "Et pour les jeunes qui débutent leur carrière, le travail à distance n'est-il pas plus difficile pour apprendre ?",
          translationEn:
            "And for people starting their career, isn't remote work harder for learning?",
          translationPt:
            "E para quem está começando a carreira, o trabalho à distância não dificulta aprender?",
        },
        {
          prompt:
            "Si vous pouviez choisir librement votre rythme de travail, opteriez-vous pour le présentiel, le 100 % à distance ou l'hybride ?",
          translationEn:
            "If you could choose your schedule freely, would you pick in-office, fully remote, or hybrid?",
          translationPt:
            "Se pudesse escolher livremente seu ritmo, você escolheria presencial, 100% remoto ou híbrido?",
        },
      ],
      usefulWords: [
        { term: "d'un côté ... de l'autre", meaning: "on one hand ... on the other", meaningPt: "por um lado ... por outro" },
        { term: "prendre du recul", meaning: "to step back", meaningPt: "dar um passo atrás" },
        { term: "à mon avis", meaning: "in my opinion", meaningPt: "na minha opinião" },
        { term: "il faut que", meaning: "it is necessary that", meaningPt: "é preciso que" },
      ],
    },
    {
      id: "fr-ecrans-reseaux",
      title: "Les écrans et l'attention",
      titlePt: "As telas e a nossa atenção",
      questions: [
        {
          prompt:
            "Comment les smartphones et les vidéos courtes changent-ils notre façon de nous concentrer ou de nous reposer ?",
          translationEn:
            "How do smartphones and short videos change how we focus or unwind?",
          translationPt:
            "Como os smartphones e vídeos curtos mudam o jeito que a gente se concentra ou descansa?",
        },
        {
          prompt:
            "Pensez-vous qu'une pause numérique de quelques jours fonctionne vraiment, ou vaut-il mieux changer ses petites habitudes ?",
          translationEn:
            "Do you think a multi-day digital detox really works, or is it better to tweak small daily habits?",
          translationPt:
            "Você acha que uma pausa digital de alguns dias funciona mesmo, ou é melhor mudar pequenos hábitos?",
        },
        {
          prompt:
            "Quelle règle simple utilisez-vous, ou aimeriez-vous adopter, pour mieux décrocher le soir ?",
          translationEn:
            "What simple rule do you use, or want to adopt, to unplug better in the evening?",
          translationPt:
            "Qual regra simples você usa, ou gostaria de adotar, para desconectar melhor à noite?",
        },
      ],
      usefulWords: [
        { term: "avoir tendance à", meaning: "to tend to", meaningPt: "ter tendência a" },
        { term: "se déconnecter", meaning: "to unplug", meaningPt: "desconectar-se" },
        { term: "malgré tout", meaning: "despite everything", meaningPt: "apesar de tudo" },
      ],
    },
    {
      id: "fr-voyager-seul",
      title: "Voyager seul ou en groupe",
      titlePt: "Viajar sozinho ou em grupo",
      questions: [
        {
          prompt:
            "Préférez-vous voyager seul ou accompagné ? Comparez les deux expériences avec des exemples.",
          translationEn:
            "Do you prefer traveling solo or with others? Compare both experiences with examples.",
          translationPt:
            "Você prefere viajar sozinho ou acompanhado? Compare as duas experiências com exemplos.",
        },
        {
          prompt:
            "Quand on voyage en groupe, comment éviter les tensions quand tout le monde n'a pas le même rythme ?",
          translationEn:
            "When traveling in a group, how do you avoid friction when people have different paces?",
          translationPt:
            "Ao viajar em grupo, como evitar conflitos quando nem todo mundo tem o mesmo ritmo?",
        },
        {
          prompt:
            "Quelle destination aimeriez-vous découvrir prochainement, et comment organiseriez-vous ce voyage ?",
          translationEn:
            "Which destination would you love to explore next, and how would you plan that trip?",
          translationPt:
            "Qual destino você gostaria de conhecer em breve, e como organizaria essa viagem?",
        },
      ],
      usefulWords: [
        { term: "à son propre rythme", meaning: "at one's own pace", meaningPt: "no próprio ritmo" },
        { term: "faire des compromis", meaning: "to compromise", meaningPt: "fazer concessões" },
        { term: "tandis que", meaning: "whereas", meaningPt: "enquanto que" },
      ],
    },
    {
      id: "fr-ville-nature",
      title: "Vivre en grande ville ou près de la nature",
      titlePt: "Morar em cidade grande ou perto da natureza",
      questions: [
        {
          prompt:
            "Qu'est-ce qui attire les gens vers les grandes villes, et qu'est-ce qui leur donne parfois envie d'en partir ?",
          translationEn:
            "What draws people to big cities, and what sometimes makes them want to leave?",
          translationPt:
            "O que atrai as pessoas para as cidades grandes, e o que às vezes dá vontade de sair delas?",
        },
        {
          prompt:
            "Beaucoup disent que la vie à la campagne peut vite sembler isolée. Êtes-vous d'accord ?",
          translationEn:
            "Many say countryside life can quickly feel isolating. Do you agree?",
          translationPt:
            "Muitos dizem que a vida no interior pode parecer isolada rápido. Você concorda?",
        },
        {
          prompt:
            "À quoi ressemblerait votre équilibre idéal entre vie urbaine et nature ?",
          translationEn:
            "What would your ideal balance between city life and nature look like?",
          translationPt:
            "Como seria o seu equilíbrio ideal entre vida urbana e natureza?",
        },
      ],
      usefulWords: [
        { term: "la qualité de vie", meaning: "quality of life", meaningPt: "qualidade de vida" },
        { term: "être entouré de", meaning: "to be surrounded by", meaningPt: "estar cercado de" },
        { term: "au bout du compte", meaning: "in the end", meaningPt: "no fim das contas" },
      ],
    },
    {
      id: "fr-ia-travail",
      title: "L'intelligence artificielle dans nos métiers",
      titlePt: "A inteligência artificial no trabalho",
      questions: [
        {
          prompt:
            "Comment l'intelligence artificielle transforme-t-elle concrètement le travail aujourd'hui ? Donnez un exemple positif et une limite.",
          translationEn:
            "How is AI concretely changing work today? Give one positive example and one limitation.",
          translationPt:
            "Como a inteligência artificial está mudando o trabalho na prática hoje? Dê um exemplo positivo e um limite.",
        },
        {
          prompt:
            "Certains craignent que ces outils réduisent notre esprit critique ou notre créativité. Partagez-vous cette inquiétude ?",
          translationEn:
            "Some worry these tools may reduce critical thinking or creativity. Do you share that concern?",
          translationPt:
            "Alguns temem que essas ferramentas reduzam nosso senso crítico ou criatividade. Você concorda?",
        },
        {
          prompt:
            "Quelles compétences resteront selon vous irremplaçables dans les prochaines années ?",
          translationEn:
            "Which skills do you think will remain irreplaceable in the coming years?",
          translationPt:
            "Quais habilidades você acha que continuarão insubstituíveis nos próximos anos?",
        },
      ],
      usefulWords: [
        { term: "gagner du temps", meaning: "to save time", meaningPt: "ganhar tempo" },
        { term: "rester vigilant", meaning: "to stay careful", meaningPt: "continuar atento" },
        { term: "d'autant plus que", meaning: "especially since", meaningPt: "ainda mais porque" },
      ],
    },
    {
      id: "fr-livres-videos",
      title: "Apprendre avec des livres ou des vidéos",
      titlePt: "Aprender com livros ou com vídeos",
      questions: [
        {
          prompt:
            "Pour apprendre quelque chose de nouveau, préférez-vous lire des livres ou regarder des vidéos et écouter des podcasts ?",
          translationEn:
            "To learn something new, do you prefer reading books or watching videos and listening to podcasts?",
          translationPt:
            "Para aprender algo novo, você prefere ler livros ou assistir a vídeos e ouvir podcasts?",
        },
        {
          prompt:
            "Avec les vidéos, on a parfois l'impression de tout comprendre, mais on oublie vite. Comment faites-vous pour vraiment retenir ?",
          translationEn:
            "With videos, it can feel easy to understand yet easy to forget. How do you make things stick?",
          translationPt:
            "Com vídeos, às vezes parece que entendemos tudo, mas esquecemos rápido. Como você faz para fixar de verdade?",
        },
        {
          prompt:
            "Comment combinez-vous lecture et vidéo dans votre propre routine d'apprentissage ?",
          translationEn:
            "How do you combine reading and video in your own learning routine?",
          translationPt:
            "Como você combina leitura e vídeo na sua própria rotina de estudos?",
        },
      ],
      usefulWords: [
        { term: "retenir", meaning: "to retain, remember", meaningPt: "reter, memorizar" },
        { term: "se compléter", meaning: "to complement each other", meaningPt: "complementar-se" },
        { term: "selon le moment", meaning: "depending on the moment", meaningPt: "conforme o momento" },
      ],
    },
    {
      id: "fr-commerces-ligne",
      title: "Achats en ligne ou petits commerces de quartier",
      titlePt: "Compras online ou comércios de bairro",
      questions: [
        {
          prompt:
            "Pourquoi les achats en ligne sont-ils devenus si populaires, et que perd un quartier quand ses petits commerces ferment ?",
          translationEn:
            "Why has online shopping become so popular, and what does a neighborhood lose when small shops close?",
          translationPt:
            "Por que compras online ficaram tão populares, e o que um bairro perde quando as lojinhas fecham?",
        },
        {
          prompt:
            "Les petits commerces sont souvent un peu plus chers. Est-ce réaliste de demander aux consommateurs de les privilégier ?",
          translationEn:
            "Small shops are often slightly pricier. Is it realistic to ask shoppers to prioritize them?",
          translationPt:
            "Os comércios pequenos costumam ser um pouco mais caros. É realista esperar que as pessoas priorizem esses lugares?",
        },
        {
          prompt:
            "Dans votre quotidien, qu'est-ce que vous préférez acheter en personne plutôt qu'en ligne ?",
          translationEn:
            "In your daily life, what do you still prefer buying in person rather than online?",
          translationPt:
            "No seu dia a dia, o que você prefere comprar pessoalmente em vez de online?",
        },
      ],
      usefulWords: [
        { term: "le commerce de proximité", meaning: "local neighborhood shop", meaningPt: "comércio de bairro" },
        { term: "pratique", meaning: "convenient", meaningPt: "prático" },
        { term: "cependant", meaning: "however", meaningPt: "no entanto" },
      ],
    },
    {
      id: "fr-langues-culture",
      title: "Pourquoi apprendre une langue étrangère aujourd'hui",
      titlePt: "Por que aprender um idioma estrangeiro hoje",
      questions: [
        {
          prompt:
            "Avec les traducteurs instantanés, certains pensent qu'apprendre une langue étrangère devient inutile. Que leur répondez-vous ?",
          translationEn:
            "With instant translators, some say learning a foreign language is becoming unnecessary. How do you respond?",
          translationPt:
            "Com tradutores instantâneos, alguns dizem que aprender idiomas está ficando inútil. O que você responde?",
        },
        {
          prompt:
            "Qu'est-ce qu'une langue vous apporte sur le plan culturel qu'une traduction ne peut pas remplacer ?",
          translationEn:
            "What does a language give you culturally that a translation cannot replace?",
          translationPt:
            "O que um idioma traz culturalmente que nenhuma tradução substitui?",
        },
        {
          prompt:
            "Racontez un petit moment où comprendre ou parler une autre langue vous a fait particulièrement plaisir.",
          translationEn:
            "Share a small moment when understanding or speaking another language felt especially rewarding.",
          translationPt:
            "Conte um pequeno momento em que entender ou falar outro idioma deu uma satisfação especial.",
        },
      ],
      usefulWords: [
        { term: "au-delà de", meaning: "beyond", meaningPt: "além de" },
        { term: "saisir les nuances", meaning: "to catch nuances", meaningPt: "captar as nuances" },
        { term: "valoir la peine", meaning: "to be worth the effort", meaningPt: "valer a pena" },
      ],
    },
    {
      id: "fr-journal-semaine",
      title: "Mon journal vocal de la semaine",
      titlePt: "Meu diário de voz da semana",
      questions: [
        {
          prompt:
            "Racontez un moment marquant ou un petit détail agréable de votre semaine.",
          translationEn:
            "Share one highlight or pleasant small moment from your week.",
          translationPt:
            "Conte um momento marcante ou um pequeno detalhe bom da sua semana.",
        },
        {
          prompt:
            "Avez-vous lu, regardé ou appris quelque chose d'intéressant récemment ? Qu'est-ce qui vous a plu ?",
          translationEn:
            "Did you read, watch, or learn anything interesting recently? What stood out?",
          translationPt:
            "Você leu, assistiu ou aprendeu algo interessante recentemente? O que chamou atenção?",
        },
        {
          prompt:
            "Qu'avez-vous hâte de faire ou d'améliorer la semaine prochaine ?",
          translationEn:
            "What are you looking forward to doing or improving next week?",
          translationPt:
            "O que você está com vontade de fazer ou melhorar na semana que vem?",
        },
      ],
      usefulWords: [
        { term: "récemment", meaning: "recently", meaningPt: "recentemente" },
        { term: "du coup", meaning: "so, as a result", meaningPt: "então, por isso" },
        { term: "ce qui m'a marqué", meaning: "what stood out to me", meaningPt: "o que me marcou" },
      ],
    },
  ],
  JP: [
    {
      id: "jp-weekly-diary",
      title: "今週[こんしゅう]のボイス日記[にっき]",
      titlePt: "Diário de voz da semana",
      questions: [
        {
          prompt: "今週[こんしゅう]あったことで、一番[いちばん]印象[いんしょう]に残[のこ]っていることを話[はな]してください。",
          translationEn: "Tell me about the most memorable thing that happened this week.",
          translationPt: "Conte o que mais marcou a sua semana.",
        },
        {
          prompt: "そのとき、どんな気持[きも]ちでしたか。どうしてそう思[おも]いましたか。",
          translationEn: "How did you feel at that moment, and why?",
          translationPt: "Como você se sentiu naquele momento, e por quê?",
        },
        {
          prompt: "今度[こんど]の週末[しゅうまつ]や来週[らいしゅう]は、何[なに]をする予定[よてい]ですか。",
          translationEn: "What are your plans for this weekend or next week?",
          translationPt: "O que você planeja fazer neste fim de semana ou na semana que vem?",
        },
      ],
      usefulWords: [
        { term: "最近[さいきん]", meaning: "recently", meaningPt: "recentemente" },
        { term: "それで", meaning: "so, because of that", meaningPt: "então, por isso" },
        { term: "〜と思[おも]います", meaning: "I think that...", meaningPt: "eu acho que..." },
      ],
    },
    {
      id: "jp-work-rest",
      title: "理想[りそう]の休日[きゅうじつ]の過[す]ごし方[かた]",
      titlePt: "Como passar um dia de folga ideal",
      questions: [
        {
          prompt: "休[やす]みの日[ひ]は、家[いえ]でのんびりするのと出[で]かけるのと、どちらが好[す]きですか。理由[りゆう]も教[おし]えてください。",
          translationEn: "On days off, do you prefer relaxing at home or going out? Explain why.",
          translationPt: "Nos dias de folga, você prefere relaxar em casa ou sair? Conte o porquê.",
        },
        {
          prompt: "忙[いそが]しすぎて休[やす]めないとき、どうやって気分転換[きぶんてんかん]をしていますか。",
          translationEn: "When you are too busy to rest properly, how do you refresh your mood?",
          translationPt: "Quando a rotina está corrida demais, como você faz para recarregar as energias?",
        },
        {
          prompt: "もし明日[あした]が自由[じゆう]な休日[きゅうじつ]なら、朝[あさ]から夜[よる]までどう過[す]ごしたいですか。",
          translationEn: "If tomorrow were a completely free day off, how would you spend it from morning to night?",
          translationPt: "Se amanhã fosse um dia totalmente livre, como você passaria da manhã à noite?",
        },
      ],
      usefulWords: [
        { term: "たとえば", meaning: "for example", meaningPt: "por exemplo" },
        { term: "〜ほうが好[す]き", meaning: "prefer doing...", meaningPt: "prefiro..." },
        { term: "リラックスする", meaning: "to relax", meaningPt: "relaxar" },
      ],
    },
    {
      id: "jp-morning-night",
      title: "朝型[あさがた]と夜型[よるがた]",
      titlePt: "Pessoa diurna ou noturna",
      questions: [
        {
          prompt: "あなたは朝型[あさがた]ですか、夜型[よるがた]ですか。一番[いちばん]集中[しゅうちゅう]できる時間帯[じかんたい]について話[はな]してください。",
          translationEn: "Are you a morning person or a night owl? Talk about when you focus best.",
          translationPt: "Você é mais diurno ou noturno? Fale sobre o horário em que concentra melhor.",
        },
        {
          prompt: "朝[あさ]や夜[よる]のルーティンで、毎日[まいにち]欠[か]かさずやっていることはありますか。",
          translationEn: "Is there anything in your morning or evening routine you do every single day?",
          translationPt: "Existe algo na sua rotina da manhã ou da noite que você faz todos os dias?",
        },
        {
          prompt: "これから変[か]えてみたい生活習慣[せいかつしゅうかん]はありますか。",
          translationEn: "Is there a daily habit you would like to change going forward?",
          translationPt: "Existe algum hábito diário que você gostaria de mudar daqui para frente?",
        },
      ],
      usefulWords: [
        { term: "習慣[しゅうかん]", meaning: "habit", meaningPt: "hábito" },
        { term: "集中[しゅうちゅう]できる", meaning: "can focus", meaningPt: "consigo focar" },
        { term: "なるべく", meaning: "as much as possible", meaningPt: "o máximo possível" },
      ],
    },
    {
      id: "jp-solo-travel",
      title: "一人旅[ひとりたび]とグループ旅行[りょこう]",
      titlePt: "Viajar sozinho ou em grupo",
      questions: [
        {
          prompt: "一人旅[ひとりたび]と友達[ともだち]や家族[かぞく]との旅行[りょこう]、それぞれの良[よ]さは何[なん]だと思[おも]いますか。",
          translationEn: "What do you think are the strengths of solo travel versus traveling with friends or family?",
          translationPt: "Quais você acha que são os pontos fortes de viajar sozinho versus com amigos ou família?",
        },
        {
          prompt: "今[いま]、日本[にほん]や海外[かいがい]で行[い]ってみたい場所[ばしょ]はどこですか。そこで何[なに]をしてみたいですか。",
          translationEn: "Where in Japan or abroad would you like to visit right now, and what would you do there?",
          translationPt: "Que lugar no Japão ou fora você quer visitar agora, e o que gostaria de fazer lá?",
        },
        {
          prompt: "旅行[りょこう]のとき、食[た]べ物[もの]・景色[けしき]・文化[ぶんか]の中[なか]でどれを一番[いちばん]楽[たの]しみにしていますか。",
          translationEn: "When you travel, what do you look forward to most: food, scenery, or culture?",
          translationPt: "Quando você viaja, o que mais anima você: comida, paisagem ou cultura?",
        },
      ],
      usefulWords: [
        { term: "自由[じゆう]に", meaning: "freely", meaningPt: "livremente" },
        { term: "〜てみたい", meaning: "want to try doing", meaningPt: "quero experimentar" },
        { term: "思[おも]い出[で]", meaning: "memory", meaningPt: "lembrança" },
      ],
    },
    {
      id: "jp-smartphone-habits",
      title: "スマホとの付[つ]き合[あ]い方[かた]",
      titlePt: "Como lidar com o celular",
      questions: [
        {
          prompt: "毎日[まいにち]、スマホをどんな目的[もくてき]で一番[いちばん]よく使[つか]っていますか。",
          translationEn: "What do you use your smartphone for the most each day?",
          translationPt: "Para que você mais usa o celular todos os dias?",
        },
        {
          prompt: "スマホを見[み]すぎて困[こま]ったことや、気[き]になっていることはありますか。",
          translationEn: "Has checking your phone too often ever bothered you or caused a downside?",
          translationPt: "Olhar o celular demais já atrapalhou você ou trouxe algum incômodo?",
        },
        {
          prompt: "スマホと上手[じょうず]に付[つ]き合[あ]うために、どんな工夫[くふう]をしていますか。",
          translationEn: "What simple habit or trick helps you keep a healthy relationship with your phone?",
          translationPt: "Que hábito simples ajuda você a manter um equilíbrio saudável com o celular?",
        },
      ],
      usefulWords: [
        { term: "便利[べんり]だけど", meaning: "convenient, but...", meaningPt: "prático, mas..." },
        { term: "つい〜てしまう", meaning: "end up doing without meaning to", meaningPt: "acabo fazendo sem querer" },
        { term: "気[き]をつける", meaning: "to be careful", meaningPt: "tomar cuidado" },
      ],
    },
    {
      id: "jp-food-cooking",
      title: "自炊[じすい]と外食[がいしょく]",
      titlePt: "Cozinhar em casa ou comer fora",
      questions: [
        {
          prompt: "普段[ふだん]、家[いえ]で料理[りょうり]を作[つく]るのと外食[がいしょく]するのと、どちらが多[おお]いですか。",
          translationEn: "Usually, do you cook at home or eat out more often?",
          translationPt: "No dia a dia, você cozinha mais em casa ou come fora?",
        },
        {
          prompt: "よく作[つく]る料理[りょうり]、または好[す]きな料理[りょうり]を一つ紹介[しょうかい]してください。",
          translationEn: "Tell me about one dish you often make or love eating.",
          translationPt: "Apresente um prato que você costuma fazer ou gosta muito de comer.",
        },
        {
          prompt: "平日[へいじつ]と週末[しゅうまつ]で、食事[しょくじ]の習慣[しゅうかん]はどう変[か]わりますか。",
          translationEn: "How do your eating habits differ between busy weekdays and weekends?",
          translationPt: "Como seus hábitos de alimentação mudam entre dias de semana e fins de semana?",
        },
      ],
      usefulWords: [
        { term: "時間[じかん]がないとき", meaning: "when there is no time", meaningPt: "quando falta tempo" },
        { term: "健康[けんこう]のために", meaning: "for one's health", meaningPt: "pela saúde" },
        { term: "たまには", meaning: "once in a while", meaningPt: "de vez em quando" },
      ],
    },
    {
      id: "jp-learning-languages",
      title: "外国語[がいこくご]を勉強[べんきょう]する楽[たの]しさ",
      titlePt: "O prazer de estudar idiomas",
      questions: [
        {
          prompt: "外国語[がいこくご]を勉強[べんきょう]しようと思[おも]ったきっかけや、続[つづ]けている理由[りゆう]を教[おし]えてください。",
          translationEn: "What got you started learning foreign languages, and what keeps you going?",
          translationPt: "O que motivou você a estudar idiomas e o que faz você continuar?",
        },
        {
          prompt: "勉強[べんきょう]していて一番[いちばん]難[むずか]しいことと、一番[いちばん]うれしかったことは何[なん]ですか。",
          translationEn: "What feels hardest about studying, and what has felt most rewarding?",
          translationPt: "O que parece mais difícil estudando e o que deu mais alegria?",
        },
        {
          prompt: "これから、その言葉[ことば]を使[つか]ってどんなことができるようになりたいですか。",
          translationEn: "What do you want to become able to do using that language?",
          translationPt: "O que você quer conseguir fazer usando esse idioma?",
        },
      ],
      usefulWords: [
        { term: "続[つづ]ける", meaning: "to keep going", meaningPt: "continuar" },
        { term: "難[むずか]しいけれど", meaning: "difficult, yet...", meaningPt: "difícil, porém..." },
        { term: "〜ようになりたい", meaning: "want to become able to", meaningPt: "quero conseguir" },
      ],
    },
    {
      id: "jp-recent-watch-read",
      title: "最近[さいきん]見[み]た動画[どうが]や本[ほん]",
      titlePt: "Um vídeo ou livro recente",
      questions: [
        {
          prompt: "最近[さいきん]見[み]た動画[どうが]や読[よ]んだ本[ほん]について、どんな内容[ないよう]だったか教[おし]えてください。",
          translationEn: "Tell me about a video you watched or a book/story you read recently.",
          translationPt: "Conte sobre um vídeo que você assistiu ou um livro/texto que leu recentemente.",
        },
        {
          prompt: "その中で、とくに面白[おもしろ]かったり印象[いんしょう]に残[のこ]ったりした場面[ばめん]はどこですか。",
          translationEn: "Which part stood out as especially interesting or memorable?",
          translationPt: "Qual parte chamou mais atenção ou ficou mais marcada?",
        },
        {
          prompt: "友達[ともだち]にもおすすめしたいですか。どうしてそう思[おも]いますか。",
          translationEn: "Would you recommend it to a friend, and why?",
          translationPt: "Você recomendaria para um amigo? Por quê?",
        },
      ],
      usefulWords: [
        { term: "印象[いんしょう]に残[のこ]る", meaning: "leave an impression", meaningPt: "marcar, ficar na memória" },
        { term: "おすすめ", meaning: "recommendation", meaningPt: "recomendação" },
        { term: "とくに", meaning: "especially", meaningPt: "especialmente" },
      ],
    },
  ],
};
