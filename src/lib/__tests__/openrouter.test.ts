import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AiUpstreamError,
  DEFAULT_ESSAY_MODEL,
  DEFAULT_FAST_MODEL,
  SECONDARY_FAST_MODEL,
  askNookTutor,
  evaluateProductionAnswer,
  evaluateSpokenAudio,
  gradeWeeklyComposition,
  parseAiJson,
  resolveOpenRouterModel,
  runConversationTurn,
} from "@/lib/ai/openrouter";

describe("OpenRouter AI client resilience and JSON parsing", () => {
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

  it("omits OpenAI response_format for Anthropic models and never falls back to weaker models on Essay upstream error", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-1234567890";
    process.env.OPENROUTER_DEEP_MODEL = "anthropic/claude-3.5-sonnet";
    process.env.OPENROUTER_FAST_MODEL = DEFAULT_FAST_MODEL;

    const sentBodies: Array<Record<string, unknown>> = [];
    const fetchMock = vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
      sentBodies.push(body);
      return new Response(JSON.stringify({ error: "model deprecated" }), { status: 404 });
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      gradeWeeklyComposition({
        language: "JP",
        prompt: "Write about your weekend",
        essayText: "週末に映画を見てみました。",
        uiLocale: "en",
      })
    ).rejects.toBeInstanceOf(AiUpstreamError);

    expect(sentBodies).toHaveLength(1);
    // Primary attempt (Anthropic) must NOT include response_format and must NOT downgrade to Gemini
    expect(sentBodies[0].model).toBe("anthropic/claude-3.5-sonnet");
    expect("response_format" in sentBodies[0]).toBe(false);

    // Empty completion content on a no-fallback route also rejects with AiUpstreamError instead of falling back
    const emptyFetch = vi.fn(async () =>
      new Response(JSON.stringify({ choices: [{ message: { content: null } }] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", emptyFetch);

    await expect(
      gradeWeeklyComposition({
        language: "JP",
        prompt: "Write about your weekend",
        essayText: "週末に映画を見てみました。",
        uiLocale: "en",
      })
    ).rejects.toBeInstanceOf(AiUpstreamError);
    expect(emptyFetch).toHaveBeenCalledTimes(1);
  });

  it("skips fallback retry on HTTP 402 and surfaces explicit OpenRouter credits copy across surfaces", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-1234567890";
    process.env.OPENROUTER_DEEP_MODEL = "anthropic/claude-3.5-sonnet";
    process.env.OPENROUTER_FAST_MODEL = DEFAULT_FAST_MODEL;

    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ error: { message: "Insufficient credits" } }), { status: 402 })
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      gradeWeeklyComposition({
        language: "FR",
        prompt: "Écris sur ta routine",
        essayText: "Chaque matin, je bois un café tranquille.",
        uiLocale: "en",
      })
    ).rejects.toMatchObject({
      name: "AiUpstreamError",
      isCreditsError: true,
      message: expect.stringContaining("OpenRouter credits"),
    });
    // Must not waste a second fallback request on 402
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await expect(
      askNookTutor({
        language: "JP",
        cardContext: "伝える",
        question: "Difference with 言う?",
        weakSpots: [],
        uiLocale: "pt",
      })
    ).rejects.toSatisfy(
      (err: unknown) =>
        err instanceof AiUpstreamError &&
        err.isCreditsError &&
        err.message.includes("OpenRouter")
    );

    await expect(
      evaluateSpokenAudio({
        language: "FR",
        targetText: "C’est le livre dont je t’ai parlé hier.",
        audioBase64Wav: "UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=",
        uiLocale: "en",
      })
    ).rejects.toMatchObject({
      name: "AiUpstreamError",
      isCreditsError: true,
      message: "AI speech check is unavailable. Check your OpenRouter credits and try again.",
    });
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

  it("defaults deep-tier routes to anthropic/claude-sonnet-5.6 when OPENROUTER_DEEP_MODEL is unset", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-1234567890";
    delete process.env.OPENROUTER_DEEP_MODEL;
    delete process.env.OPENROUTER_ESSAY_MODEL;

    const sentModels: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as { model?: string };
        if (body.model) sentModels.push(body.model);
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    accuracyScore: 91,
                    naturalnessSummary: "Very natural.",
                    corrections: [],
                    patternsUsed: ["subjonctif"],
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      })
    );

    await gradeWeeklyComposition({
      language: "FR",
      prompt: "Écris sur ta semaine",
      essayText: "Bien que j’aie été occupée, j’ai pris le temps de lire.",
      uiLocale: "en",
    });

    expect(DEFAULT_ESSAY_MODEL).toBe("anthropic/claude-sonnet-5.6");
    expect(sentModels).toEqual([DEFAULT_ESSAY_MODEL]);
  });

  it("automatically upgrades retired OpenRouter slugs and falls back to secondary audio model in Chat", async () => {
    expect(resolveOpenRouterModel("google/gemini-2.5-flash", DEFAULT_FAST_MODEL)).toBe(
      DEFAULT_FAST_MODEL
    );
    expect(resolveOpenRouterModel("anthropic/claude-sonnet-4", DEFAULT_ESSAY_MODEL)).toBe(
      DEFAULT_ESSAY_MODEL
    );
    expect(resolveOpenRouterModel("  ", DEFAULT_FAST_MODEL)).toBe(DEFAULT_FAST_MODEL);

    process.env.OPENROUTER_API_KEY = "sk-or-test-key-1234567890";
    process.env.OPENROUTER_FAST_MODEL = "google/gemini-2.5-flash";

    const sentModels: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as { model?: string };
        if (body.model) sentModels.push(body.model);
        if (body.model === SECONDARY_FAST_MODEL) {
          return new Response(JSON.stringify({ error: "Upstream unavailable" }), { status: 502 });
        }
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    userTranscript: "",
                    assistantReply: "こんにちは！最近どんな本を読みましたか。",
                    pronunciationNote: "",
                    shouldWrapUp: false,
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      })
    );

    const turn = await runConversationTurn({
      language: "JP",
      topic: "最近読んだ本",
      history: [],
      turnNumber: 0,
      maxTurns: 4,
      uiLocale: "en",
    });

    expect(sentModels).toEqual([SECONDARY_FAST_MODEL, DEFAULT_FAST_MODEL]);
    expect(turn.assistantReply).toContain("こんにちは");
  });

  it("uses meaning-first natural phrasing evaluation for Produce cards without targetPatternHints", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-1234567890";

    const capturedMessages: Array<{ system: string; user: Record<string, unknown> }> = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as {
          messages?: Array<{ role: string; content: string }>;
        };
        const sys = body.messages?.find((m) => m.role === "system")?.content ?? "";
        const usr = JSON.parse(
          body.messages?.find((m) => m.role === "user")?.content ?? "{}"
        ) as Record<string, unknown>;
        capturedMessages.push({ system: sys, user: usr });
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    passed: true,
                    feedback: "Natural and accurate.",
                    modelAnswer: "来年、日本語の試験を受けるつもりです。",
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      })
    );

    const res = await evaluateProductionAnswer({
      language: "JP",
      exerciseType: "produce",
      cue: "I plan to take a Japanese exam next year.",
      userAnswer: "らいねん、にほんごのしけんをうけようとおもっています。",
      sampleAnswer: "来年、日本語の試験を受けるつもりです。",
      requiredKeywords: ["つもり"],
      explanation: "Expressing plans.",
      uiLocale: "en",
    });

    expect(res.passed).toBe(true);
    expect(capturedMessages).toHaveLength(1);
    expect(capturedMessages[0].system).toContain("Accept ANY natural, grammatically accurate phrasing");
    expect(capturedMessages[0].user).not.toHaveProperty("targetPatternHints");
    expect(capturedMessages[0].user.prompt).toBe("I plan to take a Japanese exam next year.");
  });

  it("flags inverted French arrivés bien / arrivés bien avant as incorrect while keeping bien arrivés accepted", async () => {
    const baseParams = {
      language: "FR" as const,
      exerciseType: "produce" as const,
      cue: "I am glad that they arrived safely before the storm.",
      sampleAnswer: "Je suis contente qu’ils soient bien arrivés avant l’orage.",
      requiredKeywords: ["que", "qu'", "qu’", "soient", "aient"],
      explanation: "Verbs of movement take être in the subjonctif passé.",
    };

    // Offline fallback (no OpenRouter key)
    delete process.env.OPENROUTER_API_KEY;
    const offlineWrong = await evaluateProductionAnswer({
      ...baseParams,
      userAnswer: "Je suis contente qu'ils soient arrivés bien avant l'orage.",
      uiLocale: "en",
    });
    expect(offlineWrong.passed).toBe(false);
    expect(offlineWrong.modelAnswer).toBe("Je suis contente qu'ils soient bien arrivés avant l'orage.");
    expect(offlineWrong.feedback).toContain("well before");

    const offlineRight = await evaluateProductionAnswer({
      ...baseParams,
      userAnswer: "Je suis contente qu'ils soient bien arrivés avant l'orage.",
      uiLocale: "en",
    });
    expect(offlineRight.passed).toBe(true);

    // AI path: includes French adverb-order rule and overrides a lenient passed:true response
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-1234567890";
    let lastSystemPrompt = "";
    let mockModelResponse = {
      passed: true,
      feedback: "Close enough.",
      modelAnswer: baseParams.sampleAnswer,
      minorSlips: [{ typed: "arrivées bien", corrected: "bien arrivées" }],
    };
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as {
          messages?: Array<{ role: string; content: string }>;
        };
        lastSystemPrompt = body.messages?.find((m) => m.role === "system")?.content ?? "";
        return new Response(
          JSON.stringify({ choices: [{ message: { content: JSON.stringify(mockModelResponse) } }] }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      })
    );

    const aiWrongPt = await evaluateProductionAnswer({
      ...baseParams,
      userAnswer: "Je suis ravi qu'elles soient arrivees bien avant la tempête.",
      uiLocale: "pt",
    });
    expect(lastSystemPrompt).toContain("adverb placement");
    expect(aiWrongPt.passed).toBe(false);
    expect(aiWrongPt.minorSlips).toBeUndefined();
    expect(aiWrongPt.modelAnswer).toBe("Je suis ravi qu'elles soient bien arrivées avant la tempête.");
    expect(aiWrongPt.feedback).toContain("bem antes");

    const aiStandaloneWrong = await evaluateProductionAnswer({
      ...baseParams,
      userAnswer: "Je suis contente qu'ils soient arrivés bien.",
      uiLocale: "en",
    });
    expect(aiStandaloneWrong.passed).toBe(false);
    expect(aiStandaloneWrong.modelAnswer).toBe("Je suis contente qu'ils soient bien arrivés.");

    // Keeps valid bien arrivés (even followed by "bien avant") and alternative "sains et saufs" passing
    const aiValidDouble = await evaluateProductionAnswer({
      ...baseParams,
      userAnswer: "Je suis contente qu'ils soient bien arrivés bien avant l'orage.",
      uiLocale: "en",
    });
    expect(aiValidDouble.passed).toBe(true);

    const aiValidAlt = await evaluateProductionAnswer({
      ...baseParams,
      userAnswer: "Je suis contente qu'ils soient arrivés sains et saufs avant l'orage.",
      uiLocale: "en",
    });
    expect(aiValidAlt.passed).toBe(true);

    // Preserves LLM failure feedback when the model already flagged the answer wrong
    mockModelResponse = {
      passed: false,
      feedback: "Use the auxiliary soient (être) and place bien before arrivés.",
      modelAnswer: "Je suis contente qu'ils soient bien arrivés avant l'orage.",
      minorSlips: [],
    };
    const aiAlreadyWrong = await evaluateProductionAnswer({
      ...baseParams,
      userAnswer: "Je suis contente qu'ils ont arrivés bien avant l'orage.",
      uiLocale: "en",
    });
    expect(aiAlreadyWrong.passed).toBe(false);
    expect(aiAlreadyWrong.feedback).toContain("auxiliary soient");
  });

  it("includes general Japanese grammar strictness rules for copula, connectors, conjugations, and particles", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key";
    let capturedSystem = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as {
          messages?: Array<{ role: string; content: string }>;
        };
        capturedSystem = body.messages?.find((m) => m.role === "system")?.content ?? "";
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    passed: false,
                    feedback: "きれい é um adjetivo-な e precisa de だ antes de と思います.",
                    modelAnswer: "日本のあきはとてもきれいだとおもいます。",
                    modelAnswerKana: "にほんのあきはとてもきれいだとおもいます。",
                    minorSlips: [],
                    mistakeTags: ["jp_copula"],
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      })
    );

    const res = await evaluateProductionAnswer({
      language: "JP",
      exerciseType: "produce",
      cue: "I think autumn in Japan is very beautiful.",
      sampleAnswer: "日本の秋はとてもきれいだと思います。",
      requiredKeywords: ["と思います", "とおもいます"],
      explanation: "Use と思います to express personal opinions.",
      userAnswer: "日本のあきはとてもきれいとおもいます。",
      uiLocale: "pt",
    });

    expect(capturedSystem).toContain("missing or misplaced copula/connectors");
    expect(capturedSystem).toContain("きれいだと思います");
    expect(capturedSystem).toContain("wrong adjective or verb conjugations/stems");
    expect(capturedSystem).toContain("wrong or missing core particles");
    expect(res.passed).toBe(false);
  });

  it("derives HTTP-Referer from VERCEL_URL without hardcoding a personal URL", async () => {
    const { getOpenRouterReferer } = await import("@/lib/ai/openrouter");
    expect(getOpenRouterReferer({})).toBeUndefined();
    expect(getOpenRouterReferer({ VERCEL_URL: "my-fork.vercel.app" })).toBe(
      "https://my-fork.vercel.app"
    );
    expect(getOpenRouterReferer({ VERCEL_URL: "https://preview.example.com" })).toBe(
      "https://preview.example.com"
    );
  });

  it("executes lookup_curriculum_syllabus via tool calling only when Ask nook needs syllabus verification", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-123456";
    const { askNookTutor, askNookTutorWithAudio } = await import("@/lib/ai/openrouter");

    const bodies: Array<Record<string, unknown>> = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
        bodies.push(body);
        const callIndex = bodies.length;
        // Call 1 (typed): model invokes lookup_curriculum_syllabus
        if (callIndex === 1) {
          return new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    role: "assistant",
                    content: null,
                    tool_calls: [
                      {
                        id: "call_1",
                        type: "function",
                        function: {
                          name: "lookup_curriculum_syllabus",
                          arguments: JSON.stringify({ language: "JP", query: "koto" }),
                        },
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        // Call 2 (typed final): model replies using tool output
        if (callIndex === 2) {
          return new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    role: "assistant",
                    content: "A nominalização com こと entra na Lição 18 do Minna no Nihongo.",
                  },
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        // Call 3 (voice direct): no tool call needed, single round-trip JSON
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  role: "assistant",
                  content: JSON.stringify({
                    transcript: "Why use bien que here?",
                    answer: "Because bien que always takes the subjunctive.",
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      })
    );

    const typedAnswer = await askNookTutor({
      language: "JP",
      cardContext: "MNN L33 card",
      question: "Qual lição ensina o koto?",
      weakSpots: [],
      uiLocale: "pt",
    });

    expect(typedAnswer).toContain("Lição 18");
    expect(bodies).toHaveLength(2);
    // Turn 1 includes tool definition without dumping the entire syllabus into the system prompt
    expect(Array.isArray(bodies[0].tools)).toBe(true);
    const turn1Messages = bodies[0].messages as Array<{ role: string; content: string }>;
    expect(turn1Messages[0].content).not.toContain("MNN L18:");
    // Turn 2 sends back the local tool lookup containing MNN L18
    const turn2Messages = bodies[1].messages as Array<{ role: string; content: string }>;
    const toolMsg = turn2Messages.find((m) => m.role === "tool");
    expect(toolMsg?.content).toContain("MNN L18 (Shokyū I / N5)");

    const voiceResult = await askNookTutorWithAudio({
      language: "FR",
      cardContext: "Défi 3 U5 card",
      audioBase64Wav: "UklGRiQAAABXQVZFZm10IBAAAAABAAEA",
      weakSpots: [],
      uiLocale: "en",
    });
    expect(voiceResult).toEqual({
      transcript: "Why use bien que here?",
      answer: "Because bien que always takes the subjunctive.",
    });
    expect(bodies).toHaveLength(3);
  });

  it("recovers by retrying without role:tool messages when Turn 2 returns empty content after a syllabus tool call", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-123456";
    const { askNookTutor } = await import("@/lib/ai/openrouter");

    const bodies: Array<Record<string, unknown>> = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
        bodies.push(body);
        if (bodies.length === 1) {
          return new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    role: "assistant",
                    content: null,
                    tool_calls: [
                      {
                        id: "call_empty_2",
                        type: "function",
                        function: {
                          name: "lookup_curriculum_syllabus",
                          arguments: JSON.stringify({ language: "JP", query: "からです" }),
                        },
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        if (bodies.length === 2) {
          // Simulate provider returning empty content on Turn 2
          return new Response(
            JSON.stringify({ choices: [{ message: { role: "assistant", content: "" } }] }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  role: "assistant",
                  content: "MNN L9 teaches 〜からです for giving reasons.",
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      })
    );

    const answer = await askNookTutor({
      language: "JP",
      cardContext: "Essay feedback",
      question: "Is there a lesson where なぜなら...からです is taught?",
      weakSpots: [],
      uiLocale: "en",
    });

    expect(answer).toContain("MNN L9");
    expect(bodies).toHaveLength(3);
    // Turn 2 kept tools with tool_choice: "none"
    expect(bodies[1].tool_choice).toBe("none");
    // Turn 3 retried cleanly without tools or role:tool messages, with syllabus result in system prompt
    expect(bodies[2].tools).toBeUndefined();
    const retryMessages = bodies[2].messages as Array<{ role: string; content: string }>;
    expect(retryMessages.some((m) => m.role === "tool")).toBe(false);
    expect(retryMessages[0].content).toContain("Curriculum syllabus lookup result");
  });

  it("recovers via plain-context retry when Turn 2 rejects role:tool with HTTP 400", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-1234567890";
    const bodies: Array<Record<string, unknown>> = [];

    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init?: RequestInit) => {
        const parsed = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
        bodies.push(parsed);
        if (bodies.length === 1) {
          return new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    role: "assistant",
                    content: null,
                    reasoning_details: [{ type: "reasoning.encrypted", data: "sig-123" }],
                    tool_calls: [
                      {
                        id: "call_sig",
                        type: "function",
                        function: {
                          name: "lookup_curriculum_syllabus",
                          arguments: JSON.stringify({ language: "FR", query: "conditionnel" }),
                        },
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        // Reject any request that includes role:"tool" with HTTP 400
        const msgs = (parsed.messages as Array<{ role: string }>) ?? [];
        if (msgs.some((m) => m.role === "tool")) {
          return new Response(
            JSON.stringify({ error: { message: "Invalid thought signature on tool turn" } }),
            { status: 400, headers: { "Content-Type": "application/json" } }
          );
        }
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  role: "assistant",
                  content: "Conditionnel passé is covered in Défi 3 U9.",
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      })
    );

    const answer = await askNookTutor({
      language: "FR",
      cardContext: "Défi 3 U6",
      question: "Where is conditionnel passé taught?",
      weakSpots: [],
      uiLocale: "en",
    });

    expect(answer).toContain("Défi 3 U9");
    // Turn 2 forwarded reasoning_details from Turn 1
    const turn2Msgs = bodies[1].messages as Array<Record<string, unknown>>;
    const turn2Assistant = turn2Msgs.find((m) => m.role === "assistant");
    expect(turn2Assistant?.reasoning_details).toEqual([
      { type: "reasoning.encrypted", data: "sig-123" },
    ]);
    // Final recovery request omitted tools and folded syllabus result into system prompt
    const lastBody = bodies[bodies.length - 1];
    expect(lastBody.tools).toBeUndefined();
    const lastMsgs = lastBody.messages as Array<{ role: string; content: string }>;
    expect(lastMsgs.some((m) => m.role === "tool")).toBe(false);
    expect(lastMsgs[0].content).toContain("Curriculum syllabus lookup result");
  });

  it("detects Japanese prose drift (even with unquoted Latin terms), uses >=1024 rewrite tokens, and falls back to fast model if Flash truncates", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-123456";
    const {
      DEFAULT_FAST_MODEL,
      SECONDARY_FAST_MODEL,
      isJapaneseProseDrift,
    } = await import("@/lib/ai/openrouter");

    expect(
      isJapaneseProseDrift(
        "「ひま」はna形容詞なので、「とき」の前は「ひまなとき」が自然です。また「あるいています」は「いま歩いている」という意味になりやすく、「costumo」という習慣は出ません。"
      )
    ).toBe(true);
    expect(
      isJapaneseProseDrift(
        "「ひま」はna-adjectiveなので、「とき」の前は「ひまなとき」が自然です。"
      )
    ).toBe(true);
    expect(
      isJapaneseProseDrift(
        "Como 「ひま」 é um adjetivo-na, use 「ひまなとき」 antes de 「とき」 e 「よく歩きます」 para expressar hábito."
      )
    ).toBe(false);

    const requestBodies: Array<Record<string, unknown>> = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
        requestBodies.push(body);
        if (requestBodies.length === 1) {
          // Primary grader drifts into Japanese prose
          return new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      passed: false,
                      feedback:
                        "「ひま」はna形容詞なので、「とき」の前は「ひまなとき」が自然です。「よく」と「あるきます」を使うと習慣を表せます。",
                      modelAnswer: "ひまなときは、よくこうえんをあるきます。",
                      modelAnswerKana: "ひまなときは、よくこうえんをあるきます。",
                      minorSlips: [],
                    }),
                  },
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        if (requestBodies.length === 2) {
          // Simulate Flash returning truncated JSON
          return new Response(
            JSON.stringify({
              choices: [{ message: { content: '{"feedback": "Como 「ひま」 é um' } }],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        // Fallback fast model succeeds cleanly in PT-BR
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    feedback:
                      "Como 「ひま」 é um adjetivo-na, use 「ひまなとき」 antes de 「とき」, e use 「よく」 com 「あるきます」 para expressar hábito.",
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      })
    );

    const res = await evaluateProductionAnswer({
      language: "JP",
      exerciseType: "produce",
      cue: "Quando tenho tempo livre, costumo caminhar no parque.",
      userAnswer: "ひまのときは、こうえんをあるいています。",
      sampleAnswer: "ひまなときは、よくこうえんをあるきます。",
      requiredKeywords: [],
      explanation: "Adjetivo-na + とき.",
      uiLocale: "pt",
    });

    expect(res.passed).toBe(false);
    expect(res.feedback).toContain("adjetivo-na");
    expect(requestBodies).toHaveLength(3);
    expect(requestBodies[1].model).toBe(SECONDARY_FAST_MODEL);
    expect(Number(requestBodies[1].max_tokens)).toBeGreaterThanOrEqual(1024);
    expect(requestBodies[2].model).toBe(DEFAULT_FAST_MODEL);
    expect(Number(requestBodies[2].max_tokens)).toBeGreaterThanOrEqual(1024);
  });

  it("strips stray intraword LLM tokenizer asterisks like relaç*ão and diferenç*a without breaking markdown or ungrammatical markers", async () => {
    const { stripStrayIntrawordAsterisks } = await import("@/lib/typography");

    expect(
      stripStrayIntrawordAsterisks(
        "A forma **住[す]んでいたい** está correta, mas muda o sentido em relaç*ão a **住[す]みたい**."
      )
    ).toBe(
      "A forma **住[す]んでいたい** está correta, mas muda o sentido em relação a **住[す]みたい**."
    );
    expect(
      stripStrayIntrawordAsterisks("A diferenç*a principal em relaç*ão a **所[ところ]**")
    ).toBe("A diferença principal em relação a **所[ところ]**");

    // Preserves valid markdown bold, italics, ungrammatical markers, and balanced/partial-word italics
    expect(stripStrayIntrawordAsterisks("Evite *si j'aurais*, use *si j'avais*.")).toBe(
      "Evite *si j'aurais*, use *si j'avais*."
    );
    expect(stripStrayIntrawordAsterisks("Use **re**lação ou re*la*ção")).toBe(
      "Use **re**lação ou re*la*ção"
    );
    expect(stripStrayIntrawordAsterisks("parl*ons*, grand*e*, étudiant*e*")).toBe(
      "parl*ons*, grand*e*, étudiant*e*"
    );
    expect(stripStrayIntrawordAsterisks("*re*faire, *parl*er, **parl*ons***")).toBe(
      "*re*faire, *parl*er, **parl*ons***"
    );
    expect(stripStrayIntrawordAsterisks("**relaç*ão** e **diferenç*a**")).toBe(
      "**relação** e **diferença**"
    );
  });

  it("falls back to secondary fast model when primary model times out during fetch or JSON body read", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-timeout-1";
    delete process.env.OPENROUTER_DEEP_MODEL;
    delete process.env.OPENROUTER_ESSAY_MODEL;
    delete process.env.OPENROUTER_FLASH_MODEL;
    delete process.env.OPENROUTER_FAST_MODEL;

    const triedModels: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as { model?: string };
        triedModels.push(String(body.model ?? ""));
        if (triedModels.length === 1) {
          // Simulate OpenRouter HTTP 200 keep-alive followed by body read TimeoutError
          return {
            ok: true,
            status: 200,
            json: async () => {
              const timeoutErr = new Error("The operation was aborted due to timeout");
              timeoutErr.name = "TimeoutError";
              throw timeoutErr;
            },
          } as unknown as Response;
        }
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    passed: true,
                    feedback: "Correto!",
                    modelAnswer: "今週は姉の誕生日がありました。",
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      })
    );

    const res = await evaluateProductionAnswer({
      language: "JP",
      exerciseType: "produce",
      cue: "My older sister's birthday was this week.",
      userAnswer: "今週は姉の誕生日がありました。",
      sampleAnswer: "今週は姉の誕生日がありました。",
      requiredKeywords: [],
      explanation: "",
      uiLocale: "pt",
    });

    expect(res.passed).toBe(true);
    expect(triedModels).toEqual([SECONDARY_FAST_MODEL, DEFAULT_FAST_MODEL]);
  });

  it("falls back when OpenRouter returns HTTP 200 with an embedded upstream error object", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-embedded-200";
    delete process.env.OPENROUTER_DEEP_MODEL;
    delete process.env.OPENROUTER_ESSAY_MODEL;
    delete process.env.OPENROUTER_FLASH_MODEL;
    delete process.env.OPENROUTER_FAST_MODEL;

    const triedModels: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as { model?: string };
        triedModels.push(String(body.model ?? ""));
        if (triedModels.length === 1) {
          return new Response(
            JSON.stringify({
              error: { code: 502, message: "Provider returned error" },
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    passed: true,
                    feedback: "Muito bem!",
                    modelAnswer: "Je pars demain.",
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      })
    );

    const res = await evaluateProductionAnswer({
      language: "FR",
      exerciseType: "produce",
      cue: "I am leaving tomorrow.",
      userAnswer: "Je pars demain.",
      sampleAnswer: "Je pars demain.",
      requiredKeywords: [],
      explanation: "",
      uiLocale: "pt",
    });

    expect(res.passed).toBe(true);
    expect(triedModels).toEqual([SECONDARY_FAST_MODEL, DEFAULT_FAST_MODEL]);
  });

  it("uses Gemini Pro at temperature 0 for Speak transcription and Claude Sonnet 5.6 for grading without silent fallbacks", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-audio-timeout";
    delete process.env.OPENROUTER_DEEP_MODEL;
    delete process.env.OPENROUTER_ESSAY_MODEL;
    delete process.env.OPENROUTER_FLASH_MODEL;
    delete process.env.OPENROUTER_FAST_MODEL;
    delete process.env.OPENROUTER_SPEAK_TRANSCRIBE_MODEL;

    const { DEFAULT_SPEAK_TRANSCRIBE_MODEL, gradeVoiceMonologue, summarizeConversationFeedback } =
      await import("@/lib/ai/openrouter");
    const triedModels: string[] = [];
    const seenBodies: Array<Record<string, unknown>> = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
        seenBodies.push(body);
        triedModels.push(String(body.model ?? ""));
        // Attempt 1: Stage 1 audio on DEFAULT_SPEAK_TRANSCRIBE_MODEL (Gemini Pro)
        if (triedModels.length === 1) {
          return new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      transcript: "週末はバイアへ行きます。",
                      pronunciationObservation: "",
                    }),
                  },
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        // Attempt 2: Stage 2 grading on DEFAULT_ESSAY_MODEL (Claude Sonnet 5.6)
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    accuracyScore: 92,
                    naturalnessSummary: "Ótima clareza.",
                    corrections: [],
                    patternsUsed: ["へ行く"],
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      })
    );

    const graded = await gradeVoiceMonologue({
      language: "JP",
      topic: "Weekend plans",
      audioBase64Wav: "UklGRiQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQAAAAA=",
      uiLocale: "pt",
    });

    expect(graded.transcript).toBe("週末はバイアへ行きます。");
    expect(graded.grading.accuracyScore).toBe(92);
    expect(triedModels).toEqual([DEFAULT_SPEAK_TRANSCRIBE_MODEL, DEFAULT_ESSAY_MODEL]);
    expect(seenBodies[0].temperature).toBe(0);
    expect(seenBodies[0].max_tokens).toBe(6144);
    const stage1System = String(
      (seenBodies[0].messages as Array<{ content?: string }> | undefined)?.[0]?.content ?? ""
    );
    expect(stage1System).toContain("VERBATIM ERROR-PRESERVATION RULE");
    expect(stage1System).toContain("ありますだから");
    expect(seenBodies[1].max_tokens).toBe(12288);
    expect(seenBodies[1].reasoning).toEqual({ effort: "medium" });
    expect("temperature" in seenBodies[1]).toBe(false);

    // Stage 1 timeout must NOT fall back to Gemini Flash / Flash Lite (1 attempt only)
    const stage1TimeoutModels: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as { model?: string };
        stage1TimeoutModels.push(String(body.model ?? ""));
        const timeoutErr = new Error("The operation was aborted due to timeout");
        timeoutErr.name = "TimeoutError";
        throw timeoutErr;
      })
    );

    await expect(
      gradeVoiceMonologue({
        language: "JP",
        topic: "Weekend plans",
        audioBase64Wav: "UklGRiQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQAAAAA=",
        uiLocale: "pt",
      })
    ).rejects.toThrow("A IA demorou demais para responder");
    expect(stage1TimeoutModels).toEqual([DEFAULT_SPEAK_TRANSCRIBE_MODEL]);

    // Stage 2 upstream error must NOT fall back to Gemini Flash / Flash Lite
    const stage2FailModels: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as { model?: string };
        stage2FailModels.push(String(body.model ?? ""));
        if (stage2FailModels.length === 1) {
          return new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      transcript: "週末はバイアへ行きます。",
                      pronunciationObservation: "",
                    }),
                  },
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        return new Response(JSON.stringify({ error: "Upstream unavailable" }), { status: 502 });
      })
    );

    await expect(
      gradeVoiceMonologue({
        language: "JP",
        topic: "Weekend plans",
        audioBase64Wav: "UklGRiQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQAAAAA=",
        uiLocale: "pt",
      })
    ).rejects.toBeInstanceOf(AiUpstreamError);
    expect(stage2FailModels).toEqual([DEFAULT_SPEAK_TRANSCRIBE_MODEL, DEFAULT_ESSAY_MODEL]);

    // Spoken conversation recap must also never fall back to weaker models
    const recapModels: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as { model?: string };
        recapModels.push(String(body.model ?? ""));
        return new Response(JSON.stringify({ error: "Upstream unavailable" }), { status: 502 });
      })
    );

    await expect(
      summarizeConversationFeedback({
        language: "JP",
        topic: "Weekend plans",
        turns: [{ role: "user", text: "週末はバイアへ行きます。" }],
        pronunciationNotes: [],
        uiLocale: "pt",
      })
    ).rejects.toBeInstanceOf(AiUpstreamError);
    expect(recapModels).toEqual([DEFAULT_ESSAY_MODEL]);
  });

  it("floors JP essay kanji score to 100 when zero kanji errors or missed studied kanji remain, enforces script matching, and rewrites Japanese prose drift in naturalnessSummary", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-jp-essay";
    delete process.env.OPENROUTER_DEEP_MODEL;
    delete process.env.OPENROUTER_ESSAY_MODEL;
    delete process.env.OPENROUTER_FLASH_MODEL;
    delete process.env.OPENROUTER_FAST_MODEL;

    const requestBodies: Array<Record<string, unknown>> = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
        requestBodies.push(body);
        if (requestBodies.length === 1) {
          // Simulate a fallback model returning a Japanese-prose summary and an unfair kanji: 74
          return new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      accuracyScore: 72,
                      aspectScores: { grammar: 70, naturalness: 72, kanji: 74 },
                      naturalnessSummary:
                        "言葉を習うことやフランス語を勉強する毎日の習慣がよく伝わります。",
                      corrections: [
                        {
                          original: "ともだちをあいました",
                          suggestion: "ともだちにあいました",
                          note: "O verbo あう usa a partícula に.",
                          category: "grammar",
                        },
                      ],
                      patternsUsed: ["〜ながら (MNN L31)"],
                      kanjiUsed: ["毎", "日"],
                      kanaForLearnedKanji: [
                        // Unstudied kanji should be filtered out by filterKanaFlagsToStudiedKanji
                        { kana: "ともだち", kanji: "友達", unitCode: "BKB" },
                      ],
                    }),
                  },
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        // Rewrite pass converts Japanese-prose summary to natural PT-BR
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    naturalnessSummary:
                      "Sua rotina diária de estudos ficou bem clara e expressiva. Ajustar algumas partículas deixa as frases ainda mais naturais.",
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      })
    );

    const res = await gradeWeeklyComposition({
      language: "JP",
      prompt: "Fale sobre sua rotina de estudos",
      essayText: "毎日、ともだちをあいました。",
      studiedKanji: ["毎", "日"],
      uiLocale: "pt",
    });

    expect(res.kanaForLearnedKanji).toEqual([]);
    expect(res.aspectScores?.kanji).toBe(100);
    // Weighted JP score: 70*0.4 + 100*0.4 + 72*0.2 = 28 + 40 + 14.4 = 82
    expect(res.accuracyScore).toBe(82);
    expect(res.naturalnessSummary).toContain("Sua rotina diária");
    expect(requestBodies).toHaveLength(2);

    const essaySystem = String(
      (requestBodies[0].messages as Array<{ content?: string }> | undefined)?.[0]?.content ?? ""
    );
    expect(essaySystem).toContain("SCRIPT-MATCHING RULE");
    expect(essaySystem).toContain("MINIMAL-EDIT PRINCIPLE");
    expect(essaySystem).toContain("KANJI SCORE RUBRIC");
    expect(requestBodies[0].max_tokens).toBe(12288);
    expect(requestBodies[0].reasoning).toEqual({ effort: "medium" });
    expect("temperature" in requestBodies[0]).toBe(false);
  });

  it("bounds Gemini 3.x reasoning effort and raises max_tokens headroom on production grading", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-1234567890";
    delete process.env.OPENROUTER_FLASH_MODEL;
    delete process.env.OPENROUTER_FAST_MODEL;

    const sentBodies: Array<Record<string, unknown>> = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
        sentBodies.push(body);
        return new Response(
          JSON.stringify({
            choices: [
              {
                finish_reason: "stop",
                message: {
                  content: JSON.stringify({
                    passed: true,
                    feedback: "よくできました！",
                    modelAnswer: "電車で寝てしまって、駅を乗り過ごしてしまいました。",
                    modelAnswerKana: "でんしゃでねてしまって、えきをのりすごしてしまいました。",
                    minorSlips: [],
                    mistakeTags: [],
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      })
    );

    const res = await evaluateProductionAnswer({
      language: "JP",
      exerciseType: "produce",
      cue: "Acabei dormindo no trem e passei da minha estação.",
      userAnswer: "電車でねて、駅を乗りすごしてしまいました。",
      sampleAnswer: "電車で寝てしまって、駅を乗り過ごしてしまいました。",
      requiredKeywords: [],
      explanation: "",
      uiLocale: "pt",
    });

    expect(res.passed).toBe(true);
    expect(sentBodies).toHaveLength(1);
    expect(sentBodies[0].model).toBe(SECONDARY_FAST_MODEL);
    expect(sentBodies[0].reasoning).toEqual({ effort: "low" });
    expect(Number(sentBodies[0].max_tokens)).toBeGreaterThanOrEqual(2048);
    expect(sentBodies[0].temperature).toBe(0.3);
    expect(sentBodies[0].response_format).toEqual({ type: "json_object" });
  });

  it("falls back to secondary model when primary jsonMode response is truncated mid-JSON", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-1234567890";
    delete process.env.OPENROUTER_FLASH_MODEL;
    delete process.env.OPENROUTER_FAST_MODEL;

    const sentModels: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as { model?: string };
        sentModels.push(String(body.model ?? ""));
        if (sentModels.length === 1) {
          return new Response(
            JSON.stringify({
              choices: [
                {
                  finish_reason: "length",
                  message: {
                    content: '{"passed": true, "feedback": "Muito bem, só falta',
                  },
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        return new Response(
          JSON.stringify({
            choices: [
              {
                finish_reason: "stop",
                message: {
                  content: JSON.stringify({
                    passed: true,
                    feedback: "よくできました！",
                    modelAnswer: "電車で寝てしまって、駅を乗り過ごしてしまいました。",
                    modelAnswerKana: "でんしゃでねてしまって、えきをのりすごしてしまいました。",
                    minorSlips: [],
                    mistakeTags: [],
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      })
    );

    const res = await evaluateProductionAnswer({
      language: "JP",
      exerciseType: "produce",
      cue: "Acabei dormindo no trem e passei da minha estação.",
      userAnswer: "電車でねて、駅を乗りすごしてしまいました。",
      sampleAnswer: "電車で寝てしまって、駅を乗り過ごしてしまいました。",
      requiredKeywords: [],
      explanation: "",
      uiLocale: "pt",
    });

    expect(res.passed).toBe(true);
    expect(sentModels).toEqual([SECONDARY_FAST_MODEL, DEFAULT_FAST_MODEL]);
  });
});



