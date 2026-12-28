import type { StudyItemPtOverlay } from "../types";

/**
 * PT-BR overlays for all 14 French ↔ Brazilian Portuguese gender-flip Cloze
 * cards AND all 56 rotating variants (clozeVariants aligned 1:1 with
 * FR_GENDER_TRAP_VARIANTS), so PT-BR learners get full rotation and native
 * explanations on every single review.
 */
export const PT_DEFI_GENDER_TRAP_OVERLAYS: Record<string, StudyItemPtOverlay> = {
  "defi11-gender-age-masc": {
    cue: "Escolha o artigo certo para voyage (atenção: gênero oposto ao português “a viagem”)",
    explanation:
      "Un voyage é masculino em francês (diferente de “uma viagem” em português). Quase todos os substantivos franceses em -age são masculinos: le voyage, le message, le paysage, le garage, le courage.",
    askHint:
      "Regra de ouro: palavras femininas em -agem no português quase sempre viram -age masculinas em francês (só seis exceções femininas comuns: la page, la plage, l’image, la cage, la nage, la rage).",
    clozeVariants: [
      {
        cue: "Escolha o artigo certo para message (gênero oposto a “uma mensagem”)",
        explanation:
          "Un message é masculino em francês (diferente de “uma mensagem” em português), seguindo o padrão masculino de -age.",
      },
      {
        cue: "Escolha o artigo certo para paysage (gênero oposto a “uma paisagem”)",
        explanation:
          "Un paysage é masculino em francês (diferente de “uma paisagem” em português).",
      },
      {
        cue: "Escolha o artigo definido certo para garage (gênero oposto a “a garagem”)",
        explanation:
          "Le garage é masculino em francês (diferente de “a garagem” em português).",
      },
      {
        cue: "Escolha o artigo certo para tatouage (gênero oposto a “uma tatuagem”)",
        explanation:
          "Un tatouage é masculino em francês (diferente de “uma tatuagem” em português).",
      },
    ],
  },

  "defi13-gender-eur-fem": {
    cue: "Complete com artigo + gros concordando com erreur (gênero oposto a “um erro”)",
    explanation:
      "Une erreur é feminino em francês (diferente de “um erro” em português), e l’ esconde o gênero! Substantivos abstratos em -eur (la chaleur, l’odeur, la valeur, la peur, l’erreur) são femininos.",
    askHint:
      "Substantivos abstratos em -eur quase sempre são femininos em francês (ao contrário de -or masculino em português), exceto le bonheur, le malheur e le cœur.",
    clozeVariants: [
      {
        cue: "Escolha o artigo definido certo para chaleur (gênero oposto a “o calor”)",
        explanation:
          "La chaleur é feminino em francês (diferente de “o calor” em português). Substantivos abstratos em -eur são femininos.",
      },
      {
        cue: "Complete com artigo + bon concordando com odeur (gênero oposto a “um cheiro / odor”)",
        explanation:
          "Une odeur é feminino em francês (diferente de “um cheiro / um odor” em português), e l’odeur esconde o gênero.",
      },
      {
        cue: "Complete com artigo + grand concordando com valeur (gênero oposto a “um valor”)",
        explanation:
          "Une valeur é feminino em francês (diferente de “um valor” em português).",
      },
      {
        cue: "Complete com artigo + grand concordando com peur (gênero oposto a “um medo”)",
        explanation:
          "Une peur é feminino em francês (diferente de “um medo” em português): avoir une grande peur, sans aucune peur.",
      },
    ],
  },

  "defi14-gender-home-everyday": {
    cue: "Escolha o artigo certo para lit (gênero oposto a “uma cama”)",
    explanation:
      "Un lit é masculino em francês (diferente de “uma cama” em português). Objetos e cômodos da casa costumam inverter o gênero entre francês e português (un lit vs. une chambre).",
    askHint:
      "Inversões clássicas em casa: un lit (a cama), une chambre (o quarto), un fauteuil (a poltrona), une horloge (o relógio de parede), un couteau (a faca).",
    clozeVariants: [
      {
        cue: "Escolha o artigo certo para chambre (gênero oposto a “um quarto”)",
        explanation:
          "Une chambre é feminino em francês (diferente de “um quarto” em português).",
      },
      {
        cue: "Escolha o artigo certo para fauteuil (gênero oposto a “uma poltrona”)",
        explanation:
          "Un fauteuil é masculino em francês (diferente de “uma poltrona” em português).",
      },
      {
        cue: "Escolha o artigo certo para horloge (gênero oposto a “um relógio de parede”)",
        explanation:
          "Une horloge é feminino em francês (diferente de “um relógio” em português), e o h mudo faz l’horloge esconder o gênero.",
      },
      {
        cue: "Escolha o artigo certo para couteau (gênero oposto a “uma faca”)",
        explanation:
          "Un couteau é masculino em francês (diferente de “uma faca” em português); substantivos em -eau quase sempre são masculinos (exceto l’eau e la peau).",
      },
    ],
  },

  "defi16-gender-nature-cognates": {
    cue: "Escolha o artigo definido certo para mer (gênero oposto a “o mar”)",
    explanation:
      "La mer é feminino em francês (diferente de “o mar” em português), por isso “à beira-mar” é au bord de la mer (nunca *du mer).",
    askHint:
      "Cognatos da natureza que invertem o gênero: la mer (o mar), un pont (a ponte), un arbre (a árvore), une planète (o planeta), le printemps (a primavera).",
    clozeVariants: [
      {
        cue: "Escolha o artigo certo para pont (gênero oposto a “uma ponte”)",
        explanation:
          "Un pont é masculino em francês (diferente de “uma ponte” em português).",
      },
      {
        cue: "Complete com artigo + grand concordando com arbre (gênero oposto a “uma árvore”)",
        explanation:
          "Un arbre é masculino em francês (diferente de “uma árvore” em português), mesmo com l’arbre escondendo o gênero.",
      },
      {
        cue: "Escolha o artigo certo para planète (gênero oposto a “um planeta”)",
        explanation:
          "Une planète é feminino em francês (diferente de “um planeta” em português).",
      },
      {
        cue: "Escolha o artigo definido certo para printemps (gênero oposto a “a primavera”)",
        explanation:
          "Le printemps é masculino em francês (diferente de “a primavera” em português), por isso dizemos au printemps.",
      },
    ],
  },

  "defi17-gender-demonstratives": {
    cue: "Escolha o demonstrativo (ce / cet / cette) para voiture (gênero oposto a “esse carro”)",
    explanation:
      "Une voiture é feminino em francês (diferente de “um carro” em português), então o demonstrativo é cette voiture.",
    askHint:
      "Demonstrativos entregam o gênero na hora: ce + masc. consoante, cet + masc. vogal/h mudo (cet arbre), cette + qualquer feminino (cette voiture, cette adresse).",
    clozeVariants: [
      {
        cue: "Escolha o demonstrativo (ce / cet / cette) para adresse (gênero oposto a “esse endereço”)",
        explanation:
          "Une adresse é feminino em francês (diferente de “um endereço” em português), então use cette adresse (nunca *cet adresse).",
      },
      {
        cue: "Escolha o demonstrativo (ce / cet / cette) para arbre (gênero oposto a “essa árvore”)",
        explanation:
          "Un arbre é masculino em francês (diferente de “uma árvore” em português) e começa com vogal, então ce vira cet arbre.",
      },
      {
        cue: "Escolha o demonstrativo (ce / cet / cette) para chaussure (gênero oposto a “esse sapato”)",
        explanation:
          "Une chaussure é feminino em francês (diferente de “um sapato” em português), então use cette chaussure.",
      },
      {
        cue: "Escolha o demonstrativo (ce / cet / cette) para vélo (gênero oposto a “essa bicicleta”)",
        explanation:
          "Un vélo é masculino em francês (diferente de “uma bicicleta” em português), então use ce vélo.",
      },
    ],
  },

  "defi18-gender-food-partitives": {
    cue: "Escolha o partitivo (du / de la) para beurre (gênero oposto a “a manteiga”)",
    explanation:
      "Le beurre é masculino em francês (diferente de “a manteiga” em português), então o artigo partitivo é du beurre.",
    askHint:
      "Comidas que invertem gênero: le beurre / du beurre (a manteiga), une glace (o sorvete), une tomate (o tomate), une fraise (o morango), un fruit (a fruta).",
    clozeVariants: [
      {
        cue: "Escolha o artigo certo para glace (gênero oposto a “um sorvete”)",
        explanation:
          "Une glace é feminino em francês (diferente de “um sorvete” em português).",
      },
      {
        cue: "Escolha o artigo certo para tomate (gênero oposto a “um tomate”)",
        explanation:
          "Une tomate é feminino em francês (diferente de “um tomate” em português).",
      },
      {
        cue: "Escolha o artigo certo para fraise (gênero oposto a “um morango”)",
        explanation:
          "Une fraise é feminino em francês (diferente de “um morango” em português).",
      },
      {
        cue: "Escolha o artigo certo para fruit (gênero oposto a “uma fruta”)",
        explanation:
          "Un fruit é masculino em francês (diferente de “uma fruta” em português).",
      },
    ],
  },

  "defi21-gender-celui-celle": {
    cue: "Escolha o pronome demonstrativo (celui / celle) retomando méthode (gênero oposto a “o método”)",
    explanation:
      "La méthode é feminino em francês (diferente de “o método” em português). Mesmo com o plural “ces deux méthodes” escondendo o gênero, o singular precisa ser celle.",
    askHint:
      "Determinantes no plural (ces, les, des) escondem o gênero — atenção redobrada ao retomar no singular com celui (masc.) vs. celle (fem.).",
    clozeVariants: [
      {
        cue: "Escolha celui ou celle retomando magazines (gênero oposto a “a revista”)",
        explanation:
          "Un magazine é masculino em francês (diferente de “uma revista” em português), então “a do mês passado” fica celui du mois dernier.",
      },
      {
        cue: "Escolha celui ou celle retomando vidéos (gênero oposto a “o vídeo”)",
        explanation:
          "Une vidéo é feminino em francês (diferente de “um vídeo” em português), então use celle sur Lisbonne.",
      },
      {
        cue: "Escolha celui ou celle retomando ponts (gênero oposto a “a ponte”)",
        explanation:
          "Un pont é masculino em francês (diferente de “uma ponte” em português), então use celui du centre-ville.",
      },
      {
        cue: "Escolha celui ou celle retomando banques (gênero oposto a “o banco”)",
        explanation:
          "Une banque é feminino em francês (diferente de “um banco” em português), então use celle qui n’a pas de frais.",
      },
    ],
  },

  "defi22-gender-body-quel": {
    cue: "Escolha o interrogativo (quel / quelle) para dent (gênero oposto a “o dente”)",
    explanation:
      "La dent é feminino em francês (diferente de “o dente” em português), por isso se pergunta quelle dent (e se diz une dent cassée).",
    askHint:
      "Partes do corpo que invertem gênero: la dent (o dente), l’épaule f. (o ombro), un ongle m. (a unha), la cheville (o tornozelo), la lèvre (o lábio).",
    clozeVariants: [
      {
        cue: "Escolha o interrogativo (quel / quelle) para épaule (gênero oposto a “o ombro”)",
        explanation:
          "Une épaule é feminino em francês (diferente de “o ombro” em português), mesmo com l’épaule escondendo o gênero.",
      },
      {
        cue: "Escolha o artigo certo para ongle (gênero oposto a “uma unha”)",
        explanation:
          "Un ongle é masculino em francês (diferente de “uma unha” em português).",
      },
      {
        cue: "Escolha o artigo definido certo para cheville (gênero oposto a “o tornozelo”)",
        explanation:
          "La cheville é feminino em francês (diferente de “o tornozelo” em português).",
      },
      {
        cue: "Escolha o artigo definido certo para lèvre (gênero oposto a “o lábio”)",
        explanation:
          "La lèvre é feminino em francês (diferente de “o lábio” em português).",
      },
    ],
  },

  "defi23-gender-lequel-laquelle": {
    cue: "Escolha lequel ou laquelle retomando deux méthodes (gênero oposto a “o método”)",
    explanation:
      "La méthode é feminino em francês (diferente de “o método” em português), então “qual?” é laquelle.",
    askHint:
      "Faça lequel (masc.) / laquelle (fem.) concordar com o gênero em francês, não com o equivalente em português.",
    clozeVariants: [
      {
        cue: "Escolha lequel ou laquelle retomando desserts (gênero oposto a “a sobremesa”)",
        explanation:
          "Un dessert é masculino em francês (diferente de “uma sobremesa” em português), então “qual?” é lequel.",
      },
      {
        cue: "Escolha lequel ou laquelle retomando glaces (gênero oposto a “o sorvete”)",
        explanation:
          "Une glace é feminino em francês (diferente de “um sorvete” em português), então use laquelle.",
      },
      {
        cue: "Escolha lequel ou laquelle retomando voitures (gênero oposto a “o carro”)",
        explanation:
          "Une voiture é feminino em francês (diferente de “um carro” em português), então use laquelle.",
      },
      {
        cue: "Escolha lequel ou laquelle retomando voyages (gênero oposto a “a viagem”)",
        explanation:
          "Un voyage é masculino em francês (diferente de “uma viagem” em português), então use lequel.",
      },
    ],
  },

  "defi24-gender-time-abstract": {
    cue: "Escolha o artigo certo para minute (gênero oposto a “um minuto”)",
    explanation:
      "Une minute é feminino em francês (diferente de “um minuto” em português) — assim como une seconde (um segundo) e la fin (o fim)!",
    askHint:
      "Tempo e abstratos do dia a dia que invertem gênero: une minute (um minuto), une seconde (um segundo), la fin (o fim), un doute (uma dúvida), un choix (uma escolha).",
    clozeVariants: [
      {
        cue: "Escolha o artigo definido certo para fin (gênero oposto a “o fim”)",
        explanation:
          "La fin é feminino em francês (diferente de “o fim” em português): à la fin, jusqu’à la fin.",
      },
      {
        cue: "Escolha o artigo certo para doute (gênero oposto a “uma dúvida”)",
        explanation:
          "Un doute é masculino em francês (diferente de “uma dúvida” em português): un doute, sans aucun doute.",
      },
      {
        cue: "Complete com artigo + bon concordando com choix (gênero oposto a “uma escolha”)",
        explanation:
          "Un choix é masculino em francês (diferente de “uma escolha” em português): un bon choix, faire le bon choix.",
      },
      {
        cue: "Escolha o artigo certo para seconde (gênero oposto a “um segundo”)",
        explanation:
          "Une seconde é feminino em francês (diferente de “um segundo” em português), igual a une minute.",
      },
    ],
  },

  "defi27-gender-aucun-aucune": {
    cue: "Complete ne... aucun(e) para magazine (atenção: gênero oposto a “uma revista”)",
    explanation:
      "Un magazine é masculino em francês (diferente de “uma revista” em português), então a negação no singular pede aucun magazine (nunca *aucune).",
    askHint:
      "Ne... aucun / aucune obriga a concordar no singular mesmo quando a frase afirmativa usava plural (des/de).",
    clozeVariants: [
      {
        cue: "Complete ne... aucun(e) para doute (gênero oposto a “nenhuma dúvida”)",
        explanation:
          "Un doute é masculino em francês (diferente de “uma dúvida” em português), então use aucun doute.",
      },
      {
        cue: "Complete ne... aucun(e) para erreur (gênero oposto a “nenhum erro”)",
        explanation:
          "Une erreur é feminino em francês (diferente de “um erro” em português), então use aucune erreur.",
      },
      {
        cue: "Complete ne... aucun(e) para limite (gênero oposto a “nenhum limite”)",
        explanation:
          "Une limite é feminino em francês (diferente de “um limite” em português), então use aucune limite.",
      },
      {
        cue: "Complete ne... aucun(e) para message (gênero oposto a “nenhuma mensagem”)",
        explanation:
          "Un message é masculino em francês (diferente de “uma mensagem” em português), então use aucun message.",
      },
    ],
  },

  "defi28-gender-adj-place": {
    cue: "Complete com artigo + beau concordando com papillon (gênero oposto a “uma borboleta”)",
    explanation:
      "Un papillon é masculino em francês (diferente de “uma borboleta” em português), então tanto o artigo quanto o adjetivo ficam no masculino: un beau papillon.",
    askHint:
      "Adjetivos antes do substantivo (beau/belle, long/longue, gros/grosse, bon/bonne, grand/grande) são ótimas âncoras para fixar gêneros traiçoeiros.",
    clozeVariants: [
      {
        cue: "Complete com artigo + long concordando com croisière (gênero oposto a “um cruzeiro”)",
        explanation:
          "Une croisière é feminino em francês (diferente de “um cruzeiro” em português), então long vira longue: une longue croisière.",
      },
      {
        cue: "Complete com artigo + gros concordando com nuage (gênero oposto a “uma nuvem”)",
        explanation:
          "Un nuage é masculino em francês (diferente de “uma nuvem” em português) — mais um substantivo masculino em -age: un gros nuage.",
      },
      {
        cue: "Complete com artigo + bon concordando com habitude (gênero oposto a “um hábito”)",
        explanation:
          "Une habitude é feminino em francês (diferente de “um hábito” em português), mesmo com l’habitude escondendo o gênero.",
      },
      {
        cue: "Complete com artigo + grand concordando com poche (gênero oposto a “um bolso”)",
        explanation:
          "Une poche é feminino em francês (diferente de “um bolso” em português), então use une grande poche.",
      },
    ],
  },

  "defi31-gender-vowel-l-traps": {
    cue: "Complete com artigo + long concordando com étude (l’ esconde o gênero, oposto a “um estudo”)",
    explanation:
      "Une étude é feminino em francês (diferente de “um estudo” em português). Como l’étude elide o artigo, cognatos começando com vogal são grandes pegadinhas de gênero.",
    askHint:
      "Pegadinhas com l’ para memorizar com un/une: une étude (um estudo), un art (uma arte), une alarme (um alarme), un ordre (uma ordem), une attaque (um ataque).",
    clozeVariants: [
      {
        cue: "Escolha o artigo certo para art (l’ esconde o gênero, oposto a “uma arte”)",
        explanation:
          "Un art é masculino em francês (diferente de “uma arte” em português): un art majeur, les beaux-arts.",
      },
      {
        cue: "Escolha o artigo certo para alarme (l’ esconde o gênero, oposto a “um alarme”)",
        explanation:
          "Une alarme é feminino em francês (diferente de “um alarme” em português).",
      },
      {
        cue: "Escolha o artigo certo para ordre (l’ esconde o gênero, oposto a “uma ordem”)",
        explanation:
          "Un ordre é masculino em francês (diferente de “uma ordem” em português): un ordre logique, donner un ordre.",
      },
      {
        cue: "Escolha o artigo certo para attaque (l’ esconde o gênero, oposto a “um ataque”)",
        explanation:
          "Une attaque é feminino em francês (diferente de “um ataque” em português).",
      },
    ],
  },

  "defi33-gender-abstract-b1": {
    cue: "Escolha o artigo certo para compte (gênero oposto a “uma conta”)",
    explanation:
      "Un compte é masculino em francês (diferente de “uma conta” em português): un compte bancaire, se rendre compte, en fin de compte.",
    askHint:
      "Abstratos B1 que invertem gênero: un compte (uma conta), un mensonge (uma mentira), un mélange (uma mistura), la panique (o pânico), un manque (uma falta).",
    clozeVariants: [
      {
        cue: "Escolha o artigo certo para mensonge (gênero oposto a “uma mentira”)",
        explanation:
          "Un mensonge é masculino em francês (diferente de “uma mentira” em português): un gros mensonge.",
      },
      {
        cue: "Escolha o artigo certo para mélange (gênero oposto a “uma mistura”)",
        explanation:
          "Un mélange é masculino em francês (diferente de “uma mistura” em português).",
      },
      {
        cue: "Escolha o artigo definido certo para panique (gênero oposto a “o pânico”)",
        explanation:
          "La panique é feminino em francês (diferente de “o pânico” em português): pas de panique, une panique totale.",
      },
      {
        cue: "Escolha o artigo certo para manque (gênero oposto a “uma falta”)",
        explanation:
          "Un manque é masculino em francês (diferente de “uma falta” em português): un manque de temps, un manque de sommeil.",
      },
    ],
  },
};
