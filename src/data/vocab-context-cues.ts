/**
 * Short target-language collocation cues for polysemous or homonym Vocab cards.
 * Shown in muted parentheses right below the headword on the card front so learners
 * know which sense is being tested without giving away the translation.
 */
export const VOCAB_CONTEXT_CUES: Record<string, string> = {
  // 出る (leave vs come out vs graduate vs participate vs depart)
  "mnn-32-v-participate-in-a-mat-13": "試合に出る",
  "mnn-36-v-to-participate-in-atte-2": "試合に出る",
  "mnn-23-v-to-come-out-e-g-chan-6": "お釣りが出る",
  "mnn-16-v-to-graduate-from-a-u-9": "大学を出る",
  "mnn-14-v-to-go-out-of-leave-a-19": "家を出る",
  "mnn-46-v-to-leave-depart-a-bus-4": "バスが出る",

  // 起きる (wake up vs happen/occur)
  "mnn-4-v-to-get-up-wake-up-1": "朝六時に起きる",
  "mnn-33-v-happen-occur-43": "事故が起きる",
  "mnn-44-v-to-happen-occur-an-acc-6": "事故が起きる",

  // つける (turn on vs attach/apply/dip)
  "mnn-14-v-to-turn-on-1": "電気をつける",
  "mnn-34-v-tsukeru-dip": "しょうゆをつける",

  // ある (have vs exist vs be held vs phone call)
  "mnn-9-v-to-have-possess-2": "時間がある",
  "mnn-10-v-to-exist-be-inanimat-1": "部屋にテーブルがある",
  "mnn-21-v-to-be-held-to-take-p-5": "お祭りがある",
  "mnn-33-v-there-is-a-phone-cal-12": "電話がある",

  // 先生 (teacher vs doctor)
  "mnn-32-v-doctor-18": "病院の先生",

  // 注意する (be careful vs warn/advise)
  "mnn-33-v-be-careful-of-e-g-ca-9": "車に注意する",
  "mnn-37-v-to-warn-advise-caution-7": "静かにするように注意される",

  // もう (already vs not anymore)
  "mnn-7-v-already-36": "もう食べた",
  "mnn-33-v-not-anymore-no-longe-37": "もう食べられない",

  // まだ (not yet vs still)
  "mnn-7-v-not-yet-37": "いいえ、まだです",
  "mnn-30-v-still-35": "まだ寒い",

  // ずっと (by far vs continuously)
  "mnn-12-v-by-far-much-more-43": "東京よりずっと広い",
  "mnn-31-v-all-the-time-continu-24": "朝からずっと",

  // そんなに (not so much vs like that/so much)
  "mnn-21-v-not-so-much-not-that-35": "そんなに寒くない",
  "mnn-32-v-like-that-so-much-re-40": "そんなに心配しなくても",

  // できる (can/be able to vs be built/completed)
  "mnn-18-v-to-be-able-to-can-1": "日本語ができる",
  "mnn-27-v-be-made-be-built-be--5": "スーパーができる",

  // やる (do vs give to plant/animal/younger)
  "mnn-26-v-do-5": "宿題をやる",
  "mnn-41-v-to-give-to-younger-per-3": "花に水をやる",

  // 送る (send vs escort/drive home)
  "mnn-7-v-to-send-2": "荷物を送る",
  "mnn-24-v-to-escort-to-see-som-5": "駅まで送る",

  // 聞く (hear/listen vs ask)
  "mnn-6-v-to-hear-listen-5": "音楽を聞く",
  "mnn-23-v-to-ask-e-g-a-teacher-1": "先生に聞く",

  // かける (make a phone call vs wear glasses)
  "mnn-7-v-to-make-a-telephone--9": "電話をかける",
  "mnn-22-v-to-wear-to-put-on-gl-4": "眼鏡をかける",

  // する (do vs wear a necktie/accessories)
  "mnn-6-v-to-do-10": "テニスをする",
  "mnn-22-v-to-wear-to-put-on-a--5": "ネクタイをする",

  // 教える (teach vs tell/inform)
  "mnn-7-v-to-teach-7": "英語を教える",
  "mnn-14-v-to-tell-inform-e-g-a-15": "住所を教える",

  // さあ (come on! vs well, let me see)
  "mnn-14-v-come-on-right-encour-41": "さあ、出発しましょう",
  "mnn-40-v-well-let-me-see-unsure-33": "さあ、分かりません",

  // 〜人 (nationality vs people counter)
  "mnn-1-v-nationality-suffix-6": "ブラジル人",
  "mnn-11-v-people-counter-17": "4人",

  // 土 (Saturday vs ground/soil)
  "mnn-28-v-saturday-50": "十月十二日（土）",
  "bkb-2-v-the-ground-soil-11": "庭の土",

  // 中 (inside vs medium size)
  "mnn-10-v-inside-in-38": "箱の中",
  "bkb-4-v-inside-9": "かばんの中",
  "bkb-4-v-medium-size-42": "大、中、小",

  // 〜から (from vs because)
  "mnn-4-v-from-46": "九時から",
  "mnn-9-v-because-43": "寒いですから、窓を閉めます",

  // そうですね。(yes/that's right vs well, let me see)
  "mnn-5-v-yes-it-is-that-s-rig-52": "ええ、そうですね",
  "mnn-8-v-well-let-me-see-49": "そうですね、忙しいですが",

  // 薄い (thin vs weak flavor/light color)
  "mnn-42-v-thin-books-paper-layer-6": "薄いノート",
  "mnn-44-v-weak-flavor-light-colo-11": "お茶が薄い",

  // 取る / とる (pass/take vs take a holiday vs rob/steal)
  "mnn-14-v-to-take-pass-to-some-8": "塩を取る",
  "mnn-31-v-take-a-holiday-day-o-3": "休みを取る",
  "mnn-37-v-to-rob-steal-8": "財布をとられる",

  // ひく / 引く (catch a cold vs pull)
  "mnn-32-v-catch-a-cold-9": "かぜをひく",
  "mnn-23-v-to-pull-3": "レバーを引く",

  // かかる (take time/cost money vs phone call comes in)
  "mnn-11-v-to-take-time-cost-mo-2": "時間がかかる",
  "mnn-35-v-to-get-through-on-the-6": "電話がかかる",

  // Polysemous 2nd-Edition L34-L50 verbs
  "mnn-34-v-sasu": "傘をさす",
  "mnn-36-v-au-accident-2ed": "事故にあう",
  "mnn-37-v-yakeru-37-2ed": "うちが焼ける",
  "mnn-38-v-tsuku-lie-2ed": "うそをつく",
  "mnn-39-v-suit-match-fit-2ed": "服が合う",
  "mnn-40-v-appear-on-exam-2ed": "問題が出る",
  "mnn-42-v-be-paid-bonus-2ed": "ボーナスが出る",
  "mnn-46-v-mnn-46-v-yakeru-2ed": "パンが焼ける",
  "mnn-50-v-mnn-50-v-ireru-brew-2ed": "お茶をいれる",

  // あと〜 (~ left, in ~ more vs あとで later)
  "mnn-33-v-left-in-more-38": "あと五分",

  // 十分 (enough/sufficient じゅうぶん vs 10 minutes じゅっぷん)
  "mnn-32-v-enough-sufficient-15": "十分な時間",

  // せき (cough vs 席 seat) & 熱 (fever) — [symptom] が出る collocations
  "mnn-32-v-cough-21": "せきが出る",
  "mnn-17-v-fever-20": "熱が出る",

  // たつ (elapse time vs 立つ stand up)
  "mnn-34-v-tatsu-time-2ed": "三年がたつ",

  // Additional audited homophone / polysemy disambiguations
  "mnn-35-v-saa-35-2ed": "さあ、分かりません",
  "mnn-14-v-again-37": "また会いましょう",
  "mnn-39-v-also-moreover-2ed": "また、日本語も話せます",
  "mnn-44-v-mnn-44-v-mata-furthermore-2ed": "また、日本語も話せます",
  "mnn-29-v-turn-on-come-on-a-li-3": "電気がつく",
  "mnn-30-v-put-up-post-paste-1": "ポスターをはる",
  "mnn-29-v-wipe-16": "テーブルをふく",
  "mnn-17-v-a-cold-33": "かぜをひく",
  "mnn-50-v-to-be-humble-equivalen-2": "ここにおります",
  "mnn-43-v-to-run-out-be-used-up-8": "お金がなくなる",
  "mnn-30-v-hang-2": "壁に絵を掛ける",
  "mnn-38-v-to-lock-with-a-key-7": "かぎを掛ける",
  "mnn-49-v-to-sit-on-a-chair-3": "いすに掛ける",
  "mnn-7-v-to-cut-slice-1": "紙を切る",
  "mnn-38-v-to-turn-off-power-swit-6": "電源を切る",
  "mnn-16-v-to-put-in-insert-5": "かばんに入れる",
  "mnn-38-v-to-turn-on-power-switc-5": "スイッチを入れる",
  "mnn-27-v-attach-put-on-someth-37": "名札を付ける",
  "mnn-35-v-to-draw-a-circle-mark-4": "丸を付ける",

  // Object counters — canonical Japanese anchor noun on card front
  "mnn-34-v-counter-ko-2ed": "卵",
  "mnn-40-v-counter-for-small-obje-28": "卵",
  "mnn-40-v-counter-for-long-cylin-29": "傘",
  "mnn-40-v-counter-for-cups-glass-30": "コーヒー",
  "mnn-38-v-counter-for-books-and-26": "小説",
  "mnn-11-v-counter-for-flat-obj-19": "切手",
  "mnn-11-v-counter-for-machines-18": "パソコン",
};
