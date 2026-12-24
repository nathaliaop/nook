export const ASK_CONNECTIVITY_PROBE_TIMEOUT_MS = 2500;

/**
 * Lightweight connectivity check against Nook's uncached /api/health endpoint
 * (bypassed by the Service Worker) so Ask Nook retry only spins while verifying
 * that the network is reachable before switching to the normal "Answering..." state.
 */
export async function probeAskConnectivity(
  fetchImpl: typeof fetch = fetch,
  timeoutMs: number = ASK_CONNECTIVITY_PROBE_TIMEOUT_MS
): Promise<boolean> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return false;
  }

  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer =
    controller && timeoutMs > 0
      ? setTimeout(() => {
          controller.abort();
        }, timeoutMs)
      : null;

  try {
    const res = await fetchImpl("/api/health", {
      method: "GET",
      cache: "no-store",
      ...(controller ? { signal: controller.signal } : {}),
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    if (timer !== null) {
      clearTimeout(timer);
    }
  }
}
