import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  diffFrenchDateBlocks,
  diffParagraphBlocks,
  normalizePersonalJpLine,
} from "@/lib/doc-sync";
import type { StudyItem } from "@/types/nook";

interface ConfiguredDoc {
  id: string;
  kind: "fr_teacher" | "jp_teacher" | "jp_personal" | "fr_personal";
  language: "JP" | "FR";
}

function getConfiguredActiveDocs(): ConfiguredDoc[] {
  const candidates: Array<ConfiguredDoc | null> = [
    process.env.GOOGLE_DOC_FR_TEACHER_ID
      ? { id: process.env.GOOGLE_DOC_FR_TEACHER_ID, kind: "fr_teacher", language: "FR" }
      : null,
    process.env.GOOGLE_DOC_JP_TEACHER_ACTIVE_ID
      ? { id: process.env.GOOGLE_DOC_JP_TEACHER_ACTIVE_ID, kind: "jp_teacher", language: "JP" }
      : null,
    process.env.GOOGLE_DOC_JP_PERSONAL_ID
      ? { id: process.env.GOOGLE_DOC_JP_PERSONAL_ID, kind: "jp_personal", language: "JP" }
      : null,
    process.env.GOOGLE_DOC_FR_PERSONAL_ID
      ? { id: process.env.GOOGLE_DOC_FR_PERSONAL_ID, kind: "fr_personal", language: "FR" }
      : null,
  ];
  return candidates.filter((d): d is ConfiguredDoc => d !== null);
}

/**
 * Extract plain paragraph text from Google Docs REST API v1 JSON payload.
 */
function flattenGoogleDocText(docJson: {
  body?: {
    content?: Array<{
      paragraph?: { elements?: Array<{ textRun?: { content?: string } }> };
    }>;
  };
}): string {
  const lines: string[] = [];
  for (const block of docJson.body?.content ?? []) {
    const text = (block.paragraph?.elements ?? [])
      .map((el) => el.textRun?.content ?? "")
      .join("");
    if (text) lines.push(text);
  }
  return lines.join("");
}

export async function POST() {
  const docs = getConfiguredActiveDocs();
  const supabase = await createSupabaseServerClient();

  if (!supabase || docs.length === 0) {
    return NextResponse.json({
      mode: "local",
      syncedAt: new Date().toISOString(),
      newItems: [] as StudyItem[],
      message:
        "Local mode active — configure Supabase Google OAuth + GOOGLE_DOC_*_ID in .env.local to pull live Google Docs.",
    });
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  const accessToken = session?.provider_token;
  if (!accessToken) {
    return NextResponse.json(
      { error: "Sign in with Google (read-only Docs scope) to sync your Google Docs." },
      { status: 401 }
    );
  }

  const extractedItems: StudyItem[] = [];

  for (const doc of docs) {
    const res = await fetch(`https://docs.googleapis.com/v1/documents/${doc.id}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) continue;

    const json = await res.json();
    const rawText = flattenGoogleDocText(json);
    const seen = new Set<string>();

    const blocks =
      doc.kind === "fr_teacher"
        ? diffFrenchDateBlocks(rawText, seen)
        : diffParagraphBlocks(rawText, seen);

    if (doc.kind === "jp_personal") {
      for (const b of blocks) {
        for (const line of b.text.split("\n")) {
          const parsed = normalizePersonalJpLine(line);
          if (!parsed) continue;
          extractedItems.push({
            id: `doc-${doc.kind}-${b.hash}`,
            unitId: "mnn-33",
            language: "JP",
            exerciseType: "vocab",
            isQuickEligible: true,
            sourceRef: `personal-notes:${b.hash}`,
            payload: {
              word: parsed.readingKana,
              reading: parsed.readingKana,
              meaning: parsed.rawGloss,
              contextSentence: parsed.original,
              exampleSentence: parsed.readingKana,
              exampleEnglish: parsed.rawGloss,
            },
          });
        }
      }
    }
  }

  return NextResponse.json({
    mode: "live",
    syncedAt: new Date().toISOString(),
    docsChecked: docs.length,
    newItems: extractedItems,
    message: `Synced ${docs.length} Google Docs (${extractedItems.length} new items queued into Sprint).`,
  });
}
