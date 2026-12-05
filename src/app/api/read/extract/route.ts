import { NextResponse } from "next/server";
import { z } from "zod";
import {
  extractArticleFromHtml,
  isSafePublicHttpUrl,
} from "@/lib/article-extract";

const schema = z.object({
  url: z.string().min(4).max(2000),
  uiLocale: z.enum(["en", "pt"]).optional(),
});

const MAX_HTML_BYTES = 1_500_000;

export async function POST(req: Request) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const rawIsPt =
    typeof rawBody === "object" &&
    rawBody !== null &&
    "uiLocale" in rawBody &&
    (rawBody as { uiLocale?: unknown }).uiLocale === "pt";
  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: rawIsPt
          ? "Insira um link válido de artigo."
          : "Please enter a valid article link.",
      },
      { status: 400 }
    );
  }

  const isPt = parsed.data.uiLocale === "pt";
  const safeUrl = isSafePublicHttpUrl(parsed.data.url);
  if (!safeUrl) {
    return NextResponse.json(
      {
        error: isPt
          ? "Insira um link público válido começando com https://."
          : "Please enter a valid public link starting with https://.",
      },
      { status: 400 }
    );
  }

  try {
    const res = await fetch(safeUrl.toString(), {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(10_000),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; nook-reader/1.0; +https://nook-garden.vercel.app)",
        Accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.1",
      },
    });

    if (!res.ok) {
      return NextResponse.json(
        {
          error: isPt
            ? "Não foi possível abrir esse link (o site pode exigir login ou bloquear leitura automática). Você pode colar o texto direto abaixo."
            : "Could not open that link (the site may be paywalled or block automated reading). You can paste the text directly below.",
        },
        { status: 422 }
      );
    }

    const contentType = (res.headers.get("content-type") ?? "").toLowerCase();
    if (
      contentType &&
      !contentType.includes("text/html") &&
      !contentType.includes("application/xhtml") &&
      !contentType.includes("text/plain")
    ) {
      return NextResponse.json(
        {
          error: isPt
            ? "Esse link não parece ser uma página de artigo. Cole o texto direto abaixo."
            : "That link does not look like an article page. Paste the text directly below.",
        },
        { status: 422 }
      );
    }

    const rawText = (await res.text()).slice(0, MAX_HTML_BYTES);
    const extracted = extractArticleFromHtml(rawText, safeUrl.toString());

    if (!extracted.body || extracted.paragraphs.length === 0) {
      return NextResponse.json(
        {
          error: isPt
            ? "Não encontramos parágrafos legíveis nessa página. Tente colar o texto direto abaixo."
            : "Could not extract readable paragraphs from that page. Try pasting the text directly below.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      title: extracted.title,
      body: extracted.body,
      paragraphs: extracted.paragraphs,
      detectedLanguage: extracted.detectedLanguage,
      sourceHost: extracted.sourceHost,
    });
  } catch {
    return NextResponse.json(
      {
        error: isPt
          ? "Tempo esgotado ou erro de rede ao buscar esse link. Cole o texto direto abaixo."
          : "Timed out or hit a network error while fetching that link. Paste the text directly below.",
      },
      { status: 502 }
    );
  }
}
