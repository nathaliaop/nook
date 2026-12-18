import { lookup as dnsLookup } from "node:dns/promises";
import http, { type IncomingMessage } from "node:http";
import https from "node:https";
import { isIP } from "node:net";
import type { Readable, Transform } from "node:stream";
import { createBrotliDecompress, createGunzip, createInflate } from "node:zlib";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  extractArticleFromHtml,
  extractArticleFromPlainText,
  isBlockedIpAddress,
  isSafePublicHttpUrl,
} from "@/lib/article-extract";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const schema = z.object({
  url: z.string().min(4).max(2000),
  uiLocale: z.enum(["en", "pt"]).optional(),
});

const MAX_HTML_BYTES = 1_500_000;
const MAX_REDIRECTS = 5;
const REQUEST_TIMEOUT_MS = 10_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 25;
const extractRateBuckets = new Map<string, number[]>();

function checkExtractRateLimit(key: string): boolean {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  if (extractRateBuckets.size > 500) {
    for (const [k, stamps] of extractRateBuckets.entries()) {
      const recent = stamps.filter((t) => t > cutoff);
      if (recent.length === 0) extractRateBuckets.delete(k);
      else extractRateBuckets.set(k, recent);
    }
  }
  const existing = (extractRateBuckets.get(key) ?? []).filter((t) => t > cutoff);
  if (existing.length >= RATE_LIMIT_MAX_REQUESTS) {
    extractRateBuckets.set(key, existing);
    return false;
  }
  existing.push(now);
  extractRateBuckets.set(key, existing);
  return true;
}

interface PinnedAddress {
  address: string;
  family: 4 | 6;
}

async function resolvePinnedPublicIps(url: URL): Promise<PinnedAddress[] | null> {
  const host = url.hostname.toLowerCase().replace(/\.+$/, "").replace(/^\[|\]$/g, "");
  if (!host) return null;
  const literalFamily = isIP(host);
  if (literalFamily === 4 || literalFamily === 6) {
    return isBlockedIpAddress(host) ? null : [{ address: host, family: literalFamily }];
  }
  try {
    const records = await dnsLookup(host, { all: true, verbatim: true });
    if (!Array.isArray(records) || records.length === 0) return null;
    if (!records.every((rec) => !isBlockedIpAddress(rec.address))) return null;
    return records.map((rec) => ({
      address: rec.address,
      family: rec.family === 6 ? 6 : 4,
    }));
  } catch {
    return null;
  }
}

function getHeaderString(res: IncomingMessage, name: string): string {
  const val = res.headers[name.toLowerCase()];
  if (Array.isArray(val)) return val[0] ?? "";
  return typeof val === "string" ? val : "";
}

function requestWithPinnedIp(
  url: URL,
  pinned: PinnedAddress[],
  signal: AbortSignal
): Promise<IncomingMessage> {
  return new Promise((resolve, reject) => {
    const isHttps = url.protocol === "https:";
    const transport = isHttps ? https : http;
    const rawHost = url.hostname.replace(/^\[|\]$/g, "");
    const pinnedLookup: http.ClientRequestArgs["lookup"] = (_hostname, options, cb) => {
      if (typeof options === "object" && options?.all) {
        cb(null, pinned);
      } else {
        cb(null, pinned[0].address, pinned[0].family);
      }
    };
    const req = transport.request(
      {
        protocol: url.protocol,
        hostname: rawHost,
        port: url.port ? Number(url.port) : isHttps ? 443 : 80,
        path: `${url.pathname}${url.search}`,
        method: "GET",
        lookup: pinnedLookup,
        ...(isHttps && isIP(rawHost) === 0 ? { servername: rawHost } : {}),
        signal,
        headers: {
          Host: url.host,
          "User-Agent":
            "Mozilla/5.0 (compatible; nook-reader/1.0; +https://nook-garden.vercel.app)",
          Accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.1",
          "Accept-Encoding": "gzip, deflate, br",
        },
      },
      (res) => {
        resolve(res);
      }
    );
    req.on("error", reject);
    req.end();
  });
}

function extractCharsetFromContentType(contentType: string): string | null {
  const m = contentType.match(/(?:^|;)\s*charset\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s;]+))/i);
  const label = (m?.[1] ?? m?.[2] ?? m?.[3] ?? "").trim();
  return label || null;
}

function sniffHtmlMetaCharset(buf: Uint8Array): string | null {
  const head = Buffer.from(buf.subarray(0, Math.min(buf.length, 4096)))
    .toString("latin1")
    .replace(/<!--(?:>|->|[\s\S]*?(?:-->|$))/g, " ");
  const direct = head.match(
    /<meta\b(?:[^<>"']|"[^"]*"|'[^']*')*(?:\s|(?<=["']))charset\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s"'/>;]+))/i
  );
  if (direct) {
    const label = (direct[1] ?? direct[2] ?? direct[3] ?? "").trim();
    if (label) return label;
  }
  const httpEquivA = head.match(
    /<meta\b(?:[^<>"']|"[^"]*"|'[^']*')*(?:\s|(?<=["']))http-equiv\s*=\s*(?:"\s*content-type\s*"|'\s*content-type\s*'|content-type(?=[\s/>]))(?:[^<>"']|"[^"]*"|'[^']*')*(?:\s|(?<=["']))content\s*=\s*(?:"([^"]*)"|'([^']*)')/i
  );
  const httpEquivB = head.match(
    /<meta\b(?:[^<>"']|"[^"]*"|'[^']*')*(?:\s|(?<=["']))content\s*=\s*(?:"([^"]*)"|'([^']*)')(?:[^<>"']|"[^"]*"|'[^']*')*(?:\s|(?<=["']))http-equiv\s*=\s*(?:"\s*content-type\s*"|'\s*content-type\s*'|content-type(?=[\s/>]))/i
  );
  const contentAttr =
    httpEquivA?.[1] ?? httpEquivA?.[2] ?? httpEquivB?.[1] ?? httpEquivB?.[2] ?? "";
  return contentAttr ? extractCharsetFromContentType(contentAttr) : null;
}

function decodeBoundedBuffer(buf: Uint8Array, contentType: string): string {
  let label: string | null = null;
  if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    label = "utf-8";
  } else if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe) {
    label = "utf-16le";
  } else if (buf.length >= 2 && buf[0] === 0xfe && buf[1] === 0xff) {
    label = "utf-16be";
  }
  if (!label) {
    label = extractCharsetFromContentType(contentType);
  }
  if (!label && !contentType.toLowerCase().startsWith("text/plain")) {
    label = sniffHtmlMetaCharset(buf);
  }
  if (label) {
    try {
      return new TextDecoder(label, { fatal: false }).decode(buf);
    } catch {
      // Unsupported/invalid charset label: fall back to UTF-8
    }
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(buf);
}

async function readBoundedNodeText(
  res: IncomingMessage,
  maxBytes: number,
  signal: AbortSignal
): Promise<string> {
  const contentType = getHeaderString(res, "content-type").trim();
  const encoding = getHeaderString(res, "content-encoding").trim().toLowerCase();
  let decoder: Transform | null = null;
  if (encoding === "gzip" || encoding === "x-gzip") {
    decoder = createGunzip();
  } else if (encoding === "deflate") {
    decoder = createInflate();
  } else if (encoding === "br") {
    decoder = createBrotliDecompress();
  }

  return new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    let rawBytes = 0;
    let settled = false;
    const output: Readable = decoder ? res.pipe(decoder) : res;

    const cleanup = () => {
      signal.removeEventListener("abort", onAbort);
    };

    const finishOk = () => {
      if (settled) return;
      settled = true;
      cleanup();
      if (decoder) decoder.destroy();
      res.destroy();
      const merged = Buffer.concat(chunks, totalBytes);
      resolve(decodeBoundedBuffer(merged, contentType));
    };

    const finishErr = (err: unknown) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (decoder) decoder.destroy();
      res.destroy();
      reject(err);
    };

    const onAbort = () => finishErr(signal.reason ?? new Error("Request aborted"));
    if (signal.aborted) {
      onAbort();
      return;
    }
    signal.addEventListener("abort", onAbort, { once: true });

    if (decoder) {
      res.on("data", (rawChunk: Buffer | Uint8Array) => {
        if (settled) return;
        rawBytes += rawChunk.byteLength;
        if (rawBytes > maxBytes) {
          finishOk();
        }
      });
      res.on("error", finishErr);
    }

    output.on("data", (chunk: Buffer | Uint8Array) => {
      if (settled) return;
      const buf = chunk instanceof Uint8Array ? chunk : Buffer.from(chunk);
      const remaining = maxBytes - totalBytes;
      if (buf.byteLength >= remaining) {
        if (remaining > 0) {
          chunks.push(buf.subarray(0, remaining));
          totalBytes += remaining;
        }
        finishOk();
        return;
      }
      chunks.push(buf);
      totalBytes += buf.byteLength;
    });
    output.on("end", finishOk);
    output.on("error", finishErr);
  });
}

export async function POST(req: Request) {
  let rawBody: unknown;
  let invalidJson = false;
  try {
    rawBody = await req.json();
  } catch {
    invalidJson = true;
  }

  const rawIsPt =
    typeof rawBody === "object" &&
    rawBody !== null &&
    "uiLocale" in rawBody &&
    (rawBody as { uiLocale?: unknown }).uiLocale === "pt";

  const supabase = await createSupabaseServerClient();
  let userId: string | null = null;
  if (supabase) {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      return NextResponse.json(
        { error: rawIsPt ? "É necessário entrar na sua conta." : "Sign in required." },
        { status: 401 }
      );
    }
    userId = data.user.id;
  }

  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkExtractRateLimit(userId ? `u:${userId}` : `ip:${forwarded}`)) {
    return NextResponse.json(
      {
        error: rawIsPt
          ? "Muitas solicitações de artigos. Tente novamente em um minuto."
          : "Too many article requests. Please try again in a minute.",
      },
      { status: 429 }
    );
  }

  if (invalidJson) {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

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
    const requestSignal = AbortSignal.any([
      AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      req.signal,
    ]);
    let currentUrl = safeUrl;
    let res: IncomingMessage | null = null;

    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      const pinned = await resolvePinnedPublicIps(currentUrl);
      if (!pinned || pinned.length === 0) {
        return NextResponse.json(
          {
            error: isPt
              ? "Insira um link público válido começando com https://."
              : "Please enter a valid public link starting with https://.",
          },
          { status: 400 }
        );
      }
      const attempt = await requestWithPinnedIp(currentUrl, pinned, requestSignal);
      const status = attempt.statusCode ?? 0;

      if (status >= 300 && status < 400) {
        const location = getHeaderString(attempt, "location");
        attempt.destroy();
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

    const finalStatus = res?.statusCode ?? 0;
    if (!res || finalStatus < 200 || finalStatus >= 300) {
      res?.destroy();
      return NextResponse.json(
        {
          error: isPt
            ? "Não foi possível abrir esse link (o site pode exigir login ou bloquear leitura automática). Você pode colar o texto direto abaixo."
            : "Could not open that link (the site may be paywalled or block automated reading). You can paste the text directly below.",
        },
        { status: 422 }
      );
    }

    const contentType = getHeaderString(res, "content-type").toLowerCase();
    if (
      contentType &&
      !contentType.includes("text/html") &&
      !contentType.includes("application/xhtml") &&
      !contentType.includes("text/plain")
    ) {
      res.destroy();
      return NextResponse.json(
        {
          error: isPt
            ? "Esse link não parece ser uma página de artigo. Cole o texto direto abaixo."
            : "That link does not look like an article page. Paste the text directly below.",
        },
        { status: 422 }
      );
    }

    const rawText = await readBoundedNodeText(res, MAX_HTML_BYTES, requestSignal);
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
