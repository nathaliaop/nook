export type ExtractedArticleLanguage = "JP" | "FR" | "EN" | "PT" | "OTHER";

export interface ExtractedArticle {
  title: string;
  paragraphs: string[];
  body: string;
  detectedLanguage: ExtractedArticleLanguage;
  sourceHost: string;
}

const MAX_PARAGRAPHS = 24;
const MAX_TOTAL_CHARS = 7_500;

const BLOCKED_HOST_PATTERNS = [
  /^localhost$/i,
  /\.local$/i,
  /\.internal$/i,
  /\.localhost$/i,
  /^0\./,
  /^127\./,
  /^10\./,
  /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,
  /^192\.168\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^\[?::\]?$/,
  /^\[?::1\]?$/,
  /^\[?::ffff:/i,
  /^\[?fc/i,
  /^\[?fd/i,
  /^\[?fe[89ab]/i,
];

function isBlockedIpv4(ip: string): boolean {
  const parts = ip.split(".");
  if (parts.length !== 4) return true;
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  const [a, b] = nums;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a >= 224) return true;
  return false;
}

/**
 * Returns true if a resolved IPv4 or IPv6 address is private, loopback, link-local,
 * CGNAT, unspecified, multicast, or IPv4-mapped to a blocked IPv4 address.
 */
export function isBlockedIpAddress(rawIp: string): boolean {
  const ip = rawIp.trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (!ip) return true;
  if (!ip.includes(":")) {
    return isBlockedIpv4(ip);
  }
  const zoneStripped = ip.split("%")[0];
  if (zoneStripped === "::" || zoneStripped === "::1") return true;
  if (zoneStripped.startsWith("::ffff:")) {
    const mapped = zoneStripped.slice("::ffff:".length);
    if (mapped.includes(".")) {
      return isBlockedIpv4(mapped);
    }
    // Hex-encoded IPv4-mapped IPv6 e.g. ::ffff:7f00:1
    const hexParts = mapped.split(":");
    if (hexParts.length === 2) {
      const hi = Number.parseInt(hexParts[0], 16);
      const lo = Number.parseInt(hexParts[1], 16);
      if (!Number.isNaN(hi) && !Number.isNaN(lo)) {
        const ipv4 = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
        return isBlockedIpv4(ipv4);
      }
    }
    return true;
  }
  if (/^(fc|fd|fe[89ab]|ff)/i.test(zoneStripped)) return true;
  return false;
}

/**
 * Validate that a user-supplied URL is a public http/https URL (basic SSRF guard).
 */
export function isSafePublicHttpUrl(raw: string): URL | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return null;
  }
  const host = parsed.hostname.toLowerCase().replace(/\.+$/, "");
  if (!host || !host.includes(".")) return null;
  if (BLOCKED_HOST_PATTERNS.some((re) => re.test(host))) {
    return null;
  }
  return parsed;
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "\u0026",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "-",
  mdash: ", ",
  hellip: "...",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
  laquo: "«",
  raquo: "»",
  eacute: "é",
  egrave: "è",
  ecirc: "ê",
  agrave: "à",
  acirc: "â",
  ccedil: "ç",
  ocirc: "ô",
  ugrave: "ù",
  ucirc: "û",
  icirc: "î",
  iuml: "ï",
  oelig: "œ",
  atilde: "ã",
  otilde: "õ",
  aacute: "á",
  iacute: "í",
  oacute: "ó",
  uacute: "ú",
};

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/\u0026#x([0-9a-f]+);/gi, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : "";
    })
    .replace(/\u0026#(\d+);/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : "";
    })
    .replace(/\u0026([a-z]+);/gi, (full, name: string) => {
      const lower = name.toLowerCase();
      return NAMED_ENTITIES[lower] ?? full;
    });
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function extractMetaContent(html: string, key: string): string | null {
  const re1 = new RegExp(
    `<meta[^>]+(?:property|name)=(["'])${key}\\1[^>]+content=(?:"([^"]*)"|'([^']*)')[^>]*>`,
    "i"
  );
  const m1 = html.match(re1);
  const v1 = m1?.[2] ?? m1?.[3];
  if (v1) return decodeHtmlEntities(v1).trim();

  const re2 = new RegExp(
    `<meta[^>]+content=(?:"([^"]*)"|'([^']*)')[^>]+(?:property|name)=(["'])${key}\\3[^>]*>`,
    "i"
  );
  const m2 = html.match(re2);
  const v2 = m2?.[1] ?? m2?.[2];
  if (v2) return decodeHtmlEntities(v2).trim();

  return null;
}

function cleanArticleTitle(raw: string): string {
  const cleaned = raw.replace(/\s+/g, " ").trim();
  // Remove trailing " | Site Name" or " - Site Name" when title prefix is substantial
  const parts = cleaned.split(/\s+[|\-\u2013\u2014]\s+/);
  if (parts.length > 1 && parts[0].trim().length >= 12) {
    return parts[0].trim();
  }
  return cleaned;
}

export function detectArticleLanguage(text: string): ExtractedArticleLanguage {
  const sample = text.slice(0, 3_000);
  const jpChars = (sample.match(/[\u3040-\u309f\u30a0-\u30ff]/g) ?? []).length;
  const cjkChars = (sample.match(/[\u4e00-\u9fff]/g) ?? []).length;
  if (jpChars >= 6 || (jpChars >= 2 && jpChars + cjkChars >= 12)) {
    return "JP";
  }

  const lower = sample.toLowerCase();
  const words = lower.match(/[a-zà-ÿœç'-]+/g) ?? [];
  if (words.length < 5) return "OTHER";

  const enStop = new Set([
    "the",
    "and",
    "that",
    "with",
    "for",
    "from",
    "this",
    "have",
    "they",
    "what",
    "when",
    "about",
    "into",
    "your",
    "more",
    "their",
  ]);
  const frStop = new Set([
    "les",
    "des",
    "une",
    "pour",
    "dans",
    "avec",
    "est",
    "sont",
    "mais",
    "plus",
    "nous",
    "vous",
    "cette",
    "qui",
    "aux",
    "aussi",
    "comme",
    "fait",
    "tout",
  ]);
  const ptStop = new Set([
    "que",
    "para",
    "com",
    "uma",
    "não",
    "nao",
    "por",
    "dos",
    "das",
    "mais",
    "como",
    "mas",
    "foi",
    "está",
    "esta",
    "isso",
    "pela",
    "pelo",
    "também",
    "tambem",
  ]);

  let enScore = 0;
  let frScore = 0;
  let ptScore = 0;
  for (const w of words) {
    if (enStop.has(w)) enScore += 1;
    if (frStop.has(w)) frScore += 1;
    if (ptStop.has(w)) ptScore += 1;
  }

  // Light diacritic tie-breakers
  if (/[ãõ]/.test(lower) || /ção\b|ções\b/.test(lower)) ptScore += 3;
  if (/[èêëîïôùûœ]/.test(lower) || /\b(?:l'|d'|qu'|c'|n'|j')/.test(lower)) {
    frScore += 3;
  }

  const maxScore = Math.max(enScore, frScore, ptScore);
  if (maxScore < 2) return "OTHER";
  if (frScore === maxScore && frScore > enScore && frScore >= ptScore) return "FR";
  if (ptScore === maxScore && ptScore > enScore && ptScore > frScore) return "PT";
  if (enScore === maxScore) return "EN";
  return "OTHER";
}

function collectParagraphsFromHtml(fragment: string): string[] {
  const paragraphs: string[] = [];
  const seen = new Set<string>();
  const pRe = /<p\b[^>]*>([\s\S]*?)<\/p>/gi;
  let match: RegExpExecArray | null;
  let totalChars = 0;

  while ((match = pRe.exec(fragment)) !== null) {
    const text = stripTags(match[1]);
    if (!text) continue;
    const isJapanese = /[\u3040-\u30ff\u4e00-\u9fff]/.test(text);
    const minLen = isJapanese ? 14 : 32;
    if (text.length < minLen) continue;
    // Skip common cookie / subscription boilerplate
    if (/^(cookie|accept all|subscribe|sign in|log in|copyright\s+©)/i.test(text)) {
      continue;
    }
    if (seen.has(text)) continue;
    seen.add(text);

    if (totalChars + text.length > MAX_TOTAL_CHARS && paragraphs.length > 0) {
      break;
    }
    paragraphs.push(text);
    totalChars += text.length;
    if (paragraphs.length >= MAX_PARAGRAPHS) break;
  }

  return paragraphs;
}

/**
 * Extract the main readable title and paragraphs from raw HTML.
 */
export function extractArticleFromHtml(html: string, sourceUrl: string): ExtractedArticle {
  let sourceHost = "";
  try {
    sourceHost = new URL(sourceUrl).hostname.replace(/^www\./, "");
  } catch {
    sourceHost = "";
  }

  const ogTitle =
    extractMetaContent(html, "og:title") ??
    extractMetaContent(html, "twitter:title");
  const h1Match = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const titleTagMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);

  const rawTitle =
    ogTitle ||
    (h1Match ? stripTags(h1Match[1]) : "") ||
    (titleTagMatch ? stripTags(titleTagMatch[1]) : "") ||
    sourceHost;
  const title = cleanArticleTitle(rawTitle);

  // Remove non-content structural tags
  const cleaned = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(
      /<(script|style|noscript|svg|nav|header|footer|aside|form|iframe|template)\b[\s\S]*?<\/\1>/gi,
      " "
    );

  const articleMatch = cleaned.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
  const mainMatch = cleaned.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);

  let paragraphs = articleMatch ? collectParagraphsFromHtml(articleMatch[1]) : [];
  if (paragraphs.length < 2 && mainMatch) {
    const mainParagraphs = collectParagraphsFromHtml(mainMatch[1]);
    if (mainParagraphs.length > paragraphs.length) {
      paragraphs = mainParagraphs;
    }
  }
  if (paragraphs.length < 2) {
    const bodyParagraphs = collectParagraphsFromHtml(cleaned);
    if (bodyParagraphs.length > paragraphs.length) {
      paragraphs = bodyParagraphs;
    }
  }

  const body = paragraphs.join("\n\n");
  const detectedLanguage = detectArticleLanguage(`${title}\n${body}`);

  return {
    title,
    paragraphs,
    body,
    detectedLanguage,
    sourceHost,
  };
}

export function extractArticleFromPlainText(
  text: string,
  sourceUrl: string
): ExtractedArticle {
  let sourceHost = "";
  try {
    sourceHost = new URL(sourceUrl).hostname.replace(/^www\./i, "");
  } catch {
    sourceHost = "";
  }

  const rawParagraphs = text
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n+/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter((p) => p.length >= 20)
    .slice(0, 80);

  const paragraphs: string[] = [];
  let totalChars = 0;
  for (const p of rawParagraphs) {
    if (paragraphs.length > 0 && totalChars + p.length > MAX_TOTAL_CHARS) break;
    const bounded = p.length > MAX_TOTAL_CHARS ? p.slice(0, MAX_TOTAL_CHARS) : p;
    paragraphs.push(bounded);
    totalChars += bounded.length;
    if (totalChars >= MAX_TOTAL_CHARS) break;
  }

  const body = paragraphs.join("\n\n");
  const title = cleanArticleTitle(sourceHost || "Article");
  const detectedLanguage = detectArticleLanguage(`${title}\n${body}`);

  return {
    title,
    paragraphs,
    body,
    detectedLanguage,
    sourceHost,
  };
}
