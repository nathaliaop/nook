import { afterEach, describe, expect, it, vi } from "vitest";
import { POST as lookupWordPost } from "@/app/api/read/lookup-word/route";
import { localizeClientError } from "@/lib/audio/recorder";
import {
  matchesLessonSearchTokens,
  normalizeLessonSearchText,
  tokenizeLessonSearchQuery,
} from "@/lib/lesson-search";
import { buildReadingWordLookup } from "@/lib/reading-helpers";

vi.mock("@/lib/supabase/ai-auth", () => ({
  requireAllowedAiUser: vi.fn().mockResolvedValue({
    allowed: true,
    email: "test@example.com",
    userId: "user-1",
    isAdmin: false,
  }),
}));

vi.mock("@/lib/ai/openrouter", () => ({
  defineWordInContext: vi.fn().mockResolvedValue({ meaning: "" }),
  translateHighlightSelection: vi.fn().mockResolvedValue(null),
}));

describe("Round 9 Batch C: lookupMyMemory hardening, definition normalization, NFC lesson search, and non-audio client errors", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("rejects MyMemory HTTP 200 error/quota banners and falls back cleanly instead of poisoning cache", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("api.mymemory.translated.net")) {
        return new Response(
          JSON.stringify({
            responseStatus: 429,
            quotaFinished: true,
            responseData: {
              translatedText:
                "MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY.",
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url.includes("jisho.org")) {
        const headers = new Headers(init?.headers);
        expect(headers.get("User-Agent")).toBe("nook-vocab-app/1.0");
        return new Response(
          JSON.stringify({
            data: [
              {
                japanese: [{ reading: "きんし" }],
                jlpt: ["jlpt-n3"],
                senses: [{ english_definitions: ["prohibition; ban"] }],
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response("{}", { status: 404 });
    });

    // FR lookup with quota banner returns 404 (not HTTP 200 with MYMEMORY WARNING)
    const frReq = new Request("http://localhost/api/read/lookup-word", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word: "flâner", language: "FR", uiLocale: "pt" }),
    });
    const frRes = await lookupWordPost(frReq);
    expect(frRes.status).toBe(404);

    // JP lookup in PT mode rejects MyMemory quota banner and normalizes Jisho semicolons
    const jpReq = new Request("http://localhost/api/read/lookup-word", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word: "禁止", language: "JP", uiLocale: "pt" }),
    });
    const jpRes = await lookupWordPost(jpReq);
    expect(jpRes.status).toBe(200);
    const jpData = (await jpRes.json()) as { meaning?: string };
    expect(jpData.meaning).toBe("prohibition, ban");
    expect(fetchMock).toHaveBeenCalled();
  });

  it("normalizes semicolon glosses in MyMemory responses and reading word lookup builders", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          responseStatus: 200,
          quotaFinished: false,
          responseData: { translatedText: "to forbid; to prohibit" },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const req = new Request("http://localhost/api/read/lookup-word", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word: "interdire", language: "FR", uiLocale: "en" }),
    });
    const res = await lookupWordPost(req);
    expect(res.status).toBe(200);
    const data = (await res.json()) as { meaning?: string };
    expect(data.meaning).toBe("to forbid, to prohibit");

    const lookup = buildReadingWordLookup({
      language: "JP",
      glossary: [{ word: "禁止", reading: "きんし", meaning: "prohibition; ban" }],
      allItems: [],
    });
    expect(lookup.exactMap.get("禁止")?.meaning).toBe("prohibition, ban");
  });

  it("preserves NFC voiced Japanese kana in lesson-search normalization and romaji token matching", () => {
    expect(normalizeLessonSearchText("〜ば")).toBe("〜ば");
    expect(normalizeLessonSearchText("〜ば").includes("は")).toBe(false);
    expect(normalizeLessonSearchText("で").includes("て")).toBe(false);
    expect(normalizeLessonSearchText("Café")).toBe("cafe");

    expect(
      matchesLessonSearchTokens(
        normalizeLessonSearchText("〜ば conditional"),
        tokenizeLessonSearchQuery("ba")
      )
    ).toBe(true);
    expect(
      matchesLessonSearchTokens(
        normalizeLessonSearchText("〜んです"),
        tokenizeLessonSearchQuery("n'desu")
      )
    ).toBe(true);
    expect(
      matchesLessonSearchTokens(
        normalizeLessonSearchText("〜んです"),
        tokenizeLessonSearchQuery("ndesu")
      )
    ).toBe(true);
    expect(
      matchesLessonSearchTokens(
        normalizeLessonSearchText("けんじょうご"),
        tokenizeLessonSearchQuery("kenzyougo")
      )
    ).toBe(true);
  });

  it("scopes microphone error mappings to isRecorder=true and hides raw English browser errors in PT mode", () => {
    const fallback = { en: "Could not load data.", pt: "Não foi possível carregar os dados." };

    const secErr = new Error("Permission denied");
    secErr.name = "SecurityError";
    expect(localizeClientError(secErr, "pt", fallback)).toBe(fallback.pt);
    expect(localizeClientError(secErr, "pt", fallback)).not.toContain("microfone");

    const notFound = new Error("Not found");
    notFound.name = "NotFoundError";
    expect(localizeClientError(notFound, "en", fallback)).not.toContain("microphone");
    expect(localizeClientError(notFound, "pt", fallback)).toBe(fallback.pt);

    const timeout = new Error("The operation timed out");
    timeout.name = "TimeoutError";
    expect(localizeClientError(timeout, "pt", fallback)).toBe(
      "A solicitação demorou demais. Tente novamente."
    );

    expect(
      localizeClientError(new Error("Unexpected English failure"), "pt", fallback, {
        hideRawMessageInPt: true,
      })
    ).toBe(fallback.pt);

    // Recorder errors still map microphone permissions cleanly when isRecorder=true
    const micDenied = new Error("Permission denied");
    micDenied.name = "NotAllowedError";
    expect(
      localizeClientError(micDenied, "pt", fallback, { isRecorder: true })
    ).toContain("O acesso ao microfone foi bloqueado");
  });
});
