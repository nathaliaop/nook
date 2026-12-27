import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

function readSrc(relPath: string): string {
  return readFileSync(path.join(process.cwd(), relPath), "utf8");
}

function sliceBetween(src: string, startMarker: string, endMarker: string): string {
  const start = src.indexOf(startMarker);
  expect(start).toBeGreaterThan(-1);
  const end = src.indexOf(endMarker, start + startMarker.length);
  expect(end).toBeGreaterThan(start);
  return src.slice(start, end);
}

describe("Ask Nook background request & close-while-waiting reliability", () => {
  it("tracks in-flight requests across thread switches and re-attaches them when reopening Ask on a new card/screen", () => {
    const src = readSrc("src/context/AskProvider.tsx");

    // In-flight records survive non-cancelling clearThread (e.g. grading/advancing cards)
    const clearThreadBlock = sliceBetween(
      src,
      "const clearThread = useCallback(",
      "const commitAskLogs = useCallback("
    );
    expect(clearThreadBlock).toContain("inFlightRecordsRef.current.entries()");
    expect(clearThreadBlock).toContain("cancelledRequestIdsRef.current.add(reqId)");
    expect(clearThreadBlock).toContain("rec.attachedThreadKey = null;");

    // Reopening Ask without prefill on an empty/idle thread re-attaches the latest in-flight request
    const openAskBlock = sliceBetween(
      src,
      "const openAsk = useCallback(",
      "const closeAsk = useCallback("
    );
    expect(openAskBlock).toContain("inFlightRecordsRef.current.size > 0");
    expect(openAskBlock).toContain("latestRec.attachedThreadKey = activeThreadKey;");
    expect(openAskBlock).toContain("latestRec.pendingMessages.map");
    expect(openAskBlock).toContain(
      "setLoadingByKey((prev) => ({ ...prev, [activeThreadKey]: true }))"
    );
  });

  it("preserves unread background dot when opening Ask with a quote or prefill", () => {
    const src = readSrc("src/context/AskProvider.tsx");
    const openAskBlock = sliceBetween(
      src,
      "const openAsk = useCallback(",
      "const closeAsk = useCallback("
    );

    const hasPrefillBranch = openAskBlock.indexOf("if (hasPrefill) {");
    const clearUnreadIdx = openAskBlock.indexOf("unreadBackgroundLogIdRef.current = null;");
    expect(hasPrefillBranch).toBeGreaterThan(-1);
    expect(clearUnreadIdx).toBeGreaterThan(hasPrefillBranch);
  });

  it("checks exact thread + non-history visibility before suppressing unread dot and cleans stale attached threads", () => {
    const src = readSrc("src/context/AskProvider.tsx");
    const successBlock = sliceBetween(
      src,
      "const finalizeAskSuccess = useCallback(",
      "const finalizeAskFailure = useCallback("
    );

    expect(successBlock).toContain(
      "isAttached && askOpenRef.current && activeThreadKeyRef.current === targetKey"
    );
    expect(successBlock).toContain(
      "const isCurrentlyVisible = isSameActiveThread && !showingLogsRef.current;"
    );
    expect(successBlock).toContain("if (savedId && !isCurrentlyVisible)");
    // When finishing while not on the same open thread, clear temporary attached state so it never leaks
    expect(successBlock).toContain("if (isAttached && targetKey) {\n          clearThread(targetKey);");

    // Synchronously update askOpenRef in closeAsk so a response arriving in the same tick sets unread dot
    const closeAskBlock = sliceBetween(
      src,
      "const closeAsk = useCallback(",
      "const toggleAsk = useCallback("
    );
    expect(closeAskBlock).toContain("askOpenRef.current = false;");
    expect(closeAskBlock).toContain("showingLogsRef.current = false;");
    expect(closeAskBlock).toContain("hasPendingVoiceEncodeForKey(activeThreadKey)");
  });

  it("surfaces background request failures with retry metadata instead of silently swallowing them", () => {
    const src = readSrc("src/context/AskProvider.tsx");
    const failureBlock = sliceBetween(
      src,
      "const finalizeAskFailure = useCallback(",
      "const cleanupInFlightRequest = useCallback("
    );

    expect(failureBlock).toContain("unreadBackgroundFailureRef.current = {");
    expect(failureBlock).toContain("setHasUnreadBackgroundAnswer(true);");

    // openAsk restores background failures into the active thread so the user sees the error + Retry
    const openAskBlock = sliceBetween(
      src,
      "const openAsk = useCallback(",
      "const closeAsk = useCallback("
    );
    expect(openAskBlock).toContain("} else if (unreadBackgroundFailureRef.current) {");
    expect(openAskBlock).toContain("setLastFailedByKey(lastFailedByKeyRef.current);");
    expect(openAskBlock).toContain(
      "setErrorByKey((prev) => ({ ...prev, [activeThreadKey]: failure.error }));"
    );

    // sendQuestion, sendVoiceQuestion, and retryLastQuestion no longer silently drop !res.ok when detached
    const sendQBlock = sliceBetween(
      src,
      "const sendQuestion = useCallback(",
      "const sendVoiceQuestion = useCallback("
    );
    expect(sendQBlock).not.toContain("if (!stillActive) return;");
    expect(sendQBlock).toContain("finalizeAskFailure(");

    const sendVoiceBlock = sliceBetween(
      src,
      "const sendVoiceQuestion = useCallback(",
      "const registerRetryInFlight = useCallback("
    );
    expect(sendVoiceBlock).not.toContain("if (!stillActive) return;");
    expect(sendVoiceBlock).toContain("finalizeAskFailure(");
  });

  it("does not drop committed voice recordings if the drawer closes during WAV encoding and syncs History view", () => {
    const drawerSrc = readSrc("src/components/AskDrawer.tsx");

    expect(drawerSrc).toContain("setViewingLogs(askOpen && showLogs)");
    const stopBlock = sliceBetween(
      drawerSrc,
      "const stopAndSendRecording = useCallback(",
      "const startRecording = useCallback("
    );
    expect(stopBlock).toContain("recorderRef.current = null;");
    expect(stopBlock).toContain("beginVoiceEncode()");
    expect(stopBlock).toContain("committedVoiceGenRef.current");
    expect(stopBlock).toContain("sendVoiceQuestion(base64Wav, capturedQuote, capturedThreadKey)");
    expect(stopBlock).toContain("endVoiceEncode(encodeToken)");
  });

  it("shows a pulsing indicator on TopNav while a background question is in flight and blocks PWA auto-reload", () => {
    const topNavSrc = readSrc("src/components/TopNav.tsx");
    expect(topNavSrc).toContain("hasAnyInFlight");
    expect(topNavSrc).toContain("!askOpen && (hasUnreadBackgroundAnswer || hasAnyInFlight)");
    expect(topNavSrc).toContain("animate-pulse");

    const pwaSrc = readSrc("src/components/PwaRegistrar.tsx");
    expect(pwaSrc).toContain("hasAnyInFlight");
    expect(pwaSrc).toContain("const askLoading = askThreadLoading || askAnyInFlight;");
  });
});
