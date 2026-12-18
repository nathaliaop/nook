/**
 * Lazy-loaded PT-BR translations for Lesson Recap formation guides, quick drills,
 * irregular notes, and prerequisite chips. Loaded only inside
 * `loadLessonRecapPtOverlays()` when `uiLocale === "pt"`.
 */

export const PT_RELATED_LESSON_LABELS: Record<string, string> = {
  "Respectful (尊敬語)": "Respeitoso (尊敬語)",
  "Humble (謙譲語)": "Humilde (謙譲語)",
  "Visual 〜そうです": "〜そうです visual",
  "〜ても (even if)": "〜ても (mesmo que)",
  "Hearsay 〜そうです": "〜そうです (ouvi dizer)",
  "て-form": "Forma て",
  "〜ように (non-volitional goal)": "〜ように (objetivo não volitivo)",
  "Plain form": "Forma simples",
  "Potential form": "Forma potencial",
  "〜たら conditional": "Condicional 〜たら",
  "ない-form": "Forma ない",
  "Dictionary form": "Forma de dicionário",
  "た-form": "Forma た",
  "Intransitive 〜ています": "〜ています intransitivo",
  "い and な adjectives": "Adjetivos い e な",
  "Present adjectives": "Adjetivos no presente",
  "Imparfait (endings)": "Imparfait (terminações)",
};

export const PT_FORMATION_EXAMPLE_VERBS: Record<string, string> = {
  "起きます (wake up) → stem: 起き-": "起きます (acordar) → radical: 起き-",
  "aimer → aurait aimé | partir → serait parti(e) (agrees with être)":
    "aimer → aurait aimé | partir → serait parti(e) (concorda com être)",
  "finir → qu’il ait fini | partir → qu’elle soit partie (agrees with être)":
    "finir → qu’il ait fini | partir → qu’elle soit partie (concorda com être)",
  "commencer → avait commencé | partir → était partie (agrees with être)":
    "commencer → avait commencé | partir → était partie (concorda com être)",
  "courir → nous courons → drop -ons → stem: cour-":
    "courir → nous courons → tirar -ons → radical: cour-",
  "parler → stem: parler- | prendre → drop -e → stem: prendr-":
    "parler → radical: parler- | prendre → tirar -e → radical: prendr-",
  "devoir → futur stem: devr- + imparfait endings":
    "devoir → radical do futur: devr- + terminações do imparfait",
  "se lever (watch the è accent in boot forms)":
    "se lever (atenção ao acento è nas formas je/tu/il/ils)",
};

export const PT_FORMATION_ROW_LABELS: Record<string, string> = {
  "お + V-ます stem + します": "お + radical V-ます + します",
  "ご + する-noun + します": "ご + substantivo する + します",
  "Special humble verbs": "Verbos humildes especiais",
  "お + V-ます stem + になります": "お + radical V-ます + になります",
  "Polite command (お〜ください)": "Pedido polido (お〜ください)",
  "Special respectful verbs": "Verbos respeitosos especiais",
  "Group 1 (u → a + せる)": "Grupo 1 (u → a + せる)",
  "Group 2 (る → させる)": "Grupo 2 (る → させる)",
  "Group 3 (irregular)": "Grupo 3 (irregular)",
  "Hearsay (I heard that...)": "Ouvi dizer (dizem que...)",
  "Sensory inference (It seems...)": "Impressão sensorial (parece que...)",
  "About to / Doing / Just finished": "Prestes a / Fazendo / Acabou de",
  "Feels just recently": "Sensação de recém-feito",
  "Logical expectation": "Expectativa lógica",
  "〜のに (unexpected)": "〜のに (inesperado)",
  "〜すぎます (Group 2 verb)": "〜すぎます (verbo Grupo 2)",
  "〜やすい / 〜にくい (い-adj)": "〜やすい / 〜にくい (adj-い)",
  "Verbs (ます-stem + そうです)": "Verbos (radical ます + そうです)",
  "い-adj (drop い + そうです)": "Adj-い (tirar い + そうです)",
  "な-adj (stem + そうです)": "Adj-な (radical + そうです)",
  "ために (deliberate goal)": "ために (objetivo intencional)",
  "のに (tool / cost / time)": "のに (uso / custo / tempo)",
  "From superior (I receive)": "De um superior (eu recebo)",
  "From superior (they give to me)": "De um superior (ele/ela me dá)",
  "To junior / pet / plant": "Para mais jovem / pet / planta",
  "Polite request": "Pedido polido",
  "Wh-question + か": "Pergunta aberta + か",
  "Yes/No + かどうか": "Sim/Não + かどうか",
  "Adj → Noun (さ)": "Adj → Substantivo (さ)",
  "て-form cause": "Causa com forma て",
  "ので (soft reason)": "ので (motivo suave)",
  "Evaluation / Cleft": "Avaliação / Frase clivada",
  "Likes / Skills": "Gostos / Habilidades",
  "Forgetting / Knowing": "Esquecer / Saber",
  "Group 1 (u → a + れる)": "Grupo 1 (u → a + れる)",
  "Group 2 (る → られる)": "Grupo 2 (る → られる)",
  "Goal (so that)": "Objetivo (para que)",
  "Change of ability": "Mudança de capacidade",
  "Conscious habit": "Hábito consciente",
  "Group 1 (u → e + ば)": "Grupo 1 (u → e + ば)",
  "Group 2 (る → れば)": "Grupo 2 (る → れば)",
  "Group 3 / い-adj / Negative": "Grupo 3 / Adj-い / Negativo",
  "Group 1 (u → e)": "Grupo 1 (u → e)",
  "Group 2 (る → ろ)": "Grupo 2 (る → ろ)",
  "Group 1 (Dictionary + な)": "Grupo 1 (Dicionário + な)",
  "Group 2 (Dictionary + な)": "Grupo 2 (Dicionário + な)",
  "Group 3 (Dictionary + な)": "Grupo 3 (Dicionário + な)",
  "Group 1 (u-sound → o-sound + う)": "Grupo 1 (som u → som o + う)",
  "Group 2 (drop る + よう)": "Grupo 2 (tirar る + よう)",
  "Group 1 (u-sound → e-sound + る)": "Grupo 1 (som u → som e + る)",
  "Group 2 (drop る + られる)": "Grupo 2 (tirar る + られる)",
  Verbs: "Verbos",
  "い-adj": "Adj-い",
  "な-adj / Nouns": "Adj-な / Substantivos",
  "い-adj (drop い + くなります)": "Adj-い (tirar い + くなります)",
  "な-adj / Noun (+ になります)": "Adj-な / Substantivo (+ になります)",
  "Group 1 (i-sound → u-sound)": "Grupo 1 (som i → som u)",
  "Group 2 (drop ます + る)": "Grupo 2 (tirar ます + る)",
  "Group 1 (i-sound → a-sound + ない)": "Grupo 1 (som i → som a + ない)",
  "Group 2 (drop ます + ない)": "Grupo 2 (tirar ます + ない)",
  "い-adj (drop い + くて)": "Adj-い (tirar い + くて)",
  "な-adj / Noun (+ で)": "Adj-な / Substantivo (+ で)",
  "Group 1 (い・ち・り → って)": "Grupo 1 (い・ち・り → って)",
  "Group 1 (み・び・に → んで)": "Grupo 1 (み・び・に → んで)",
  "Group 1 (き → いて / ぎ → いで / し → して)":
    "Grupo 1 (き → いて / ぎ → いで / し → して)",
  "Group 2 (drop ます + て)": "Grupo 2 (tirar ます + て)",
  "Present (+ / −)": "Presente (+ / −)",
  "Past (+ / −)": "Passado (+ / −)",
  "い-adj past (+ / −)": "Adj-い passado (+ / −)",
  "な-adj / N past (+ / −)": "Adj-な / Subst. passado (+ / −)",
  "い-adj negative": "Adj-い negativo",
  "な-adj negative": "Adj-な negativo",
  "Present / Future (+ / −)": "Presente / Futuro (+ / −)",
  "General necessity": "Necessidade geral",
  "Specific subject": "Sujeito específico",
  "ce qui (+ verb)": "ce qui (+ verbo)",
  "ce que (+ subject + verb)": "ce que (+ sujeito + verbo)",
  "ce dont (+ verb taking de)": "ce dont (+ verbo com de)",
  "Same subject": "Mesmo sujeito",
  "Different subjects": "Sujeitos diferentes",
  "With avoir": "Com avoir",
  "With être / pronominal": "Com être / pronominal",
  "With à": "Com à",
  "With de": "Com de",
  "Standard (fem. + -ment)": "Padrão (fem. + -ment)",
  "Ends in vowel": "Termina em vogal",
  Formula: "Fórmula",
  "tu (-er verbs)": "tu (verbos em -er)",
  "Auxiliary être": "Auxiliar être",
  "Auxiliary avoir": "Auxiliar avoir",
  "vowel / silent h": "vogal / h mudo",
  "negation (all genders)": "negação (todos os gêneros)",
  "regular -er / -ir": "regulares -er / -ir",
  "auxiliary être (motion)": "auxiliar être (movimento)",
  "1st / 2nd person": "1ª / 2ª pessoa",
  "à + fem. / vowel": "à + fem. / vogal",
  "de + fem. / vowel": "de + fem. / vogal",
  "Unchanged tenses": "Tempos inalterados",
  "Questions and Impératif": "Perguntas e Impératif",
  "Time markers": "Marcadores de tempo",
};

export const PT_FORMATION_ROW_VALUES: Record<string, string> = {
  "V plain / い-adj / な-adjだ / Nだ + そうです":
    "V simples / adj-い / adj-なだ / subst.だ + そうです",
  "V plain / い-adj / な-adjな / Nの + ようです":
    "V simples / adj-い / adj-なな / subst.の + ようです",
  "V-た + ばかりです (can modify a noun: 買ったばかりの靴)":
    "V-た + ばかりです (pode modificar um substantivo: 買ったばかりの靴)",
  "V plain / い-adj / な-adjな / Nの + はずです (neg: はずがありません)":
    "V simples / adj-い / adj-なな / subst.の + はずです (neg.: はずがありません)",
  "V-辞書形 / V-た / V-ない / い-adj / な-adjな / Nの + 場合は":
    "V-辞書形 / V-た / V-ない / adj-い / adj-なな / subst.の + 場合は",
  "V plain / い-adj + のに, な-adj / N + なのに":
    "V simples / adj-い + のに, adj-な / subst. + なのに",
  "V-辞書形 (volitional) + ために, N + の + ために":
    "V-辞書形 (volitivo) + ために, subst. + の + ために",
  "V-辞書形 + のに + 使う / 便利です / かかります, N + に":
    "V-辞書形 + のに + 使う / 便利です / かかります, subst. + に",
  "N に いただきます, V-ていただきます":
    "Subst. に いただきます, V-ていただきます",
  "N が くださいます, V-てくださいます":
    "Subst. が くださいます, V-てくださいます",
  "N に やります, V-てやります": "Subst. に やります, V-てやります",
  "V-てくださいませんか (softer than てください)":
    "V-てくださいませんか (mais suave que てください)",
  "何時に出発するか教えてください (no だ for nouns/な-adj!)":
    "何時に出発するか教えてください (sem だ para substantivos/adj-な!)",
  "V-て / V-なくて, い-adj → くて, な-adj / N → で":
    "V-て / V-なくて, adj-い → くて, adj-な / subst. → で",
  "V / い-adj plain + ので, な-adj / N + なので":
    "V / adj-い simples + ので, adj-な / subst. + なので",
  "V-辞書形 + のは + おもしろい / 大変です, Plain + のは N です":
    "V-辞書形 + のは + おもしろい / 大変です, Simples + のは subst. です",
  "V-辞書形 + のを忘れました, V-plain + のを知っています":
    "V-辞書形 + のを忘れました, V simples + のを知っています",
  "V-potential / わかる / V-ない + ように、V2":
    "V potencial / わかる / V-ない + ように、V2",
  "V-potential ようになります, V-なくなります (stopped doing)":
    "V potencial ようになります, V-なくなります (parou de fazer)",
  "V-辞書形 / V-ない + ようにしています (make an effort to)":
    "V-辞書形 / V-ない + ようにしています (se esforça para)",
  "する → するな, 来る → 来るな (くるな, never こな)":
    "する → するな, 来る → 来るな (くるな, nunca こな)",
  "[Giver は] [Receiver に] V-てあげます (do for someone else)":
    "[Quem dá は] [Quem recebe に] V-てあげます (fazer por outra pessoa)",
  "[Giver が] [私に] V-てくれます (someone does for me)":
    "[Quem dá が] [私に] V-てくれます (alguém faz por mim)",
  "[私 は] [Giver に] V-てもらいます (receive a favor from someone)":
    "[私 は] [Quem dá に] V-てもらいます (receber um favor de alguém)",
  "Simply drop です (高い, 高くない, 高かった, 高くなかった)":
    "Basta tirar です (高い, 高くない, 高かった, 高くなかった)",
  "きれい → きれいじゃありません (looks like い, acts like な!)":
    "きれい → きれいじゃありません (parece い, mas funciona como な!)",
  "qui (anyone), quoi (anything / nonsense!), où (anywhere), quand (anytime), comment (any way)":
    "qui (qualquer pessoa), quoi (qualquer coisa / bobagem!), où (qualquer lugar), quand (qualquer hora), comment (de qualquer jeito)",
  "Subject: Ce qui me fâche, ce sont les incivilités.":
    "Sujeito: Ce qui me fâche, ce sont les incivilités.",
  "Direct object: Ce que nous réclamons, c’est le partage équitable.":
    "Objeto direto: Ce que nous réclamons, c’est le partage équitable.",
  "Replaces de: Ce dont j’ai besoin, c’est de calme.":
    "Substitui de: Ce dont j’ai besoin, c’est de calme.",
  "en + stem (nous présent minus -ons) + -ant":
    "en + radical (nous no présent sem -ons) + -ant",
  "tu tournes → Tourne ! (keep -s before en/y: Manges-en !)":
    "tu tournes → Tourne ! (mantenha o -s antes de en/y: Manges-en !)",
  "Ce produit durable est meilleur que l’autre. (never plus bon)":
    "Ce produit durable est meilleur que l’autre. (nunca plus bon)",
  "On consomme mieux en achetant local. (never plus bien)":
    "On consomme mieux en achetant local. (nunca plus bien)",
  "Always matches subject: elle est allée, ils sont venus":
    "Sempre concorda com o sujeito: elle est allée, ils sont venus",
  "No agreement unless COD comes BEFORE verb: les photos que j’ai prises":
    "Sem concordância, salvo quando o COD vem ANTES do verbo: les photos que j’ai prises",
  "le (or l’ before vowel) : Je le porte, Je l’achète":
    "le (ou l’ antes de vogal) : Je le porte, Je l’achète",
  "la (or l’ before vowel) : Je la vois, Je l’essaye":
    "la (ou l’ antes de vogal) : Je la vois, Je l’essaye",
  "Imparfait, plus-que-parfait, conditionnel présent, and subjonctif (présent and passé) stay unchanged.":
    "Imparfait, plus-que-parfait, conditionnel présent e subjonctif (présent e passé) permanecem inalterados.",
  "aujourd’hui → ce jour-là, hier → la veille, avant-hier → l’avant-veille, demain → le lendemain, après-demain → le surlendemain, il y a un an → un an avant / plus tôt, dans un an → un an après / plus tard, prochain(e) → suivant(e) (formal/written) / d’après (spoken), dernier(ère) → précédent(e) (formal/written) / d’avant (spoken), ce mois / cette année → ce mois-là / cette année-là.":
    "aujourd’hui → ce jour-là, hier → la veille, avant-hier → l’avant-veille, demain → le lendemain, après-demain → le surlendemain, il y a un an → un an avant / plus tôt, dans un an → un an après / plus tard, prochain(e) → suivant(e) (formal/escrito) / d’après (oral), dernier(ère) → précédent(e) (formal/escrito) / d’avant (oral), ce mois / cette année → ce mois-là / cette année-là.",
};

export const PT_FORMATION_IRREGULARS: Record<string, string> = {
  "Never apply 謙譲語 to the OTHER person's actions. 謙譲語 is strictly for yourself or your in-group!":
    "Nunca use 謙譲語 para as ações da outra pessoa. 謙譲語 serve apenas para você ou seu grupo!",
  "Never use お〜になります with 1-mora stems (見る, いる, 寝る) or する-verbs. Use special forms or ご〜になります!":
    "Nunca use お〜になります com radicais de 1 mora (見る, いる, 寝る) ou verbos する. Use as formas especiais ou ご〜になります!",
  "Compare L43 おいしそうです (looks delicious to my eyes) vs L47 おいしいそうです (I heard it is delicious)!":
    "Compare L43 おいしそうです (parece delicioso aos olhos) com L47 おいしいそうです (ouvi dizer que é delicioso)!",
  "Never follow 〜のに with commands, requests, or intentions. Use 〜ても instead!":
    "Nunca siga 〜のに com ordens, pedidos ou intenções. Use 〜ても nesses casos!",
  "With いい → よすぎます (not いすぎます)!":
    "Com いい → よすぎます (não いすぎます)!",
  "Contrast with L36 ように: ために uses volitional verbs with the SAME subject. ように uses non-volitional verbs (potential, 忘れない).":
    "Compare com ように (L36): ために usa verbos volitivos com o mesmo sujeito. ように usa verbos não volitivos (potencial, 忘れない).",
  "Never follow cause て-form with commands, requests, or personal volition. Use ので or から instead!":
    "Nunca siga a forma て de causa com ordens, pedidos ou vontade própria. Use ので ou から!",
  "Never use V-てあげます directly to superiors. Offer with V-ましょうか instead!":
    "Nunca use V-てあげます diretamente com superiores. Ofereça ajuda com V-ましょうか!",
  "あります → ない (not あらない).": "あります → ない (não あらない).",
  "Exception: いい → よくて (not いくて).": "Exceção: いい → よくて (não いくて).",
  "One Group 1 exception: 行きます → 行って (not いいて).":
    "Uma exceção do Grupo 1: 行きます → 行って (não いいて).",
  "Objects of 〜たい can take either が or を (水が飲みたいです / 水を飲みたいです).":
    "O objeto de 〜たい pode usar が ou を (水が飲みたいです / 水を飲みたいです).",
  "Most frequent regret/reproach pairs: j’aurais voulu, j’aurais aimé, tu aurais dû, vous auriez pu. Contrast with present hypothesis (Défi 3 U3): Si + imparfait → conditionnel présent.":
    "Pares mais frequentes de arrependimento ou reprovação: j’aurais voulu, j’aurais aimé, tu aurais dû, vous auriez pu. Compare com a hipótese no presente (Défi 3 U3): Si + imparfait → conditionnel présent.",
  "Informal exclamation: « Tu dis n’importe quoi ! » = You’re talking total nonsense!":
    "Exclamação informal: « Tu dis n’importe quoi ! » = Você está falando besteira total!",
  "Key U8 lexique: une revendication (demand), le mécontentement, la grogne, le ras-le-bol, ne rien lâcher (never give up).":
    "Vocabulário-chave da U8: une revendication (reivindicação), le mécontentement, la grogne, le ras-le-bol, ne rien lâcher (não desistir).",
  "Only 3 irregulars: être → en étant, avoir → en ayant, savoir → en sachant.":
    "Apenas 3 irregulares: être → en étant, avoir → en ayant, savoir → en sachant.",
  "être (sois, soyons, soyez), avoir (aie, ayons, ayez), savoir (sache, sachons, sachez).":
    "être (sois, soyons, soyez), avoir (aie, ayons, ayez), savoir (sache, sachons, sachez).",
  "Pronominal verbs don't agree if followed by a direct object: Elle s’est lavé les mains.":
    "Verbos pronominais não concordam quando há objeto direto depois: Elle s’est lavé les mains.",
  "With aimer / préférer / détester (general taste), use definite articles even in negation: Je n’aime pas le fromage.":
    "Com aimer / préférer / détester (gosto geral), use artigos definidos mesmo na negação: Je n’aime pas le fromage.",
  "Pronominal verbs always take être: Je me suis réveillé(e), nous nous sommes promenés.":
    "Verbos pronominais sempre usam être: Je me suis réveillé(e), nous nous sommes promenés.",
  "Never omit the pronoun in French: Tu connais ce magasin ? Oui, je le connais (never oui, je connais).":
    "Nunca omita o pronome em francês: Tu connais ce magasin ? Oui, je le connais (nunca oui, je connais).",
  "Negation wraps the reflexive pronoun too: Je ne me couche pas avant minuit.":
    "A negação envolve o pronome reflexivo também: Je ne me couche pas avant minuit.",
  "il faut only exists in the il form (negation: il ne faut pas + infinitive = must not).":
    "il faut existe apenas na forma il (negação: il ne faut pas + infinitivo = não se deve).",
  "Before a feminine singular noun starting with a vowel or silent h, use mon / ton / son: mon amie, ton école, son histoire.":
    "Antes de substantivo feminino singular começando por vogal ou h mudo, use mon / ton / son: mon amie, ton école, son histoire.",
  "Key masculine countries ending in -e: au Mexique, au Cambodge, au Mozambique, au Zimbabwe.":
    "Principais países masculinos terminados em -e: au Mexique, au Cambodge, au Mozambique, au Zimbabwe.",
  "With venir + country of origin: de + fem./vowel (de France, d’Italie), du + masc. (du Portugal), des + pl. (des États-Unis).":
    "Com venir + país de origem: de + fem./vogal (de France, d’Italie), du + masc. (du Portugal), des + pl. (des États-Unis).",
  "French uses avoir (not être) for age: J’ai trente ans (never je suis trente ans).":
    "Em francês usa-se avoir (e não être) para idade: J’ai trente ans (nunca je suis trente ans).",
};

export const PT_DRILL_ARROW_SUFFIXES: Record<string, string> = {
  "Plain form": "Forma simples",
  "Causative form": "Forma causativa",
  "Passive form": "Forma passiva",
  "ば-conditional": "Condicional ば",
  Imperative: "Imperativo",
  "Volitional form": "Forma volitiva",
  "Potential form": "Forma potencial",
  "た-form": "Forma た",
  "Dictionary form": "Forma de dicionário",
  "ない-form": "Forma ない",
  "て-form": "Forma て",
  "chaining て-form": "Forma て encadeada",
  adverb: "advérbio",
  "humble verb": "verbo humilde",
  "respectful verb": "verbo respeitoso",
  "polite command (お〜ください)": "pedido polido (お〜ください)",
  "polite 丁寧語": "polido 丁寧語",
  "polite 丁寧語[ていねいご]": "polido 丁寧語[ていねいご]",
  "I heard it will be sunny": "ouvi dizer que vai fazer sol",
  "I heard it is delicious": "ouvi dizer que é delicioso",
  "I heard it is famous": "ouvi dizer que é famoso",
  "I heard it is closed": "ouvi dizer que está fechado",
  "it seems to be raining": "parece que está chovendo",
  "it seems someone came": "parece que alguém veio",
  "it seems to be a cold": "parece ser um resfriado",
  "it seems quiet": "parece tranquilo",
  "I heard she got engaged": "ouvi dizer que ela ficou noiva",
  "it seems there was an accident": "parece que houve um acidente",
  "just about to go out": "prestes a sair",
  "right in the middle of eating": "bem no meio de comer",
  "just finished (this second)": "acabou de terminar (agora mesmo)",
  "just bought (subjective recency)": "acabou de comprar (sensação recente)",
  "ought to arrive": "deve chegar",
  "just came (last month)": "acabou de vir (mês passado)",
  "right in the middle of checking": "bem no meio da verificação",
  "ought to be busy": "deve estar ocupado",
  "ought to be closed/off": "deve estar fechado/de folga",
  "ought to be fine": "deve estar tudo bem",
  "in case you're late": "caso você se atrase",
  "in case of fire": "em caso de incêndio",
  "in case you won't make it": "caso você não consiga chegar a tempo",
  "in case you lost it": "caso você tenha perdido",
  "even though I practiced": "embora eu tenha praticado",
  "even though it's expensive": "embora seja caro",
  "even though it's Sunday": "embora seja domingo",
  "even though it's quiet": "embora seja tranquilo",
  "even though he promised": "embora ele tenha prometido",
  "in case it's out of order": "caso esteja quebrado",
  "eat too much": "comer demais",
  "drank too much (past)": "bebeu demais (passado)",
  "too small/fine": "pequeno/fino demais",
  "too quiet": "quieto demais",
  "easy to write": "fácil de escrever",
  "hard to read": "difícil de ler",
  "easy to slip / slippery": "fácil de escorregar / escorregadio",
  "easy to understand": "fácil de entender",
  "hard to dry": "difícil de secar",
  "too good (exception!)": "bom demais (exceção!)",
  "easy to use": "fácil de usar",
  "hard to break": "difícil de quebrar",
  "looks about to rain": "parece que vai chover",
  "looks delicious": "parece delicioso",
  "looks good (exception!)": "parece bom (exceção!)",
  "looks like there isn't any (exception!)": "parece não haver nenhum (exceção!)",
  "looks sturdy": "parece resistente",
  "looks about to fall": "parece que vai cair",
  "looks about to snap": "parece que vai partir",
  "looks happy": "parece feliz",
  "looks boring": "parece entediante",
  "looks about to run out": "parece que vai acabar",
  "humble (from superior)": "humilde (de um superior)",
  "respectful (superior gives to me)": "respeitoso (superior me dá)",
  "to pet / plant / junior": "para pet / planta / mais jovem",
  "noun (length)": "substantivo (comprimento)",
  "noun (weight)": "substantivo (peso)",
  "noun (height)": "substantivo (altura)",
  "noun (size)": "substantivo (tamanho)",
  "noun (width/area)": "substantivo (largura/área)",
  "whether it is true": "se é verdade",
  "whether it fits": "se serve",
  "embed with か": "encaixar com か",
  "whether it is necessary": "se é necessário",
  "whether there are mistakes": "se há erros",
  "て-cause (heard and was surprised)": "causa com て (ouvi e fiquei surpreso)",
  "なくて-cause (didn't know and was troubled)": "causa com なくて (não sabia e fiquei preocupado)",
  "くて-cause (so happy I cried)": "causa com くて (tão feliz que chorei)",
  "で-cause (complicated so...)": "causa com で (é complicado, então...)",
  "で-cause (because of the earthquake)": "causa com で (por causa do terremoto)",
  "ので (since it's rain)": "ので (como está chovendo)",
  "て-cause (sorry for being late)": "causa com て (desculpe pelo atraso)",
  "ので (since I'm hurrying)": "ので (como estou com pressa)",
  "ので (since I'm free)": "ので (como estou livre)",
  "ので (since it's expensive)": "ので (como é caro)",
  "became able to read": "passei a conseguir ler",
  "so that I don't forget": "para eu não esquecer",
  "make a habit of walking": "criar o hábito de caminhar",
  "became able to swim": "passei a conseguir nadar",
  "try not to be late (habit)": "procurar não me atrasar (hábito)",
  "so that it can be heard": "para que dê para ouvir",
  "became able to speak": "passei a conseguir falar",
  "make a habit of eating": "criar o hábito de comer",
  "so that I'm on time": "para chegar a tempo",
  "stopped drinking (change)": "parei de beber (mudança)",
  "Prohibitive (“Don't enter”)": "Proibitivo (“Não entre”)",
  "Prohibitive (“Don't touch”)": "Proibitivo (“Não toque”)",
  "Prohibitive (“Don't park/stop”)": "Proibitivo (“Não estacione/pare”)",
  "Prohibitive (“Don't go”)": "Proibitivo (“Não vá”)",
  "Prohibitive (“Don't eat”)": "Proibitivo (“Não coma”)",
  "Prohibitive (“Don't open”)": "Proibitivo (“Não abra”)",
  "Prohibitive (“Don't forget”)": "Proibitivo (“Não esqueça”)",
  "Prohibitive (“Don't look”)": "Proibitivo (“Não olhe”)",
  "Prohibitive (“Don't do it”)": "Proibitivo (“Não faça isso”)",
  "Prohibitive (“Don't come”)": "Proibitivo (“Não venha”)",
  "become warm": "ficar quente",
  "become quiet": "ficar calmo",
  "become better": "melhorar",
  "become a doctor": "tornar-se médico",
  "become sleepy": "ficar com sono",
  "become clean/pretty": "ficar limpo/bonito",
  "become skilled": "ficar bom nisso",
  "become dark": "escurecer",
  "become healthy/energetic": "ficar saudável/disposto",
  "became cold (past)": "esfriou (passado)",
  "want to eat": "querer comer",
  "don't want to drink": "não querer beber",
  "want to go": "querer ir",
  "wanted to see": "queria ver",
  "want to buy": "querer comprar",
  "want to go home": "querer ir para casa",
  "don't want to work": "não querer trabalhar",
  "want to meet": "querer encontrar",
  "wanted to rest": "queria descansar",
  "want to get married": "querer se casar",
};

export const PT_DRILL_PARENS: Record<string, string> = {
  "(I borrowed from sister)": "(peguei emprestado da irmã)",
  "(I did for her)": "(fiz por ela)",
  "(I do for brother)": "(faço pelo irmão)",
  "(I drew for friend)": "(desenhei para o amigo)",
  "(I had teacher fix)": "(pedi ao professor para corrigir)",
  "(I humbly had senpai fix)": "(pedi humildemente ao senpai para corrigir)",
  "(I received favor)": "(recebi o favor)",
  "(N)": "(subst.)",
  "(adverb superlative)": "(advérbio superlativo)",
  "(adverb)": "(advérbio)",
  "(anyone)": "(qualquer pessoa)",
  "(anytime)": "(a qualquer hora)",
  "(anywhere)": "(em qualquer lugar)",
  "(checked for me)": "(conferiu para mim)",
  "(did for me)": "(fez por mim)",
  "(f., vowel)": "(f., vogal)",
  "(f.s., vowel)": "(f.s., vogal)",
  "(fem. pl. superlative)": "(fem. pl. superlativo)",
  "(fem. sing. superlative)": "(fem. sing. superlativo)",
  "(for family)": "(pela família)",
  "(for health)": "(pela saúde)",
  "(for peace)": "(pela paz)",
  "(guided me)": "(me guiou)",
  "(humble past)": "(passado humilde)",
  "(in any careless way)": "(de qualquer jeito)",
  "(in order to buy)": "(para comprar)",
  "(irregular comparative)": "(comparativo irregular)",
  "(kindly showed me around)": "(gentilmente me apresentou o lugar)",
  "(kindly taught me)": "(gentilmente me ensinou)",
  "(m. exception)": "(m., exceção)",
  "(m., vowel)": "(m., vogal)",
  "(made for me)": "(fez para mim)",
  "(masc. sing. superlative)": "(masc. sing. superlativo)",
  "(neg., vowel)": "(neg., vogal)",
  "(nonsense)": "(bobagem)",
  "(polite negative)": "(negativo polido)",
  "(polite past negative)": "(passado negativo polido)",
  "(polite past)": "(passado polido)",
  "(polite request to superior)": "(pedido polido a um superior)",
  "(read to younger brother)": "(ler para o irmão mais novo)",
  "(sit)": "(sentar)",
  "(water flowers)": "(regar as flores)",
  "(な-adj)": "(adj-な)",
};

export const PT_DRILL_HINTS: Record<string, string> = {
  "special 謙譲語": "謙譲語 especial",
  "お + stem + します": "お + radical + します",
  "ご + noun + します": "ご + substantivo + します",
  "polite verb": "verbo polido",
  "special 尊敬語": "尊敬語 especial",
  "お + stem + になります": "お + radical + になります",
  "お + stem + ください": "お + radical + ください",
  "Group 2 → させる": "Grupo 2 → させる",
  "Group 3": "Grupo 3",
  "Group 3 irregular": "Grupo 3 irregular",
  "plain + そうです": "simples + そうです",
  "keep い! + そうです": "mantenha い! + そうです",
  "keep だ! + そうです": "mantenha だ! + そうです",
  "plain + ようです": "simples + ようです",
  "N + のようです": "subst. + のようです",
  "な-adj + なようです": "adj-な + なようです",
  "い-adj + はずです": "adj-い + はずです",
  "N + のはずです": "subst. + のはずです",
  "な-adj + なはずです": "adj-な + なはずです",
  "N + の場合は": "subst. + の場合は",
  "V plain + のに": "V simples + のに",
  "い-adj + のに": "adj-い + のに",
  "N + なのに": "subst. + なのに",
  "な-adj + なのに": "adj-な + なのに",
  "い-adj + 場合は": "adj-い + 場合は",
  "V-ます stem + すぎます": "radical V-ます + すぎます",
  "V-ます stem + すぎました": "radical V-ます + すぎました",
  "drop い + すぎます": "tirar い + すぎます",
  "な-adj stem + すぎます": "radical adj-な + すぎます",
  "V-ます stem + やすいです": "radical V-ます + やすいです",
  "V-ます stem + にくいです": "radical V-ます + にくいです",
  "V-ます stem + そうです": "radical V-ます + そうです",
  "drop い + そうです": "tirar い + そうです",
  "な-adj stem + そうです": "radical adj-な + そうです",
  "ends in ない → なさそう!": "termina em ない → なさそう!",
  "N + のために": "subst. + のために",
  "L41 humble verb": "verbo humilde (L41)",
  "L41 respectful verb": "verbo respeitoso (L41)",
  "L41 downward verb": "verbo para baixo (L41)",
  "drop い + さ": "tirar い + さ",
  "drop だ + かどうか": "tirar だ + かどうか",
  "plain + かどうか": "simples + かどうか",
  "plain + か": "simples + か",
  "な-adj → で": "adj-な → で",
  "N + で": "subst. + で",
  "N + なので": "subst. + なので",
  "V plain + ので": "V simples + ので",
  "な-adj + なので": "adj-な + なので",
  "い-adj + ので": "adj-い + ので",
  "subject before Adj → のは": "sujeito antes de adj. → のは",
  "with 好き・上手・速い → のが": "com 好き・上手・速い → のが",
  "object of 忘れる → のを": "objeto de 忘れる → のを",
  "object of 知っている → のを": "objeto de 知っている → のを",
  "with 大好き → のが": "com 大好き → のが",
  "topic before Adj → のは": "tópico antes de adj. → のは",
  "with 速い/遅い → のが": "com 速い/遅い → のが",
  "cleft sentence → のは": "frase clivada → のは",
  "Group 2 → られる": "Grupo 2 → られる",
  "Group 1: る → られる": "Grupo 1: る → られる",
  "V-potential ようになりました": "V potencial ようになりました",
  "Group 2: る → れば": "Grupo 2: る → れば",
  "irregular stem よ-": "radical irregular よ-",
  "Group 1: u → e": "Grupo 1: u → e",
  "Group 2: る → ろ": "Grupo 2: る → ろ",
  "Group 1: く → け": "Grupo 1: く → け",
  "Group 1: む → め": "Grupo 1: む → め",
  "Group 1: つ → て": "Grupo 1: つ → て",
  "Group 1: す → せ": "Grupo 1: す → せ",
  "Dictionary form + な": "Forma de dicionário + な",
  "Dictionary form + な, never こな!": "Forma de dicionário + な, nunca こな!",
  "Group 2 → よう": "Grupo 2 → よう",
  "Group 1: る → ろう": "Grupo 1: る → ろう",
  "Group 1: る → れる": "Grupo 1: る → れる",
  "same as 書いて → た": "igual a 書いて → た",
  "same as 飲んで → だ": "igual a 飲んで → だ",
  "exception!": "exceção!",
  "Group 2": "Grupo 2",
  "な-adj → になります": "adj-な → になります",
  "noun → になります": "substantivo → になります",
  "Group 2 → る": "Grupo 2 → る",
  "irregular exception!": "exceção irregular!",
  "な-adj in disguise!": "adj-な disfarçado!",
  "noun → で": "substantivo → で",
  "Group 1 exception!": "exceção do Grupo 1!",
  "stem + たいです": "radical + たいです",
  "stem + たくないです": "radical + たくないです",
  "stem + たかったです": "radical + たかったです",
  "な-adj → でした": "adj-な → でした",
  "な-adj → じゃありませんでした": "adj-な → じゃありませんでした",
  "noun → でした": "substantivo → でした",
  "な-adj → じゃありません": "adj-な → じゃありません",
  "être au conditionnel + PP (agrees)": "être no conditionnel + PP (concorda)",
  "journalistic unconfirmed past": "passado jornalístico não confirmado",
  "conditionnel passé (agrees)": "conditionnel passé (concorda)",
  "general → de + infinitif": "geral → de + infinitif",
  "que + subjonctif irregular": "que + subjonctif irregular",
  "n'importe + person": "n’importe + pessoa",
  "n'importe + place": "n’importe + lugar",
  "n'importe + thing": "n’importe + coisa",
  "n'importe + time": "n’importe + tempo",
  "n'importe + manner": "n’importe + modo",
  "subject before verb": "sujeito antes do verbo",
  "direct object": "objeto direto",
  "same subject → infinitif!": "mesmo sujeito → infinitif!",
  "s'étant + PP (agrees)": "s’étant + PP (concorda)",
  "étant + PP (agrees)": "étant + PP (concorda)",
  "ayant + irregular PP": "ayant + PP irregular",
  "être (pl.) + PP agrees": "être (pl.) + PP concorda",
  "soit + PP (agrees)": "soit + PP (concorda)",
  "masc. sing. contraction": "contração masc. sing.",
  "masc. pl. contraction": "contração masc. pl.",
  "fem. pl. contraction": "contração fem. pl.",
  "irregular stem fass-": "radical irregular fass-",
  "irregular stem aill-": "radical irregular aill-",
  "irregular stem sach-": "radical irregular sach-",
  "irregular stem puiss-": "radical irregular puiss-",
  "irregular stem veuill-": "radical irregular veuill-",
  "ends in vowel + -ment": "termina em vogal + -ment",
  "the one irregular stem: ét-": "o único radical irregular: ét-",
  "keep the e before -ait": "mantenha o e antes de -ait",
  "infinitive + -ai": "infinitivo + -ai",
  "irregular stem ir-": "radical irregular ir-",
  "irregular stem fer-": "radical irregular fer-",
  "irregular stem pourr-": "radical irregular pourr-",
  "irregular stem ser-": "radical irregular ser-",
  "irregular stem aur-": "radical irregular aur-",
  "irregular stem viendr-": "radical irregular viendr-",
  "irregular stem verr-": "radical irregular verr-",
  "irregular stem saur-": "radical irregular saur-",
  "irregular stem devr-": "radical irregular devr-",
  "infinitive + -as": "infinitivo + -as",
  "infinitive + -ons": "infinitivo + -ons",
  "drop final -e + -ont": "tirar o -e final + -ont",
  "infinitive + -ez": "infinitivo + -ez",
  "Drop the -s on -er verbs": "Tire o -s em verbos em -er",
  "Drop the -s on va": "Tire o -s em va",
  "être → agrees with elle": "être → concorda com elle",
  "COD comes before avoir": "COD vem antes de avoir",
  "fem. pl. COD before avoir": "COD fem. pl. antes de avoir",
  "fem. sing. COD before avoir": "COD fem. sing. antes de avoir",
  "negation turns partitive to de": "a negação transforma o partitivo em de",
  "irregular past participle": "particípio passado irregular",
  "uses avoir + été": "usa avoir + été",
  "uses être": "usa être",
  "uses être + plural -s": "usa être + -s do plural",
  "uses être + feminine -e": "usa être + -e do feminino",
  "vowel elision": "elisão antes de vogal",
  "before infinitive + vowel": "antes de infinitivo + vogal",
  "add grave accent è": "adicione o acento grave è",
  "elide me before silent h": "elida me antes de h mudo",
  "no accent on nous": "sem acento em nous",
  "elide te before vowel": "elida te antes de vogal",
  "vowel liaison": "ligação vocálica",
  "starts with a vowel": "começa com vogal",
  city: "cidade",
  "masculine despite -e": "masculino apesar do -e",
  "double n": "n duplo",
};

export function localizeRelatedLessonLabelPt(label: string): string {
  return Object.hasOwn(PT_RELATED_LESSON_LABELS, label)
    ? PT_RELATED_LESSON_LABELS[label]
    : label;
}

export function localizeFormationExampleVerbPt(value: string): string {
  return Object.hasOwn(PT_FORMATION_EXAMPLE_VERBS, value)
    ? PT_FORMATION_EXAMPLE_VERBS[value]
    : value;
}

export function localizeFormationRowLabelPt(label: string): string {
  return Object.hasOwn(PT_FORMATION_ROW_LABELS, label)
    ? PT_FORMATION_ROW_LABELS[label]
    : label;
}

export function localizeFormationRowValuePt(value: string): string {
  return Object.hasOwn(PT_FORMATION_ROW_VALUES, value)
    ? PT_FORMATION_ROW_VALUES[value]
    : value;
}

export function localizeFormationIrregularsPt(value: string): string {
  return Object.hasOwn(PT_FORMATION_IRREGULARS, value)
    ? PT_FORMATION_IRREGULARS[value]
    : value;
}

export function localizeFormationDrillHintPt(hint: string): string {
  return Object.hasOwn(PT_DRILL_HINTS, hint) ? PT_DRILL_HINTS[hint] : hint;
}

export function localizeFormationDrillPromptPt(text: string): string {
  let out = text;
  const arrowIdx = out.indexOf(" → ");
  if (arrowIdx >= 0) {
    const prefix = out.slice(0, arrowIdx);
    const suffix = out.slice(arrowIdx + 3);
    const ptSuffix = Object.hasOwn(PT_DRILL_ARROW_SUFFIXES, suffix)
      ? PT_DRILL_ARROW_SUFFIXES[suffix]
      : suffix;
    const ptPrefix = prefix.replace(/\([^)]+\)/g, (match) =>
      Object.hasOwn(PT_DRILL_PARENS, match) ? PT_DRILL_PARENS[match] : match
    );
    return `${ptPrefix} → ${ptSuffix}`;
  }
  out = out.replace(/\([^)]+\)/g, (match) =>
    Object.hasOwn(PT_DRILL_PARENS, match) ? PT_DRILL_PARENS[match] : match
  );
  return out;
}
