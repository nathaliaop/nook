import { describe, expect, it } from "vitest";
import { segmentChatWords } from "@/lib/chat-word-segments";
import {
  buildPastedReadingItem,
  sanitizeCustomReadingItem,
} from "@/lib/custom-readings";
import { segmentJpPlainTappableWords } from "@/lib/reading-helpers";

describe("Round 67 wave B audit regression fixes", () => {
  it("never merges 誰か/何か/静か/何日か/彼と/彼ら with unrelated following する verbs", () => {
    expect(segmentJpPlainTappableWords("誰かした。").map((t) => t.text)).not.toContain(
      "誰かした"
    );
    expect(segmentJpPlainTappableWords("誰かしている。").map((t) => t.text)).not.toContain(
      "誰かしている"
    );
    expect(segmentJpPlainTappableWords("誰かされた。").map((t) => t.text)).not.toContain(
      "誰かされた"
    );
    expect(segmentJpPlainTappableWords("誰かしました。").map((t) => t.text)).not.toContain(
      "誰かしました"
    );
    expect(segmentJpPlainTappableWords("何かしましたか。").map((t) => t.text)).not.toContain(
      "何かしました"
    );
    expect(
      segmentChatWords("何[なに]かしましたか。", "JP")
        .filter((s) => s.isWord)
        .map((s) => s.text)
    ).not.toContain("何[なに]かしました");
    expect(segmentJpPlainTappableWords("何日かして。").map((t) => t.text)).not.toContain(
      "日かして"
    );
    expect(segmentJpPlainTappableWords("静かした。").map((t) => t.text)).not.toContain(
      "静かした"
    );
    expect(segmentJpPlainTappableWords("彼とした。").map((t) => t.text)).not.toContain(
      "彼とした"
    );
    expect(segmentJpPlainTappableWords("彼としました。").map((t) => t.text)).not.toContain(
      "彼としました"
    );
    expect(segmentJpPlainTappableWords("彼らした。").map((t) => t.text)).not.toContain(
      "彼らした"
    );
  });

  it("merges standalone split i-adjectives (清い/酸い/貴い) before punctuation and end-of-string", () => {
    expect(segmentJpPlainTappableWords("水が清い。").map((t) => t.text)).toEqual([
      "水",
      "清い",
    ]);
    expect(segmentJpPlainTappableWords("水が清い、").map((t) => t.text)).toEqual([
      "水",
      "清い",
    ]);
    expect(segmentJpPlainTappableWords("味が酸い。").map((t) => t.text)).toEqual([
      "味",
      "酸い",
    ]);
    expect(segmentJpPlainTappableWords("命は貴い。").map((t) => t.text)).toEqual([
      "命",
      "貴い",
    ]);
    expect(
      segmentChatWords("清[きよ]い。", "JP")
        .filter((s) => s.isWord)
        .map((s) => s.text)
    ).toEqual(["清[きよ]い"]);
  });

  it("merges godan -su polite, conditional, tari, and other curated -su stems cleanly", () => {
    expect(segmentJpPlainTappableWords("静かに過ごします。").map((t) => t.text)).toEqual([
      "静か",
      "過ごします",
    ]);
    expect(segmentJpPlainTappableWords("彼を起こします。").map((t) => t.text)).toEqual([
      "彼",
      "起こします",
    ]);
    expect(segmentJpPlainTappableWords("静かに過ごしたら。").map((t) => t.text)).toEqual([
      "静か",
      "過ごしたら",
    ]);
    expect(segmentJpPlainTappableWords("静かに過ごしたり。").map((t) => t.text)).toEqual([
      "静か",
      "過ごしたり",
    ]);
    expect(segmentJpPlainTappableWords("本を落とさない。").map((t) => t.text)).toEqual([
      "本",
      "落とさない",
    ]);
    expect(segmentJpPlainTappableWords("時間を増やした。").map((t) => t.text)).toEqual([
      "時間",
      "増やした",
    ]);
    expect(segmentJpPlainTappableWords("手を伸ばした。").map((t) => t.text)).toEqual([
      "手",
      "伸ばした",
    ]);
    expect(segmentJpPlainTappableWords("鈴を鳴らして。").map((t) => t.text)).toEqual([
      "鈴",
      "鳴らして",
    ]);
    expect(segmentJpPlainTappableWords("言葉を交わした。").map((t) => t.text)).toEqual([
      "言葉",
      "交わした",
    ]);
    expect(
      segmentChatWords("過[す]ごします。", "JP")
        .filter((s) => s.isWord)
        .map((s) => s.text)
    ).toEqual(["過[す]ごします"]);
  });

  it("never merges i-adjective + noun across が before unrelated words starting with り/ら", () => {
    expect(
      segmentJpPlainTappableWords("白い猫がりんごを食べた。").map((t) => t.text)
    ).toEqual(["白い", "猫", "りんご", "食べた"]);
    expect(segmentJpPlainTappableWords("白い猫がらしい。").map((t) => t.text)).toEqual([
      "白い",
      "猫",
      "らしい",
    ]);
    expect(
      segmentChatWords("白[しろ]い猫[ねこ]がりんごを食[た]べた。", "JP")
        .filter((s) => s.isWord)
        .map((s) => s.text)
    ).toEqual(["白[しろ]い", "猫[ねこ]", "りんご", "食[た]べた"]);
    expect(segmentJpPlainTappableWords("立ち上がって。").map((t) => t.text)).toEqual([
      "立ち上がって",
    ]);
  });

  it("rejects citation-bracket-only JP paste via sanitizeCustomReadingItem", () => {
    const created = buildPastedReadingItem({
      language: "JP",
      title: "Test",
      rawText: "[1] [注 2]",
    });
    expect(sanitizeCustomReadingItem(created)).toBeNull();
  });
});
