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
    // Cancelling another thread must not cancel a detached in-flight History log
    expect(clearThreadBlock).toContain("!rec.capturedLogId");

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

  it("re-attaches an in-flight History chat when returning to it and tracks per-log unread answer dots", () => {
    const providerSrc = readSrc("src/context/AskProvider.tsx");
    const openLogBlock = sliceBetween(
      providerSrc,
      "const openLogEntry = useCallback(",
      "const startNewChat = useCallback("
    );

    // Returning to a History chat that is still thinking re-attaches its in-flight record + loading state
    expect(openLogBlock).toContain("if (rec.capturedLogId === logId)");
    expect(openLogBlock).toContain("if (matchingInFlight) {");
    expect(openLogBlock).toContain("matchingInFlight.attachedThreadKey = activeThreadKey;");
    expect(openLogBlock).toContain("matchingInFlight.pendingMessages.map");
    expect(openLogBlock).toContain(
      "setLoadingByKey((prev) => ({ ...prev, [activeThreadKey]: true }))"
    );

    // Returning to a History chat with an unread ready reply clears its unread dot and focuses the new message
    expect(openLogBlock).toContain("unreadMessageIdByLogIdRef.current.get(logId)");
    expect(openLogBlock).toContain("unreadLogIdsRef.current.delete(logId)");
    expect(openLogBlock).toContain("setPendingFocusMessageId(focusMsgId);");

    // Returning to a History chat whose background request failed restores its messages, error, and retry payload
    expect(openLogBlock).toContain("unreadFailuresByLogIdRef.current.get(logId)");
    expect(openLogBlock).toContain("if (matchingFailure) {");

    // History chat cards render unread dots and thinking indicators in AskDrawer
    const drawerSrc = readSrc("src/components/AskDrawer.tsx");
    expect(drawerSrc).toContain("unreadLogIds,");
    expect(drawerSrc).toContain("inFlightLogIds,");
    expect(drawerSrc).toContain("const hasUnreadReply = unreadLogIdSet.has(entry.id);");
    expect(drawerSrc).toContain("const isLogThinking = inFlightLogIdSet.has(entry.id);");
    expect(drawerSrc).toContain("hasOtherUnreadHistoryLog");
    expect(drawerSrc).toContain("hasOtherInFlightHistoryLog");
  });

  it("preserves unread background dot when opening Ask with a quote or prefill", () => {
    const src = readSrc("src/context/AskProvider.tsx");
    const openAskBlock = sliceBetween(
      src,
      "const openAsk = useCallback(",
      "const closeAsk = useCallback("
    );

    const hasPrefillBranch = openAskBlock.indexOf("if (hasPrefill) {");
    const clearUnreadIdx = openAskBlock.indexOf("unreadLogIdsRef.current");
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
    expect(successBlock).toContain("markLogUnread(savedId, focusUserMsgId);");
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

    expect(failureBlock).toContain("markFailureUnread({");

    // openAsk restores background failures into the active thread so the user sees the error + Retry
    const openAskBlock = sliceBetween(
      src,
      "const openAsk = useCallback(",
      "const closeAsk = useCallback("
    );
    expect(openAskBlock).toContain("if (unreadBackgroundLogIdToOpen) {");
    expect(openAskBlock).toContain("openLogEntry(unreadBackgroundLogIdToOpen);");
    expect(openAskBlock).toContain("} else if (unreadFailedLogIdToOpen) {");
    expect(openAskBlock).toContain("} else if (unreadBackgroundFailureRef.current) {");
    expect(openAskBlock).toContain("!manualUnreadLogIdsRef.current.has(candidateId)");
    expect(openAskBlock).toContain("setLastFailedByKey(lastFailedByKeyRef.current);");
    expect(openAskBlock).toContain(
      "setErrorByKey((prev) => ({ ...prev, [activeThreadKey]: failure.error }));"
    );

    // sendQuestion and sendVoiceQuestion no longer silently drop !res.ok when detached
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

  it("keeps TopNav clean while a background question is thinking (green dot only when ready) and blocks PWA auto-reload", () => {
    const topNavSrc = readSrc("src/components/TopNav.tsx");
    expect(topNavSrc).toContain("hasAnyInFlight");
    expect(topNavSrc).not.toContain("animate-spin");
    expect(topNavSrc).toContain("!askOpen && hasUnreadBackgroundAnswer && !hasAnyInFlight");

    const drawerSrc = readSrc("src/components/AskDrawer.tsx");
    expect(drawerSrc).toContain("hasUnreadReply && !isLogThinking");

    const pwaSrc = readSrc("src/components/PwaRegistrar.tsx");
    expect(pwaSrc).toContain("hasAnyInFlight");
    expect(pwaSrc).toContain("const askLoading = askThreadLoading || askAnyInFlight;");
  });

  it("distinguishes background unread replies (auto-open on Tutor open) from manually marked unread chats (stay in History)", () => {
    const providerSrc = readSrc("src/context/AskProvider.tsx");
    const markUnreadBlock = sliceBetween(
      providerSrc,
      "const markLogAsUnread = useCallback(",
      "const markLogAsRead = useCallback("
    );
    expect(markUnreadBlock).toContain("manualUnreadLogIdsRef.current.add(logId);");
    // Detaches idle open thread slots bound to the marked chat without cancelling in-flight requests
    expect(markUnreadBlock).toContain("mappedLogId === logId && !inFlightByKeyRef.current.has(key)");
    expect(markUnreadBlock).toContain("clearThread(key);");

    // Background replies clear manualUnreadLogIdsRef so opening Tutor opens straight back on them
    const bgUnreadBlock = sliceBetween(
      providerSrc,
      "const markLogUnread = useCallback(",
      "const markFailureUnread = useCallback("
    );
    expect(bgUnreadBlock).toContain("manualUnreadLogIdsRef.current.delete(logId);");

    const markReadBlock = sliceBetween(
      providerSrc,
      "const markLogAsRead = useCallback(",
      "const openLogEntry = useCallback("
    );
    expect(markReadBlock).toContain("unreadLogIdsRef.current.delete(logId)");
    expect(markReadBlock).toContain("manualUnreadLogIdsRef.current.delete(logId)");
    expect(markReadBlock).toContain("unreadFailuresByLogIdRef.current.delete(logId)");
    expect(markReadBlock).toContain("syncUnreadState();");

    // Persists and hydrates both unread and manual-unread log IDs per account
    expect(providerSrc).toContain("writePersistedUnreadAskLogIds(unreadAccountKeyRef.current, unreadAnswers)");
    expect(providerSrc).toContain("writePersistedManualUnreadAskLogIds(unreadAccountKeyRef.current, manualUnread)");
    expect(providerSrc).toContain("readPersistedUnreadAskLogIds(accountKey)");
    expect(providerSrc).toContain("readPersistedManualUnreadAskLogIds(accountKey)");

    const drawerSrc = readSrc("src/components/AskDrawer.tsx");
    expect(drawerSrc).toContain("markLogAsUnread,");
    expect(drawerSrc).toContain("markLogAsRead,");
    expect(drawerSrc).toContain('"Marcar como não lida"');
    expect(drawerSrc).toContain('"Mark as unread"');
    expect(drawerSrc).toContain('"Marcar como lida"');
    expect(drawerSrc).toContain('"Mark as read"');
    // Unread dot on History cards sits in the top-right corner like the TopNav Tutor badge
    expect(drawerSrc).toContain(
      "pointer-events-none absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[var(--nook-accent)] ring-2 ring-[var(--nook-surface)]"
    );
    // Header does not show a separate Mark as unread icon button
    const headerBlock = sliceBetween(
      drawerSrc,
      "{!showLogs && activeLogEntry && (",
      "{!showLogs && messages.length > 0 && ("
    );
    expect(headerBlock).not.toContain("markLogAsUnread");

    // handleClose calls closeAsk() before setShowLogs(false) so closing from History never clears unread state
    const closeBlock = sliceBetween(
      drawerSrc,
      "const handleClose = useCallback(",
      "const navigateAndClose = useCallback("
    );
    expect(closeBlock.indexOf("closeAsk();")).toBeGreaterThan(-1);
    expect(closeBlock.indexOf("setShowLogs(false);")).toBeGreaterThan(
      closeBlock.indexOf("closeAsk();")
    );
  });

  it("auto-saves offline Ask Nook questions to History with exact card context and auto-sends when back online", () => {
    const providerSrc = readSrc("src/context/AskProvider.tsx");
    const enqueueBlock = sliceBetween(
      providerSrc,
      "const enqueueOfflineAskRequest = useCallback(",
      "const finalizeAskFailure = useCallback("
    );
    expect(enqueueBlock).toContain("resolvedCtx.source ||");
    expect(enqueueBlock).toContain("allowUserOnly: true");
    expect(enqueueBlock).toContain("skipCloudSync: true");
    expect(enqueueBlock).toContain("resolvedContext: resolvedCtx");

    const failureBlock = sliceBetween(
      providerSrc,
      "const finalizeAskFailure = useCallback(",
      "const cleanupInFlightRequest = useCallback("
    );
    expect(failureBlock).toContain('if (askError.kind === "offline")');
    expect(failureBlock).toContain("enqueueOfflineAskRequest(");

    const flushBlock = sliceBetween(
      providerSrc,
      "const flushPendingOfflineAskQueue = useCallback(",
      "const canRetry = Boolean("
    );
    expect(flushBlock).toContain("probeAskConnectivity()");
    expect(flushBlock).toContain("item.resolvedContext");
    expect(flushBlock).toContain("markLogUnread(savedId, finalUserMsg.id);");
    expect(flushBlock).toContain('window.addEventListener("online", onOnline)');
    expect(flushBlock).toContain("window.setInterval(");

    // Cloud sync merges locally queued offline chats so they are never clobbered before sending
    expect(providerSrc).toContain("mergeAskLogs(pendingLocalLogs, res.logs)");

    const drawerSrc = readSrc("src/components/AskDrawer.tsx");
    expect(drawerSrc).not.toContain('"Salvar e enviar quando voltar"');
    expect(drawerSrc).not.toContain('"Save & send when online"');
    expect(drawerSrc).not.toContain('"Enviar agora"');
    expect(drawerSrc).not.toContain('"Send now"');
    expect(drawerSrc).toContain('"Sem conexão. Será enviado automaticamente quando voltar."');
    expect(drawerSrc).toContain('"Offline. Will send automatically when back online."');
    expect(drawerSrc).toContain('"Aguardando conexão"');
    expect(drawerSrc).toContain('"Waiting for connection"');
    // Auto-opened cross-origin background replies also attach the original card context strip
    expect(drawerSrc).toContain("isCrossOriginActiveLog");

    // Google Docs extraction respects PT-BR uiLocale in both openrouter.ts and cron/sync-docs
    const openrouterSrc = readSrc("src/lib/ai/openrouter.ts");
    const extractBlock = sliceBetween(
      openrouterSrc,
      "export async function extractDocItemsFromBlocks(",
      "const parsed = parseAiJsonOrThrow"
    );
    expect(extractBlock).toContain('const isPt = params.uiLocale === "pt";');
    expect(extractBlock).toContain("Brazilian Portuguese (PT-BR)");

    const cronSrc = readSrc("src/app/api/cron/sync-docs/route.ts");
    expect(cronSrc).toContain("weekly_doc_sync, ui_locale");
    expect(cronSrc).toContain("uiLocale: uiLocaleByUserId.get(userId)");
  });
});
