import { NextRequest, NextResponse } from "next/server";
import { extractYoutubeVideoId } from "@/lib/custom-videos";

/**
 * Lightweight, SSRF-safe YouTube oEmbed lookup used by Desk -> Watch when
 * adding a custom YouTube link without manually typing a title.
 */
export async function GET(req: NextRequest) {
  const rawId = req.nextUrl.searchParams.get("videoId") ?? "";
  const videoId = extractYoutubeVideoId(rawId);
  if (!videoId) {
    return NextResponse.json({ error: "Invalid YouTube video ID" }, { status: 400 });
  }

  const oembedUrl = new URL("https://www.youtube.com/oembed");
  oembedUrl.searchParams.set("url", `https://www.youtube.com/watch?v=${videoId}`);
  oembedUrl.searchParams.set("format", "json");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);

  try {
    const res = await fetch(oembedUrl.toString(), {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      return NextResponse.json({ title: null, authorName: null }, { status: 200 });
    }
    const data = (await res.json()) as {
      title?: unknown;
      author_name?: unknown;
    };
    return NextResponse.json({
      title: typeof data.title === "string" ? data.title.trim() : null,
      authorName: typeof data.author_name === "string" ? data.author_name.trim() : null,
    });
  } catch {
    return NextResponse.json({ title: null, authorName: null }, { status: 200 });
  } finally {
    clearTimeout(timeout);
  }
}
