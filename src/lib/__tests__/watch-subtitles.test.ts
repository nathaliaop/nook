import { describe, expect, it } from "vitest";
import { aggregateWatchCaptionMonthStats } from "@/lib/ai/credits";
import { getYoutubeEmbedUrl } from "@/lib/custom-videos";
import {
  findActiveCueIndex,
  findActiveWordIndex,
  formatSubtitleTimestamp,
  hasTranslatorCaptionCredits,
  shouldAutoTranscribeWatchVideo,
  splitSubtitleCueTokens,
} from "@/lib/watch-subtitles";
import {
  inferCaptionTrackKind,
  parseSupadataTimedCues,
  parseTimedTextXmlCues,
  pickBestCaptionTrack,
  pickBestSubtitleTrack,
  type SubtitleCue,
} from "@/lib/youtube-captions";

describe("Watch interactive subtitles (Round 1)", () => {
  it("prefers ASR tracks for subtitles while keeping manual preference for Watch quiz", () => {
    const tracks = [
      { baseUrl: "https://www.youtube.com/api/timedtext?lang=fr", languageCode: "fr" },
      { baseUrl: "https://www.youtube.com/api/timedtext?lang=fr&kind=asr", languageCode: "fr", kind: "asr" },
    ];
    expect(pickBestSubtitleTrack(tracks, "FR")?.kind).toBe("asr");
    expect(pickBestCaptionTrack(tracks, "FR")?.kind).toBeUndefined();

    const jpTracks = [
      { baseUrl: "https://www.youtube.com/api/timedtext?lang=ja", languageCode: "ja" },
      { baseUrl: "https://www.youtube.com/api/timedtext?lang=ja&kind=asr", languageCode: "ja", kind: "asr" },
    ];
    expect(pickBestSubtitleTrack(jpTracks, "JP")?.kind).toBe("asr");
  });

  it("parses both YouTube srv3 per-word XML and classic timedtext XML", () => {
    const srv3 = `
      <timedtext format="3">
        <body>
          <p t="1000" d="3000"><s t="0">alors</s><s t="500"> pourquoi</s><s t="1200"> les</s><s t="1700"> phalènes</s></p>
        </body>
      </timedtext>
    `;
    const cues = parseTimedTextXmlCues(srv3);
    expect(cues).toHaveLength(1);
    expect(cues[0].startSec).toBeCloseTo(1, 2);
    expect(cues[0].durationSec).toBeCloseTo(3, 2);
    expect(cues[0].text).toBe("alors pourquoi les phalènes");
    expect(cues[0].words?.map((w) => w.text)).toEqual(["alors", "pourquoi", "les", "phalènes"]);
    expect(cues[0].words?.[1].startSec).toBeCloseTo(1.5, 2);

    const classic = `
      <transcript>
        <text start="0.5" dur="2.2">Bonjour à tous</text>
        <text start="3.0" dur="1.8">Comment ça va ?</text>
      </transcript>
    `;
    const classicCues = parseTimedTextXmlCues(classic);
    expect(classicCues).toHaveLength(2);
    expect(classicCues[1].startSec).toBeCloseTo(3.0, 2);
    expect(classicCues[1].text).toBe("Comment ça va ?");
  });

  it("parses Supadata timed segments and distinguishes ASR vs manual tracks", () => {
    const asrPayload = {
      lang: "fr",
      content: [
        { text: "alors pourquoi les papillons de nuit", offset: 0, duration: 3500 },
        { text: "sont attirés par la lumière des lampes", offset: 3500, duration: 3600 },
        { text: "en fait les phalènes se repèrent grâce à la lune", offset: 7100, duration: 4000 },
      ],
    };
    const asrParsed = parseSupadataTimedCues(asrPayload);
    expect(asrParsed.cues).toHaveLength(3);
    expect(asrParsed.cues[1].startSec).toBeCloseTo(3.5, 2);
    expect(inferCaptionTrackKind(asrParsed.cues, "FR")).toBe("asr");

    const manualPayload = {
      lang: "fr",
      content: [
        { text: "Pourquoi les papillons de nuit ?", offset: 0, duration: 3000 },
        { text: "Ils sont attirés par la lumière.", offset: 3000, duration: 3000 },
        { text: "Les phalènes s'orientent grâce à la lune.", offset: 6000, duration: 3500 },
      ],
    };
    const manualParsed = parseSupadataTimedCues(manualPayload);
    expect(inferCaptionTrackKind(manualParsed.cues, "FR")).toBe("manual");
  });

  it("finds active cue and highlights words both with srv3 timings and proportional fallback", () => {
    const cues: SubtitleCue[] = [
      { startSec: 0, durationSec: 4, text: "alors les phalènes" },
      {
        startSec: 4.1,
        durationSec: 3,
        text: "se repèrent vite",
        words: [
          { text: "se", startSec: 4.1, endSec: 4.6 },
          { text: "repèrent", startSec: 4.6, endSec: 5.8 },
          { text: "vite", startSec: 5.8, endSec: 7.1 },
        ],
      },
    ];

    expect(findActiveCueIndex(cues, 0.2)).toBe(0);
    expect(findActiveCueIndex(cues, 4.05)).toBe(0); // bridges tiny 0.1s gap
    expect(findActiveCueIndex(cues, 4.15)).toBe(1);

    const frTokens0 = splitSubtitleCueTokens(cues[0], "FR");
    expect(findActiveWordIndex(cues[0], frTokens0, 0.1, 4.1)).toBe(0);
    expect(findActiveWordIndex(cues[0], frTokens0, 3.6, 4.1)).toBe(2);

    const frTokens1 = splitSubtitleCueTokens(cues[1], "FR");
    expect(findActiveWordIndex(cues[1], frTokens1, 4.8)).toBe(1);
    expect(findActiveWordIndex(cues[1], frTokens1, 6.2)).toBe(2);

    // JP rubyText tokenization keeps inline bracket furigana attached
    const jpCue: SubtitleCue = {
      startSec: 0,
      durationSec: 3,
      text: "動物は暗闇で見える",
      rubyText: "動物[どうぶつ]は暗闇[くらやみ]で見[み]える",
    };
    const jpTokens = splitSubtitleCueTokens(jpCue, "JP");
    expect(jpTokens.some((t) => t.isWord && t.text.includes("動物[どうぶつ]"))).toBe(true);
    expect(formatSubtitleTimestamp(65)).toBe("1:05");
  });

  it("aggregates current-month Watch caption credits and YouTube direct telemetry", () => {
    const now = new Date("2026-12-22T12:00:00Z");
    const stats = aggregateWatchCaptionMonthStats(
      [
        {
          model: "supadata:generate",
          source: "yt:abc12345678|lang:FR|track:generated|direct:skipped",
          creditsUsed: 10,
          cueCount: 40,
          createdAt: "2026-12-10T10:00:00Z",
        },
        {
          model: "supadata:native",
          source: "yt:def12345678|lang:FR|track:asr|direct:blocked",
          creditsUsed: 1,
          cueCount: 30,
          createdAt: "2026-12-15T10:00:00Z",
        },
        {
          model: "failed:no_captions",
          source: "yt:ghi12345678|lang:FR|track:unknown|direct:blocked",
          creditsUsed: 1,
          cueCount: 0,
          createdAt: "2026-12-18T10:00:00Z",
        },
        {
          model: "youtube:asr",
          source: "yt:jkl12345678|lang:FR|track:asr|direct:ok",
          creditsUsed: 0,
          cueCount: 25,
          createdAt: "2026-12-20T10:00:00Z",
        },
        // Previous month event must be excluded
        {
          model: "supadata:generate",
          source: "yt:old12345678|lang:FR|track:generated|direct:skipped",
          creditsUsed: 20,
          cueCount: 50,
          createdAt: "2026-11-28T10:00:00Z",
        },
      ],
      now
    );

    expect(stats).toEqual({
      transcribedVideos: 1,
      transcribedCredits: 10,
      nativeFetchVideos: 1,
      nativeFetchCredits: 1,
      failedAttempts: 1,
      failedCredits: 1,
      ytDirectOk: 1,
      ytDirectAttempts: 3,
    });
  });

  it("supports optional cc_load_policy=0 and fs=0 flags on YouTube embed URLs", () => {
    const url = getYoutubeEmbedUrl("4yggy1N3jQ8", {
      enableJsApi: true,
      disableCaptions: true,
      disableFullscreen: true,
    });
    expect(url).toContain("enablejsapi=1");
    expect(url).toContain("cc_load_policy=0");
    expect(url).toContain("fs=0");
  });

  it("matches Watch words against Study lessons and External cards (FR articles & JP readings)", async () => {
    const { findMatchingStudyItem } = await import("@/lib/watch-subtitles");
    const items = [
      {
        id: "read-vocab-fr-1-phalene",
        unitId: "reader-vocab",
        language: "FR" as const,
        exerciseType: "vocab" as const,
        isQuickEligible: true,
        payload: {
          word: "la phalène",
          reading: "",
          meaning: "moth",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
      {
        id: "defi-3-2-v1",
        unitId: "defi-3-2",
        language: "FR" as const,
        exerciseType: "vocab" as const,
        isQuickEligible: true,
        payload: {
          word: "ensoleillé, ensoleillée",
          reading: "",
          meaning: "sunny",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
      {
        id: "mnn-29-v1",
        unitId: "mnn-29",
        language: "JP" as const,
        exerciseType: "vocab" as const,
        isQuickEligible: true,
        payload: {
          word: "傘",
          reading: "かさ",
          meaning: "umbrella",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
    ];

    // Bare FR noun matches article-prefixed Study card
    expect(findMatchingStudyItem(items, "FR", "phalène")?.id).toBe("read-vocab-fr-1-phalene");
    // Lemma match on feminine adjective
    expect(findMatchingStudyItem(items, "FR", "ensoleillée")?.id).toBe("defi-3-2-v1");
    // JP word with matching reading matches curriculum lesson card
    expect(findMatchingStudyItem(items, "JP", "傘", undefined, "かさ")?.id).toBe("mnn-29-v1");
    // JP word with different reading does not false-match
    expect(findMatchingStudyItem(items, "JP", "傘", undefined, "あめ")).toBeNull();
  });

  it("auto-transcribes dubbed channels like TED-Ed while fetching native channels directly", () => {
    expect(shouldAutoTranscribeWatchVideo("TED-Ed", "Comment les animaux voient-ils dans l'obscurité ?")).toBe(true);
    expect(shouldAutoTranscribeWatchVideo("Restons Curieux — TED-Ed", "Pourquoi certains oiseaux ne peuvent-ils pas voler ?")).toBe(true);
    expect(shouldAutoTranscribeWatchVideo("Restons Curieux", "La science")).toBe(true);
    expect(shouldAutoTranscribeWatchVideo("Tout Simplement", "L'univers")).toBe(true);
    expect(shouldAutoTranscribeWatchVideo("Kurzgesagt – In a Nutshell", "La science")).toBe(true);
    expect(shouldAutoTranscribeWatchVideo("1 jour, 1 question", "À quoi ça sert de dormir ?")).toBe(false);
    expect(shouldAutoTranscribeWatchVideo("InnerFrench", "Comprendre le français")).toBe(false);
    expect(
      hasTranslatorCaptionCredits([
        { text: "Traducteur: Anne-Sophie Matichard Relecteur: Guillaume Rouy" },
        { text: "Dans les forêts tropicales d'Australie," },
      ])
    ).toBe(true);
    expect(
      hasTranslatorCaptionCredits([
        { text: "Dans les forêts tropicales d'Australie, les oiseaux se perchent." },
      ])
    ).toBe(false);
  });

  it("extracts deduplicated subtitle words with sample sentences and JP reading hints for batch glossing", async () => {
    const { extractUniqueWatchWordsForGlossing } = await import("@/lib/watch-subtitles");
    const frWords = extractUniqueWatchWordsForGlossing(
      [
        { startSec: 0, durationSec: 3, text: "La lumière 2026 éclaire la forêt." },
        { startSec: 3, durationSec: 3, text: "La forêt reste calme." },
      ],
      "FR"
    );
    const frLower = frWords.map((w) => w.word.toLowerCase());
    expect(frLower).toContain("lumière");
    expect(frLower).toContain("forêt");
    expect(frLower).not.toContain("2026");
    expect(frLower).not.toContain("la");
    // Deduplicated across cues
    expect(frLower.filter((w) => w === "forêt")).toHaveLength(1);
    expect(frWords.find((w) => w.word.toLowerCase() === "lumière")?.sampleSentence).toContain(
      "éclaire"
    );

    const jpWords = extractUniqueWatchWordsForGlossing(
      [{ startSec: 0, durationSec: 3, text: "動物が見える", rubyText: "動物[どうぶつ]が見[み]える" }],
      "JP"
    );
    expect(jpWords.find((w) => w.word === "動物")?.readingHint).toBe("どうぶつ");
    expect(jpWords.map((w) => w.word)).not.toContain("が");
  });

  it("computes midway video resume timestamps with 5s start guard, 10s end guard, and 2s rewind", async () => {
    const { computeWatchResumeStartSec } = await import("@/lib/watch-subtitles");
    expect(computeWatchResumeStartSec(3, 180)).toBe(0);
    expect(computeWatchResumeStartSec(5, 180)).toBe(3);
    expect(computeWatchResumeStartSec(75.8, 180)).toBe(73);
    expect(computeWatchResumeStartSec(170, 180)).toBe(0);
    expect(computeWatchResumeStartSec(175, 180)).toBe(0);
  });

  it("pauses without silently caching wrong uploaded captions on low credits", async () => {
    const { readFileSync } = await import("node:fs");
    const { resolve } = await import("node:path");
    const routeSrc = readFileSync(
      resolve(process.cwd(), "src/app/api/watch/captions/route.ts"),
      "utf8"
    );
    const viewSrc = readFileSync(
      resolve(process.cwd(), "src/components/desk/WatchVideoView.tsx"),
      "utf8"
    );

    expect(routeSrc).toContain('reason: "low_credits"');
    expect(routeSrc).toContain("transcribePausedLowCredits: true");
    expect(routeSrc).not.toContain('effectiveMode = "auto";');
    expect(viewSrc).toContain('captionsUnavailableReason === "low_credits"');
    expect(viewSrc).toContain('void fetchCaptions("generate", true, { forceRefresh: true });');
    expect(viewSrc).toContain("<WatchSubtitleLinesList");
  });

  describe("Supadata generate (TED-Ed transcription)", () => {
    const jsonResponse = (status: number, body: unknown) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
      });
    const completedPayload = {
      lang: "fr",
      content: [
        { text: "Comment les animaux voient-ils dans l'obscurité ?", offset: 0, duration: 3000 },
        { text: "Le chat a un tapis réfléchissant.", offset: 3000, duration: 3000 },
      ],
    };

    it("keeps a slow synchronous transcription open instead of aborting after 15s (aborted requests are still billed)", async () => {
      const { fetchSupadataTimedCaptions } = await import("@/lib/youtube-captions");
      let capturedSignal: AbortSignal | undefined;
      let requestedUrl = "";
      const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
        requestedUrl = String(input);
        capturedSignal = init?.signal ?? undefined;
        return jsonResponse(200, completedPayload);
      }) as typeof fetch;

      const t0 = 1_000_000;
      const result = await fetchSupadataTimedCaptions("88SsGv5LdCY", "FR", {
        apiKey: "test",
        mode: "generate",
        fetchImpl,
        now: () => t0,
        deadlineAt: t0 + 200_000,
      });
      expect(result.available).toBe(true);
      expect(result.trackKind).toBe("generated");
      expect(result.cues).toHaveLength(2);
      expect(requestedUrl).toContain("mode=generate");
      // Signal must not be already aborted and must allow far longer than the old 15s cap
      expect(capturedSignal?.aborted).toBe(false);
    });

    it("hands back a pending job id at the deadline and resumes the same job without starting a new one", async () => {
      const { fetchSupadataTimedCaptions } = await import("@/lib/youtube-captions");
      let clock = 0;
      const calls: string[] = [];
      const pendingFetch = (async (input: RequestInfo | URL) => {
        const url = String(input);
        calls.push(url);
        if (url.includes("/transcript?")) return jsonResponse(202, { jobId: "job-123" });
        return jsonResponse(200, { status: "active" });
      }) as typeof fetch;

      const first = await fetchSupadataTimedCaptions("88SsGv5LdCY", "FR", {
        apiKey: "test",
        mode: "generate",
        fetchImpl: pendingFetch,
        now: () => clock,
        sleep: async (ms) => {
          clock += ms;
        },
        deadlineAt: 10_000,
      });
      expect(first.available).toBe(false);
      expect(first.pendingJobId).toBe("job-123");
      expect(first.creditsUsed).toBe(0);
      expect(calls.filter((u) => u.includes("/transcript?"))).toHaveLength(1);

      const resumeCalls: string[] = [];
      const doneFetch = (async (input: RequestInfo | URL) => {
        const url = String(input);
        resumeCalls.push(url);
        return jsonResponse(200, { status: "completed", ...completedPayload });
      }) as typeof fetch;
      clock = 0;
      const resumed = await fetchSupadataTimedCaptions("88SsGv5LdCY", "FR", {
        apiKey: "test",
        mode: "generate",
        fetchImpl: doneFetch,
        jobId: "job-123",
        now: () => clock,
        sleep: async (ms) => {
          clock += ms;
        },
        deadlineAt: 10_000,
      });
      expect(resumed.available).toBe(true);
      expect(resumed.cues).toHaveLength(2);
      // Only polled the existing job: no new (billed) transcription request
      expect(resumeCalls.every((u) => u.endsWith("/transcript/job-123"))).toBe(true);
    });

    it("treats an expired job (404) as unavailable instead of polling forever", async () => {
      const { fetchSupadataTimedCaptions } = await import("@/lib/youtube-captions");
      let clock = 0;
      const result = await fetchSupadataTimedCaptions("88SsGv5LdCY", "FR", {
        apiKey: "test",
        mode: "generate",
        fetchImpl: (async () => jsonResponse(404, { error: "not-found" })) as typeof fetch,
        jobId: "job-old",
        now: () => clock,
        sleep: async (ms) => {
          clock += ms;
        },
        deadlineAt: 60_000,
      });
      expect(result.available).toBe(false);
      expect(result.pendingJobId).toBeUndefined();
      expect(clock).toBeLessThan(5_000);
    });

    it("prewarms unwatched videos with pending-job resume and never forces duplicate paid jobs on open/retry", async () => {
      const { readFileSync } = await import("node:fs");
      const { resolve } = await import("node:path");
      const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
      const routeSrc = read("src/app/api/watch/captions/route.ts");
      const shelfSrc = read("src/components/desk/WatchShelfPanel.tsx");
      const viewSrc = read("src/components/desk/WatchVideoView.tsx");

      expect(routeSrc).toContain("export const maxDuration = 300;");
      expect(routeSrc).toContain('status: "pending"');
      expect(shelfSrc).toContain('data?.status === "pending"');
      expect(shelfSrc).toContain("generatePausedLowCredits = true");
      expect(shelfSrc).not.toContain("cacheOnly: true");
      expect(viewSrc).not.toContain("forceRefresh: hasCached");
      expect(viewSrc).not.toContain("forceRefresh: preferTranscribe");
      expect(viewSrc).toContain('data?.status === "pending"');
      expect(viewSrc).toContain("isFullscreen={inFullscreen}");
      expect(routeSrc).toContain("proofreadWatchCaptions");
      expect(routeSrc).toContain(":proofread");
      expect(viewSrc).toContain("proofreadReady");
      const subSrc = read("src/components/desk/WatchSubtitles.tsx");
      expect(subSrc).toContain("text-[clamp(1.15rem,2.5vw,1.65rem)]");
    });

    it("applies sparse ASR typo fixes safely while preserving timings and rejecting truncated rewrites", async () => {
      const { applyWatchCaptionProofreadFixes } = await import("@/lib/watch-subtitles");
      const cues: SubtitleCue[] = [
        {
          startSec: 10,
          durationSec: 3,
          text: "Les falaines voient dans le noir",
          words: [
            { text: "Les", startSec: 10, endSec: 10.4 },
            { text: "falaines", startSec: 10.4, endSec: 11.1 },
            { text: "voient", startSec: 11.1, endSec: 11.6 },
            { text: "dans", startSec: 11.6, endSec: 12.0 },
            { text: "le", startSec: 12.0, endSec: 12.3 },
            { text: "noir", startSec: 12.3, endSec: 13.0 },
          ],
        },
        {
          startSec: 13,
          durationSec: 2,
          text: "Un texte très long qui ne doit pas être tronqué par le modèle",
        },
        {
          startSec: 15,
          durationSec: 2,
          text: "科学の力",
          rubyText: "科学[かがく]の力[ちから]",
        },
      ];

      const { cues: out, changedIndices } = applyWatchCaptionProofreadFixes(
        cues,
        new Map([
          [0, "Les phalènes voient dans le noir"],
          [1, "Court"], // truncated outlier must be rejected
          [2, "化学の力"], // JP homophone fix must clear stale rubyText
        ])
      );

      expect(changedIndices).toEqual([0, 2]);
      expect(out[0].text).toBe("Les phalènes voient dans le noir");
      expect(out[0].words?.[1]).toEqual({ text: "phalènes", startSec: 10.4, endSec: 11.1 });
      // Rejected outlier stays untouched
      expect(out[1]).toBe(cues[1]);
      // Changed JP cue drops stale rubyText so furigana is re-annotated cleanly
      expect(out[2].text).toBe("化学の力");
      expect(out[2].rubyText).toBeUndefined();
    });

    it("parses Watch duration labels and merges synced cloud progress with local device progress (newer wins)", async () => {
      const {
        parseWatchDurationLabelSec,
        resolveWatchVideoProgress,
        toWatchProgressAtKey,
        toWatchProgressDurKey,
        toWatchProgressTimeKey,
      } = await import("@/lib/watch-subtitles");

      expect(parseWatchDurationLabelSec("4 min 07")).toBe(247);
      expect(parseWatchDurationLabelSec("4 min")).toBe(240);
      expect(parseWatchDurationLabelSec("12:34")).toBe(754);
      expect(parseWatchDurationLabelSec("1:02:05")).toBe(3725);
      expect(parseWatchDurationLabelSec("")).toBeUndefined();

      const video = {
        id: "fr-teded-obscurite",
        youtubeId: "88SsGv5LdCY",
        durationLabel: "4 min 07",
      };

      // Synced progress alone resolves percentage from durationLabel fallback
      const syncedOnly = resolveWatchVideoProgress(
        video,
        {
          [toWatchProgressTimeKey(video.id)]: 134,
          [toWatchProgressAtKey(video.id)]: 1_700_000_200,
        },
        null
      );
      expect(syncedOnly).toMatchObject({
        timeSec: 134,
        resumeStartSec: 132,
        durationSec: 247,
        pct: 54,
      });

      // Newer local progress overrides older synced progress
      const localNewer = resolveWatchVideoProgress(
        video,
        {
          [toWatchProgressTimeKey(video.id)]: 60,
          [toWatchProgressDurKey(video.id)]: 247,
          [toWatchProgressAtKey(video.id)]: 1_700_000_100,
        },
        { timeSec: 180, durationSec: 247, updatedAt: 1_700_000_500_000 }
      );
      expect(localNewer?.timeSec).toBe(180);
      expect(localNewer?.pct).toBe(73);

      // Newer synced progress overrides older local progress (cross-device resume!)
      const cloudNewer = resolveWatchVideoProgress(
        video,
        {
          [toWatchProgressTimeKey(video.id)]: 200,
          [toWatchProgressDurKey(video.id)]: 247,
          [toWatchProgressAtKey(video.id)]: 1_700_000_900,
        },
        { timeSec: 90, durationSec: 247, updatedAt: 1_700_000_500_000 }
      );
      expect(cloudNewer?.timeSec).toBe(200);
      expect(cloudNewer?.pct).toBe(81);

      // Near-end timestamp (< 10s left) returns null so finished videos leave Continue watching
      expect(
        resolveWatchVideoProgress(
          video,
          {
            [toWatchProgressTimeKey(video.id)]: 242,
            [toWatchProgressDurKey(video.id)]: 247,
          },
          null
        )
      ).toBeNull();
    });

    it("uses the flash model and generous maxTokens for all Watch caption AI passes", async () => {
      const { readFileSync } = await import("node:fs");
      const { resolve } = await import("node:path");
      const openrouterSrc = readFileSync(
        resolve(process.cwd(), "src/lib/ai/openrouter.ts"),
        "utf8"
      );
      const furiganaSlice = openrouterSrc.slice(
        openrouterSrc.indexOf("export async function annotateJapaneseCaptionFurigana"),
        openrouterSrc.indexOf("export async function proofreadWatchCaptions")
      );
      const proofreadSlice = openrouterSrc.slice(
        openrouterSrc.indexOf("export async function proofreadWatchCaptions"),
        openrouterSrc.indexOf("export async function generateWatchWordGlosses")
      );
      const glossesStart = openrouterSrc.indexOf("export async function generateWatchWordGlosses");
      const nextExportAfterGlosses = openrouterSrc.indexOf("\nexport ", glossesStart + 1);
      const glossesSlice =
        nextExportAfterGlosses > glossesStart
          ? openrouterSrc.slice(glossesStart, nextExportAfterGlosses)
          : openrouterSrc.slice(glossesStart);

      for (const slice of [furiganaSlice, proofreadSlice, glossesSlice]) {
        expect(slice).toContain("model: getFlashModel()");
        expect(slice).not.toContain("model: getFastModel()");
        expect(slice).toMatch(/maxTokens:\s*(?:4096|6144)/);
      }
    });

    it("drops subsumed Whisper-window ghost cues and fixes French ASR apostrophe/hyphen spacing", () => {
      const payload = {
        lang: "fr",
        content: [
          {
            text: "Pour l 'œil humain, pourquoi est -ce le cas ? Abonne -toi.",
            offset: 6000,
            duration: 5500,
          },
          {
            text: "Cette structure est constituée de couches de cellules semblables à des miroirs contenant des cristaux",
            offset: 135340,
            duration: 4900,
          },
          {
            text: "est constituée d 'une structure qui a été créée par une structure appelée tapetum lucidum.",
            offset: 136020,
            duration: 1000,
          },
          {
            text: "qui renvoient la lumière entrante vers les photorécepteurs.",
            offset: 140240,
            duration: 5140,
          },
        ],
      };

      const parsed = parseSupadataTimedCues(payload, { language: "FR" });
      expect(parsed.cues).toHaveLength(3);
      expect(parsed.cues[0].text).toBe(
        "Pour l'œil humain, pourquoi est-ce le cas ? Abonne-toi."
      );
      expect(parsed.cues[1].text).toContain("couches de cellules semblables à des miroirs");
      // Playback at 2:18 (138s) must still resolve to the 135.34s-140.24s cue rather than blanking out
      expect(findActiveCueIndex(parsed.cues, 138)).toBe(1);
    });

    it("disables batch word-gloss prewarming across both Watch and Desk Read", async () => {
      const { readFileSync } = await import("node:fs");
      const { resolve } = await import("node:path");
      const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

      const captionsRoute = read("src/app/api/watch/captions/route.ts");
      const watchShelf = read("src/components/desk/WatchShelfPanel.tsx");
      const watchView = read("src/components/desk/WatchVideoView.tsx");
      const readShelf = read("src/components/desk/ReadShelfPanel.tsx");
      const readView = read("src/components/desk/GradedReaderView.tsx");

      expect(captionsRoute).not.toContain("generateWatchWordGlosses");
      expect(captionsRoute).not.toContain("resolveOrBuildWordGlosses");
      expect(watchShelf).not.toContain("hasWordGlosses");
      expect(watchView).not.toContain("hasCachedGlosses");
      expect(readShelf).not.toContain("prewarmReadChapterGlosses");
      expect(readView).not.toContain("prewarmReadChapterGlosses");
    });

    it("cycles subtitle sizes, resolves prev/replay cues cleanly, and lifts subtitles above the scrubber", async () => {
      const {
        cycleWatchSubtitleSize,
        resolveWatchPrevCueIndex,
        resolveWatchReplayCueIndex,
      } = await import("@/lib/watch-subtitles");
      const { readFileSync } = await import("node:fs");
      const { resolve } = await import("node:path");

      expect(cycleWatchSubtitleSize("sm")).toBe("md");
      expect(cycleWatchSubtitleSize("md")).toBe("lg");
      expect(cycleWatchSubtitleSize("lg")).toBe("sm");

      const sampleCues: SubtitleCue[] = [
        { startSec: 6, durationSec: 4, text: "First line" },
        { startSec: 12, durationSec: 4, text: "Second line" },
        { startSec: 20, durationSec: 4, text: "Third line" },
      ];
      expect(resolveWatchReplayCueIndex(sampleCues, 13.5)).toBe(1);
      expect(resolveWatchPrevCueIndex(sampleCues, 13.5)).toBe(0);
      // Between cues (at 18s after cue 1 ended at 16s): replay repeats cue 1, prev jumps to cue 0
      expect(resolveWatchReplayCueIndex(sampleCues, 18)).toBe(1);
      expect(resolveWatchPrevCueIndex(sampleCues, 18)).toBe(0);
      // At first cue, prev clamps at 0
      expect(resolveWatchPrevCueIndex(sampleCues, 7)).toBe(0);

      const viewSrc = readFileSync(
        resolve(process.cwd(), "src/components/desk/WatchVideoView.tsx"),
        "utf8"
      );
      const subSrc = readFileSync(
        resolve(process.cwd(), "src/components/desk/WatchSubtitles.tsx"),
        "utf8"
      );
      expect(viewSrc).toContain("bottom-24 flex");
      expect(viewSrc).toContain("bottom-[76px] hidden sm:flex");
      expect(viewSrc).toContain("left-3 top-16 z-20");
      expect(viewSrc).toContain("<WatchPrevCueIcon />");
      expect(viewSrc).toContain("<WatchReplayCueIcon />");
      // Highlight precedes Aa size control inside WatchSubtitleControls
      const highlightPos = subSrc.indexOf("<WordHighlightIcon enabled={highlightEnabled} />");
      const sizePos = subSrc.indexOf("onClick={onCycleSubtitleSize}");
      expect(highlightPos).toBeGreaterThan(-1);
      expect(sizePos).toBeGreaterThan(highlightPos);
    });

    it("keeps Watch fullscreen open for Tutor via portal, uses new-chat icon, and trims Watch tooltips", async () => {
      const { readFileSync } = await import("node:fs");
      const { resolve } = await import("node:path");
      const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

      const askSrc = read("src/components/AskDrawer.tsx");
      const viewSrc = read("src/components/desk/WatchVideoView.tsx");
      const subSrc = read("src/components/desk/WatchSubtitles.tsx");

      // AskDrawer portals into active fullscreen element and stacks above pseudoFullscreen (z-50)
      expect(askSrc).toContain('import { createPortal } from "react-dom"');
      expect(askSrc).toContain("fullscreenchange");
      expect(askSrc).toContain("z-[60]");
      expect(askSrc).toContain("createPortal(drawerContent, portalHost)");

      // New chat header button uses an icon instead of text "New" / "Nova"
      const newChatBlockStart = askSrc.indexOf('aria-label={isPt ? "Nova conversa" : "New chat"}');
      expect(newChatBlockStart).toBeGreaterThan(-1);
      const newChatBlock = askSrc.slice(newChatBlockStart, newChatBlockStart + 700);
      expect(newChatBlock).toContain("<svg");
      expect(newChatBlock).not.toContain('isPt ? "Nova" : "New"');

      // WatchVideoView keeps fullscreen open when tapping Tutor from a word popup
      const askHandlerStart = viewSrc.indexOf("const handleAskNookWord = useCallback");
      expect(askHandlerStart).toBeGreaterThan(-1);
      const askHandler = viewSrc.slice(askHandlerStart, askHandlerStart + 600);
      expect(askHandler).not.toContain("exitFullscreen");

      // Watch tooltips omit state options and shortcut symbols
      expect(subSrc).toContain('"Highlight spoken word"');
      expect(subSrc).toContain('"Subtitle size"');
      expect(subSrc).toContain('"Enter fullscreen"');
      expect(subSrc).not.toContain("Highlight spoken word: On");
      expect(subSrc).not.toContain("Destacar palavra falada: Ativo");
      expect(viewSrc).toContain('"Previous line"');
      expect(viewSrc).toContain('"Replay line"');
      expect(viewSrc).not.toContain("Previous line (");
      expect(viewSrc).not.toContain("Replay line (");

      // Both Watch and Desk Read word popups use a clickable Saved toggle pill with no + / ✓ / Desfazer
      const watchPopupSrc = read("src/components/desk/WatchWordPopup.tsx");
      const readerSrc = read("src/components/desk/GradedReaderView.tsx");
      expect(watchPopupSrc).toContain('"Salvo"');
      expect(watchPopupSrc).toContain('"Salvar no Estudar"');
      expect(watchPopupSrc).toContain("onClick={() => onUndoSave(addedVocabId)}");
      expect(watchPopupSrc).not.toContain("Salvo ✓");
      expect(watchPopupSrc).not.toContain("+ Salvar");
      expect(watchPopupSrc).not.toContain("Desfazer");
      expect(readerSrc).toContain('"Salvo"');
      expect(readerSrc).not.toContain("Salvo ✓");
      expect(readerSrc).not.toContain("+ Adicionar");
      expect(readerSrc).not.toContain("Desfazer");

      // Custom Nook WatchPlayerBar uses controls=0, unloads YT captions, and omits mute/speed controls
      const customUrl = getYoutubeEmbedUrl("88SsGv5LdCY", {
        enableJsApi: true,
        disableCaptions: true,
        disableFullscreen: true,
        disableControls: true,
        language: "FR",
      });
      expect(customUrl).toContain("controls=0");
      expect(customUrl).toContain("iv_load_policy=3");
      expect(customUrl).toContain("playsinline=1");
      expect(customUrl).toContain("hl=fr");
      expect(viewSrc).toContain("<WatchPlayerBar");
      expect(viewSrc).toContain('sendYoutubeCommand("unloadModule", ["captions"])');
      expect(viewSrc).toContain('e.pointerType !== "mouse"');
      expect(viewSrc).toContain("handleVideoSurfaceClick");
      expect(viewSrc).toContain("onAllAnswered={handleQuizComplete}");
      expect(subSrc).toContain("export function WatchPlayerBar");
      expect(subSrc).not.toContain("setPlaybackRate");
      expect(subSrc).not.toContain("Mute");
    });
  });
});
