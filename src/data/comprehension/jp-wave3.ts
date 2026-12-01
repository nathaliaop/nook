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
          "兵十[ひょうじゅう]が見[み]ていない間[あいだ]に、ごんはびくの魚[さかな]をどうしましたか。",
        options: [
          "川岸[かわぎし]の背[せ]の高[たか]い草[くさ]の奥[おく]に、びくを隠[かく]した。",
          "びくを丸[まる]ごと山[やま]の穴[あな]へ持[も]ち帰[かえ]った。",
          "魚[さかな]をつかみ出[だ]して、川[かわ]へ投[な]げ戻[もど]した。",
          "にごった川[かわ]のそばで、小魚[こざかな]を急[いそ]いで食[た]べてしまった。",
        ],
        correctIndex: 2,
        explanation:
          "While Hyoju looked away, Gon mischievously threw the fish back into the stream (「びくの魚をつかみ出して、次々と川へ投げ込みました」).",
        explanationPt:
          "Enquanto Hyoju estava distraído, Gon jogou os peixes de volta no riacho por travessura (「びくの魚をつかみ出して、次々と川へ投げ込みました」).",
      },
      {
        question: "最後[さいご]に太[ふと]いうなぎをつかもうとしたとき、どうなりましたか。",
        options: [
          "手[て]から滑[すべ]って首[くび]にきつく巻[ま]きつき、そのまま逃[に]げた。",
          "触[さわ]る前[まえ]に、にごった川[かわ]の中[なか]へ跳[は]ねて戻[もど]った。",
          "川岸[かわぎし]にあった兵十[ひょうじゅう]の網[あみ]に絡[から]まってしまった。",
          "足[あし]をかまれて、高[たか]い草[くさ]のかげに隠[かく]れることになった。",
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
          "ごんがいわしをやめて、山[やま]で栗[くり]や松茸[まつたけ]を集[あつ]めるようになったのはなぜですか。",
        options: [
          "葬式[そうしき]のあと、いわし屋[や]が村[むら]を通[とお]らなくなったから。",
          "兵十[ひょうじゅう]が裏口[うらぐち]に置[お]いたいわしに手[て]をつけなかったから。",
          "兵十[ひょうじゅう]は魚[さかな]より秋[あき]のきのこのほうが好[す]きだと分[わ]かったから。",
          "兵十[ひょうじゅう]がいわしを盗[ぬす]んだと疑[うたが]われて、殴[なぐ]られたのを知[し]ったから。",
        ],
        correctIndex: 3,
        explanation:
          "Gon felt even more remorseful after learning Hyoju was suspected of theft and beaten (「兵十が盗んだと疑われて殴られたのを知り」), so he began foraging in the hills himself.",
        explanationPt:
          "Gon sentiu ainda mais remorso ao saber que Hyoju foi acusado de roubo e agredido (「兵十が盗んだと疑われて殴られたのを知り」), então passou a colher alimentos na montanha por conta própria.",
      },
      {
        question:
          "兵十[ひょうじゅう]のお母[かあ]さんが亡[な]くなったと知[し]って、ごんは兵十[ひょうじゅう]のことをどう思[おも]いましたか。",
        options: [
          "山[やま]の穴[あな]の近[ちか]くにわなを仕掛[しか]けられるのではないかと怖[こわ]くなった。",
          "深[ふか]く後悔[こうかい]し、ひとりぼっちの兵十[ひょうじゅう]が自分[じぶん]に似[に]ていると感[かん]じた。",
          "こっそり来[き]ているのに気[き]づかない兵十[ひょうじゅう]に腹[はら]が立[た]った。",
          "うなぎを取[と]られたことを兵十[ひょうじゅう]が忘[わす]れたと思[おも]って安心[あんしん]した。",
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
          "兵十[ひょうじゅう]が神様[かみさま]にお礼[れい]を言[い]うつもりだと聞[き]いて、ごんはどうしましたか。",
        options: [
          "すぐに陰[かげ]から出[で]て、自分[じぶん]の正体[しょうたい]を明[あ]かした。",
          "次[つぎ]の日[ひ]から兵十[ひょうじゅう]の家[いえ]へ行[い]くのをやめることにした。",
          "少[すこ]し寂[さび]しく思[おも]いながらも、翌日[よくじつ]もまた栗[くり]を届[とど]け続[つづ]けた。",
          "加助[かすけ]が神様[かみさま]のしわざだと言[い]ったのを聞[き]いて誇[ほこ]らしくなった。",
        ],
        correctIndex: 2,
        explanation:
          "Though Gon felt a pang of loneliness hearing God get the credit, he still brought fresh chestnuts the next day (「少しさびしい気持ちになりました。それでも翌日も、ごんはまた新しい栗を抱えて」).",
        explanationPt:
          "Embora tenha ficado um pouco triste ao ouvir que Deus receberia os agradecimentos, Gon voltou no dia seguinte com novas castanhas (「少しさびしい気持ちになりました。それでも翌日も、ごんはまた新しい栗を抱えて」).",
      },
      {
        question:
          "ずっと栗[くり]を持[も]ってきていたのがごんだと、兵十[ひょうじゅう]はどうして気[き]づきましたか。",
        options: [
          "土間[どま]の隅[すみ]にきちんと積[つ]まれた栗[くり]の山[やま]を見[み]たから。",
          "加助[かすけ]が来[き]て、きのこを運[はこ]ぶごんを見[み]たと教[おし]えたから。",
          "ごんが物置[ものおき]の前[まえ]で栗[くり]の入[はい]ったかごを落[お]としたから。",
          "物置[ものおき]から山[やま]まで続[つづ]く栗[くり]の殻[から]を見[み]つけたから。",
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
        question: "二人[ふたり]の紳士[しんし]が喜[よろこ]んで山猫軒[やまねこけん]へ入[はい]ろうとしたのはなぜですか。",
        options: [
          "案内[あんない]の猟師[りょうし]が山[やま]の有名[ゆうめい]な宿[やど]として勧[すす]めていたから。",
          "道[みち]に迷[まよ]い、犬[いぬ]も倒[たお]れてしまい、寒[さむ]くておなかもすいていたから。",
          "夕方[ゆうがた]前[まえ]に急[きゅう]な大雨[おおあめ]が降[ふ]り出[だ]し、雨宿[あまやど]りしたかったから。",
          "新[あたら]しい弾[たま]を買[か]って、近[ちか]くの猟[りょう]の道[みち]を聞[き]きたかったから。",
        ],
        correctIndex: 1,
        explanation:
          "After losing their guide and seeing their dogs collapse, the two men were starving, freezing, and completely lost (「すっかりおなかがすいて寒くなった二人は、帰ろうとしても道がわかりません」).",
        explanationPt:
          "Depois de perderem o guia e verem os cães desmaiarem, os dois estavam famintos, com frio e sem saber o caminho de volta (「すっかりおなかがすいて寒くなった二人は、帰ろうとしても道がわかりません」).",
      },
      {
        question:
          "ガラスの扉[とびら]の裏[うら]には、どんな変[か]わった言葉[ことば]が書[か]かれていましたか。",
        options: [
          "鉄砲[てっぽう]を持[も]った猟師[りょうし]には温[あたた]かい料理[りょうり]を無料[むりょう]で出[だ]すこと。",
          "東京[とうきょう]から来[き]た客[きゃく]は特別[とくべつ]な個室[こしつ]へ案内[あんない]すること。",
          "犬[いぬ]を連[つ]れた客[きゃく]は暖炉[だんろ]のそばで温[あたた]まれること。",
          "太[ふと]っている人[ひと]や若[わか]い人[ひと]を特[とく]に大歓迎[だいかんげい]すること。",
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
          "二人[ふたり]の紳士[しんし]は最初[さいしょ]、「注文[ちゅうもん]の多[おお]い料理店[りょうりてん]」をどんな意味[いみ]だと思[おも]いましたか。",
        options: [
          "お客[きゃく]さんからの注文[ちゅうもん]が多[おお]くて繁盛[はんじょう]している有名[ゆうめい]な店[みせ]。",
          "高[たか]い西洋料理[せいようりょうり]のコースがたくさん並[なら]ぶ高級[こうきゅう]な店[みせ]。",
          "食堂[しょくどう]に着[つ]く前[まえ]に全[すべ]ての料理[りょうり]を頼[たの]まなければならない店[みせ]。",
          "厳[きび]しいイギリス風[ふう]の食事[しょくじ]マナーを守[まも]らなければならない店[みせ]。",
        ],
        correctIndex: 0,
        explanation:
          "Misreading the notice, they admired the place and assumed it must be a wildly popular restaurant (「きっと繁盛している有名な店なんだろう」).",
        explanationPt:
          "Interpretando mal o aviso, eles ficaram impressionados e imaginaram que fosse um restaurante famoso e muito movimentado (「きっと繁盛している有名な店なんだろう」).",
      },
      {
        question:
          "自分[じぶん]たちが食[た]べられそうだと二人[ふたり]が気[き]づいたのは、どの指示[しじ]を読[よ]んだときですか。",
        options: [
          "鉄砲[てっぽう]や弾[たま]、金属[きんぞく]の持[も]ち物[もの]を棚[たな]に置[お]くよう書[か]かれていたとき。",
          "壺[つぼ]のクリームを顔[かお]や手足[てあし]にたっぷり塗[ぬ]るよう書[か]かれていたとき。",
          "大[おお]きな壺[つぼ]の塩[しお]を体中[からだじゅう]によくもみ込[こ]むよう書[か]かれていたとき。",
          "廊下[ろうか]で泥[どろ]のついた靴[くつ]と外套[がいとう]を脱[ぬ]ぐよう書[か]かれていたとき。",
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
        question: "二人[ふたり]の紳士[しんし]は、どうやって不思議[ふしぎ]な料理店[りょうりてん]から助[たす]かりましたか。",
        options: [
          "自分[じぶん]たちの鉄砲[てっぽう]を使[つか]って後[うし]ろの扉[とびら]をこじ開[あ]けた。",
          "案内[あんない]の猟師[りょうし]が間[ま]に合[あ]って、山猫[やまねこ]たちを追[お]い払[はら]った。",
          "扉[とびら]の向[む]こうの声[こえ]をだまして、窓[まど]から外[そと]へ逃[に]げ出[だ]した。",
          "二匹[にひき]の犬[いぬ]が扉[とびら]を突[つ]き破[やぶ]って飛[と]び込[こ]み、家[いえ]が煙[けむり]のように消[き]えた。",
        ],
        correctIndex: 3,
        explanation:
          "Their two bear-like hounds smashed through the rear door and lunged ahead (「二匹の白熊のような犬が扉を突き破って飛び込んできました」), making the room vanish like smoke.",
        explanationPt:
          "Seus dois cães enormes arrombaram a porta de trás e avançaram (「二匹の白熊のような犬が扉を突き破って飛び込んできました」), fazendo o cômodo sumir como fumaça.",
      },
      {
        question:
          "東京[とうきょう]へ帰[かえ]ったあと、恐[おそ]ろしい体験[たいけん]のせいで二人[ふたり]にどんな影響[えいきょう]が残[のこ]りましたか。",
        options: [
          "西洋料理[せいようりょうり]も山[やま]へ行[い]くことも二度[にど]としなくなった。",
          "紙屑[かみくず]のようになった顔[かお]が、熱[あつ]いお湯[ゆ]に入[はい]っても元[もと]に戻[もど]らなかった。",
          "山[やま]に置[お]いてきた外套[がいとう]や靴[くつ]、鉄砲[てっぽう]が二度[にど]と戻[もど]ってこなかった。",
          "二匹[にひき]の犬[いぬ]が、それ以来[いらい]深[ふか]い森[もり]へ猟[りょう]に行[い]かなくなった。",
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
          "片目[かため]の老人[ろうじん]に出会[であ]ったあと、杜子春[とししゅん]はどうやって黄金[おうごん]を見[み]つけましたか。",
        options: [
          "洛陽[らくよう]の西門[せいもん]の下[した]に隠[かく]されていた地図[ちず]をたどった。",
          "以前[いぜん]住[す]んでいた屋敷[やしき]の裏[うら]の古[ふる]い石垣[いしがき]の下[した]を掘[ほ]った。",
          "月明[つきあ]かりの下[した]で自分[じぶん]の影[かげ]の頭[あたま]にあたる場所[ばしょ]を掘[ほ]った。",
          "不思議[ふしぎ]な竹[たけ]の杖[つえ]と引[ひ]き換[か]えに、車[くるま]いっぱいの黄金[おうごん]を手[て]に入[い]れた。",
        ],
        correctIndex: 2,
        explanation:
          "Following the old man's instruction, Toshishun dug where the head of his shadow fell under the moonlight (「今夜の月明かりの下で、お前の影の頭にあたる場所を掘ってみなさい」).",
        explanationPt:
          "Seguindo a orientação do velho, Toshishun cavou onde a cabeça de sua sombra caía à luz da lua (「今夜の月明かりの下で、お前の影の頭にあたる場所を掘ってみなさい」).",
      },
      {
        question:
          "三度目[さんどめ]に杜子春[とししゅん]がお金[かね]を断[ことわ]り、鉄冠子[てっかんし]の弟子[でし]になりたいと頼[たの]んだのはなぜですか。",
        options: [
          "人間[にんげん]の薄情[はくじょう]さにすっかり愛想[あいそ]が尽[つ]きたから。",
          "また大金[たいきん]を持[も]つと洛陽[らくよう]で盗賊[とうぞく]に狙[ねら]われると恐[おそ]れたから。",
          "仙人[せんにん]の術[じゅつ]を使[つか]って雲[くも]の上[うえ]を自由[じゆう]に旅[たび]したかったから。",
          "修行[しゅぎょう]をして老人[ろうじん]の恩[おん]に報[むく]いると約束[やくそく]していたから。",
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
          "天[てん]へ昇[のぼ]る前[まえ]に、鉄冠子[てっかんし]は杜子春[とししゅん]にどんな厳[きび]しい決[き]まりを命[めい]じましたか。",
        options: [
          "山[やま]の絶壁[ぜっぺき]で夜明[よあ]けまで目[め]を閉[と]じてはならないこと。",
          "何[なに]が起[お]ころうとも、決[けっ]して一言[ひとこと]も声[こえ]を出[だ]してはならないこと。",
          "一晩中[ひとばんじゅう]、竹[たけ]の杖[つえ]から手[て]を離[はな]してはならないこと。",
          "現[あらわ]れる化[ば]け物[もの]や鬼[おに]の顔[かお]を直接[ちょくせつ]見[み]てはならないこと。",
        ],
        correctIndex: 1,
        explanation:
          "Tekkanshi commanded him to sit on the rock and never make a single sound no matter what occurred (「何が起ころうとも、決して一言も声を出してはならぬ」).",
        explanationPt:
          "Tekkanshi ordenou que ele permanecesse sentado na rocha sem emitir uma única palavra, ocorresse o que ocorresse (「何が起ころうとも、決して一言も声を出してはならぬ」).",
      },
      {
        question:
          "地獄[じごく]での試練[しれん]の中[なか]、杜子春[とししゅん]の固[かた]い決意[けつい]が初[はじ]めて揺[ゆ]らいだのはどんなときですか。",
        options: [
          "金色[きんいろ]のよろいを着[き]た大男[おおおとこ]に槍[やり]で脅[おど]されたとき。",
          "暗[くら]い広間[ひろま]に閻魔大王[えんまだいおう]の雷[かみなり]のような声[こえ]が響[ひび]いたとき。",
          "剣[つるぎ]の山[やま]へ投[な]げ込[こ]まれ、炎[ほのお]で焼[や]かれたとき。",
          "閻魔大王[えんまだいおう]が父親[ちちおや]と母親[ははおや]をここへ連[つ]れてくるよう命[めい]じたとき。",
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
          "杜子春[とししゅん]がついに沈黙[ちんもく]を破[やぶ]って「お母[かあ]さん」と叫[さけ]んでしまったきっかけは何[なん]ですか。",
        options: [
          "答[こた]えなければ馬[うま]に変[か]えてしまうと鬼[おに]たちに脅[おど]されたこと。",
          "父親[ちちおや]が閻魔大王[えんまだいおう]に許[ゆる]しを請[こ]うよう頼[たの]んだこと。",
          "傷[きず]ついた母親[ははおや]が、息子[むすこ]の幸[しあわ]せのためにそのまま黙[だま]っているよう優[やさ]しく言[い]ったこと。",
          "鉄冠子[てっかんし]が地獄[じごく]に現[あらわ]れて、沈黙[ちんもく]の約束[やくそく]を解[と]いたこと。",
        ],
        correctIndex: 2,
        explanation:
          "Hearing his suffering mother selflessly tell him to stay silent if it brought him happiness broke his resolve (「お前が幸せになれるのなら、そのまま黙っておいで」).",
        explanationPt:
          "Ouvir sua mãe sofrendo pedir com ternura que ele continuasse calado se isso o fizesse feliz quebrou sua resistência (「お前が幸せになれるのなら、そのまま黙っておいで」).",
      },
      {
        question:
          "仙人[せんにん]になれなかったあと、杜子春[とししゅん]はどう生[い]きることに決[き]めましたか。",
        options: [
          "家[いえ]と桃[もも]の畑[はたけ]をもらい、人間[にんげん]らしく正直[しょうじき]に暮[く]らしていくこと。",
          "もう一度[いちど]峨眉山[がびさん]へ戻[もど]り、沈黙[ちんもく]の修行[しゅぎょう]に挑戦[ちょうせん]すること。",
          "洛陽[らくよう]へ戻[もど]り、以前[いぜん]自分[じぶん]を見捨[みす]てた知[し]り合[あ]いを探[さが]すこと。",
          "小[ちい]さな商売[しょうばい]を始[はじ]めるため、鉄冠子[てっかんし]に最後[さいご]の黄金[おうごん]を頼[たの]むこと。",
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
          "母親[ははおや]の人魚[にんぎょ]が、生[う]まれたばかりの赤[あか]ちゃんを海辺[うみべ]の神社[じんじゃ]の近[ちか]くに置[お]いたのはなぜですか。",
        options: [
          "北[きた]の岩場[いわば]で漁師[りょうし]たちに追[お]われていたから。",
          "人間[にんげん]は優[やさ]しいと信[しん]じ、暗[くら]く冷[つめ]たい海[うみ]より幸[しあわ]せに育[そだ]ってほしかったから。",
          "年[とし]をとった蝋燭屋[ろうそくや]の夫婦[ふうふ]と以前[いぜん]から知[し]り合[あ]いだったから。",
          "冬[ふゆ]の嵐[あらし]が終[お]わったらすぐ迎[むか]えに戻[もど]るつもりだったから。",
        ],
        correctIndex: 1,
        explanation:
          "Believing humans had kind hearts, the mother felt it was too pitiful to raise her baby in the dark, cold sea (「暗く冷たい海の中で育てるのはかわいそうだと考えた母親は」).",
        explanationPt:
          "Acreditando na bondade humana, a mãe achou cruel demais criar a filha no mar escuro e gelado (「暗く冷たい海の中で育てるのはかわいそうだと考えた母親は」).",
      },
      {
        question:
          "赤[あか]ちゃんの下半身[かはんしん]が魚[さかな]の尾[お]だと知[し]ったとき、おじいさんとおばあさんはどうしましたか。",
        options: [
          "急[いそ]いで神社[じんじゃ]へ戻[もど]り、神職[しんしょく]に相談[そうだん]した。",
          "港町[みなとまち]に恐[おそ]ろしい嵐[あらし]を呼[よ]ぶのではないかと心配[しんぱい]した。",
          "すぐに北[きた]の浜辺[はまべ]へ返[かえ]しに行[い]こうとした。",
          "神様[かみさま]からの授[さず]かりものだと喜[よろこ]び、人目[ひとめ]につかないよう大切[たいせつ]に育[そだ]てた。",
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
          "遠[とお]くの港[みなと]からも船乗[ふなの]りたちが赤[あか]い絵[え]の蝋燭[ろうそく]を買[か]いに来[き]たのはなぜですか。",
        options: [
          "神社[じんじゃ]にお供[そな]えした燃[も]えさしを持[も]っていると、大嵐[おおあらし]でも船[ふね]が沈[しず]まないと評判[ひょうばん]になったから。",
          "赤[あか]い絵[え]の具[ぐ]が深[ふか]い霧[きり]の中[なか]でも明[あか]るく光[ひか]り、船[ふね]を導[みちび]くと言[い]われていたから。",
          "南[みなみ]の港[みなと]で売[う]っている白[しろ]い蝋燭[ろうそく]より二倍[にばい]長[なが]く燃[も]えたから。",
          "店[みせ]の奥[おく]にいる不思議[ふしぎ]な絵描[えか]きの姿[すがた]を一目[ひとめ]見[み]たかったから。",
        ],
        correctIndex: 0,
        explanation:
          "Word spread that keeping the stub of an offered red-painted candle as a charm prevented ships from sinking in any storm (「燃えさしをお守りとして持っていると、どんな大嵐の日でも船が沈まない」).",
        explanationPt:
          "Espalhou-se o rumor de que guardar o toco da vela ofertada como amuleto impedia que navios afundassem mesmo nas piores tempestades (「燃えさしをお守りとして持っていると、どんな大嵐の日でも船が沈まない」).",
      },
      {
        question:
          "優[やさ]しかった養父母[ようふぼ]が、人魚[にんぎょ]の娘[むすめ]を売[う]ることに同意[どうい]してしまったのはなぜですか。",
        options: [
          "娘[むすめ]自身[じしん]が温[あたた]かい南[みなみ]の海[うみ]を見[み]に行[い]きたいと頼[たの]んだから。",
          "客[きゃく]の少[すく]ない冬[ふゆ]の間[あいだ]に蝋燭屋[ろうそくや]が借金[しゃっきん]を抱[かか]えたから。",
          "香具師[やし]が積[つ]み上[あ]げた黄金[おうごん]を見[み]ているうちに、欲[よく]に目[め]がくらんだから。",
          "町[まち]の人[ひと]たちに人魚[にんぎょ]を追[お]い出[だ]さないと届[とど]け出[で]ると言[い]われたから。",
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
          "連[つ]れ去[さ]られる前[まえ]の夜[よる]、人魚[にんぎょ]の娘[むすめ]は何[なに]を残[のこ]しましたか。",
        options: [
          "本当[ほんとう]の母親[ははおや]が北[きた]のどこに住[す]んでいるか書[か]いた手紙[てがみ]。",
          "神社[じんじゃ]の階段[かいだん]のそばに置[お]いた筆[ふで]と赤[あか]い絵[え]の具[ぐ]の瓶[びん]。",
          "香具師[やし]の船[ふね]を細[こま]かく描[えが]いた大[おお]きな蝋燭[ろうそく]。",
          "絵[え]も描[か]かず、上[うえ]から下[した]まで真[ま]っ赤[か]に塗[ぬ]りつぶした二[に]、三本[さんぼん]の蝋燭[ろうそく]。",
        ],
        correctIndex: 3,
        explanation:
          "Weeping on her last night, she painted two or three candles completely solid red from top to bottom without any pictures (「二、三本の蝋燭を、絵も描かず上から下まで真っ赤に塗りつぶして残しました」).",
        explanationPt:
          "Chorando em sua última noite, ela pintou duas ou três velas inteiramente de vermelho, sem nenhum desenho (「二、三本の蝋燭を、絵も描かず上から下まで真っ赤に塗りつぶして残しました」).",
      },
      {
        question:
          "髪[かみ]の濡[ぬ]れた見知[みし]らぬ女[おんな]の人[ひと]が神社[じんじゃ]で真[ま]っ赤[か]な蝋燭[ろうそく]を灯[とも]すと、すぐどうなりましたか。",
        options: [
          "蝋燭屋[ろうそくや]が火事[かじ]になり、夫婦[ふうふ]は逃[に]げ出[だ]すことになった。",
          "激[はげ]しい嵐[あらし]と大波[おおなみ]が急[きゅう]に起[お]こり、香具師[やし]の船[ふね]が海[うみ]に呑[の]み込[こ]まれた。",
          "鉄[てつ]の檻[おり]が壊[こわ]れて、人魚[にんぎょ]は無事[ぶじ]に港[みなと]へ泳[およ]ぎ戻[もど]った。",
          "港[みなと]の漁船[ぎょせん]が暗[くら]くなる前[まえ]に急[いそ]いで岸[きし]へ引[ひ]き返[かえ]した。",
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
        question: "「304・あかり」と書[か]かれた真鍮[しんちゅう]の鍵[かぎ]は、どこで見[み]つかりましたか。",
        options: [
          "居間[いま]にあった古[ふる]い宿帳[やどちょう]の間[あいだ]に挟[はさ]まっていた。",
          "庭[にわ]の大[おお]きな銀杏[いちょう]の枝[えだ]に掛[か]かっていた。",
          "蔵[くら]を片[かた]づけていたとき、古[ふる]い座布団[ざぶとん]の箱[はこ]の奥[おく]から出[で]てきた。",
          "フロントの裏[うら]にある鍵[かぎ]のかかった木[き]の引[ひ]き出[だ]しの中[なか]。",
        ],
        correctIndex: 2,
        explanation:
          "While helping tidy the storehouse, the narrator moved a box of old cushions and the brass key rolled out from the back of the shelf (「古い座布団の箱を動かすと、棚の奥から小さな真鍮の鍵がころんと落ちてきました」).",
        explanationPt:
          "Enquanto ajudava a arrumar o depósito, a narradora moveu uma caixa de almofadas antigas e a chave de latão caiu do fundo da prateleira (「古い座布団の箱を動かすと、棚の奥から小さな真鍮の鍵がころんと落ちてきました」).",
      },
      {
        question: "木札[きふだ]の部屋番号[へやばんごう]を見[み]て、「私[わたし]」が不思議[ふしぎ]に思[おも]ったのはなぜですか。",
        options: [
          "旅館[りょかん]の客室[きゃくしつ]は三階[さんがい]の303号室[ごうしつ]までしかないはずだから。",
          "304号室[ごうしつ]は昔[むかし]から家族[かぞく]だけが使[つか]う部屋[へや]だったから。",
          "この旅館[りょかん]では番号[ばんごう]ではなく季節[きせつ]の花[はな]の名前[なまえ]を使[つか]っているから。",
          "木札[きふだ]に祖母[そぼ]とまったく同[おな]じ名前[なまえ]が書[か]かれていたから。",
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
        question: "「304号室[ごうしつ]」とは、本当[ほんとう]は何[なん]のことでしたか。",
        options: [
          "古[ふる]い蔵[くら]の中[なか]に作[つく]られた日当[ひあ]たりのよいアトリエ。",
          "露天風呂[ろてんぶろ]の奥[おく]の竹林[ちくりん]の向[む]こうにある、小[ちい]さな杉造[すぎづく]りの離[はな]れ。",
          "改装[かいそう]のときになくなった四階[よんかい]の屋根裏部屋[やねうらべや]。",
          "谷[たに]の温泉[おんせん]を見渡[みわた]せる川辺[かわべ]の静[しず]かな茶室[ちゃしつ]。",
        ],
        correctIndex: 1,
        explanation:
          "Her grandmother explained it was a small cedar annex beyond the bamboo grove that her grandfather playfully called '304' (「昔、あの向こうに小さな杉造りの離れがあったんだよ」).",
        explanationPt:
          "A avó explicou que era um pequeno pavilhão de cedro além do bambuzal, apelidado de '304' pelo avô (「昔、あの向こうに小さな杉造りの離れがあったんだよ」).",
      },
      {
        question: "四年目[よねんめ]の秋[あき]に、離[はな]れが閉[と]じられてしまったのはなぜですか。",
        options: [
          "祖父[そふ]が引退[いんたい]して秋[あき]の予約[よやく]を受[う]けなくなったから。",
          "紅葉[こうよう]の季節[きせつ]に伊豆[いず]の山間[やまあい]を訪[おとず]れる客[きゃく]が減[へ]ったから。",
          "あかりさんが他[ほか]の人[ひと]を泊[と]めないでほしいと頼[たの]んだから。",
          "大[おお]きな台風[たいふう]で離[はな]れへ続[つづ]く小道[こみち]が崩[くず]れてしまったから。",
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
          "離[はな]れの小[ちい]さな桐[きり]の箱[はこ]の中[なか]から、何[なに]が見[み]つかりましたか。",
        options: [
          "色[いろ]あせていない絵[え]が描[か]かれた厚手[あつで]のスケッチブックと一通[いっつう]の手紙[てがみ]。",
          "水彩[すいさい]の筆[ふで]のセットと予備[よび]の木札[きふだ]。",
          "額[がく]に入[はい]ったあかりさんの肖像画[しょうぞうが]と古[ふる]い秋[あき]の宿帳[やどちょう]。",
          "旅行[りょこう]の日記[にっき]に挟[はさ]まれた金色[きんいろ]の銀杏[いちょう]の押[お]し葉[ば]。",
        ],
        correctIndex: 0,
        explanation:
          "Opening the paulownia box on the tatami revealed a thick sketchbook and one letter (「中には厚手のスケッチブックと一通の手紙が納められていました」).",
        explanationPt:
          "Ao abrir a caixa de paulônia no tatame, ela encontrou um caderno grosso de esboços e uma carta (「中には厚手のスケッチブックと一通の手紙が納められていました」).",
      },
      {
        question:
          "あかりさんが四十年前[よんじゅうねんまえ]に304号室[ごうしつ]へスケッチブックを残[のこ]していったのはなぜですか。",
        options: [
          "外国[がいこく]へ出発[しゅっぱつ]するときに急[いそ]いでいて忘[わす]れてしまったから。",
          "すべての絵[え]を額[がく]に入[い]れてロビーに飾[かざ]ってほしかったから。",
          "立派[りっぱ]な画家[がか]になって戻[もど]る日[ひ]まで、絵[え]の原点[げんてん]である部屋[へや]に預[あず]けておきたかったから。",
          "留学中[りゅうがくちゅう]は水彩画[すいさいが]を描[か]くのをやめるつもりだったから。",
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
          "ロビーで桐[きり]の箱[はこ]と真鍮[しんちゅう]の鍵[かぎ]を差[さ]し出[だ]されたとき、あかりさんはどんな様子[ようす]でしたか。",
        options: [
          "昔[むかし]の学生時代[がくせいじだい]の絵[え]を見[み]て、照[て]れくさそうに笑[わら]った。",
          "静[しず]かにお礼[れい]を言[い]い、今夜[こんや]は昔[むかし]の離[はな]れに泊[と]まりたいと頼[たの]んだ。",
          "預[あず]けたことを忘[わす]れていて、最初[さいしょ]は不思議[ふしぎ]そうな顔[かお]をした。",
          "涙[なみだ]を浮[う]かべて深[ふか]く感動[かんどう]し、祖母[そぼ]の手[て]をぎゅっと握[にぎ]りしめた。",
        ],
        correctIndex: 3,
        explanation:
          "Amazed they had kept it safe for forty years, Akari wiped away glistening tears and gripped the grandmother's hands tightly (「目尻に光る涙を拭いながら、彼女は祖母の手をぎゅっと握りしめました」).",
        explanationPt:
          "Emocionada por terem guardado tudo por quarenta anos, Akari enxugou as lágrimas e segurou firme as mãos da avó (「目尻に光る涙を拭いながら、彼女は祖母の手をぎゅっと握りしめました」).",
      },
      {
        question: "次[つぎ]の朝[あさ]、あかりさんは旅館[りょかん]のために何[なに]を作[つく]ってくれましたか。",
        options: [
          "ロビーでお茶[ちゃ]を出[だ]す「私[わたし]」と祖母[そぼ]の似顔絵[にがおえ]。",
          "銀杏[いちょう]の木漏[こも]れ日[び]を浴[あ]びる旅館[りょかん]の新[あたら]しい水彩画[すいさいが]。",
          "「木漏[こも]れ日[び]旅館[りょかん]」と手描[てが]きした木[き]の看板[かんばん]。",
          "竹林[ちくりん]の離[はな]れを描[か]いた新[あたら]しいスケッチブック。",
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
          "そらはどうやって青[あお]い自転車[じてんしゃ]で夕方[ゆうがた]の空[そら]へ飛[と]びますか。",
        options: [
          "静[しず]かな海[うみ]のほうへ丘[おか]を速[はや]く下[くだ]る。",
          "前[まえ]のかごの金色[きんいろ]のランプをつける。",
          "丘[おか]の上[うえ]の広場[ひろば]へ行[い]って、銀色[ぎんいろ]のベルを鳴[な]らす。",
          "ふくろうの局長[きょくちょう]さんが強[つよ]い風[かぜ]を送[おく]るのを待[ま]つ。",
        ],
        correctIndex: 2,
        explanation:
          "At sunset, Sora visits the hilltop square and rings the silver bell on his blue bicycle (「丘の上の広場へ行き、古い青い自転車の銀色のベルをちりんと鳴らしました」), lifting the wheels off the ground.",
        explanationPt:
          "Ao pôr do sol, Sora vai à praça no alto da colina e toca a campainha prateada da bicicleta azul (「丘の上の広場へ行き、古い青い自転車の銀色のベルをちりんと鳴らしました」), fazendo as rodas subirem ao céu.",
      },
      {
        question: "白[しろ]い雲[くも]の上[うえ]に着[つ]くと、そこに何[なに]がありますか。",
        options: [
          "あたたかいランプがついた、赤[あか]い屋根[やね]の小[ちい]さな郵便局[ゆうびんきょく]。",
          "空[そら]を飛[と]ぶ郵便屋[ゆうびんや]さんがたくさんいるにぎやかな駅[えき]。",
          "星[ほし]の湖[みずうみ]のそばに立[た]っている木[き]のポスト。",
          "海[うみ]の上[うえ]の道[みち]を照[て]らす高[たか]い灯台[とうだい]。",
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
        question: "「雲[くも]の上[うえ]郵便局[ゆうびんきょく]」には、どんな手紙[てがみ]が集[あつ]まりますか。",
        options: [
          "雨[あめ]で住所[じゅうしょ]が消[き]えてしまったふつうのはがき。",
          "海[うみ]の向[む]こうの遠[とお]い町[まち]から送[おく]られた誕生日[たんじょうび]のカード。",
          "夜中[よなか]に町[まち]の赤[あか]いポストへ入[い]れられたひみつのメモ。",
          "声[こえ]に出[だ]せず、人[ひと]が心[こころ]の中[なか]だけで書[か]いた手紙[てがみ]。",
        ],
        correctIndex: 3,
        explanation:
          "The passage explains that the letters drifting up on the night breeze are ones people wrote only in their hearts (「この郵便局に届くのは、人が心の中だけで書いた手紙です」).",
        explanationPt:
          "O texto explica que as cartas trazidas pela brisa noturna são aquelas que as pessoas escreveram apenas no coração (「この郵便局に届くのは、人が心の中だけで書いた手紙です」).",
      },
      {
        question: "光[ひか]っている黄色[きいろ]い封筒[ふうとう]は、だれからだれへの手紙[てがみ]ですか。",
        options: [
          "新[あたら]しい住所[じゅうしょ]を知[し]らないゆうと君[くん]から、めいちゃんへの手紙[てがみ]。",
          "先月[せんげつ]引[ひ]っ越[こ]しためいちゃんから、一番[いちばん]の友達[ともだち]のゆうと君[くん]への手紙[てがみ]。",
          "ふくろうの局長[きょくちょう]さんから、町[まち]のさびしい男[おとこ]の子[こ]への手紙[てがみ]。",
          "めいちゃんから、海辺[うみべ]の町[まち]の前[まえ]の学校[がっこう]の先生[せんせい]への手紙[てがみ]。",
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
          "ゆうと君[くん]の町[まち]へ行[い]く途中[とちゅう]で、そらはどんな大変[たいへん]なことにあい、どうやって乗[の]り越[こ]えましたか。",
        options: [
          "暗[くら]い雨雲[あまぐも]に出会[であ]ったが、ランタンをつけて一生懸命[いっしょうけんめい]ペダルをこいだ。",
          "強[つよ]い風[かぜ]で道[みち]に迷[まよ]ったが、ふくろうの局長[きょくちょう]さんが案内[あんない]してくれた。",
          "濃[こ]い霧[きり]で家[いえ]が見[み]えなくなったが、銀色[ぎんいろ]のベルで霧[きり]を晴[は]らした。",
          "夜[よる]の風[かぜ]で車輪[しゃりん]が凍[こお]ったので、早[はや]く地面[じめん]へ降[お]りた。",
        ],
        correctIndex: 0,
        explanation:
          "Facing a huge dark rain cloud, Sora switched on his handlebar lantern and pedaled with all his strength (「ハンドルにつけたランタンを明るく灯し、一生懸命ペダルをこぎました」).",
        explanationPt:
          "Diante de uma grande nuvem escura de chuva, Sora acendeu a lanterna no guidão e pedalou com toda a força (「ハンドルにつけたランタンを明るく灯し、一生懸命ペダルをこぎました」).",
      },
      {
        question: "めいちゃんの黄色[きいろ]い手紙[てがみ]は、どうやってゆうと君[くん]に届[とど]きましたか。",
        options: [
          "そらが門[もん]の前[まえ]の赤[あか]いポストにそっと入[い]れた。",
          "窓[まど]のそばで起[お]きたゆうと君[くん]が、そらから直接[ちょくせつ]受[う]け取[と]った。",
          "窓辺[まどべ]で金色[きんいろ]の小[ちい]さな光[ひかり]になり、ゆうと君[くん]の夢[ゆめ]の中[なか]へ届[とど]いた。",
          "折[お]りたたんだはがきになって、朝[あさ]までゆうと君[くん]の机[つくえ]の上[うえ]に置[お]かれた。",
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
          "めいちゃんのあたたかい夢[ゆめ]から目[め]が覚[さ]めたあと、ゆうと君[くん]はすぐ何[なに]をしましたか。",
        options: [
          "空[そら]を飛[と]ぶ青[あお]い自転車[じてんしゃ]を探[さが]しに丘[おか]の広場[ひろば]へ走[はし]った。",
          "はがきに青[あお]い海[うみ]とひまわりの絵[え]を描[か]いて、めいちゃんへ返事[へんじ]を書[か]いた。",
          "部屋[へや]の窓辺[まどべ]で光[ひか]る黄色[きいろ]い封筒[ふうとう]を探[さが]した。",
          "その朝[あさ]、両親[りょうしん]にめいちゃんの新[あたら]しい学校[がっこう]へ電話[でんわ]してほしいと頼[たの]んだ。",
        ],
        correctIndex: 1,
        explanation:
          "Yuto immediately hurried to his desk, drew a blue sea and sunflowers in crayon, and wrote a cheerful message to Mei (「クレヨンで青い海とひまわりの絵を描き、「めいちゃん、元気？　夏休みにまた遊ぼうね」と大きな字で書きました」).",
        explanationPt:
          "Yuto correu para a escrivaninha, desenhou um mar azul e girassóis com giz de cera e escreveu um recado carinhoso para Mei (「クレヨンで青い海とひまわりの絵を描き、「めいちゃん、元気？　夏休みにまた遊ぼうね」と大きな字で書きました」).",
      },
      {
        question:
          "昼[ひる]に赤[あか]いポストから郵便[ゆうびん]を集[あつ]めたとき、そらがうれしそうに笑[わら]ったのはなぜですか。",
        options: [
          "ポストが空[から]で、昼[ひる]の仕事[しごと]を早[はや]く終[お]われると分[わ]かったから。",
          "雲[くも]の上[うえ]郵便局[ゆうびんきょく]へのお礼[れい]の手紙[てがみ]を見[み]つけたから。",
          "その朝[あさ]、めいちゃんからゆうと君[くん]へ二枚目[にまいめ]のはがきが届[とど]いていたから。",
          "ゆうと君[くん]のクレヨンの絵[え]のはがきを見[み]て、めいちゃんの気持[きも]ちが届[とど]いたと知[し]ったから。",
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
        question: "みかんは毎朝[まいあさ]八時[はちじ]になると、何[なに]をしますか。",
        options: [
          "小[ちい]さな紺色[こんいろ]の帽子[ぼうし]をかぶって、改札[かいさつ]の横[よこ]にすわる。",
          "ホームを歩[ある]いて、着[つ]いたローカル線[せん]の電車[でんしゃ]を見[み]てまわる。",
          "駅[えき]の売店[ばいてん]の窓[まど]の中[なか]から通勤[つうきん]のお客[きゃく]さんにあいさつする。",
          "朝[あさ]の混[こ]む時間[じかん]が終[お]わるまで、日向[ひなた]のベンチで寝[ね]ている。",
        ],
        correctIndex: 0,
        explanation:
          "At eight every morning, Mikan wears her small navy cap and takes her place next to the ticket gate (「朝八時になると、みかんは小さな紺色の帽子をかぶって改札の横にすわります」).",
        explanationPt:
          "Às oito da manhã, Mikan coloca seu pequeno quepe azul-marinho e se senta ao lado da catraca (「朝八時になると、みかんは小さな紺色の帽子をかぶって改札の横にすわります」).",
      },
      {
        question:
          "みかんが正式[せいしき]な駅長[えきちょう]になってから、静[しず]かだった駅[えき]はどう変[か]わりましたか。",
        options: [
          "古[ふる]い木造[もくぞう]の駅[えき]が新[あたら]しくて大[おお]きな建物[たてもの]に変[か]わった。",
          "みかんに朝[あさ]ごはんをあげるため、地元[じもと]の人[ひと]が早[はや]く駅[えき]へ来[く]るようになった。",
          "週末[しゅうまつ]に遠[とお]くから電車[でんしゃ]に乗[の]ってみかんに会[あ]いに来[く]るお客[きゃく]さんが増[ふ]えた。",
          "秋[あき]だけ止[と]まる特急[とっきゅう]電車[でんしゃ]がこの駅[えき]に増[ふ]えた。",
        ],
        correctIndex: 2,
        explanation:
          "Once stray Mikan became official stationmaster, weekend visitors riding the train from afar increased (「週末に遠くから電車に乗って会いに来るお客さんが増えました」).",
        explanationPt:
          "Depois que a gata de rua Mikan virou chefe oficial, aumentou o número de visitantes que vêm de longe de trem nos fins de semana para conhecê-la (「週末に遠くから電車に乗って会いに来るお客さんが増えました」).",
      },
      {
        question: "お昼寝[ひるね]をしているみかんがぱっと目[め]を開[あ]けるのは、どんなときですか。",
        options: [
          "売店[ばいてん]のおばさんがおやつをくれようと中[なか]へ呼[よ]ぶとき。",
          "帰[かえ]りの高校生[こうこうせい]たちが背中[せなか]をなでてくれるとき。",
          "週末[しゅうまつ]の観光客[かんこうきゃく]がベンチのそばで写真[しゃしん]を撮[と]るとき。",
          "ガタンゴトンと電車[でんしゃ]が駅[えき]に着[つ]く音[おと]が聞[き]こえたとき。",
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
          "家[いえ]で随筆集[ずいひつしゅう]を読[よ]んでいたとき、八十四[はちじゅうよん]ページの間[あいだ]から何[なに]が落[お]ちてきましたか。",
        options: [
          "鴨川[かもがわ]のそばで撮[と]った大学生[だいがくせい]の友達[ともだち]二人[ふたり]の古[ふる]い写真[しゃしん]。",
          "乾[かわ]いたもみじの葉[は]と、三十年[さんじゅうねん]前[まえ]の日付[ひづけ]がある折[お]りたたまれた便箋[びんせん]。",
          "「S.M.」と書[か]かれた京都[きょうと]の古本屋[ふるほんや]の古[ふる]いレシート。",
          "急[きゅう]な転勤[てんきん]について手書[てが]きされたしおり。",
        ],
        correctIndex: 1,
        explanation:
          "From page eighty-four fell a dried maple leaf and a folded letter dated thirty years earlier (「一枚の乾いたもみじの葉と、折りたたまれた便箋がすべり落ちました」).",
        explanationPt:
          "Da página oitenta e quatro caíram uma folha seca de bordo e uma folha de carta dobrada de trinta anos atrás (「一枚の乾いたもみじの葉と、折りたたまれた便箋がすべり落ちました」).",
      },
      {
        question:
          "翌週[よくしゅう]、「私[わたし]」がもう一度[いちど]その古本屋[ふるほんや]へ行[い]ったのはなぜですか。",
        options: [
          "同[おな]じ作家[さっか]の別[べつ]の随筆集[ずいひつしゅう]を探[さが]すため。",
          "健太[けんた]というお客[きゃく]さんが今[いま]も来[き]ているか聞[き]くため。",
          "日焼[ひや]けしたページがあったので本[ほん]を交換[こうかん]してもらうため。",
          "手紙[てがみ]と裏表紙[うらびょうし]の薄[うす]い「S.M.」という文字[もじ]が気[き]になったから。",
        ],
        correctIndex: 3,
        explanation:
          "Intrigued by the letter and the penciled initials, the narrator returned to show the note to the shopkeeper (「気になった私はその古本屋を再訪し、白髪の優しそうな店主にそっと手紙を見せてみました」).",
        explanationPt:
          "Curiosa por causa da carta e das iniciais a lápis, a narradora voltou ao sebo para mostrar o bilhete ao dono (「気になった私はその古本屋を再訪し、白髪の優しそうな店主にそっと手紙を見せてみました」).",
      },
      {
        question:
          "手紙[てがみ]を読[よ]んだ店主[てんしゅ]は、どんな驚[おどろ]くような事実[じじつ]を明[あ]かしましたか。",
        options: [
          "連絡[れんらく]が途切[とぎ]れた学生時代[がくせいじだい]の親友[しんゆう]に昔[むかし]貸[か]した、自分[じぶん]の本[ほん]だったこと。",
          "健太[けんた]が昔[むかし]京都[きょうと]でこの古本屋[ふるほんや]を開[ひら]いた前[まえ]の店主[てんしゅ]だったこと。",
          "卒業[そつぎょう]前[まえ]に店主[てんしゅ]自身[じしん]がその手紙[てがみ]を書[か]いて本[ほん]に隠[かく]していたこと。",
          "学生時代[がくせいじだい]の親友[しんゆう]がちょうど一週間[いっしゅうかん]前[まえ]にその本[ほん]を店[みせ]へ届[とど]けていたこと。",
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
          "茶葉[ちゃば]を摘[つ]み取[と]る二[に]、三週間前[さんしゅうかんまえ]から日光[にっこう]をさえぎって育[そだ]てるのはなぜですか。",
        options: [
          "五月[ごがつ]の大雨[おおあめ]や川霧[かわぎり]からやわらかい新芽[しんめ]を守[まも]るため。",
          "石臼[いしうす]に入[い]れやすいように葉[は]を小[ちい]さく育[そだ]てるため。",
          "渋[しぶ]みを少[すく]なくして、深[ふか]いうま味[み]と鮮[あざ]やかな緑色[みどりいろ]を生[う]み出[だ]すため。",
          "収穫[しゅうかく]を遅[おく]らせて、茎[くき]や葉脈[ようみゃく]を自然[しぜん]にやわらかくするため。",
        ],
        correctIndex: 2,
        explanation:
          "Blocking direct sunlight lowers astringency and produces rich umami and vivid green leaves (「太陽の光を抑えることで渋みが少なくなり、深いうま味と鮮やかな緑色が生まれる」).",
        explanationPt:
          "Reduzir a luz solar diminui o amargor e gera umami profundo e um verde vibrante (「太陽の光を抑えることで渋みが少なくなり、深いうま味と鮮やかな緑色が生まれる」).",
      },
      {
        question:
          "職人[しょくにん]さんが手[て]で摘[つ]んだあと、茶葉[ちゃば]はすぐどうされますか。",
        options: [
          "新鮮[しんせん]で湿[しめ]ったまま、すぐに石臼[いしうす]で挽[ひ]かれる。",
          "すぐに蒸[む]して乾燥[かんそう]させ、茎[くき]や葉脈[ようみゃく]を丁寧[ていねい]に取[と]り除[のぞ]く。",
          "暗[くら]い杉[すぎ]の箱[はこ]の中[なか]で二[に]、三週間[さんしゅうかん]ねかせる。",
          "冷[つめ]たい宇治川[うじがわ]の水[みず]で洗[あら]い、太陽[たいよう]の下[した]で干[ほ]す。",
        ],
        correctIndex: 1,
        explanation:
          "Freshly picked leaves are immediately steamed, dried, and carefully stripped of stems and veins (「摘んだ葉はすぐに蒸して乾燥させ、茎や葉脈を丁寧に取り除きます」).",
        explanationPt:
          "As folhas recém-colhidas são logo cozidas no vapor, secas e limpas dos caules e nervuras (「摘んだ葉はすぐに蒸して乾燥させ、茎や葉脈を丁寧に取り除きます」).",
      },
      {
        question:
          "文章[ぶんしょう]の最後[さいご]で、筆者[ひっしゃ]は一杯[いっぱい]の抹茶[まっちゃ]についてどんなことを伝[つた]えていますか。",
        options: [
          "爽[さわ]やかな香[かお]りの奥[おく]に、宇治[うじ]の朝霧[あさぎり]と職人[しょくにん]の丁寧[ていねい]な手間[てま]が息[いき]づいていること。",
          "京都[きょうと]では近[ちか]いうちに伝統的[でんとうてき]な石臼[いしうす]が速[はや]い機械[きかい]に代[か]わること。",
          "宇治[うじ]の抹茶[まっちゃ]は五月[ごがつ]のはじめに外[そと]で点[た]てると一番[いちばん]おいしいこと。",
          "挽[ひ]く速[はや]さの違[ちが]いが分[わ]かるのは熟練[じゅくれん]の農家[のうか]だけであること。",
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
          "雨[あめ]の金曜日[きんようび]の夜[よる]、「私[わたし]」はどうしてラーメン屋台[やたい]に気[き]づきましたか。",
        options: [
          "橋[はし]の下[した]からにぎやかな話[はな]し声[ごえ]が聞[き]こえたから。",
          "静[しず]かな川[かわ]の道[みち]を前[まえ]のほうで大学生[だいがくせい]が歩[ある]いていたから。",
          "駅[えき]の出口[でぐち]のすぐ外[そと]に木[き]の看板[かんばん]が立[た]っていたから。",
          "川[かわ]のそばの道[みち]の向[む]こうに、赤[あか]い提灯[ちょうちん]の明[あ]かりが見[み]えたから。",
        ],
        correctIndex: 3,
        explanation:
          "Walking under an umbrella along the river road, the narrator spotted the glow of a red lantern ahead (「川のそばの道を傘をさして歩いていると、向こうに赤い提灯の明かりが見えました」).",
        explanationPt:
          "Caminhando de guarda-chuva pela rua à beira do rio, o narrador avistou a luz de uma lanterna vermelha adiante (「川のそばの道を傘をさして歩いていると、向こうに赤い提灯の明かりが見えました」).",
      },
      {
        question: "ラーメン屋台[やたい]の中[なか]で、「私[わたし]」の隣[となり]の席[せき]にはだれがすわっていましたか。",
        options: [
          "同[おな]じ遅[おそ]い電車[でんしゃ]に乗[の]っていた疲[つか]れた同僚[どうりょう]。",
          "アルバイト帰[がえ]りに熱々[あつあつ]の麺[めん]をうれしそうに食[た]べる大学生[だいがくせい]。",
          "お茶[ちゃ]を飲[の]みながら冷[つめ]たい雨[あめ]がやむのを待[ま]つ近所[きんじょ]の人[ひと]。",
          "優[やさ]しいおじさんと静[しず]かに話[はな]している常連[じょうれん]のお客[きゃく]さん。",
        ],
        correctIndex: 1,
        explanation:
          "On the next stool, a college student returning from a part-time job was happily eating piping-hot noodles (「隣の席では、アルバイト帰りの大学生が熱々の麺をうれしそうにすすっています」).",
        explanationPt:
          "No banco ao lado, um universitário voltando do trabalho de meio período comia feliz o macarrão bem quente (「隣の席では、アルバイト帰りの大学生が熱々の麺をうれしそうにすすっています」).",
      },
      {
        question: "ラーメン屋台[やたい]を出[で]たとき、「私[わたし]」はどんな気持[きも]ちでしたか。",
        options: [
          "雨[あめ]が強[つよ]くなって、家[いえ]まで歩[ある]いて帰[かえ]れるか心配[しんぱい]だった。",
          "川[かわ]のそばの小[ちい]さな屋台[やたい]がこんな遅[おそ]くまで開[あ]いていて驚[おどろ]いた。",
          "体[からだ]の芯[しん]まで温[あたた]まり、その日[ひ]の疲[つか]れがすっかり軽[かる]くなっていた。",
          "チャーシューをもう少[すこ]し頼[たの]めばよかったと後悔[こうかい]していた。",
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
        question: "ロボットアームはどうして雑味[ざつみ]のないおいしいコーヒーを淹[い]れられるのですか。",
        options: [
          "熟練[じゅくれん]バリスタのデータをもとに、お湯[ゆ]の温度[おんど]や蒸[む]らし時間[じかん]、注[そそ]ぎ方[かた]を正確[せいかく]に再現[さいげん]しているから。",
          "ハンドドリップのフィルターを使[つか]わず、高[たか]い圧力[あつりょく]で豆[まめ]を抽出[ちゅうしゅつ]しているから。",
          "人間[にんげん]のスタッフが毎回[まいかい]手作業[てさぎょう]でお湯[ゆ]の温度[おんど]を調整[ちょうせい]しているから。",
          "カウンターの中央[ちゅうおう]で、客[きゃく]が選[えら]んだ豆[まめ]をその場[ば]で焙煎[ばいせん]しているから。",
        ],
        correctIndex: 0,
        explanation:
          "Water temperature, blooming seconds, and spiral pouring are faithfully reproduced from veteran baristas' data (「熟練バリスタのデータをもとに正確に再現されているという」).",
        explanationPt:
          "A temperatura da água, os segundos de infusão e o movimento circular do despejo são reproduzidos fielmente a partir de dados de baristas experientes (「熟練バリスタのデータをもとに正確に再現されているという」).",
      },
      {
        question:
          "店員[てんいん]の話[はなし]によると、ロボットはカフェの人間[にんげん]スタッフの仕事[しごと]にどんな影響[えいきょう]を与[あた]えていますか。",
        options: [
          "夜[よる]のスタッフを雇[やと]わなくても遅[おそ]くまで営業[えいぎょう]できるようになった。",
          "注[そそ]ぐ速[はや]さを測[はか]ることで、新人[しんじん]バリスタの練習[れんしゅう]を助[たす]けている。",
          "正確[せいかく]な抽出[ちゅうしゅつ]をロボットが担[にな]うことで、人間[にんげん]が接客[せっきゃく]に余裕[よゆう]を持[も]てるようになった。",
          "スタッフは豆[まめ]の仕入[しい]れとタブレットの管理[かんり]だけに集中[しゅうちゅう]できるようになった。",
        ],
        correctIndex: 2,
        explanation:
          "A staff member explained that because the robot handles precise extraction, humans actually gain more breathing room for hospitality (「ロボットが正確な抽出を担うことで、かえって人が接客に余裕を持てるようになった」).",
        explanationPt:
          "O funcionário explicou que, como o robô cuida da extração precisa, os humanos ganham mais folga para dar atenção aos clientes (「ロボットが正確な抽出を担うことで、かえって人が接客に余裕を持てるようになった」).",
      },
      {
        question:
          "カフェを訪[おとず]れたあと、筆者[ひっしゃ]はどのような考[かんが]えに至[いた]りましたか。",
        options: [
          "オフィス街[がい]で働[はたら]く人[ひと]は、やがて完全[かんぜん]に無人[むじん]のカフェを好[この]むようになるだろう。",
          "ロボット技術[ぎじゅつ]の進歩[しんぽ]によって、接客[せっきゃく]の仕事[しごと]のほとんどは必[かなら]ず奪[うば]われるだろう。",
          "やはり人間[にんげん]の手[て]で淹[い]れたハンドドリップのほうがずっと深[ふか]い味[あじ]わいになる。",
          "機械[きかい]の正確[せいかく]さと人間[にんげん]の温[あたた]かさは、対立[たいりつ]するのではなく補[おぎな]い合[あ]えるのかもしれない。",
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
        question: "神社[じんじゃ]へ登[のぼ]る道[みち]で、「私[わたし]」の印象[いんしょう]に残[のこ]った景色[けしき]はどんなものでしたか。",
        options: [
          "曲[ま]がりくねった森[もり]の道[みち]の両側[りょうがわ]に石[いし]の灯籠[とうろう]が灯[とも]っていたこと。",
          "百八段[ひゃくはちだん]の石段[いしだん]が真[ま]っ赤[か]なもみじの葉[は]でやわらかな絨毯[じゅうたん]のように覆[おお]われていたこと。",
          "登[のぼ]っている間[あいだ]ずっと、青銅[せいどう]の鈴[すず]の澄[す]んだ音[おと]が響[ひび]いていたこと。",
          "最後[さいご]の一段[いちだん]まで濃[こ]い秋[あき]の霧[きり]で拝殿[はいでん]が見[み]えなかったこと。",
        ],
        correctIndex: 1,
        explanation:
          "The 108 stone steps leading to the grounds were blanketed in fallen red maple leaves like a soft carpet (「百八段の石段は、散り敷いた真っ赤なもみじの葉で、まるでやわらかな絨毯のように覆われています」).",
        explanationPt:
          "Os 108 degraus de pedra estavam cobertos de folhas vermelhas de bordo caídas, como um tapete macio (「百八段の石段は、散り敷いた真っ赤なもみじの葉で、まるでやわらかな絨毯のように覆われています」).",
      },
      {
        question:
          "神職[しんしょく]のおじいさんは、古[ふる]い鈴[すず]についてどんな昔話[むかしばなし]を教[おし]えてくれましたか。",
        options: [
          "十一月[じゅういちがつ]に鳴[な]らすと谷[たに]に初雪[はつゆき]が降[ふ]ると言[い]われていること。",
          "昔[むかし]、村人[むらびと]が日暮[ひぐ]れに収穫[しゅうかく]の終[お]わりを知[し]らせるために鳴[な]らしたこと。",
          "百八段[ひゃくはちだん]を休[やす]まずに登[のぼ]り切[き]ると願[ねが]いがかなうこと。",
          "街灯[がいとう]がなかった頃[ころ]、夕暮[ゆうぐ]れに山[やま]で迷[まよ]った旅人[たびびと]を清[きよ]らかな音[おと]で里[さと]へ導[みちび]いたこと。",
        ],
        correctIndex: 3,
        explanation:
          "The caretaker explained the legend that travelers lost in the mountains at dusk were guided safely home by the bell's pure sound (「日暮れに山で道に迷った旅人が、この鈴の清らかな音に導かれて無事に里へ戻れた」).",
        explanationPt:
          "O zelador contou a lenda de que viajantes perdidos na montanha ao entardecer encontravam o caminho de volta guiados pelo som puro do sino (「日暮れに山で道に迷った旅人が、この鈴の清らかな音に導かれて無事に里へ戻れた」).",
      },
      {
        question:
          "石段[いしだん]を降[お]りる途中[とちゅう]で振[ふ]り向[む]いたとき、「私[わたし]」は古[ふる]い鈴[すず]をどう感[かん]じましたか。",
        options: [
          "夕日[ゆうひ]を浴[あ]びた鈴[すず]が、まるで行[い]く先[さき]を見守[みまも]ってくれているように感[かん]じた。",
          "神職[しんしょく]のおじいさんが中[なか]へ入[はい]ると、境内[けいだい]が寂[さび]しく見[み]えた。",
          "暗[くら]くなる前[まえ]に里[さと]へ着[つ]けないほど夕暮[ゆうぐ]れが早[はや]いと思[おも]った。",
          "夕風[ゆうかぜ]が吹[ふ]いて、古[ふる]い鈴[すず]がひとりでに鳴[な]り出[だ]しそうだと思[おも]った。",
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
