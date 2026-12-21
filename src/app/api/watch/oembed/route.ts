import { NextRequest, NextResponse } from "next/server";
import { extractYoutubeVideoId, inferWatchVideoLanguage } from "@/lib/custom-videos";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";
import {
  fetchWatchPageCaptionTracks,
  isSupadataConfigured,
  resolveYoutubeCaptionAvailability,
} from "@/lib/youtube-captions";
import type { Language } from "@/types/nook";

/**
 * Lightweight, SSRF-safe YouTube oEmbed + optional caption availability lookup
 * used by Desk -> Watch when adding a custom YouTube link.
 * Caption availability checks are gated to signed-in AI/admin allowlist accounts.
 * Never calls Supadata during preview so pasting a link stays completely free.
 */
export async function GET(req: NextRequest) {
  const rawId = req.nextUrl.searchParams.get("videoId") ?? "";
  const videoId = extractYoutubeVideoId(rawId);
  if (!videoId) {
    return NextResponse.json({ error: "Invalid YouTube video ID" }, { status: 400 });
  }

  const wantsCaptionCheck = req.nextUrl.searchParams.get("checkCaptions") === "1";
  const checkCaptions = wantsCaptionCheck ? (await requireAllowedAiUser()).allowed : false;
  const langParam = req.nextUrl.searchParams.get("language");
  const language: Language | undefined =
    langParam === "JP" ? "JP" : langParam === "FR" ? "FR" : undefined;
  const supadataReady = isSupadataConfigured();

  const oembedUrl = new URL("https://www.youtube.com/oembed");
  oembedUrl.searchParams.set("url", `https://www.youtube.com/watch?v=${videoId}`);
  oembedUrl.searchParams.set("format", "json");

  const fetchOembed = async (): Promise<{ title: string | null; authorName: string | null }> => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);
    try {
      const res = await fetch(oembedUrl.toString(), {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });
      if (!res.ok) {
        return { title: null, authorName: null };
      }
      const data = (await res.json()) as {
        title?: unknown;
        author_name?: unknown;
      };
      return {
        title: typeof data.title === "string" ? data.title.trim() : null,
        authorName: typeof data.author_name === "string" ? data.author_name.trim() : null,
      };
    } catch {
      return { title: null, authorName: null };
    } finally {
      clearTimeout(timeout);
    }
  };

  const [oembed, tracks] = await Promise.all([
    fetchOembed(),
    checkCaptions && !supadataReady
      ? fetchWatchPageCaptionTracks(videoId)
      : Promise.resolve(null),
  ]);

  const effectiveLang: Language | undefined =
    language ??
    inferWatchVideoLanguage({
      title: oembed.title,
      authorName: oembed.authorName,
    }) ??
    undefined;
  const captionCheck = tracks ? resolveYoutubeCaptionAvailability(tracks, effectiveLang) : null;

  return NextResponse.json({
    title: oembed.title,
    authorName: oembed.authorName,
    ...(checkCaptions
      ? supadataReady
        ? {
            captionsAvailable: true,
            captionLanguage: null,
            captionSource: "supadata" as const,
          }
        : captionCheck
          ? {
              captionsAvailable: captionCheck.available,
              captionLanguage: captionCheck.languageCode,
              captionSource: captionCheck.available ? ("youtube" as const) : null,
            }
          : {}
      : {}),
  });
}
