import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as GET_HEALTH } from "@/app/api/health/route";
import { probeAskConnectivity } from "@/lib/ask-connectivity";

function readSrc(relPath: string): string {
  return readFileSync(path.join(process.cwd(), relPath), "utf8");
}

describe("Ask Nook retry connectivity probe", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("returns 200 ok with Cache-Control: no-store from GET /api/health", async () => {
    const res = await GET_HEALTH();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ status: "ok" });
  });

  it("short-circuits to false without fetching when navigator.onLine is false", async () => {
    vi.stubGlobal("navigator", { onLine: false });
    const fakeFetch = vi.fn();

    const reachable = await probeAskConnectivity(fakeFetch as unknown as typeof fetch);

    expect(reachable).toBe(false);
    expect(fakeFetch).not.toHaveBeenCalled();
  });

  it("calls /api/health with cache: no-store and returns true on 200 OK", async () => {
    vi.stubGlobal("navigator", { onLine: true });
    const fakeFetch = vi.fn(async () => new Response(JSON.stringify({ status: "ok" }), { status: 200 }));

    const reachable = await probeAskConnectivity(fakeFetch as unknown as typeof fetch, 2500);

    expect(reachable).toBe(true);
    expect(fakeFetch).toHaveBeenCalledTimes(1);
    const [url, init] = fakeFetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/health");
    expect(init.method).toBe("GET");
    expect(init.cache).toBe("no-store");
    expect(init.signal).toBeDefined();
  });

  it("returns false when /api/health returns a non-OK response or throws", async () => {
    vi.stubGlobal("navigator", { onLine: true });

    const errorStatusFetch = vi.fn(async () => new Response("down", { status: 503 }));
    expect(await probeAskConnectivity(errorStatusFetch as unknown as typeof fetch)).toBe(false);

    const networkErrorFetch = vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    });
    expect(await probeAskConnectivity(networkErrorFetch as unknown as typeof fetch)).toBe(false);
  });

  it("aborts and returns false when the connectivity probe times out", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("navigator", { onLine: true });

    const hangingFetch = vi.fn(
      (_url: string, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            reject(new DOMException("Aborted", "AbortError"));
          });
        })
    );

    const promise = probeAskConnectivity(hangingFetch as unknown as typeof fetch, 500);
    await vi.advanceTimersByTimeAsync(500);
    expect(await promise).toBe(false);
  });

  it("probes connectivity before dismissing error so AskDrawer switches from retry spinner to Answering", () => {
    const askProviderSrc = readSrc("src/context/AskProvider.tsx");
    const retryStart = askProviderSrc.indexOf("const retryLastQuestion = useCallback");
    expect(retryStart).toBeGreaterThan(-1);
    const retryBlock = askProviderSrc.slice(retryStart, retryStart + 3200);

    const probeIdx = retryBlock.indexOf("await probeAskConnectivity()");
    const clearErrIdx = retryBlock.indexOf("setErrorByKey((prev) => ({ ...prev, [requestKey]: null }))");
    const askFetchIdx = retryBlock.indexOf('fetch("/api/ai/ask"');
    const voiceDelegateIdx = retryBlock.indexOf(
      "await sendVoiceQuestion(failed.audioBase64Wav, failed.activeQuote, requestKey)"
    );

    expect(probeIdx).toBeGreaterThan(-1);
    expect(voiceDelegateIdx).toBeGreaterThan(probeIdx);
    expect(clearErrIdx).toBeGreaterThan(probeIdx);
    expect(askFetchIdx).toBeGreaterThan(clearErrIdx);
  });
});
