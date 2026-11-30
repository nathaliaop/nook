import { afterEach, describe, expect, it, vi } from "vitest";
import {
  evaluateProductionAnswer,
  gradeWeeklyComposition,
  parseAiJson,
} from "@/lib/ai/openrouter";

describe("OpenRouter AI client resilience & JSON parsing", () => {
  const origEnv = { ...process.env };

  afterEach(() => {
    vi.restoreAllMocks();
    process.env = { ...origEnv };
  });

  it("parses raw JSON, fenced ```json blocks, and prose-wrapped JSON objects cleanly", () => {
    expect(parseAiJson<{ ok: boolean }>('{"ok":true}')).toEqual({ ok: true });
    expect(parseAiJson<{ score: number }>("```json\n{\"score\": 92}\n```")).toEqual({ score: 92 });
    expect(
      parseAiJson<{ answer: string }>('Here is the result:\n{"answer":"いいえ"}\nHope that helps!')
    ).toEqual({ answer: "いいえ" });
    expect(() => parseAiJson("not json at all")).toThrow("Invalid JSON response");
  });

  it("omits OpenAI response_format for Anthropic models and falls back to fast model on upstream error", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-1234567890";
    process.env.OPENROUTER_ESSAY_MODEL = "anthropic/claude-3.5-sonnet";
    process.env.OPENROUTER_FAST_MODEL = "google/gemini-2.5-flash";

    const sentBodies: Array<Record<string, unknown>> = [];
    const fetchMock = vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
      sentBodies.push(body);

      if (body.model === "anthropic/claude-3.5-sonnet") {
        return new Response(JSON.stringify({ error: "model deprecated" }), { status: 404 });
      }
      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  accuracyScore: 88,
                  naturalnessSummary: "Natural and clear.",
                  corrections: [],
                  patternsUsed: ["〜てみる"],
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await gradeWeeklyComposition({
      language: "JP",
      prompt: "Write about your weekend",
      essayText: "週末に映画を見てみました。",
      uiLocale: "en",
    });

    expect(sentBodies).toHaveLength(2);
    // First attempt (Anthropic) must NOT include response_format
    expect(sentBodies[0].model).toBe("anthropic/claude-3.5-sonnet");
    expect("response_format" in sentBodies[0]).toBe(false);
    // Fallback attempt (Gemini) SHOULD include response_format: json_object
    expect(sentBodies[1].model).toBe("google/gemini-2.5-flash");
    expect(sentBodies[1].response_format).toEqual({ type: "json_object" });

    expect(result.accuracyScore).toBe(88);
    expect(result.naturalnessSummary).toBe("Natural and clear.");
  });

  it("rejects empty learner input locally before calling OpenRouter", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-1234567890";
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const resPt = await evaluateProductionAnswer({
      language: "FR",
      cue: "Use bien que",
      userAnswer: "   ",
      sampleAnswer: "Bien qu’il pleuve, je sors.",
      requiredKeywords: ["bien que"],
      explanation: "Concession",
      uiLocale: "pt",
    });

    expect(resPt.passed).toBe(false);
    expect(resPt.feedback).toContain("Escreva uma frase");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("filters out capitalization-only and punctuation-only nitpicks from spoken Chat feedback", async () => {
    const { filterSpokenChatCorrections } = await import("@/lib/ai/openrouter");
    const filtered = filterSpokenChatCorrections([
      {
        original: "Salut, j'ai lu le petit prince",
        suggestion: "Salut, j'ai lu Le Petit Prince",
        note: "Use capitalization when referring to specific book titles.",
      },
      {
        original: "Je suis allé au cinema hier",
        suggestion: "Je suis allé au cinéma hier.",
        note: "Add period and accent.",
      },
      {
        original: "J'ai beaucoup aimé le livre parce que c'est bon",
        suggestion: "J'ai beaucoup aimé ce livre parce qu'il est touchant",
        note: "More natural phrasing than 'c'est bon' for a book.",
      },
    ]);

    expect(filtered).toHaveLength(1);
    expect(filtered[0].suggestion).toContain("touchant");
  });
});
