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
  inferDefaultWatchLevelBadge,
  inferWatchVideoLanguage,
  isCustomWatchRowPayload,
  sanitizeCustomWatchVideo,
  sanitizeWatchLevelBadge,
  toCustomWatchRowPayload,
  toWatchCompletedId,
} from "@/lib/custom-videos";
import { buildDefaultState } from "@/context/NookProvider";
import {
  cleanPastedTranscript,
  extractCaptionTracksFromWatchHtml,
  fetchSupadataYoutubeTranscript,
  fetchYoutubeCaptions,
  isSupadataConfigured,
  parseSupadataTranscriptPayload,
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
      "https://www.youtube-nocookie.com/embed/4yggy1N3jQ8?rel=0&modestbranding=1&playsinline=1"
    );
    expect(
      getYoutubeEmbedUrl("D8A2q3awnsU", { startSeconds: 8, endSeconds: 188 })
    ).toBe(
      "https://www.youtube-nocookie.com/embed/D8A2q3awnsU?rel=0&modestbranding=1&playsinline=1&start=8&end=188"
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

  it("infers JP or FR from video metadata, captions, and transcript, and returns null when ambiguous", () => {
    expect(
      inferWatchVideoLanguage({
        title: "知ってる？ちょっとニュースな話",
        authorName: "朝日小学生新聞",
      })
    ).toBe("JP");
    expect(
      inferWatchVideoLanguage({
        title: "Easy Japanese 1 - Typical Japanese",
        authorName: "Easy Languages",
      })
    ).toBe("JP");
    expect(
      inferWatchVideoLanguage({
        title: "Japanese Café Vlog",
        authorName: "Daily Tokyo",
      })
    ).toBe("JP");
    expect(
      inferWatchVideoLanguage({
        title: "What Parisians like and dislike about Paris? | Easy French 77",
        authorName: "Easy Languages",
      })
    ).toBe("FR");
    expect(
      inferWatchVideoLanguage({
        title: "À quoi ça sert de dormir ?",
        authorName: "1 jour, 1 question",
      })
    ).toBe("FR");
    expect(
      inferWatchVideoLanguage({
        title: "Voyage au Japon : 10 choses à savoir",
        authorName: "Bruno",
      })
    ).toBe("FR");
    expect(
      inferWatchVideoLanguage({
        title: "Morning routine vlog",
        authorName: "Daily Life",
        captionLanguage: "ja",
      })
    ).toBe("JP");
    expect(
      inferWatchVideoLanguage({
        title: "Morning routine vlog",
        authorName: "Daily Life",
        transcript: "Bonjour à tous, aujourd'hui on prépare un café.",
      })
    ).toBe("FR");
    expect(
      inferWatchVideoLanguage({
        title: "How to make coffee at home",
        authorName: "James Hoffmann",
      })
    ).toBeNull();
  });

  it("sanitizes custom Watch videos, strips legacy 3-minute trim fields, and preserves cached AI quizzes", () => {
    const built = buildCustomWatchVideo({
      language: "JP",
      youtubeId: "Je0y-wn0OI8",
      title: "知ってる？ちょっとニュースな話",
      channel: "朝日小学生新聞",
    });
    expect(built.startSeconds).toBeUndefined();
    expect(built.endSeconds).toBeUndefined();

    const enriched = {
      ...built,
      startSeconds: 0,
      endSeconds: 180,
      durationLabel: "3 min",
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
    expect(restored?.startSeconds).toBeUndefined();
    expect(restored?.endSeconds).toBeUndefined();
    expect(restored?.durationLabel).toBeUndefined();
    expect(restored?.keyPhrases).toHaveLength(1);
    expect(restored?.comprehension).toHaveLength(1);
    expect(restored?.comprehension?.[0].correctIndex).toBe(1);
  });

  it("extracts caption tracks safely, stops on LOGIN_REQUIRED, and cleans timedtext + pasted transcripts", () => {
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
    const fullXml = parseTimedTextXml(xml);
    expect(fullXml).toContain("こんにちは");
    expect(fullXml).toContain("3分より後");

    const pasted = [
      "0:05",
      "Bonjour à tous",
      "2:45",
      "On parle du café aujourd'hui",
      "3:12",
      "Cette partie est après trois minutes",
    ].join("\n");
    const fullPasted = cleanPastedTranscript(pasted);
    expect(fullPasted).toContain("Cette partie est après trois minutes");
  });

  it("validates curated catalog contains only 1 jour, 1 question and TED-Ed videos", () => {
    expect(CURATED_WATCH_VIDEOS.length).toBeGreaterThanOrEqual(14);
    expect(CURATED_WATCH_VIDEOS.filter((v) => v.channel === "TED-Ed").length).toBeGreaterThanOrEqual(4);

    const seenIds = new Set<string>();
    const seenYt = new Set<string>();
    for (const v of CURATED_WATCH_VIDEOS) {
      expect(seenIds.has(v.id)).toBe(false);
      expect(seenYt.has(v.youtubeId)).toBe(false);
      seenIds.add(v.id);
      seenYt.add(v.youtubeId);

      expect(extractYoutubeVideoId(v.youtubeId)).toBe(v.youtubeId);
      expect(Array.isArray(v.keyPhrases)).toBe(true);
      expect(v.keyPhrases.length).toBeLessThanOrEqual(6);
      expect(v.startSeconds).toBeUndefined();
      expect(v.endSeconds).toBeUndefined();

      expect(["1 jour, 1 question", "TED-Ed"]).toContain(v.channel);
      expect(v.durationLabel).toMatch(/^\d+ min \d{2}$/);
      expect(v.comprehension).toHaveLength(3);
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

  it("round-trips customVideos inside JSON backup payloads as full untrimmed videos", () => {
    const custom = buildCustomWatchVideo({
      language: "FR",
      youtubeId: "4yggy1N3jQ8",
      title: "Custom clip",
      channel: "1 jour, 1 question",
    });
    const baseState = buildDefaultState(new Date("2026-12-01T12:00:00Z"));
    const payload = createBackupPayload(baseState, new Date("2026-12-01T12:00:00Z"), {
      customVideos: [custom],
    });
    const parsed = parseBackupPayload(JSON.stringify(payload), baseState);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.customVideos).toHaveLength(1);
      expect(parsed.customVideos?.[0].youtubeId).toBe("4yggy1N3jQ8");
      expect(parsed.customVideos?.[0].endSeconds).toBeUndefined();
    }
  });

  it("parses Supadata plain-text and chunked transcripts cleanly", () => {
    expect(isSupadataConfigured({ SUPADATA_API_KEY: "sd_test_123" })).toBe(true);
    expect(isSupadataConfigured({ SUPADATA_API_KEY: "   " })).toBe(false);

    const plain = parseSupadataTranscriptPayload({
      content: "Bonjour   à tous.\nAujourd'hui nous parlons des cafés parisiens.",
      lang: "FR",
    });
    expect(plain.languageCode).toBe("fr");
    expect(plain.transcript).toBe("Bonjour à tous. Aujourd'hui nous parlons des cafés parisiens.");

    const chunked = parseSupadataTranscriptPayload(
      {
        lang: "ja",
        content: [
          { text: "こんにちは、今日は東京のカフェを紹介します。", offset: 2_000, duration: 3_000 },
          { text: "このお店はとても静かで勉強しやすいです。", offset: 170_000, duration: 3_000 },
          { text: "これは三分より後の部分です。", offset: 195_000, duration: 3_000 },
        ],
      },
      { maxSeconds: 180 }
    );
    expect(chunked.languageCode).toBe("ja");
    expect(chunked.transcript).toContain("東京のカフェ");
    expect(chunked.transcript).not.toContain("三分より後");
  });

  it("fetches Supadata native transcripts with x-api-key and handles 206 / 429 fallbacks cleanly", async () => {
    const requestedUrls: string[] = [];
    let receivedApiKey: string | null = null;

    const okFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      requestedUrls.push(String(input));
      const headers = new Headers(init?.headers);
      receivedApiKey = headers.get("x-api-key");
      return new Response(
        JSON.stringify({
          content:
            "Bonjour à tous, aujourd'hui nous découvrons comment les librairies indépendantes fonctionnent en France.",
          lang: "fr",
          availableLangs: ["fr", "en"],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }) as typeof fetch;

    const ok = await fetchSupadataYoutubeTranscript("4yggy1N3jQ8", "FR", {
      apiKey: "sd_live_secret",
      fetchImpl: okFetch,
    });
    expect(ok.available).toBe(true);
    expect(ok.source).toBe("supadata");
    expect(ok.languageCode).toBe("fr");
    expect(ok.transcript).toContain("librairies indépendantes");
    expect(receivedApiKey).toBe("sd_live_secret");
    expect(requestedUrls[0]).toContain("api.supadata.ai/v1/transcript");
    expect(requestedUrls[0]).toContain("lang=fr");
    expect(requestedUrls[0]).toContain("mode=native");
    expect(requestedUrls[0]).toContain("text=true");

    const noCaptionsFetch = (async () =>
      new Response(JSON.stringify({ error: "transcript-unavailable" }), {
        status: 206,
      })) as typeof fetch;
    const noCaps = await fetchSupadataYoutubeTranscript("4yggy1N3jQ8", "JP", {
      apiKey: "sd_live_secret",
      fetchImpl: noCaptionsFetch,
    });
    expect(noCaps.available).toBe(false);
    expect(noCaps.reason).toBe("no_captions");

    const quotaFetch = (async () =>
      new Response(JSON.stringify({ error: "limit-exceeded" }), {
        status: 429,
      })) as typeof fetch;
    const quota = await fetchSupadataYoutubeTranscript("4yggy1N3jQ8", "JP", {
      apiKey: "sd_live_secret",
      fetchImpl: quotaFetch,
    });
    expect(quota.available).toBe(false);
    expect(quota.reason).toBe("quota_exceeded");
  });

  it("falls back from blocked direct YouTube fetch to Supadata, and skips Supadata when direct YouTube succeeds", async () => {
    const calls: string[] = [];
    const fallbackFetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      calls.push(url);
      if (url.includes("youtube.com/watch")) {
        return new Response('{"playabilityStatus":{"status":"LOGIN_REQUIRED"}}', {
          status: 200,
        });
      }
      return new Response(
        JSON.stringify({
          content:
            "日本の季節の言葉や文化について、ゆっくり分かりやすく説明する動画です。ぜひ最後まで聞いてみてください。",
          lang: "ja",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }) as typeof fetch;

    const viaSupadata = await fetchYoutubeCaptions("Je0y-wn0OI8", "JP", {
      fetchImpl: fallbackFetch,
      supadataApiKey: "sd_key_ok",
    });
    expect(viaSupadata.available).toBe(true);
    expect(viaSupadata.source).toBe("supadata");
    expect(calls.some((u) => u.includes("api.supadata.ai/v1/transcript"))).toBe(true);

    const directCalls: string[] = [];
    const directFetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      directCalls.push(url);
      if (url.includes("youtube.com/watch")) {
        return new Response(
          '{"captionTracks":[{"baseUrl":"https://www.youtube.com/api/timedtext?v=abc&lang=fr","languageCode":"fr"}]}',
          { status: 200 }
        );
      }
      return new Response(
        '<transcript><text start="1.0" dur="4.0">Bonjour à tous, voici une courte vidéo sur les habitudes du matin en France.</text></transcript>',
        { status: 200 }
      );
    }) as typeof fetch;

    const viaYoutube = await fetchYoutubeCaptions("4yggy1N3jQ8", "FR", {
      fetchImpl: directFetch,
      supadataApiKey: "sd_key_ok",
    });
    expect(viaYoutube.available).toBe(true);
    expect(viaYoutube.source).toBe("youtube");
    expect(directCalls.some((u) => u.includes("api.supadata.ai"))).toBe(false);
  });

  it("infers default level badges for known channels and preserves AI-estimated level badges on custom Watch videos", () => {
    expect(
      inferDefaultWatchLevelBadge({
        language: "FR",
        channel: "Restons Curieux — TED-Ed",
        title: "Pourquoi certains oiseaux ne peuvent-ils pas voler ? - Gillian Gibb",
      })
    ).toBe("Stretch (B2)");
    expect(
      inferDefaultWatchLevelBadge({
        language: "FR",
        channel: "1 jour, 1 question",
        title: "Est-ce que les réserves de la planète sont illimitées ?",
      })
    ).toBe("Steady (B1)");
    expect(
      inferDefaultWatchLevelBadge({
        language: "FR",
        channel: "French Comprehensible Input",
        title: "Ma routine",
      })
    ).toBe("Easy (A2)");
    expect(
      inferDefaultWatchLevelBadge({
        language: "JP",
        channel: "Bite size Japanese",
        title: "日常の会話",
      })
    ).toBe("Stretch (N3)");
    expect(
      inferDefaultWatchLevelBadge({
        language: "JP",
        channel: "Random Vlog Channel",
        title: "My trip",
      })
    ).toBeUndefined();

    expect(sanitizeWatchLevelBadge("Steady (B1)", "FR")).toBe("Steady (B1)");
    expect(sanitizeWatchLevelBadge("Stretch · B2", "FR")).toBe("Stretch (B2)");
    expect(sanitizeWatchLevelBadge("Stretch (C1)", "FR")).toBe("Stretch (B2)");
    expect(sanitizeWatchLevelBadge("C2", "FR")).toBe("Stretch (B2)");
    expect(sanitizeWatchLevelBadge("B1+", "FR")).toBe("Stretch (B1+)");
    expect(sanitizeWatchLevelBadge("N4", "JP")).toBe("Steady (N4)");
    expect(sanitizeWatchLevelBadge("Stretch (B2)", "JP")).toBeUndefined();

    // Common French title phrases ("tout le monde", "tout simplement") must not override A2/B1 channels or unknown channels
    expect(
      inferDefaultWatchLevelBadge({
        language: "FR",
        channel: "French Comprehensible Input",
        title: "Bonjour tout le monde !",
      })
    ).toBe("Easy (A2)");
    expect(
      inferDefaultWatchLevelBadge({
        language: "FR",
        channel: "1 jour, 1 question",
        title: "Pourquoi tout le monde ne parle pas la même langue ?",
      })
    ).toBe("Steady (B1)");
    expect(
      inferDefaultWatchLevelBadge({
        language: "FR",
        channel: "Beginner Vlog",
        title: "Parler français tout simplement",
      })
    ).toBeUndefined();

    // Known channel gets a default badge immediately on buildCustomWatchVideo
    const pastedTedEd = buildCustomWatchVideo({
      language: "FR",
      youtubeId: "dQw4w9WgXcQ",
      channel: "Restons Curieux — TED-Ed",
      title: "Pourquoi certains oiseaux ne peuvent-ils pas voler ?",
    });
    expect(pastedTedEd.levelBadge).toBe("Stretch (B2)");

    // Legacy stored custom video without levelBadge gets backfilled from known channel on sanitize
    const backfilled = sanitizeCustomWatchVideo({
      id: "custom-watch-fr-legacy",
      language: "FR",
      youtubeId: "dQw4w9WgXcQ",
      channel: "Restons Curieux — TED-Ed",
      title: "Pourquoi certains oiseaux ne peuvent-ils pas voler ?",
    });
    expect(backfilled?.levelBadge).toBe("Stretch (B2)");

    // AI-estimated levelBadge overrides channel default and survives sanitization
    const aiRated = sanitizeCustomWatchVideo({
      ...backfilled,
      levelBadge: "Steady (B1)",
    });
    expect(aiRated?.levelBadge).toBe("Steady (B1)");
  });
});
