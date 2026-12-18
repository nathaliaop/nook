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
];

const IPV4_OCTET_RE = /^\d{1,3}$/;
const IPV6_GROUP_RE = /^[0-9a-f]{1,4}$/i;

function isBlockedIpv4(ip: string): boolean {
  const parts = ip.split(".");
  if (parts.length !== 4) return true;
  if (parts.some((p) => !IPV4_OCTET_RE.test(p))) return true;
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  const [a, b, c] = nums;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return true;
  if (a === 192 && b === 168) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a === 198 && b === 51 && c === 100) return true;
  if (a === 203 && b === 0 && c === 113) return true;
  if (a >= 224) return true;
  return false;
}

function isBlockedIpv4FromHextets(hi: number, lo: number): boolean {
  const ip = `${(hi >>> 8) & 0xff}.${hi & 0xff}.${(lo >>> 8) & 0xff}.${lo & 0xff}`;
  return isBlockedIpv4(ip);
}

function parseIpv6Groups(raw: string): number[] | null {
  const zoneStripped = raw.split("%")[0];
  if (!zoneStripped) return null;
  const doubleColonParts = zoneStripped.split("::");
  if (doubleColonParts.length > 2) return null;

  const parseSide = (side: string, allowIpv4Tail: boolean): number[] | null => {
    if (!side) return [];
    const tokens = side.split(":");
    const out: number[] = [];
    for (let i = 0; i < tokens.length; i += 1) {
      const tok = tokens[i];
      if (allowIpv4Tail && i === tokens.length - 1 && tok.includes(".")) {
        const octets = tok.split(".");
        if (octets.length !== 4 || octets.some((o) => !IPV4_OCTET_RE.test(o))) return null;
        const nums = octets.map((o) => Number(o));
        if (nums.some((n) => n < 0 || n > 255)) return null;
        out.push((nums[0] << 8) | nums[1], (nums[2] << 8) | nums[3]);
      } else {
        if (!IPV6_GROUP_RE.test(tok)) return null;
        out.push(Number.parseInt(tok, 16));
      }
    }
    return out;
  };

  if (doubleColonParts.length === 1) {
    const parsed = parseSide(doubleColonParts[0], true);
    return parsed && parsed.length === 8 ? parsed : null;
  }
  const left = parseSide(doubleColonParts[0], false);
  const right = parseSide(doubleColonParts[1], true);
  if (!left || !right) return null;
  const missing = 8 - left.length - right.length;
  if (missing < 1) return null;
  return [...left, ...new Array<number>(missing).fill(0), ...right];
}

/**
 * Returns true if a resolved IPv4 or IPv6 address is private, loopback, link-local,
 * CGNAT, unspecified, multicast, tunneling/documentation, malformed, or embeds a blocked IPv4 address.
 */
export function isBlockedIpAddress(rawIp: string): boolean {
  const ip = rawIp.trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (!ip) return true;
  if (!ip.includes(":")) {
    return isBlockedIpv4(ip);
  }
  const groups = parseIpv6Groups(ip);
  if (!groups) return true;
  const [g0, g1, g2, g3, g4, g5, g6, g7] = groups;
  const firstFourZero = g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0;
  // Unspecified (::), loopback (::1), and deprecated IPv4-compatible (::/96)
  if (firstFourZero && g4 === 0 && g5 === 0) return true;
  // IPv4-mapped (::ffff:0:0/96) and IPv4-translated (::ffff:0:0:0/96)
  if (firstFourZero && ((g4 === 0 && g5 === 0xffff) || (g4 === 0xffff && g5 === 0))) {
    return isBlockedIpv4FromHextets(g6, g7);
  }
  // Well-known NAT64 prefix (64:ff9b::/96)
  if (g0 === 0x0064 && g1 === 0xff9b && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0) {
    return isBlockedIpv4FromHextets(g6, g7);
  }
  // Local-use NAT64 (64:ff9b:1::/48) and benchmarking (2001:2::/48)
  if (g0 === 0x0064 && g1 === 0xff9b && g2 === 0x0001) return true;
  if (g0 === 0x2001 && g1 === 0x0002 && g2 === 0) return true;
  // Discard-only (100::/64)
  if (g0 === 0x0100 && g1 === 0 && g2 === 0 && g3 === 0) return true;
  // Teredo (2001::/32) and documentation (2001:db8::/32)
  if (g0 === 0x2001 && (g1 === 0x0000 || g1 === 0x0db8)) return true;
  // 6to4 (2002::/16)
  if (g0 === 0x2002) return true;
  // Unique local (fc00::/7)
  if ((g0 & 0xfe00) === 0xfc00) return true;
  // Link-local (fe80::/10) and deprecated site-local (fec0::/10)
  if ((g0 & 0xffc0) === 0xfe80 || (g0 & 0xffc0) === 0xfec0) return true;
  // Multicast (ff00::/8)
  if ((g0 & 0xff00) === 0xff00) return true;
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
  if (parsed.username || parsed.password) {
    return null;
  }
  if (parsed.port !== "" && parsed.port !== "80" && parsed.port !== "443") {
    return null;
  }
  const host = parsed.hostname.toLowerCase().replace(/\.+$/, "");
  if (!host) return null;
  if (/^[\d.]+$/.test(host) || (host.startsWith("[") && host.endsWith("]"))) {
    return isBlockedIpAddress(host) ? null : parsed;
  }
  if (!host.includes(".")) return null;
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
  Eacute: "É",
  Egrave: "È",
  Ecirc: "Ê",
  Agrave: "À",
  Acirc: "Â",
  Ccedil: "Ç",
  Ocirc: "Ô",
  Ugrave: "Ù",
  Ucirc: "Û",
  Icirc: "Î",
  Iuml: "Ï",
  OElig: "Œ",
  Atilde: "Ã",
  Otilde: "Õ",
  Aacute: "Á",
  Iacute: "Í",
  Oacute: "Ó",
  Uacute: "Ú",
};

const CASE_INSENSITIVE_ENTITIES = new Set(["amp", "lt", "gt", "quot", "apos", "nbsp"]);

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
      if (Object.hasOwn(NAMED_ENTITIES, name)) return NAMED_ENTITIES[name];
      const lower = name.toLowerCase();
      if (CASE_INSENSITIVE_ENTITIES.has(lower) && Object.hasOwn(NAMED_ENTITIES, lower)) {
        return NAMED_ENTITIES[lower];
      }
      return full;
    });
}

const HEAD_SCAN_LIMIT = 65_536;
const META_KEY_ATTR_RE = /(?:^|\s)(?:property|name)\s*=\s*(?:"([^"]*)"|'([^']*)')/i;
const META_CONTENT_ATTR_RE = /(?:^|\s)content\s*=\s*(?:"([^"]*)"|'([^']*)')/i;
const HIDDEN_NON_PROSE_TAGS = new Set([
  "script",
  "style",
  "noscript",
  "svg",
  "template",
]);
const NON_CONTENT_TAGS = new Set([
  "script",
  "style",
  "noscript",
  "svg",
  "nav",
  "header",
  "footer",
  "aside",
  "form",
  "iframe",
  "template",
]);
const INLINE_STRIP_CONTENT_TAGS = new Set(["rt", "rp"]);
const RUBY_INLINE_IMPLICIT_STOP_RE = /<(?:\/ruby|rt|rp|rb|rtc)(?=[\s/>])/g;

function asciiLower(input: string): string {
  return input.replace(/[A-Z]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) + 32));
}

function isTagNameBoundary(ch: string | undefined): boolean {
  return ch === undefined || ch === ">" || ch === "/" || /\s/.test(ch);
}

const RUBY_WRAPPER_TAGS = new Set(["ruby", "rb", "rtc", "rt", "rp"]);

function stripTags(html: string): string {
  const lower = asciiLower(html);
  const parts: string[] = [];
  let pos = 0;
  let lastCopied = 0;
  let noMoreGt = false;
  while (pos < lower.length) {
    const lt = lower.indexOf("<", pos);
    if (lt < 0) break;
    const nextCh = lower[lt + 1];
    const isClosing = nextCh === "/";
    const nameStart = isClosing ? lt + 2 : lt + 1;
    const firstCode = lower.charCodeAt(nameStart);
    const isLetter = firstCode >= 97 && firstCode <= 122;
    const isMarkupDecl = !isClosing && (nextCh === "!" || nextCh === "?");
    if (!noMoreGt && (isLetter || isMarkupDecl)) {
      let nameEnd = nameStart;
      if (isLetter) {
        while (nameEnd < lower.length) {
          const code = lower.charCodeAt(nameEnd);
          if (
            (code >= 97 && code <= 122) ||
            (code >= 48 && code <= 57) ||
            code === 45 ||
            code === 58
          ) {
            nameEnd += 1;
          } else {
            break;
          }
        }
      }
      if (isMarkupDecl || isTagNameBoundary(lower[nameEnd])) {
        const end = findOpeningTagEnd(lower, isMarkupDecl ? lt + 2 : nameEnd);
        if (end < 0) {
          noMoreGt = true;
          pos = lt + 1;
          continue;
        }
        const tagName = isLetter ? lower.slice(nameStart, nameEnd) : "";
        const replacement = RUBY_WRAPPER_TAGS.has(tagName) ? "" : " ";
        parts.push(html.slice(lastCopied, lt), replacement);
        pos = end + 1;
        lastCopied = pos;
        continue;
      }
    }
    pos = lt + 1;
  }
  const stripped =
    lastCopied === 0 ? html : (parts.push(html.slice(lastCopied)), parts.join(""));
  return decodeHtmlEntities(stripped).replace(/\s+/g, " ").trim();
}

function extractMetaContent(html: string, key: string): string | null {
  const lowerAll = asciiLower(html);
  const headCloseIdx = lowerAll.indexOf("</head>");
  const scopeEnd = headCloseIdx >= 0 ? headCloseIdx : Math.min(html.length, HEAD_SCAN_LIMIT);
  const scope = html.slice(0, scopeEnd);
  const lowerScope = lowerAll.slice(0, scopeEnd);
  const targetKey = key.toLowerCase();

  let pos = 0;
  while (pos < lowerScope.length) {
    const start = lowerScope.indexOf("<meta", pos);
    if (start < 0) break;
    if (!isTagNameBoundary(lowerScope[start + 5])) {
      pos = start + 5;
      continue;
    }
    const end = findOpeningTagEnd(scope, start + 5);
    if (end < 0) break;
    const tag = scope.slice(start + 5, end);
    const keyMatch = META_KEY_ATTR_RE.exec(tag);
    const foundKey = (keyMatch?.[1] ?? keyMatch?.[2] ?? "").trim().toLowerCase();
    if (foundKey === targetKey) {
      const contentMatch = META_CONTENT_ATTR_RE.exec(tag);
      const val = contentMatch?.[1] ?? contentMatch?.[2];
      const trimmed = val ? decodeHtmlEntities(val).trim() : "";
      if (trimmed) return trimmed;
    }
    pos = end + 1;
  }
  return null;
}

function findOpeningTagEnd(str: string, start: number): number {
  let quote: string | null = null;
  let quoteStart = -1;
  let expectAttrVal = false;
  for (let i = start; i < str.length; i += 1) {
    const ch = str[i];
    if (quote) {
      if (ch === quote) {
        quote = null;
        quoteStart = -1;
      }
      continue;
    }
    if (expectAttrVal && (ch === '"' || ch === "'")) {
      quote = ch;
      quoteStart = i;
      expectAttrVal = false;
    } else if (ch === ">") {
      return i;
    } else if (ch === "=") {
      expectAttrVal = true;
    } else if (ch !== " " && ch !== "\t" && ch !== "\n" && ch !== "\r" && ch !== "\f") {
      expectAttrVal = false;
    }
  }
  if (quoteStart >= 0) {
    return str.indexOf(">", quoteStart + 1);
  }
  return -1;
}

function stripNonContentTags(
  html: string,
  blockTags: ReadonlySet<string> = NON_CONTENT_TAGS,
  stripRuby = true
): string {
  const lower = asciiLower(html);
  const missingCloseTags = new Set<string>();
  const parts: string[] = [];
  let pos = 0;
  let lastCopied = 0;
  let noMoreGt = false;

  while (pos < lower.length) {
    const lt = lower.indexOf("<", pos);
    if (lt < 0) break;
    if (lower.startsWith("<!--", lt)) {
      parts.push(html.slice(lastCopied, lt), " ");
      if (lower[lt + 4] === ">") {
        pos = lt + 5;
        lastCopied = pos;
        continue;
      }
      if (lower[lt + 4] === "-" && lower[lt + 5] === ">") {
        pos = lt + 6;
        lastCopied = pos;
        continue;
      }
      const commentEnd = lower.indexOf("-->", lt + 4);
      if (commentEnd < 0) {
        lastCopied = html.length;
        break;
      }
      pos = commentEnd + 3;
      lastCopied = pos;
      continue;
    }
    let nameEnd = lt + 1;
    while (nameEnd < lower.length && nameEnd - lt <= 12) {
      const code = lower.charCodeAt(nameEnd);
      if (code >= 97 && code <= 122) {
        nameEnd += 1;
      } else {
        break;
      }
    }
    const tagName = lower.slice(lt + 1, nameEnd);
    const isBlockStrip = blockTags.has(tagName);
    const isInlineStrip = stripRuby && !isBlockStrip && INLINE_STRIP_CONTENT_TAGS.has(tagName);
    if ((isBlockStrip || isInlineStrip) && isTagNameBoundary(lower[nameEnd])) {
      const openEnd = findOpeningTagEnd(lower, nameEnd);
      if (openEnd < 0) {
        break;
      }
      const replacement = isInlineStrip ? "" : " ";
      const isSelfClosing =
        lower[openEnd - 1] === "/" &&
        (openEnd - 1 === nameEnd || /[\s"']/.test(lower[openEnd - 2]));
      if (isSelfClosing) {
        parts.push(html.slice(lastCopied, lt), replacement);
        pos = openEnd + 1;
        lastCopied = pos;
        continue;
      }
      if (missingCloseTags.has(tagName)) {
        pos = openEnd + 1;
        continue;
      }
      const closeTag = `</${tagName}>`;
      const closeIdx = lower.indexOf(closeTag, openEnd + 1);
      if (isInlineStrip) {
        RUBY_INLINE_IMPLICIT_STOP_RE.lastIndex = openEnd + 1;
        const implicitMatch = RUBY_INLINE_IMPLICIT_STOP_RE.exec(lower);
        const implicitIdx = implicitMatch ? implicitMatch.index : -1;
        if (implicitIdx >= 0 && (closeIdx < 0 || implicitIdx < closeIdx)) {
          parts.push(html.slice(lastCopied, lt), "");
          pos = implicitIdx;
          lastCopied = pos;
          continue;
        }
      }
      if (closeIdx < 0) {
        missingCloseTags.add(tagName);
        pos = openEnd + 1;
      } else {
        parts.push(html.slice(lastCopied, lt), replacement);
        pos = closeIdx + closeTag.length;
        lastCopied = pos;
      }
    } else if (!noMoreGt) {
      const firstCode = lower.charCodeAt(lt + 1);
      if (firstCode >= 97 && firstCode <= 122) {
        let fullNameEnd = lt + 2;
        while (fullNameEnd < lower.length) {
          const code = lower.charCodeAt(fullNameEnd);
          if (
            (code >= 97 && code <= 122) ||
            (code >= 48 && code <= 57) ||
            code === 45 ||
            code === 58
          ) {
            fullNameEnd += 1;
          } else {
            break;
          }
        }
        if (isTagNameBoundary(lower[fullNameEnd])) {
          const openEnd = findOpeningTagEnd(lower, fullNameEnd);
          if (openEnd < 0) {
            noMoreGt = true;
            pos = lt + 1;
          } else {
            pos = openEnd + 1;
          }
          continue;
        }
      }
      pos = lt + 1;
    } else {
      pos = lt + 1;
    }
  }
  if (lastCopied === 0) return html;
  parts.push(html.slice(lastCopied));
  return parts.join("");
}

function extractFirstTagInnerHtml(html: string, tagName: string): string | null {
  const lower = asciiLower(html);
  const openToken = `<${tagName}`;
  const closeToken = `</${tagName}>`;
  let pos = 0;
  while (pos < lower.length) {
    const start = lower.indexOf(openToken, pos);
    if (start < 0) return null;
    if (!isTagNameBoundary(lower[start + openToken.length])) {
      pos = start + openToken.length;
      continue;
    }
    const openEnd = findOpeningTagEnd(html, start + openToken.length);
    if (openEnd < 0) return null;
    const closeIdx = lower.indexOf(closeToken, openEnd + 1);
    if (closeIdx < 0) return null;
    return html.slice(openEnd + 1, closeIdx);
  }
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
  const lower = asciiLower(fragment);
  let pos = 0;
  let totalChars = 0;

  while (pos < lower.length) {
    const start = lower.indexOf("<p", pos);
    if (start < 0) break;
    const after = lower[start + 2];
    if (after !== ">" && !(after !== undefined && /\s/.test(after))) {
      pos = start + 2;
      continue;
    }
    const openEnd = findOpeningTagEnd(fragment, start + 2);
    if (openEnd < 0) break;
    const closeIdx = lower.indexOf("</p>", openEnd + 1);
    if (closeIdx < 0) break;
    const rawInner = fragment.slice(openEnd + 1, closeIdx);
    pos = closeIdx + 4;

    const text = stripTags(rawInner);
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
    const bounded = text.length > MAX_TOTAL_CHARS ? text.slice(0, MAX_TOTAL_CHARS) : text;
    paragraphs.push(bounded);
    totalChars += bounded.length;
    if (paragraphs.length >= MAX_PARAGRAPHS || totalChars >= MAX_TOTAL_CHARS) break;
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

  const withoutHidden = stripNonContentTags(html, HIDDEN_NON_PROSE_TAGS, false);
  const ogTitle =
    extractMetaContent(withoutHidden, "og:title") ??
    extractMetaContent(withoutHidden, "twitter:title");
  const h1Inner = extractFirstTagInnerHtml(withoutHidden, "h1");
  const titleInner = extractFirstTagInnerHtml(withoutHidden, "title");

  const rawTitle =
    ogTitle ||
    (h1Inner !== null ? stripTags(stripNonContentTags(h1Inner, NON_CONTENT_TAGS, true)) : "") ||
    (titleInner !== null ? stripTags(titleInner) : "") ||
    sourceHost;
  const title = cleanArticleTitle(rawTitle);

  // Remove remaining non-content structural tags and ruby furigana in linear time
  const cleaned = stripNonContentTags(withoutHidden, NON_CONTENT_TAGS, true);

  const articleInner = extractFirstTagInnerHtml(cleaned, "article");
  const mainInner = extractFirstTagInnerHtml(cleaned, "main");

  let paragraphs = articleInner !== null ? collectParagraphsFromHtml(articleInner) : [];
  if (paragraphs.length < 2 && mainInner !== null) {
    const mainParagraphs = collectParagraphsFromHtml(mainInner);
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
