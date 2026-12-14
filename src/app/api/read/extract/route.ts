import { lookup as dnsLookup } from "node:dns/promises";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  extractArticleFromHtml,
  extractArticleFromPlainText,
  isBlockedIpAddress,
  isSafePublicHttpUrl,
} from "@/lib/article-extract";

const schema = z.object({
  url: z.string().min(4).max(2000),
  uiLocale: z.enum(["en", "pt"]).optional(),
});

const MAX_HTML_BYTES = 1_500_000;
const MAX_REDIRECTS = 5;

async function resolvesToPublicIpsOnly(url: URL): Promise<boolean> {
  const host = url.hostname.toLowerCase().replace(/\.+$/, "").replace(/^\[|\]$/g, "");
  if (!host) return false;
  try {
    const records = await dnsLookup(host, { all: true, verbatim: true });
    if (!Array.isArray(records) || records.length === 0) return false;
    return records.every((rec) => !isBlockedIpAddress(rec.address));
  } catch {
    return false;
  }
}

async function readBoundedText(res: Response, maxBytes: number): Promise<string> {
  if (!res.body) {
    return (await res.text()).slice(0, maxBytes);
  }
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (totalBytes < maxBytes) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      const remaining = maxBytes - totalBytes;
      if (value.byteLength > remaining) {
        chunks.push(value.subarray(0, remaining));
        totalBytes += remaining;
        await reader.cancel().catch(() => {});
        break;
      }
      chunks.push(value);
      totalBytes += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(merged);
}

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
    let currentUrl = safeUrl;
    let res: Response | null = null;

    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      if (!(await resolvesToPublicIpsOnly(currentUrl))) {
        return NextResponse.json(
          {
            error: isPt
              ? "Insira um link público válido começando com https://."
              : "Please enter a valid public link starting with https://.",
          },
          { status: 400 }
        );
      }
      const attempt = await fetch(currentUrl.toString(), {
        method: "GET",
        redirect: "manual",
        signal: AbortSignal.timeout(10_000),
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; nook-reader/1.0; +https://nook-garden.vercel.app)",
          Accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.1",
        },
      });

      if (attempt.status >= 300 && attempt.status < 400) {
        const location = attempt.headers.get("location");
        await attempt.body?.cancel().catch(() => {});
        if (!location || hop === MAX_REDIRECTS) {
          return NextResponse.json(
            {
              error: isPt
                ? "Não foi possível abrir esse link (muitos redirecionamentos). Cole o texto direto abaixo."
                : "Could not open that link (too many redirects). Paste the text directly below.",
            },
            { status: 422 }
          );
        }
        let resolvedNext: URL;
        try {
          resolvedNext = new URL(location, currentUrl);
        } catch {
          return NextResponse.json(
            {
              error: isPt
                ? "Insira um link público válido começando com https://."
                : "Please enter a valid public link starting with https://.",
            },
            { status: 400 }
          );
        }
        const safeNext = isSafePublicHttpUrl(resolvedNext.toString());
        if (!safeNext) {
          return NextResponse.json(
            {
              error: isPt
                ? "Insira um link público válido começando com https://."
                : "Please enter a valid public link starting with https://.",
            },
            { status: 400 }
          );
        }
        currentUrl = safeNext;
        continue;
      }

      res = attempt;
      break;
    }

    if (!res || !res.ok) {
      await res?.body?.cancel().catch(() => {});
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
      await res.body?.cancel().catch(() => {});
      return NextResponse.json(
        {
          error: isPt
            ? "Esse link não parece ser uma página de artigo. Cole o texto direto abaixo."
            : "That link does not look like an article page. Paste the text directly below.",
        },
        { status: 422 }
      );
    }

    const rawText = await readBoundedText(res, MAX_HTML_BYTES);
    const extracted = contentType.includes("text/plain")
      ? extractArticleFromPlainText(rawText, currentUrl.toString())
      : extractArticleFromHtml(rawText, currentUrl.toString());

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
