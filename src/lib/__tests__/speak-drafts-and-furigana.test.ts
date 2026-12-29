import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  clearSpeakMonologueDrafts,
  deleteSpeakMonologueDraft,
  loadSpeakMonologueDraft,
  makeSpeakDraftId,
  sanitizeSpeakMonologueDraft,
  saveSpeakMonologueDraft,
} from "@/lib/storage/speak-drafts";

const ROOT = process.cwd();
const readSrc = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

describe("Speak monologue IndexedDB draft persistence", () => {
  afterEach(async () => {
    await clearSpeakMonologueDrafts();
  });

  it("saves, loads, scopes by user and language filter, and deletes drafts cleanly", async () => {
    const fakeWav = "UklGRiQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQAAAAA=";

    await saveSpeakMonologueDraft({
      userScope: "user-a",
      language: "JP",
      topicIndex: 2,
      activeStepIdx: 2,
      clips: [
        { stepIndex: 0, prompt: "Q1", base64Wav: fakeWav, durationSec: 35 },
        { stepIndex: 1, prompt: "Q2", base64Wav: fakeWav, durationSec: 22 },
        { stepIndex: 2, prompt: "Q3", base64Wav: fakeWav, durationSec: 35 },
      ],
      readyToSubmit: true,
      updatedAt: "2026-12-29T18:40:00.000Z",
    });

    await saveSpeakMonologueDraft({
      userScope: "user-a",
      language: "FR",
      topicIndex: 1,
      activeStepIdx: 1,
      clips: [{ stepIndex: 0, prompt: "FQ1", base64Wav: fakeWav, durationSec: 28 }],
      readyToSubmit: false,
      updatedAt: "2026-12-29T18:45:00.000Z",
    });

    // User isolation: user-b and local see nothing from user-a
    expect(await loadSpeakMonologueDraft("user-b", "ALL")).toBeNull();
    expect(await loadSpeakMonologueDraft("local", "ALL")).toBeNull();

    // ALL returns the most recently updated draft for user-a (FR)
    const latestAll = await loadSpeakMonologueDraft("user-a", "ALL");
    expect(latestAll?.language).toBe("FR");
    expect(latestAll?.readyToSubmit).toBe(false);
    expect(latestAll?.clips).toHaveLength(1);

    // Language filter returns the matching JP ready-to-submit draft
    const jpDraft = await loadSpeakMonologueDraft("user-a", "JP");
    expect(jpDraft?.id).toBe(makeSpeakDraftId("user-a", "JP"));
    expect(jpDraft?.readyToSubmit).toBe(true);
    expect(jpDraft?.clips.map((c) => c.stepIndex)).toEqual([0, 1, 2]);

    // Deleting FR leaves JP intact and now ALL returns JP
    await deleteSpeakMonologueDraft("user-a", "FR");
    expect(await loadSpeakMonologueDraft("user-a", "FR")).toBeNull();
    const afterDeleteAll = await loadSpeakMonologueDraft("user-a", "ALL");
    expect(afterDeleteAll?.language).toBe("JP");

    // Clearing user-a removes remaining user-a drafts without touching other users
    await saveSpeakMonologueDraft({
      userScope: "user-b",
      language: "JP",
      topicIndex: 0,
      activeStepIdx: 1,
      clips: [{ stepIndex: 0, prompt: "BQ1", base64Wav: fakeWav, durationSec: 20 }],
      readyToSubmit: false,
    });
    await clearSpeakMonologueDrafts("user-a");
    expect(await loadSpeakMonologueDraft("user-a", "ALL")).toBeNull();
    expect((await loadSpeakMonologueDraft("user-b", "ALL"))?.clips).toHaveLength(1);
  });

  it("sanitizes corrupted, unsorted, or duplicate clip drafts", () => {
    const fakeWav = "UklGRiQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQAAAAA=";
    expect(sanitizeSpeakMonologueDraft(null)).toBeNull();
    expect(sanitizeSpeakMonologueDraft({ language: "DE", clips: [] })).toBeNull();
    expect(
      sanitizeSpeakMonologueDraft({
        userScope: "u1",
        language: "JP",
        topicIndex: 3.9,
        activeStepIdx: 1.7,
        clips: [
          { stepIndex: 2, prompt: "Q3", base64Wav: fakeWav, durationSec: 0 },
          { stepIndex: 0, prompt: "Q1", base64Wav: fakeWav, durationSec: 24.6 },
          { stepIndex: 0, prompt: "Q1-dup", base64Wav: fakeWav, durationSec: 12 },
          { stepIndex: 1, prompt: "short-invalid", base64Wav: "bad", durationSec: 10 },
        ],
        readyToSubmit: true,
        updatedAt: "2026-12-29T18:50:00.000Z",
      })
    ).toEqual({
      id: "u1:JP",
      userScope: "u1",
      language: "JP",
      topicIndex: 3,
      activeStepIdx: 1,
      clips: [
        { stepIndex: 0, prompt: "Q1", base64Wav: fakeWav, durationSec: 25 },
        { stepIndex: 2, prompt: "Q3", base64Wav: fakeWav, durationSec: 1 },
      ],
      readyToSubmit: true,
      updatedAt: "2026-12-29T18:50:00.000Z",
    });
  });

  it("wires IndexedDB draft persistence into VoiceMonologuePanel and account-scoped mount in ChatTabPanel", () => {
    const monoSrc = readSrc("src/components/essays/VoiceMonologuePanel.tsx");
    expect(monoSrc).toContain("loadSpeakMonologueDraft(userScope, languageFilter)");
    expect(monoSrc).toContain("saveSpeakMonologueDraft({");
    expect(monoSrc).toContain("deleteSpeakMonologueDraft(expectedUserScope, language)");
    expect(monoSrc).toContain("handleDiscardSession");

    // Draft cleanup must run right after onSaveCompletedMonologue succeeds, even if unmounted
    const saveIdx = monoSrc.indexOf("const saved = onSaveCompletedMonologue(");
    const deleteIdx = monoSrc.indexOf("deleteSpeakMonologueDraft(expectedUserScope, language)", saveIdx);
    const mountCheckIdx = monoSrc.indexOf("!mountedRef.current", saveIdx);
    expect(saveIdx).toBeGreaterThan(0);
    expect(deleteIdx).toBeGreaterThan(saveIdx);
    expect(deleteIdx).toBeLessThan(mountCheckIdx);

    const chatTabSrc = readSrc("src/components/desk/ChatTabPanel.tsx");
    expect(chatTabSrc).toContain('key={`${cloudUser?.id ?? "local"}:${langFilter}`}');
  });
});

describe("AnnotatedEssayText Japanese furigana coverage", () => {
  it("renders RubyText on all Japanese inline transcript segments, prefixes, suffixes, and struck-through originals", () => {
    const src = readSrc("src/components/essays/AnnotatedEssayText.tsx");
    expect(src).toContain(
      "const renderInlineText = (text: string) =>\n    isJp ? <RubyText text={text} studiedKanji={studiedKanji} showAll /> : text;"
    );
    expect(src).toContain("{renderInlineText(seg.text)}");
    expect(src).toContain("{renderInlineText(trimmed.original)}");
    expect(src).toContain("{renderInlineText(trimmed.suggestion)}");
    expect(src).toContain("renderInlineText(trimmed.prefix)");
    expect(src).toContain("renderInlineText(trimmed.suffix)");
    expect(src).not.toContain("return <span key={idx}>{seg.text}</span>;");
  });
});
