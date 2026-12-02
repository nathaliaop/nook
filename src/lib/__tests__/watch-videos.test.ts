import { describe, expect, it } from "vitest";
import { CURATED_WATCH_VIDEOS } from "@/data/watch-videos";
import { getDeskTabThreadKey, getDeskVideoThreadKey } from "@/lib/ask-threads";
import { createBackupPayload, parseBackupPayload } from "@/lib/backup";
import {
  buildCustomWatchVideo,
  extractYoutubeVideoId,
  getYoutubeEmbedUrl,
  getYoutubeThumbnailUrl,
  getYoutubeWatchUrl,
  isCustomWatchRowPayload,
  sanitizeCustomWatchVideo,
  toCustomWatchRowPayload,
  toWatchCompletedId,
} from "@/lib/custom-videos";
import { buildDefaultState } from "@/context/NookProvider";
import {
  cleanPastedTranscript,
  extractCaptionTracksFromWatchHtml,
  parseTimedTextXml,
  pickBestCaptionTrack,
} from "@/lib/youtube-captions";

describe("Desk Watch video helpers and curated catalog", () => {
  it("extracts YouTube video IDs from standard, short, shorts, embed, and bare formats", () => {
    expect(
      extractYoutubeVideoId("https://www.youtube.com/watch?v=4yggy1N3jQ8")
    ).toBe("4yggy1N3jQ8");
    expect(
      extractYoutubeVideoId("https://www.youtube.com/watch?v=4yggy1N3jQ8&t=30s")
    ).toBe("4yggy1N3jQ8");
    expect(extractYoutubeVideoId("https://youtu.be/cs_0bak6zd0?si=abc")).toBe(
      "cs_0bak6zd0"
    );
    expect(
      extractYoutubeVideoId("https://www.youtube.com/shorts/pM6BtLYju9Y")
    ).toBe("pM6BtLYju9Y");
    expect(
      extractYoutubeVideoId("https://www.youtube-nocookie.com/embed/fw8lA9Z1Yow")
    ).toBe("fw8lA9Z1Yow");
    expect(extractYoutubeVideoId("m.youtube.com/watch?v=8aq5xQsmxRk")).toBe(
      "8aq5xQsmxRk"
    );
    expect(extractYoutubeVideoId("4yggy1N3jQ8")).toBe("4yggy1N3jQ8");

    expect(extractYoutubeVideoId("")).toBeNull();
    expect(extractYoutubeVideoId("https://vimeo.com/123456789")).toBeNull();
    expect(extractYoutubeVideoId("https://youtube.com/watch?v=short")).toBeNull();
  });

  it("builds privacy-enhanced embed, 16:9 thumbnail, timestamp-trimmed, and fallback watch URLs", () => {
    expect(getYoutubeThumbnailUrl("4yggy1N3jQ8")).toBe(
      "https://i.ytimg.com/vi/4yggy1N3jQ8/mqdefault.jpg"
    );
    expect(getYoutubeEmbedUrl("4yggy1N3jQ8")).toBe(
      "https://www.youtube-nocookie.com/embed/4yggy1N3jQ8?rel=0&modestbranding=1"
    );
    expect(
      getYoutubeEmbedUrl("D8A2q3awnsU", { startSeconds: 8, endSeconds: 188 })
    ).toBe(
      "https://www.youtube-nocookie.com/embed/D8A2q3awnsU?rel=0&modestbranding=1&start=8&end=188"
    );
    expect(getYoutubeWatchUrl("4yggy1N3jQ8")).toBe(
      "https://www.youtube.com/watch?v=4yggy1N3jQ8"
    );
    expect(getYoutubeWatchUrl("D8A2q3awnsU", 8)).toBe(
      "https://www.youtube.com/watch?v=D8A2q3awnsU&t=8s"
    );
    expect(toWatchCompletedId("fr-1j1q-dormir")).toBe("watch:fr-1j1q-dormir");
    expect(toWatchCompletedId("watch:fr-1j1q-dormir")).toBe("watch:fr-1j1q-dormir");
  });

  it("sanitizes custom Watch videos including 3-minute trim and cached AI comprehension quizzes", () => {
    const built = buildCustomWatchVideo({
      language: "JP",
      youtubeId: "Je0y-wn0OI8",
      title: "知ってる？ちょっとニュースな話",
      channel: "朝日小学生新聞",
      trimToThreeMin: true,
    });
    expect(built.startSeconds).toBe(0);
    expect(built.endSeconds).toBe(180);
    expect(built.durationLabel).toBe("3 min");

    const enriched = {
      ...built,
      keyPhrases: [
        { term: "ニュース", meaning: "news", meaningPt: "notícias" },
      ],
      comprehension: [
        {
          question: "動画のテーマは何ですか。",
          options: ["天気", "ニュース", "料理"],
          correctIndex: 1,
          explanation: "The clip explains a news topic.",
          explanationPt: "O vídeo explica um tema de notícias.",
        },
      ],
    };

    const rowPayload = toCustomWatchRowPayload(enriched);
    expect(isCustomWatchRowPayload(rowPayload)).toBe(true);
    expect(isCustomWatchRowPayload({ chapters: [] })).toBe(false);

    const restored = sanitizeCustomWatchVideo(rowPayload);
    expect(restored).not.toBeNull();
    expect(restored?.youtubeId).toBe("Je0y-wn0OI8");
    expect(restored?.language).toBe("JP");
    expect(restored?.channel).toBe("朝日小学生新聞");
    expect(restored?.startSeconds).toBe(0);
    expect(restored?.endSeconds).toBe(180);
    expect(restored?.durationLabel).toBe("3 min");
    expect(restored?.keyPhrases).toHaveLength(1);
    expect(restored?.comprehension).toHaveLength(1);
    expect(restored?.comprehension?.[0].correctIndex).toBe(1);
  });

  it("extracts caption tracks safely, stops on LOGIN_REQUIRED, and slices timedtext + pasted transcripts at 3 minutes", () => {
    const blockedHtml = '{"playabilityStatus":{"status":"LOGIN_REQUIRED"},"captionTracks":[{"baseUrl":"https://www.youtube.com/api/timedtext?v=abc","languageCode":"ja"}]}';
    expect(extractCaptionTracksFromWatchHtml(blockedHtml)).toEqual([]);

    const okHtml =
      'var ytInitialPlayerResponse = {"captions":{"playerCaptionsTracklistRenderer":{"captionTracks":[' +
      '{"baseUrl":"https://www.youtube.com/api/timedtext?v=abc&lang=ja&kind=asr","languageCode":"ja","kind":"asr"},' +
      '{"baseUrl":"https://www.youtube.com/api/timedtext?v=abc&lang=ja","languageCode":"ja"},' +
      '{"baseUrl":"https://www.youtube.com/api/timedtext?v=abc&lang=en","languageCode":"en"}' +
      ']}}};';
    const tracks = extractCaptionTracksFromWatchHtml(okHtml);
    expect(tracks).toHaveLength(3);
    expect(pickBestCaptionTrack(tracks, "JP")).toEqual({
      baseUrl: "https://www.youtube.com/api/timedtext?v=abc&lang=ja",
      languageCode: "ja",
      kind: undefined,
    });

    const xml =
      '<transcript>' +
      '<text start="5.2" dur="3.0">こんにちは、東京です。</text>' +
      '<text start="175.0" dur="3.0">ここまでが3分以内です。</text>' +
      '<text start="185.5" dur="4.0">これは3分より後です。</text>' +
      '</transcript>';
    const trimmedXml = parseTimedTextXml(xml, { maxSeconds: 180 });
    expect(trimmedXml).toContain("こんにちは");
    expect(trimmedXml).toContain("3分以内");
    expect(trimmedXml).not.toContain("3分より後");

    const pasted = [
      "0:05",
      "Bonjour à tous",
      "2:45",
      "On parle du café aujourd'hui",
      "3:12",
      "Cette partie est après trois minutes",
    ].join("\n");
    const trimmedPasted = cleanPastedTranscript(pasted, { trimToThreeMin: true });
    expect(trimmedPasted).toBe("Bonjour à tous On parle du café aujourd'hui");

    const fullPasted = cleanPastedTranscript(pasted, { trimToThreeMin: false });
    expect(fullPasted).toContain("Cette partie est après trois minutes");
  });

  it("validates curated catalog across French (1 jour, 1 question and Easy French) and Japanese (Easy Languages)", () => {
    const frVideos = CURATED_WATCH_VIDEOS.filter((v) => v.language === "FR");
    const jpVideos = CURATED_WATCH_VIDEOS.filter((v) => v.language === "JP");

    expect(frVideos.length).toBeGreaterThanOrEqual(12);
    expect(jpVideos.length).toBeGreaterThanOrEqual(8);

    const seenIds = new Set<string>();
    const seenYt = new Set<string>();
    for (const v of CURATED_WATCH_VIDEOS) {
      expect(seenIds.has(v.id)).toBe(false);
      expect(seenYt.has(v.youtubeId)).toBe(false);
      seenIds.add(v.id);
      seenYt.add(v.youtubeId);

      expect(["1 jour, 1 question", "Easy French", "Easy Languages"]).toContain(
        v.channel
      );
      expect(extractYoutubeVideoId(v.youtubeId)).toBe(v.youtubeId);
      expect(v.keyPhrases.length).toBeGreaterThanOrEqual(3);

      if (v.endSeconds !== undefined) {
        expect(v.endSeconds).toBeGreaterThan(v.startSeconds ?? 0);
      }

      if (v.channel === "1 jour, 1 question") {
        expect(v.comprehension).toHaveLength(3);
      }
      for (const q of v.comprehension ?? []) {
        expect(q.options.length).toBe(3);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        expect(q.explanation.length).toBeGreaterThan(10);
      }
    }
  });

  it("assigns distinct Ask thread keys for Watch shelf and individual videos", () => {
    expect(getDeskTabThreadKey("watch")).toBe("desk:watch:shelf");
    expect(getDeskVideoThreadKey("fr-1j1q-dormir")).toBe(
      "desk:watch:video:fr-1j1q-dormir"
    );
  });

  it("round-trips customVideos and watchTrimByDefault setting inside JSON backup payloads", () => {
    const custom = buildCustomWatchVideo({
      language: "FR",
      youtubeId: "4yggy1N3jQ8",
      title: "Custom clip",
      channel: "1 jour, 1 question",
      trimToThreeMin: true,
    });
    const baseState = buildDefaultState(new Date("2026-12-01T12:00:00Z"));
    baseState.settings.watchTrimByDefault = false;
    const payload = createBackupPayload(baseState, new Date("2026-12-01T12:00:00Z"), {
      customVideos: [custom],
    });
    const parsed = parseBackupPayload(JSON.stringify(payload), baseState);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.customVideos).toHaveLength(1);
      expect(parsed.customVideos?.[0].youtubeId).toBe("4yggy1N3jQ8");
      expect(parsed.customVideos?.[0].endSeconds).toBe(180);
      expect(parsed.state.settings.watchTrimByDefault).toBe(false);
    }
  });
});
