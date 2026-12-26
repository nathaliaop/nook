import { describe, expect, it } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import { INITIAL_UNIT_STATES } from "@/data/curriculum-seed";
import {
  annotateJapaneseText,
  getMasteredJapaneseWords,
  getStudiedBkbKanjiSet,
  hasUnstudiedKanji,
  isRubyTokenMastered,
  segmentWordWithReading,
} from "@/lib/furigana";
import type { ReviewState, StudyItem, UnitStatus } from "@/types/nook";

function makeMasteredReview(itemId: string, scheduledDays = 25): ReviewState {
  const card = createEmptyCard();
  card.scheduled_days = scheduledDays;
  return {
    itemId,
    fsrsCard: card,
    sprintRightCount: 4,
    isBacklogTrickle: false,
    deferredUntil: null,
    lapseCount: 0,
    lastMissedAt: null,
    masteredAt: scheduledDays >= 21 ? "2026-01-01" : undefined,
  };
}

function makeBkbL1to16State(): Record<string, UnitStatus> {
  const states: Record<string, UnitStatus> = { ...INITIAL_UNIT_STATES };
  for (let lesson = 1; lesson <= 15; lesson++) {
    states[`bkb-${lesson}`] = "maintenance";
  }
  states["bkb-16"] = "sprint";
  return states;
}

describe("Adaptive furigana for unstudied Basic Kanji Book kanji", () => {
  const bkbL1to16States = makeBkbL1to16State();
  const studiedL1to16 = getStudiedBkbKanjiSet(bkbL1to16States);

  it("includes all 181 BKB L1-L16 kanji and excludes locked BKB L17 or non-BKB kanji", () => {
    expect(studiedL1to16.size).toBe(181);
    expect(studiedL1to16.has("早")).toBe(true); // BKB L16
    expect(studiedL1to16.has("忙")).toBe(true); // BKB L16
    expect(studiedL1to16.has("山")).toBe(true); // BKB L1
    expect(studiedL1to16.has("見")).toBe(true); // BKB L9
    expect(studiedL1to16.has("止")).toBe(false); // BKB L17 (locked)
    expect(studiedL1to16.has("伝")).toBe(false); // Not in BKB Vol 1

    expect(hasUnstudiedKanji("早い", studiedL1to16)).toBe(false);
    expect(hasUnstudiedKanji("伝える", studiedL1to16)).toBe(true);

    // Unlocking BKB L17 dynamically graduates 止 out of unstudied kanji
    const withL17 = getStudiedBkbKanjiSet({ ...bkbL1to16States, "bkb-17": "sprint" });
    expect(withL17.has("止")).toBe(true);
    expect(hasUnstudiedKanji("止める", withL17)).toBe(false);
  });

  it("attaches furigana only to unstudied kanji runs on vocab words", () => {
    // 早 is studied in BKB L16 -> no furigana
    expect(segmentWordWithReading("早い", "はやい", studiedL1to16)).toEqual([
      { text: "早い" },
    ]);

    // 伝 is unstudied -> attach つた over 伝 only, leaving okurigana える plain
    expect(segmentWordWithReading("伝える", "つたえる", studiedL1to16)).toEqual([
      { text: "伝", furigana: "つた" },
      { text: "える" },
    ]);
  });

  it("annotates unstudied kanji in Japanese sentences while keeping studied kanji bare", () => {
    const segments = annotateJapaneseText("毎日図書館で試験の英語を読みます。", studiedL1to16);
    const annotated = segments.filter((s) => s.furigana);
    expect(annotated.some((s) => s.text === "図書館" && s.furigana === "としょかん")).toBe(true);
    expect(annotated.some((s) => s.text === "試験" && s.furigana === "しけん")).toBe(true);
    // 毎日, 英語, and 読む are all studied in BKB L1-L16 -> should NOT be annotated
    expect(annotated.some((s) => s.text.includes("毎日"))).toBe(false);
    expect(annotated.some((s) => s.text.includes("英語"))).toBe(false);
    expect(annotated.some((s) => s.text.includes("読"))).toBe(false);
  });

  it("parses explicit inline kanji[furigana] tokens and respects studiedKanji and showAll", () => {
    const text = "雨[あめ]の日[ひ]に伝[つた]えて店[みせ]へ行[い]きました。";
    // 雨, 日, 店, 行 are in BKB L1-L16 while 伝 is not
    const smart = annotateJapaneseText(text, studiedL1to16, false);
    const smartAnnotated = smart.filter((s) => s.furigana);
    expect(smartAnnotated).toEqual([{ text: "伝", furigana: "つた" }]);
    expect(smart.map((s) => s.text).join("")).toBe("雨の日に伝えて店へ行きました。");

    const all = annotateJapaneseText(text, studiedL1to16, true);
    expect(all.filter((s) => s.furigana)).toHaveLength(5);
  });

  it("automatically derives conjugated verb stems without per-verb hardcoding", () => {
    const emptyStudied = new Set<string>();

    // 話す verb conjugations -> はな (while standalone noun 話 stays はなし)
    const hanasu = annotateJapaneseText("友達と話しています。いい話ですね。", emptyStudied);
    expect(hanasu.filter((s) => s.text === "話").map((s) => s.furigana)).toEqual([
      "はな",
      "はなし",
    ]);

    // 持つ verb conjugations -> も (持ちます, 持って, 持った, 持てる)
    const motsu = annotateJapaneseText("かばんを持って行きます。持った。", emptyStudied);
    expect(motsu.filter((s) => s.text === "持").map((s) => s.furigana)).toEqual(["も", "も"]);
    expect(motsu.filter((s) => s.text === "行").map((s) => s.furigana)).toEqual(["い"]);

    // 行く conjugations (行って/行った/行きます) vs compound 旅行 (りょこう)
    const iku = annotateJapaneseText("旅行に行って、写真を撮りました。", emptyStudied);
    expect(iku.find((s) => s.text === "旅行")?.furigana).toBe("りょこう");
    expect(iku.find((s) => s.text === "行")?.furigana).toBe("い");

    // General MNN godan/ichidan verbs (飲む -> 飲んで, 書く -> 書いて, 入れる -> 入れて, 出す -> 出さない)
    const general = annotateJapaneseText("お茶を飲んで手紙を書いて箱に入れて出さない。", emptyStudied);
    expect(general.find((s) => s.text === "飲")?.furigana).toBe("の");
    expect(general.find((s) => s.text === "書")?.furigana).toBe("か");
    expect(general.find((s) => s.text === "入")?.furigana).toBe("い");
    expect(general.find((s) => s.text === "出")?.furigana).toBe("だ");
  });
});

describe("Word-level Smart Furigana mastery (word + conjugations)", () => {
  const sampleItems: StudyItem[] = [
    {
      id: "v-kimeru",
      unitId: "mnn-26",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "決める",
        reading: "きめる",
        meaning: "to decide",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    },
    {
      id: "v-nihon",
      unitId: "mnn-1",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "日本",
        reading: "にほん",
        meaning: "Japan",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    },
    {
      id: "v-unmastered-mainichi",
      unitId: "mnn-4",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "毎日",
        reading: "まいにち",
        meaning: "every day",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    },
  ];

  const mastered = getMasteredJapaneseWords(
    {
      "v-kimeru": makeMasteredReview("v-kimeru", 25),
      "v-nihon": makeMasteredReview("v-nihon", 30),
      "v-unmastered-mainichi": makeMasteredReview("v-unmastered-mainichi", 5),
    },
    sampleItems
  );

  it("hides furigana on mastered verbs and their conjugations while keeping unrelated compounds annotated", () => {
    expect(isRubyTokenMastered("決", "き", "める", mastered)).toBe(true);
    expect(isRubyTokenMastered("決", "き", "めていません", mastered)).toBe(true);
    expect(isRubyTokenMastered("決", "き", "めた", mastered)).toBe(true);
    // Unrelated compound sharing 決 must stay annotated
    expect(isRubyTokenMastered("決定", "けってい", "しました", mastered)).toBe(false);

    const inline = annotateJapaneseText(
      "まだ決[き]めていませんが、決定[けってい]します。",
      new Set(),
      false,
      mastered
    );
    expect(inline.filter((s) => s.furigana)).toEqual([{ text: "決定", furigana: "けってい" }]);
  });

  it("strips brackets from BKB kanji promptKana when registering mastered stems", () => {
    const bkbItems: StudyItem[] = [
      {
        id: "bkb-17-kanji-止",
        unitId: "bkb-17",
        language: "JP",
        exerciseType: "kanji",
        isQuickEligible: true,
        payload: {
          targetKanji: "止",
          fullWord: "止める",
          promptKana: "[と]める",
          promptMeaning: "to stop",
          strokeCount: 4,
        },
      },
      {
        id: "bkb-9-kanji-来",
        unitId: "bkb-9",
        language: "JP",
        exerciseType: "kanji",
        isQuickEligible: true,
        payload: {
          targetKanji: "来",
          fullWord: "来る",
          promptKana: "[く]る",
          promptMeaning: "to come",
          strokeCount: 7,
        },
      },
    ];
    const bkbMastered = getMasteredJapaneseWords(
      {
        "bkb-17-kanji-止": makeMasteredReview("bkb-17-kanji-止", 30),
        "bkb-9-kanji-来": makeMasteredReview("bkb-9-kanji-来", 30),
      },
      bkbItems
    );
    expect(bkbMastered.stemReadings.has("止|と")).toBe(true);
    expect(bkbMastered.stemReadings.has("来|く")).toBe(true);
    expect(bkbMastered.stemReadings.has("来|き")).toBe(true);
    expect(bkbMastered.stemReadings.has("来|こ")).toBe(true);
    expect(isRubyTokenMastered("止", "と", "めてください", bkbMastered)).toBe(true);
    expect(isRubyTokenMastered("来", "き", "ます", bkbMastered)).toBe(true);
  });

  it("aligns multi-word, bracketed, parenthetical, slash, and wave-dash JP vocab readings cleanly", () => {
    expect(
      segmentWordWithReading(
        "[〜、] もう 一杯 いかがですか。",
        "[〜、] もう いっぱい いかがですか。",
        new Set(),
        undefined,
        true
      )
    ).toEqual([
      { text: "[〜、] もう " },
      { text: "一杯", furigana: "いっぱい" },
      { text: " いかがですか。" },
    ]);

    expect(
      segmentWordWithReading("男の 人", "おとこの ひと", new Set(), undefined, true)
    ).toEqual([
      { text: "男", furigana: "おとこ" },
      { text: "の " },
      { text: "人", furigana: "ひと" },
    ]);

    expect(
      segmentWordWithReading("トイレ（お手洗い）", "トイレ（おてあらい）", new Set(), undefined, true)
    ).toEqual([
      { text: "トイレ（お" },
      { text: "手洗", furigana: "てあら" },
      { text: "い）" },
    ]);

    expect(
      segmentWordWithReading("夫／主人", "おっと／しゅじん", new Set(), undefined, true)
    ).toEqual([
      { text: "夫", furigana: "おっと" },
      { text: "／" },
      { text: "主人", furigana: "しゅじん" },
    ]);

    expect(
      segmentWordWithReading("〜年〜組", "〜ねん〜くみ", new Set(), undefined, true)
    ).toEqual([
      { text: "〜" },
      { text: "年", furigana: "ねん" },
      { text: "〜" },
      { text: "組", furigana: "くみ" },
    ]);

    expect(
      annotateJapaneseText("あの看板に「駐車禁止」と書いてあります。", new Set(), true)
    ).toEqual([
      { text: "あの" },
      { text: "看板", furigana: "かんばん" },
      { text: "に「" },
      { text: "駐車", furigana: "ちゅうしゃ" },
      { text: "禁止", furigana: "きんし" },
      { text: "」と" },
      { text: "書", furigana: "か" },
      { text: "いてあります。" },
    ]);

    const fmt = (s: string) =>
      annotateJapaneseText(s, new Set(), true)
        .map((seg) => (seg.furigana ? `${seg.text}[${seg.furigana}]` : seg.text))
        .join("");
    expect(fmt("毎月一日に家賃を払います。")).toContain("毎月一日[まいつきついたち]");
    expect(fmt("このコーヒー、熱い？")).toContain("熱[あつ]い");
    expect(fmt("次の駅で電車を降ります。")).toContain("降[お]ります");
    expect(fmt("駅をまちがえて降りてしまいました。")).toContain("降[お]りて");
    expect(fmt("毎日電車で大学に通っています。")).toContain("通[かよ]っています");
    expect(fmt("駅から東の方へ十分くらい歩くと海が見えます。")).toContain(
      "東[ひがし]の方[ほう]へ十分[じゅっぷん]くらい"
    );
    expect(fmt("部屋の中までうるさいです。")).toContain("中[なか]まで");
    expect(fmt("銀行でお金を降ろします。")).toContain("降[お]ろします");
    expect(fmt("四十分ぐらいかかります。")).toContain("四十分[よんじゅっぷん]ぐらい");
    expect(fmt("毎日三十分くらい運動したほうがいいですよ。")).toContain(
      "毎日[まいにち]三十分[さんじゅっぷん]くらい"
    );
    expect(fmt("毎朝十分間、チームでミーティングを行います。")).toContain("十分間[じゅっぷんかん]");
    expect(fmt("あと十分で入学式が始まります。")).toContain("十分[じゅっぷん]で");
    expect(fmt("ここで十分ほど休ませていただけませんか。")).toContain("十分[じゅっぷん]ほど");
    expect(fmt("私の家は駅から歩いて十分です。")).toContain("歩いて十分[あるいてじゅっぷん]です");
    expect(fmt("もし明日雨が降っても、駅の中のイベントなので中止になりませんよ。")).toContain(
      "明日[あした]雨[あめ]が降[ふ]っても、駅[えき]の中[なか]のイベント"
    );
    expect(fmt("本日はお忙しい中、お時間をいただきありがとうございます。")).toContain(
      "お忙[いそが]しい中[なか]、"
    );
    expect(fmt("ただいま授業中ですので、お静かに。")).toContain("授業中[じゅぎょうちゅう]ですので");
    expect(fmt("午前中に宅配便が届くはずです。")).toContain("午前中[ごぜんちゅう]に");
    expect(fmt("午前中は日本語の授業があります。")).toContain("午前中[ごぜんちゅう]は");
    expect(fmt("この駅は町の中心にあります。")).toContain("町[まち]の中心[ちゅうしん]に");
    expect(fmt("中学生のとき、剣道を習っていました。")).toContain("中学生[ちゅうがくせい]のとき");
    expect(fmt("四百年の歴史があります。")).toContain("四百年[よんひゃくねん]");
    expect(fmt("1か月かかります。")).toContain("1か月[げつ]");
    expect(fmt("一か月かかります。")).toContain("一か月[いっかげつ]");
    expect(fmt("1月と10人と1足と2、3日")).not.toMatch(/\[(つき|ひと|あし|ひ)\]/);
    expect(fmt("4月に桜が咲きます。")).not.toContain("月[つき]");
    expect(fmt("提出する前に間違いがないか確かめます。")).toContain("提出[ていしゅつ]する");
    expect(fmt("机の上をきちんと片付けるのが好きです。")).toContain("片付[かたづ]ける");
    expect(fmt("社会のために役立つ仕事をしたいです。")).toContain("役立[やくだ]つ");
    expect(fmt("教室は三階です。")).toContain("三階[さんがい]");
    expect(fmt("事務所は四階です。")).toContain("四階[よんかい]");
    expect(fmt("靴売り場は地下一階です。")).toContain("一階[いっかい]");
    expect(fmt("お兄さんは何歳ですか。")).toContain("何歳[なんさい]");
    expect(fmt("二十歳になると大人として認められます。")).toContain("二十歳[はたち]");
    expect(fmt("大学進学のために十八歳で上京しました。")).toContain("十八歳[じゅうはっさい]");
    expect(fmt("わたしのおじいさんは八十歳です。")).toContain("八十歳[はちじゅっさい]");
    expect(fmt("毎日漢字を十個覚えます。")).toContain("十個[じゅっこ]");
    expect(fmt("家から駅まで十分かかります。")).toContain("十分[じゅっぷん]かかります");
    expect(fmt("箱は大・中・小の三種類があります。")).toContain("大・中・小[だい・ちゅう・しょう]");
    expect(fmt("今月の二十日に大阪へ行きます。")).toContain("二十日[はつか]");
    expect(fmt("十五日に大阪へ行きます。")).toContain("十五日[じゅうごにち]");
    expect(fmt("毎月二十五日に会社から給料が出ます。")).toContain("二十五日[にじゅうごにち]");
    expect(fmt("暇な時に音楽を聞きます。")).toContain("時[とき]に");
    expect(fmt("フランクリンは「時は金なり」と言いました。")).toContain("時[とき]は金[かね]なり");
    expect(fmt("地図の上で駅の場所を指して教えてくれました。")).toContain("指[さ]して");
    expect(fmt("わたしはブラジル人です。")).toContain("ブラジル人[じん]");
    expect(fmt("先生はイギリス人です。")).toContain("イギリス人[じん]");
    expect(fmt("イベントは十月十二日（土）に開かれます。")).toContain("（土[ど]）");
    expect(fmt("電車が止まって、ドアが開きました。")).toContain("ドアが開[あ]きました");
    expect(fmt("このドアに触ると、自動で開きます。")).toContain("自動[じどう]で開[あ]きます");
    expect(fmt("銀行は朝九時に開きます。")).toContain("九時[くじ]に開[あ]きます");
    expect(fmt("週末に自宅で料理教室を開いています。")).toContain("を開[ひら]いています");
    expect(fmt("先生は会議の時間について、何と言いましたか。")).toContain("何[なん]と");
    expect(fmt("それは何の本ですか。")).toContain("何[なん]の本[ほん]");
    expect(fmt("テレビの音が少し大きすぎるので、もう少し小さくしてください。")).toContain(
      "大[おお]きすぎるので、もう少[すこ]し小[ちい]さくしてください"
    );
    expect(fmt("大きくないです")).toContain("大[おお]きくないです");
    expect(fmt("空の瓶は洗ってからリサイクルに出します。")).toContain("空[から]の瓶");
    expect(fmt("席が空いているかどうか聞いてみます。")).toContain("空[あ]いている");
    expect(fmt("有名なのに、いつも空いています。")).toContain("空[す]いています");
    expect(fmt("壁の横に空けておいた釘")).toContain("空[あ]けて");
    expect(fmt("荷物の重さを量ってください。")).toContain("量[はか]って");
    expect(fmt("ホールには六百人が入れます。")).toContain("入[はい]れます");
    expect(fmt("予約なしで入れます。")).toContain("入[はい]れます");
    expect(fmt("後ほど資料をお送りいたします。")).toContain("後[のち]ほど");
    expect(fmt("季節を表す美しい表現")).toContain("表[あらわ]す");
    expect(fmt("習慣を表せます。")).toContain("表[あらわ]せます");
    expect(fmt("気持ちを表そう。")).toContain("表[あらわ]そう");
    expect(fmt("na形容詞なので")).toContain("形容詞[けいようし]");
    expect(fmt("いたずらな小ぎつね")).toContain("小[こ]ぎつね");
    expect(fmt("店がいつ開くかわかりません。")).toContain("開[あ]くか");
    expect(fmt("その店は開いていますか。")).toContain("開[あ]いていますか");
    expect(fmt("開いています (あいています)")).toContain("開[あ]いています");
    expect(fmt("熱々の麺")).toContain("熱々[あつあつ]");
    expect(fmt("工事現場の入り口に看板が立っています。")).toContain("入り口[いりぐち]");
    expect(fmt("電車にぎりぎり間に合いました。")).toContain("間に合[まにあ]いました");
    expect(fmt("あっという間に海へ")).toContain("あっという間[ま]に");
    expect(fmt("みんなで大笑いしました。")).toContain("大笑い[おおわらい]");
    expect(fmt("正しい数字を表に書き込んでください。")).toContain("表に書[ひょうにか]き");
    expect(fmt("費用を計算するために表を作りました。")).toContain("表[ひょう]を作[つく]りました");
    expect(fmt("封筒の表に相手の住所を書きます。")).toContain("表[おもて]に");
    expect(fmt("クッキーを十焼きました。")).toContain("十焼[とおや]きました");
    expect(fmt("新しいことばを十覚えました。")).toContain("十覚[とおおぼ]えました");
    expect(fmt("Intransitive pair: 下りる (おりる, to get off).")).not.toContain("下[くだ]");
    expect(fmt("何キロあるか")).toContain("何[なん]キロ");
    expect(fmt("木漏れ日を浴びる")).toContain("木漏れ日[こもれび]");
    expect(fmt("図書館の手描きノート")).toContain("手描き[てがき]");
    expect(fmt("手作りのいちごジャム")).toContain("手作り[てづくり]");
    expect(fmt("手書きの手紙")).toContain("手書き[てがき]");
    expect(fmt("三日月の穴が開いた")).toContain("三日月[みかづき]");
    expect(fmt("古い座布団の箱")).toContain("座布団[ざぶとん]");
    expect(fmt("一番の友達、ゆうと君です")).toContain("ゆうと君[くん]");
    expect(fmt("古時計と夜明け")).toContain("古時計[ふるどけい]と夜明け[よあけ]");
    expect(fmt("Position nouns (上・下・前・後ろ・右・左・中・外・隣・近く・間)")).toContain(
      "左[ひだり]・中[なか]・外[そと]"
    );
    expect(fmt("箱は大・中・小の三種類があります。")).toContain("大・中・小[だい・ちゅう・しょう]");
    expect(fmt("大、中、小")).toContain("大、中、小[だい、ちゅう、しょう]");
    expect(fmt("目覚まし時計をセットしました。")).toContain("目覚まし時計[めざましどけい]");
    expect(fmt("朝ごはんに焼き魚を食べました。")).toContain("焼き魚[やきざかな]");
    expect(fmt("母は生け花をしています。")).toContain("生け花[いけばな]");
    expect(fmt("痛み止めを飲みました。")).toContain("痛み止め[いたみどめ]");
    expect(fmt("鳥の鳴き声が聞こえます。")).toContain("鳴き声[なきごえ]");
    expect(fmt("おとぎ話に白い馬車が出てきます。")).toContain("おとぎ話[ばなし]");
    expect(fmt("もみじの押し葉")).toContain("押し葉[おしば]");
    expect(fmt("深いうま味")).toContain("うま味[み]");
    expect(fmt("「七人の侍」は有名な映画です。")).toContain("七人の侍[しちにんのさむらい]");
    expect(segmentWordWithReading("隅 と 角", "すみ / かど", new Set(), undefined, true)).toEqual([
      { text: "隅", furigana: "すみ" },
      { text: " と " },
      { text: "角", furigana: "かど" },
    ]);
    expect(
      segmentWordWithReading("涼しい・暖かい", "すずしい / あたたかい", new Set(), undefined, true)
    ).toEqual([
      { text: "涼", furigana: "すず" },
      { text: "しい" },
      { text: "・" },
      { text: "暖", furigana: "あたた" },
      { text: "かい" },
    ]);
    expect(segmentWordWithReading("ナイル川", "ないるがわ", new Set(), undefined, true)).toEqual([
      { text: "ナイル" },
      { text: "川", furigana: "がわ" },
    ]);
    expect(segmentWordWithReading("五つ", "いつつ", new Set(), undefined, true)).toEqual([
      { text: "五", furigana: "いつ" },
      { text: "つ" },
    ]);
    expect(segmentWordWithReading("困難な", "こんなんな", new Set(), undefined, true)).toEqual([
      { text: "困難", furigana: "こんなん" },
      { text: "な" },
    ]);
    expect(segmentWordWithReading("左利き", "ひだりきき", new Set(), undefined, true)).toEqual([
      { text: "左利", furigana: "ひだりき" },
      { text: "き" },
    ]);
    expect(fmt("ナイル川はアフリカにある長い川です。")).toContain("ナイル川[がわ]は");
    expect(fmt("仕事帰りに焼き鳥を食べました。")).toContain("仕事帰り[しごとがえり]に");
    expect(fmt("アルバイト帰りの大学生")).toContain("アルバイト帰[がえ]りの");
    expect(fmt("少し歩いては立ち止まり、ふりかえります")).toContain("立ち止[たちど]まり");
    expect(fmt("少し立ち止まった夜")).toContain("立ち止[たちど]まった");
    expect(fmt("来る → 来れば")).toContain("来[く]る → 来[く]れば");
    expect(fmt("大学の研究室で新しい実験を行っています。")).toContain("実験[じっけん]を行[おこな]っています");
  });

  it("hides furigana only on exact mastered nouns and keeps unmastered words sharing a kanji annotated", () => {
    // 日本 is mastered, 毎日 has only 5-day interval (not mastered)
    const inline = annotateJapaneseText(
      "日本[にほん]で毎日[まいにち]勉強[べんきょう]します。",
      new Set(["日", "本", "毎"]),
      false,
      mastered
    );
    expect(inline.filter((s) => s.furigana)).toEqual([
      { text: "毎日", furigana: "まいにち" },
      { text: "勉強", furigana: "べんきょう" },
    ]);

    // Mastering a single-kanji noun (熱 ねつ) must not hide unrelated okurigana/readings (熱[あつ]い)
    const feverMastered = getMasteredJapaneseWords({
      "mnn-17-v-fever-20": makeMasteredReview("mnn-17-v-fever-20"),
    });
    const hotPlain = annotateJapaneseText("熱いコーヒー", new Set(), false, feverMastered);
    expect(hotPlain.some((s) => s.text === "熱" && s.furigana === "あつ")).toBe(true);
    const hotInline = annotateJapaneseText("熱[あつ]いコーヒー", new Set(), false, feverMastered);
    expect(hotInline.some((s) => s.text === "熱" && s.furigana === "あつ")).toBe(true);
    const feverPlain = annotateJapaneseText("熱があります", new Set(), false, feverMastered);
    expect(feverPlain.some((s) => s.furigana)).toBe(false);

    // Homographs with different readings must not hide each other (人 じん vs ひと, 開く あく vs ひらく)
    const jinMastered = getMasteredJapaneseWords({
      "mnn-1-v-nationality-suffix-6": makeMasteredReview("mnn-1-v-nationality-suffix-6"),
    });
    expect(segmentWordWithReading("人", "ひと", new Set(), jinMastered)).toEqual([
      { text: "人", furigana: "ひと" },
    ]);
    const akuMastered = getMasteredJapaneseWords({
      "mnn-29-v-open-intransitive-e--1": makeMasteredReview("mnn-29-v-open-intransitive-e--1"),
    });
    expect(segmentWordWithReading("開く", "ひらく", new Set(), akuMastered)).toEqual([
      { text: "開", furigana: "ひら" },
      { text: "く" },
    ]);
    expect(segmentWordWithReading("開く", "あく", new Set(), akuMastered)).toEqual([
      { text: "開く" },
    ]);

    // Mastered katakana+kanji word with hiragana reading (ナイル川 / ないるがわ) hides furigana
    const nileMastered = getMasteredJapaneseWords({
      "bkb-1-v-the-nile-river-17": makeMasteredReview("bkb-1-v-the-nile-river-17"),
    });
    const nileAnnotated = annotateJapaneseText(
      "ナイル川はアフリカにある長い川です。",
      new Set(),
      false,
      nileMastered
    );
    expect(nileAnnotated[0]).toEqual({ text: "ナイル川はアフリカにある" });
  });

  it("respects masteredWords and showAll in segmentWordWithReading", () => {
    // Mastered exact word -> plain
    expect(segmentWordWithReading("決める", "きめる", new Set(), mastered)).toEqual([
      { text: "決める" },
    ]);
    // Unmastered word -> annotated even if individual kanji are in studiedKanji
    expect(segmentWordWithReading("毎日", "まいにち", new Set(["毎", "日"]), mastered)).toEqual([
      { text: "毎日", furigana: "まいにち" },
    ]);
    // showAll overrides mastery
    expect(segmentWordWithReading("決める", "きめる", new Set(), mastered, true)).toEqual([
      { text: "決", furigana: "き" },
      { text: "める" },
    ]);
  });

  it("keeps showing furigana for active Weak Spots even if FSRS interval is 21+ days", () => {
    const activeWeakSpotReview: ReviewState = {
      ...makeMasteredReview("v-kimeru", 28),
      weakSpot: {
        active: true,
        recurring: true,
        missCount: 3,
        entryCount: 2,
        rightStreak: 3,
        enteredAt: "2026-01-01T00:00:00.000Z",
      },
    };
    const masteredWithWeakSpot = getMasteredJapaneseWords(
      { "v-kimeru": activeWeakSpotReview },
      sampleItems
    );
    expect(isRubyTokenMastered("決", "き", "めていません", masteredWithWeakSpot)).toBe(false);
    expect(
      segmentWordWithReading("決める", "きめる", new Set(), masteredWithWeakSpot)
    ).toEqual([
      { text: "決", furigana: "き" },
      { text: "める" },
    ]);
  });

  it("annotates every kanji across all Japanese Speak cards when showAll is true (including 明日 -> あした)", async () => {
    const { SEED_STUDY_ITEMS } = await import("@/data/curriculum-seed");
    const kanjiRe = /[\u4E00-\u9FFF]/;

    const ashitaSegs = annotateJapaneseText(
      "田中さんに明日十時に来ると伝えていただけませんか",
      new Set(),
      true
    );
    expect(ashitaSegs.find((s) => s.text === "明日")).toEqual({
      text: "明日",
      furigana: "あした",
    });

    const missing: string[] = [];
    for (const item of SEED_STUDY_ITEMS) {
      if (item.language !== "JP" || item.exerciseType !== "speak") continue;
      const p = item.payload as { targetText: string };
      const segs = annotateJapaneseText(p.targetText, new Set(), true);
      const unannotated = segs.filter((s) => !s.furigana && kanjiRe.test(s.text));
      if (unannotated.length > 0) {
        missing.push(`${item.id}: ${unannotated.map((u) => u.text).join(", ")}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it("does not apply single-kanji kun'yomi inside unknown compounds or when a parenthetical reading follows", () => {
    const empty = new Set<string>();

    // Known compound 駐車 gets ちゅうしゃ (never くるま on 車)
    expect(annotateJapaneseText("駐車します", empty, true)[0]).toEqual({
      text: "駐車",
      furigana: "ちゅうしゃ",
    });

    // Unknown compound 洗車 must not annotate 車 as くるま
    expect(annotateJapaneseText("洗車: car wash", empty, true)).toEqual([
      { text: "洗車: car wash" },
    ]);

    // Explicit parenthetical readings suppress conflicting or duplicate auto-furigana
    expect(annotateJapaneseText("1. 駐車 (ちゅうしゃ, chūsha): parking", empty, true)).toEqual([
      { text: "1. 駐車 (ちゅうしゃ, chūsha): parking" },
    ]);
    expect(annotateJapaneseText("車 (しゃ): car, vehicle", empty, true)).toEqual([
      { text: "車 (しゃ): car, vehicle" },
    ]);
    expect(annotateJapaneseText("2. 違反 (いはん, ihan): violation", empty, true)).toEqual([
      { text: "2. 違反 (いはん, ihan): violation" },
    ]);

    // Standalone 車 and non-parenthetical examples still get normal furigana
    expect(annotateJapaneseText("車に乗ります。", empty, true)[0]).toEqual({
      text: "車",
      furigana: "くるま",
    });
    expect(
      annotateJapaneseText("same kanji as 違う, chigau", empty, true).find((s) => s.text === "違")
    ).toEqual({
      text: "違",
      furigana: "ちが",
    });

    // Single-kanji suffixes and counters after matched words or kanji numerals keep furigana
    expect(
      annotateJapaneseText("佐藤様", empty, true).find((s) => s.text === "様")
    ).toEqual({ text: "様", furigana: "さま" });
    expect(
      annotateJapaneseText("三枚", empty, true).find((s) => s.text === "三枚")
    ).toEqual({ text: "三枚", furigana: "さんまい" });
    expect(
      annotateJapaneseText("四枚", empty, true).find((s) => s.text === "枚")
    ).toEqual({ text: "枚", furigana: "まい" });
    expect(
      annotateJapaneseText("五階", empty, true).find((s) => s.text === "五階")
    ).toEqual({ text: "五階", furigana: "ごかい" });
  });
});

describe("Kanji read per-kanji furigana and full-catalog compliance", () => {
  const bkbL1to16States = makeBkbL1to16State();
  const studiedL1to16 = getStudiedBkbKanjiSet(bkbL1to16States);

  it("hides all furigana when every kanji is studied, and annotates only unstudied kanji in compounds", async () => {
    const { segmentKanjiReadWord } = await import("@/lib/furigana");

    // 早朝 (BKB L16): both 早 and 朝 are studied -> zero furigana
    expect(segmentKanjiReadWord("早朝", "そうちょう", studiedL1to16, "早[そう]朝[ちょう]")).toEqual([
      { text: "早朝" },
    ]);

    // 天気 (BKB L16): 気 is studied, 天 is unseen -> furigana ONLY on 天
    expect(segmentKanjiReadWord("天気", "てんき", studiedL1to16, "天[てん]気[き]")).toEqual([
      { text: "天", furigana: "てん" },
      { text: "気" },
    ]);

    // 航空便 (BKB L16): 便 is studied, 航 and 空 are unseen -> furigana ONLY on 航 and 空
    expect(
      segmentKanjiReadWord("航空便", "こうくうびん", studiedL1to16, "航[こう]空[くう]便[びん]")
    ).toEqual([
      { text: "航", furigana: "こう" },
      { text: "空", furigana: "くう" },
      { text: "便" },
    ]);

    // 切符 (BKB L16): 切 is studied, 符 is unseen -> 切 bare, 符 has ぷ
    expect(segmentKanjiReadWord("切符", "きっぷ", studiedL1to16, "切[きっ]符[ぷ]")).toEqual([
      { text: "切" },
      { text: "符", furigana: "ぷ" },
    ]);

    // 様々な (BKB L20): 々 inherits studied status of 様
    expect(segmentKanjiReadWord("様々な", "さまざまな", new Set(["様"]), "様[さま]々[ざま]な")).toEqual([
      { text: "様々な" },
    ]);
    expect(segmentKanjiReadWord("様々な", "さまざまな", new Set(), "様[さま]々[ざま]な")).toEqual([
      { text: "様", furigana: "さま" },
      { text: "々", furigana: "ざま" },
      { text: "な" },
    ]);
  });

  it("supports future kanji textbooks (e.g. Intermediate Kanji Book) automatically", async () => {
    const { segmentKanjiReadWord } = await import("@/lib/furigana");

    const futureIkbKanji: StudyItem = {
      id: "ikb-1-kanji-航",
      unitId: "ikb-1",
      language: "JP",
      exerciseType: "kanji",
      isQuickEligible: false,
      payload: {
        targetKanji: "航",
        promptKana: "[こう]くう",
        promptMeaning: "navigate",
        fullWord: "航空",
        strokeCount: 10,
      },
    };

    const studiedWithIkb = getStudiedBkbKanjiSet(
      { ...bkbL1to16States, "ikb-1": "sprint" },
      [...(await import("@/data/curriculum-seed")).SEED_STUDY_ITEMS, futureIkbKanji]
    );
    expect(studiedWithIkb.has("航")).toBe(true);

    // Now 航 and 便 are studied, only 空 is unseen!
    expect(
      segmentKanjiReadWord("航空便", "こうくうびん", studiedWithIkb, "航[こう]空[くう]便[びん]")
    ).toEqual([
      { text: "航" },
      { text: "空", furigana: "くう" },
      { text: "便" },
    ]);
  });

  it("audits ALL kanji_read cards in SEED_STUDY_ITEMS for strict per-kanji furigana compliance", async () => {
    const { SEED_STUDY_ITEMS, CURRICULUM_UNITS } = await import("@/data/curriculum-seed");
    const { segmentKanjiReadWord } = await import("@/lib/furigana");

    const kanjiRe = /[\u4E00-\u9FFF]/;
    const kanjiRunRe = /[\u4E00-\u9FFF々]+/g;
    const unitOrderById = new Map(CURRICULUM_UNITS.map((u) => [u.id, u.sortOrder]));

    // Map each kanji character to the lowest sortOrder unit that introduces it
    const kanjiIntroOrder = new Map<string, number>();
    for (const item of SEED_STUDY_ITEMS) {
      if (item.exerciseType !== "kanji") continue;
      const order = unitOrderById.get(item.unitId) ?? Number.MAX_SAFE_INTEGER;
      const ch = (item.payload as { targetKanji: string }).targetKanji;
      const prev = kanjiIntroOrder.get(ch);
      if (prev === undefined || order < prev) {
        kanjiIntroOrder.set(ch, order);
      }
    }

    const kanjiReadItems = SEED_STUDY_ITEMS.filter((i) => i.exerciseType === "kanji_read");
    expect(kanjiReadItems.length).toBeGreaterThanOrEqual(1089);

    const violations: string[] = [];

    for (const item of kanjiReadItems) {
      const p = item.payload as { word: string; reading: string; kanjiRuby?: string };
      const unitOrder = unitOrderById.get(item.unitId) ?? Number.MAX_SAFE_INTEGER;

      // 1. Every multi-kanji run card must provide a valid per-kanji kanjiRuby breakdown
      const runs = [...p.word.matchAll(kanjiRunRe)];
      if (runs.some((m) => m[0].length >= 2)) {
        if (!p.kanjiRuby) {
          violations.push(`${item.id}: missing kanjiRuby for multi-kanji word "${p.word}"`);
          continue;
        }
        const stripped = p.kanjiRuby.replace(/\[[^\]]+\]/g, "");
        if (stripped !== p.word) {
          violations.push(
            `${item.id}: kanjiRuby "${p.kanjiRuby}" strips to "${stripped}" !== "${p.word}"`
          );
        }
      }

      // 2. Build the studied kanji set at the point this lesson is unlocked
      const studiedAtLesson = new Set<string>();
      for (const [ch, introOrder] of kanjiIntroOrder.entries()) {
        if (introOrder <= unitOrder) studiedAtLesson.add(ch);
      }

      const segs = segmentKanjiReadWord(p.word, p.reading, studiedAtLesson, p.kanjiRuby);
      const renderedText = segs.map((s) => s.text).join("");
      if (renderedText !== p.word) {
        violations.push(`${item.id}: rendered "${renderedText}" !== "${p.word}"`);
      }

      // 3. Strictly verify: NO studied kanji gets furigana, EVERY unstudied kanji gets furigana
      for (const seg of segs) {
        for (const ch of seg.text) {
          if (!kanjiRe.test(ch)) continue;
          const isStudied = studiedAtLesson.has(ch);
          if (isStudied && seg.furigana) {
            violations.push(
              `${item.id} (${p.word}): studied kanji "${ch}" leaked furigana "${seg.furigana}"`
            );
          }
          if (!isStudied && !seg.furigana) {
            violations.push(`${item.id} (${p.word}): unstudied kanji "${ch}" missing furigana`);
          }
        }
      }
    }

    expect(violations).toEqual([]);
  });
});

describe("Homophone vocab headwords show kanji with furigana", () => {
  it("writes kana-only homophones like たつ (time) as 経[た]つ", async () => {
    const { SEED_STUDY_ITEMS } = await import("@/data/curriculum-seed");
    const expected: Record<string, [string, string]> = {
      "mnn-34-v-tatsu-time-2ed": ["経つ", "経"],
      "mnn-17-v-a-cold-33": ["風邪", "風邪"],
      "mnn-7-v-chopsticks-11": ["箸", "箸"],
      "mnn-36-v-au-accident-2ed": ["遭う", "遭"],
    };
    for (const [id, [word, kanjiPart]] of Object.entries(expected)) {
      const item = SEED_STUDY_ITEMS.find((i) => i.id === id);
      const p = item?.payload as { word: string; reading: string };
      expect(p.word).toBe(word);
      const segs = segmentWordWithReading(p.word, p.reading, new Set(), undefined, true);
      expect(segs[0]).toEqual({ text: kanjiPart, furigana: p.reading.slice(0, p.reading.length - (word.length - kanjiPart.length)) });
    }
  });

  it("harvests MNN II verb stems via askHint, i-adj ければ, bare ichidan ろ, and audited words", () => {
    const fmt = (s: string) =>
      annotateJapaneseText(s, new Set(), true)
        .map((seg) => (seg.furigana ? `${seg.text}[${seg.furigana}]` : seg.text))
        .join("");

    // MNN II verbs whose meaning omits "to " (rescued via askHint)
    expect(fmt("新しいお知らせが貼ってあります。")).toContain("貼[は]って");
    expect(fmt("空を自由に飛んでみたいです。")).toContain("飛[と]んで");
    expect(fmt("みんなで楽しく踊りました。")).toContain("踊[おど]りました");
    expect(fmt("白い猫を飼っています。")).toContain("飼[か]っています");
    expect(fmt("元の所に戻してください。")).toContain("戻[もど]して");
    expect(fmt("安全な場所へ逃げてください。")).toContain("逃[に]げて");

    // i-adjective conditional 〜ければ, bare ichidan imperative ろ, and 来る irregulars
    expect(fmt("安ければ買います。")).toContain("安[やす]ければ");
    expect(fmt("ちゃんと見ろ。")).toContain("見[み]ろ");
    expect(fmt("来よう、来い、来させる")).toBe("来[こ]よう、来[こ]い、来[こ]させる");

    // Audited high-frequency words
    expect(fmt("家族と笑顔で過ごせて本当に幸せそうです。")).toContain("笑顔[えがお]");
    expect(fmt("家族と笑顔で過ごせて本当に幸せそうです。")).toContain("幸[しあわ]せ");
    expect(fmt("荷物を預かってくれました。")).toContain("預[あず]かって");
    expect(fmt("山に囲まれた小さな村")).toContain("囲[かこ]まれた");
    expect(fmt("水田が広がっています。")).toContain("広[ひろ]がっています");
    expect(fmt("地震に備えて用意します。")).toContain("備[そな]えて");
    expect(fmt("電球を取り替えました。")).toContain("替[か]えました");
    expect(fmt("駅の改札の右側")).toContain("改札[かいさつ]");
    expect(fmt("地元の若者に人気")).toContain("地元[じもと]");
    expect(fmt("今日は気温が低いです。")).toContain("気温[きおん]");
    expect(fmt("普段は洋服を着ます。")).toContain("普段[ふだん]");
    expect(fmt("良くないです")).toContain("良[よ]くないです");
    expect(fmt("この字は細かすぎます。")).toContain("細[こま]かすぎます");
    expect(fmt("横断歩道で通りを渡ってください。")).toBe("横断歩道[おうだんほどう]で通[とお]りを渡[わた]ってください。");
    expect(fmt("青信号になってから横断歩道を渡ります。")).toContain("青信号[あおしんごう]");
    expect(fmt("赤信号の前で車が止まりました。")).toContain("赤信号[あかしんごう]");
    expect(fmt("受付で申込書を渡しました。")).toContain("申込書[もうしこみしょ]");
    expect(fmt("明日の会議には全員が出席します。")).toContain("全員[ぜんいん]");
    expect(fmt("毎朝七時半に家を出ます。")).toContain("七時半[しちじはん]");
    expect(fmt("九時前に駅に着く予定です。")).toContain("九時前[くじまえ]");
    expect(fmt("二人の愛は永遠に続くと信じています。")).toContain("愛[あい]は永遠[えいえん]に");
    expect(fmt("毎週末、友達と会います。")).toContain("毎週末[まいしゅうまつ]");
    expect(fmt("電車は時速百キロで走っています。")).toContain("時速[じそく]百[ひゃく]キロ");
    expect(fmt("年をとっても、毎日歩きます。")).toContain("年[とし]をとっても");
    expect(fmt("みんなで遠くへ出かける行事")).toContain("行事[ぎょうじ]");
    expect(fmt("会議の日が決まりました。")).toContain("決[き]まりました");
    expect(fmt("彼女の秘密を教えてください。")).toContain("秘密[ひみつ]");
    expect(fmt("上司の命令には従わなければなりません。")).toBe(
      "上司[じょうし]の命令[めいれい]には従[したが]わなければなりません。"
    );
    expect(fmt("ここでは写真撮影は禁止です。")).toContain("撮影[さつえい]");
    expect(fmt("今日は焼き肉の食べ放題に行きます。")).toContain("食べ放題[たべほうだい]");
    expect(fmt("刑事が事件について調べています。")).toContain("刑事[けいじ]");
    expect(fmt("携帯をマナーモードにしてください。")).toContain("携帯[けいたい]");
  });

  it("keeps furigana visible on mastered vocab words whose kanji have not been studied in BKB yet", () => {
    const masteredState = (itemId: string): ReviewState => ({
      itemId,
      fsrsCard: {
        due: new Date("2027-01-26T00:00:00.000Z"),
        stability: 32,
        difficulty: 3,
        scheduled_days: 32,
        learning_steps: 0,
        reps: 1,
        lapses: 0,
        state: 2,
      },
      sprintRightCount: 1,
      isBacklogTrickle: false,
      deferredUntil: null,
      lapseCount: 0,
      lastMissedAt: null,
      masteredAt: "2026-12-25",
    });

    const items: StudyItem[] = [
      {
        id: "mnn-32-v-lottery-50",
        unitId: "mnn-32",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word: "宝くじ",
          reading: "たからくじ",
          meaning: "lottery",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
      {
        id: "mnn-world",
        unitId: "mnn-10",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word: "世界",
          reading: "せかい",
          meaning: "world",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
    ];

    const reviews = {
      "mnn-32-v-lottery-50": masteredState("mnn-32-v-lottery-50"),
      "mnn-world": masteredState("mnn-world"),
    };
    const studiedKanji = new Set(["世", "界"]);
    const mastered = getMasteredJapaneseWords(reviews, items, studiedKanji);

    // 宝 is NOT studied in BKB, so 宝くじ keeps furigana even though its MNN vocab card hit 32d
    const lotterySegs = annotateJapaneseText("もし宝くじに", studiedKanji, false, mastered);
    expect(lotterySegs).toContainEqual({ text: "宝", furigana: "たから" });

    // 世 and 界 ARE studied in BKB and 世界 is mastered, so 世界 hides furigana
    const worldSegs = annotateJapaneseText("世界へ行く", studiedKanji, false, mastered);
    expect(worldSegs.find((s) => s.text.includes("世界"))?.furigana).toBeUndefined();
  });

  it("keeps studied halves of paired or parenthetical MNN vocab cards mastered while keeping furigana on unstudied halves", () => {
    const masteredState = (itemId: string): ReviewState => ({
      itemId,
      fsrsCard: {
        due: new Date("2027-01-26T00:00:00.000Z"),
        stability: 32,
        difficulty: 3,
        scheduled_days: 32,
        learning_steps: 0,
        reps: 1,
        lapses: 0,
        state: 2,
      },
      sprintRightCount: 1,
      isBacklogTrickle: false,
      deferredUntil: null,
      lapseCount: 0,
      lastMissedAt: null,
      masteredAt: "2026-12-25",
    });

    const items: StudyItem[] = [
      {
        id: "mnn-1-v-person",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word: "あの人（あの方）",
          reading: "あのひと（あのかた）",
          meaning: "that person",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
      {
        id: "mnn-48-v-unload",
        unitId: "mnn-48",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word: "降ろす・下ろす",
          reading: "おろす",
          meaning: "to unload, to take down",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
    ];

    const reviews = {
      "mnn-1-v-person": masteredState("mnn-1-v-person"),
      "mnn-48-v-unload": masteredState("mnn-48-v-unload"),
    };
    const studiedKanji = new Set(["人", "下"]);
    const mastered = getMasteredJapaneseWords(reviews, items, studiedKanji);

    expect(mastered.exactWords.has("あの人")).toBe(true);
    expect(mastered.exactWords.has("あの方")).toBe(false);
    expect(mastered.exactWords.has("下ろす")).toBe(true);
    expect(mastered.exactWords.has("降ろす")).toBe(false);
  });

  it("keeps furigana on mastered kanji_read and kanji compounds containing unstudied BKB kanji", () => {
    const masteredState = (itemId: string): ReviewState => ({
      itemId,
      fsrsCard: {
        due: new Date("2027-01-26T00:00:00.000Z"),
        stability: 32,
        difficulty: 3,
        scheduled_days: 32,
        learning_steps: 0,
        reps: 1,
        lapses: 0,
        state: 2,
      },
      sprintRightCount: 1,
      isBacklogTrickle: false,
      deferredUntil: null,
      lapseCount: 0,
      lastMissedAt: null,
      masteredAt: "2026-12-25",
    });

    const items: StudyItem[] = [
      {
        id: "bkb-16-v-air-mail-24",
        unitId: "bkb-16",
        language: "JP",
        exerciseType: "kanji_read",
        isQuickEligible: true,
        payload: {
          word: "航空便",
          reading: "こうくうびん",
          meaning: "air mail",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
      {
        id: "bkb-16-v-weather-4",
        unitId: "bkb-16",
        language: "JP",
        exerciseType: "kanji_read",
        isQuickEligible: true,
        payload: {
          word: "天気",
          reading: "てんき",
          meaning: "weather",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
      {
        id: "bkb-16-kanji-ri",
        unitId: "bkb-16",
        language: "JP",
        exerciseType: "kanji",
        isQuickEligible: false,
        payload: {
          targetKanji: "利",
          fullWord: "利用する",
          promptKana: "[り]ようする",
          promptMeaning: "to use",
          strokeCount: 7,
        },
      },
    ];

    const reviews = {
      "bkb-16-v-air-mail-24": masteredState("bkb-16-v-air-mail-24"),
      "bkb-16-v-weather-4": masteredState("bkb-16-v-weather-4"),
      "bkb-16-kanji-ri": masteredState("bkb-16-kanji-ri"),
    };

    // BKB L16 studied: 便, 気, 利 are studied, while 航, 空, 天, 用 are not yet studied
    const studiedAtL16 = new Set(["便", "気", "利"]);
    const masteredAtL16 = getMasteredJapaneseWords(reviews, items, studiedAtL16);
    expect(masteredAtL16.exactWords.has("航空便")).toBe(false);
    expect(masteredAtL16.exactWords.has("天気")).toBe(false);
    expect(masteredAtL16.exactWords.has("利用")).toBe(false);
    expect(masteredAtL16.exactWords.has("利用する")).toBe(false);

    const airMailSegs = annotateJapaneseText("航空便で送ります。", studiedAtL16, false, masteredAtL16);
    expect(airMailSegs.some((s) => s.text.includes("航空便") && s.furigana === "こうくうびん")).toBe(
      true
    );

    // Once 天 and 用 are studied too, 天気 and 利用 hide furigana while 航空便 still keeps it
    const studiedLater = new Set(["便", "気", "利", "天", "用"]);
    const masteredLater = getMasteredJapaneseWords(reviews, items, studiedLater);
    expect(masteredLater.exactWords.has("天気")).toBe(true);
    expect(masteredLater.exactWords.has("利用")).toBe(true);
    expect(masteredLater.exactWords.has("航空便")).toBe(false);
  });
});
