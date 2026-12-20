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

const IPV4_OCTET_RE = /^(?:0|[1-9]\d{0,2})$/;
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
  const rawHost = parsed.hostname.toLowerCase();
  if (!rawHost || rawHost.startsWith(".") || rawHost.includes("..")) return null;
  const host = rawHost.replace(/\.$/, "");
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

// Inline phrasing tags join their text without a gap, so Japanese sentences and French
// punctuation are not split by links or emphasis (e.g. 政府は<a>新型</a>の → 政府は新型の).
const INLINE_JOIN_TAGS = new Set([
  "a",
  "abbr",
  "b",
  "bdi",
  "bdo",
  "cite",
  "code",
  "data",
  "del",
  "dfn",
  "em",
  "font",
  "i",
  "ins",
  "kbd",
  "label",
  "mark",
  "q",
  "s",
  "small",
  "span",
  "strong",
  "sub",
  "sup",
  "time",
  "u",
  "var",
  "wbr",
]);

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
  euml: "ë",
  Euml: "Ë",
  auml: "ä",
  Auml: "Ä",
  ouml: "ö",
  Ouml: "Ö",
  uuml: "ü",
  Uuml: "Ü",
  ntilde: "ñ",
  Ntilde: "Ñ",
  yuml: "ÿ",
  aelig: "æ",
  AElig: "Æ",
  euro: "€",
  deg: "°",
  shy: "",
  copy: "©",
  reg: "®",
  trade: "™",
  thinsp: " ",
  ensp: " ",
  emsp: " ",
  ordm: "º",
  ordf: "ª",
  times: "×",
  frac12: "½",
  sup2: "²",
  sup3: "³",
  sup1: "¹",
  frac14: "¼",
  frac34: "¾",
  middot: "\u00b7",
  bull: "\u2022",
  pound: "£",
  yen: "¥",
  cent: "¢",
  sect: "§",
  para: "¶",
  plusmn: "±",
  minus: "\u2212",
  divide: "÷",
  percnt: "%",
  rarr: "→",
  larr: "←",
  lsaquo: "‹",
  rsaquo: "›",
  sbquo: "‚",
  bdquo: "„",
  prime: "′",
  iexcl: "¡",
  iquest: "¿",
  micro: "µ",
  szlig: "ß",
  igrave: "ì",
  ograve: "ò",
  Igrave: "Ì",
  Ograve: "Ò",
  Yuml: "Ÿ",
};

const CASE_INSENSITIVE_ENTITIES = new Set(["amp", "lt", "gt", "quot", "apos", "nbsp"]);
const ENTITY_TOKEN_RE = /\u0026(?:#x([0-9a-f]+)|#(\d+)|([a-z][a-z0-9]*))\x3b/gi;
const HTML_SPACE_CHAR_RE = /[\s\u00a0\u2002\u2003\u2009]/;
const MDASH_NO_SEP_BEFORE_RE = /[(\[{「『（【“‘、。！？]/;
const MDASH_SPACE_ONLY_BEFORE_RE = /[,:.\x3b!?«]/;
const MDASH_SUPPRESS_BEFORE_NEXT_RE = /[,、.!?:?\x3b)\]\}”’」』）】。！？]/;
const MDASH_OPEN_DELIM_BEFORE_QUOTE_RE = /[(\[{「『（【«“‘'’\-/\u2013、。！？,:\x3b]/;

function isOpeningDoubleQuotePrefix(ch: string): boolean {
  return !ch || HTML_SPACE_CHAR_RE.test(ch) || MDASH_OPEN_DELIM_BEFORE_QUOTE_RE.test(ch);
}

function createProseMdashAccumulator() {
  const parts: string[] = [];
  let skipLeadingSpaces = false;
  let hasPendingMdash = false;
  let pendingMdashPrevChar = "";
  let pendingMdashPrevBeforeChar = "";
  let straightDoubleQuoteOpen = false;

  const trimTrailingSpaces = (): { lastChar: string; prevChar: string } => {
    while (parts.length > 0) {
      const idx = parts.length - 1;
      const chunk = parts[idx];
      let end = chunk.length;
      while (end > 0 && HTML_SPACE_CHAR_RE.test(chunk[end - 1])) {
        end -= 1;
      }
      if (end > 0) {
        if (end < chunk.length) parts[idx] = chunk.slice(0, end);
        const cur = parts[idx];
        const lastChar = cur[cur.length - 1];
        const prevChar =
          cur.length >= 2
            ? cur[cur.length - 2]
            : idx > 0
              ? parts[idx - 1][parts[idx - 1].length - 1]
              : "";
        return { lastChar, prevChar };
      }
      parts.pop();
    }
    return { lastChar: "", prevChar: "" };
  };

  const pushText = (chunk: string) => {
    if (!chunk) return;
    let out = chunk;
    if (skipLeadingSpaces) {
      let start = 0;
      while (start < out.length && HTML_SPACE_CHAR_RE.test(out[start])) {
        start += 1;
      }
      if (start >= out.length) return;
      out = start > 0 ? out.slice(start) : out;
      skipLeadingSpaces = false;
    }
    if (hasPendingMdash) {
      const prev = pendingMdashPrevChar;
      const prevBefore = pendingMdashPrevBeforeChar;
      const next = out[0];
      hasPendingMdash = false;
      pendingMdashPrevChar = "";
      pendingMdashPrevBeforeChar = "";
      if (prev) {
        const nextIsClosingDoubleQuote = next === '"' && straightDoubleQuoteOpen;
        const prevIsOpeningDoubleQuote =
          prev === '"' &&
          straightDoubleQuoteOpen &&
          isOpeningDoubleQuotePrefix(prevBefore);
        if (next === "»") {
          if (prev !== "«") parts.push(" ");
        } else if (nextIsClosingDoubleQuote || MDASH_SUPPRESS_BEFORE_NEXT_RE.test(next)) {
          if (prev === next && (next === "," || next === "、")) {
            out = out.slice(1);
            if (!out) {
              if (prev === ",") {
                hasPendingMdash = true;
                pendingMdashPrevChar = ",";
                pendingMdashPrevBeforeChar = prevBefore;
                skipLeadingSpaces = true;
              }
              return;
            }
            if (
              prev === "," &&
              !HTML_SPACE_CHAR_RE.test(out[0]) &&
              !MDASH_SUPPRESS_BEFORE_NEXT_RE.test(out[0]) &&
              !(out[0] === '"' && straightDoubleQuoteOpen) &&
              out[0] !== "»"
            ) {
              parts.push(" ");
            }
          }
        } else if (prevIsOpeningDoubleQuote || MDASH_NO_SEP_BEFORE_RE.test(prev)) {
          // Keep tight attachment after opening delimiters and CJK punctuation
        } else if (MDASH_SPACE_ONLY_BEFORE_RE.test(prev)) {
          parts.push(" ");
        } else {
          parts.push(", ");
        }
      }
    }
    const lastPart = parts.length > 0 ? parts[parts.length - 1] : "";
    let prevChar = lastPart ? lastPart[lastPart.length - 1] : "";
    for (let i = 0; i < out.length; i += 1) {
      const ch = out[i];
      if (ch === '"') {
        if (straightDoubleQuoteOpen) {
          straightDoubleQuoteOpen = false;
        } else if (isOpeningDoubleQuotePrefix(prevChar)) {
          straightDoubleQuoteOpen = true;
        }
      }
      prevChar = ch;
    }
    parts.push(out);
  };

  const pushMdash = () => {
    if (!hasPendingMdash) {
      const trimmed = trimTrailingSpaces();
      pendingMdashPrevChar = trimmed.lastChar;
      pendingMdashPrevBeforeChar = trimmed.prevChar;
      hasPendingMdash = true;
    }
    skipLeadingSpaces = true;
  };

  return {
    pushText,
    pushMdash,
    result: () => parts.join(""),
  };
}

// HTML spec numeric character reference remap for 0x80-0x9F (windows-1252 code points).
const WINDOWS_1252_C1: Record<number, number> = {
  0x80: 0x20ac,
  0x82: 0x201a,
  0x83: 0x0192,
  0x84: 0x201e,
  0x85: 0x2026,
  0x86: 0x2020,
  0x87: 0x2021,
  0x88: 0x02c6,
  0x89: 0x2030,
  0x8a: 0x0160,
  0x8b: 0x2039,
  0x8c: 0x0152,
  0x8e: 0x017d,
  0x91: 0x2018,
  0x92: 0x2019,
  0x93: 0x201c,
  0x94: 0x201d,
  0x95: 0x2022,
  0x96: 0x2013,
  0x97: 0x2014,
  0x98: 0x02dc,
  0x99: 0x2122,
  0x9a: 0x0161,
  0x9b: 0x203a,
  0x9c: 0x0153,
  0x9e: 0x017e,
  0x9f: 0x0178,
};

/**
 * Decode a numeric character reference code point following the HTML parsing spec:
 * 0x80-0x9F remap through windows-1252, and NUL, surrogates, or out-of-range codes
 * become U+FFFD instead of invisible control characters.
 */
export function decodeNumericCharRef(code: number): string {
  if (!Number.isFinite(code) || !Number.isInteger(code)) return "\uFFFD";
  if (code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) return "\uFFFD";
  if (code >= 0x80 && code <= 0x9f) {
    return Object.hasOwn(WINDOWS_1252_C1, code)
      ? String.fromCodePoint(WINDOWS_1252_C1[code])
      : String.fromCodePoint(code);
  }
  return String.fromCodePoint(code);
}

function replaceProseEmDashes(input: string): string {
  if (!input.includes("\u2014")) return input;
  const acc = createProseMdashAccumulator();
  let lastIdx = 0;
  while (lastIdx < input.length) {
    const idx = input.indexOf("\u2014", lastIdx);
    if (idx < 0) {
      acc.pushText(input.slice(lastIdx));
      break;
    }
    if (idx > lastIdx) {
      acc.pushText(input.slice(lastIdx, idx));
    }
    acc.pushMdash();
    lastIdx = idx + 1;
  }
  return acc.result();
}

export function decodeHtmlEntities(
  input: string,
  options?: { preserveMdash?: boolean }
): string {
  if (!input.includes("\u0026")) return input;
  const preserveMdash = Boolean(options?.preserveMdash);
  const acc = createProseMdashAccumulator();
  let lastIdx = 0;

  ENTITY_TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = ENTITY_TOKEN_RE.exec(input)) !== null) {
    if (match.index > lastIdx) {
      acc.pushText(input.slice(lastIdx, match.index));
    }
    lastIdx = match.index + match[0].length;

    const hex = match[1];
    const dec = match[2];
    const name = match[3];
    if (name && name.toLowerCase() === "mdash") {
      if (preserveMdash) {
        acc.pushText("\u2014");
      } else {
        acc.pushMdash();
      }
      continue;
    }

    let decoded: string;
    if (hex !== undefined || dec !== undefined) {
      const code =
        hex !== undefined ? Number.parseInt(hex, 16) : Number.parseInt(dec as string, 10);
      decoded = decodeNumericCharRef(code);
      if (decoded === "\u2014") {
        if (preserveMdash) acc.pushText("\u2014");
        else acc.pushMdash();
        continue;
      }
    } else if (name !== undefined) {
      if (Object.hasOwn(NAMED_ENTITIES, name)) {
        decoded = NAMED_ENTITIES[name];
      } else {
        const lower = name.toLowerCase();
        decoded =
          CASE_INSENSITIVE_ENTITIES.has(lower) && Object.hasOwn(NAMED_ENTITIES, lower)
            ? NAMED_ENTITIES[lower]
            : match[0];
      }
    } else {
      decoded = match[0];
    }
    acc.pushText(decoded);
  }

  if (lastIdx < input.length) {
    acc.pushText(input.slice(lastIdx));
  }
  return acc.result();
}

const HEAD_SCAN_LIMIT = 65_536;
const HIDDEN_NON_PROSE_TAGS = new Set([
  "script",
  "style",
  "noscript",
  "svg",
  "iframe",
  "textarea",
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
  "textarea",
  "template",
]);
const NON_CONTENT_TAGS_KEEP_FORM = new Set([...NON_CONTENT_TAGS].filter((tag) => tag !== "form"));
const INLINE_STRIP_CONTENT_TAGS = new Set(["rt", "rp"]);
const RAW_TEXT_STRIP_TAGS = new Set(["script", "style", "noscript", "iframe", "textarea"]);
const RUBY_INLINE_STOP_RE = /<!--|<(?:\/(?:ruby|rt|rp)|rt|rp|rb|rtc)(?=[\s/>])/g;

function asciiLower(input: string): string {
  return input.replace(/[A-Z]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) + 32));
}

function isTagNameBoundary(ch: string | undefined): boolean {
  return ch === undefined || ch === ">" || ch === "/" || /\s/.test(ch);
}

function findClosingTag(
  lower: string,
  tagName: string,
  from: number
): { start: number; end: number } | null {
  const needle = `</${tagName}`;
  let search = from;
  while (search < lower.length) {
    const idx = lower.indexOf(needle, search);
    if (idx < 0) return null;
    const afterName = idx + needle.length;
    const boundary = lower[afterName];
    if (boundary === ">" || (boundary !== undefined && /\s/.test(boundary))) {
      const gt = lower.indexOf(">", afterName);
      return gt < 0 ? null : { start: idx, end: gt + 1 };
    }
    search = afterName;
  }
  return null;
}

function readTagNameEnd(lower: string, nameStart: number): number {
  let nameEnd = nameStart;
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
  return nameEnd;
}

function skipHtmlCommentEnd(lower: string, lt: number): number {
  if (lower[lt + 4] === ">") return lt + 5;
  if (lower[lt + 4] === "-" && lower[lt + 5] === ">") return lt + 6;
  const commentEnd = lower.indexOf("-->", lt + 4);
  return commentEnd < 0 ? lower.length : commentEnd + 3;
}

function parseHtmlTagAttributes(tagInner: string): Map<string, string> {
  const attrs = new Map<string, string>();
  const len = tagInner.length;
  let i = 0;
  while (i < len) {
    while (i < len && (/\s/.test(tagInner[i]) || tagInner[i] === "/")) {
      i += 1;
    }
    if (i >= len) break;
    const nameStart = i;
    while (
      i < len &&
      !/\s/.test(tagInner[i]) &&
      tagInner[i] !== "=" &&
      tagInner[i] !== "/" &&
      tagInner[i] !== ">"
    ) {
      i += 1;
    }
    if (i === nameStart) {
      i += 1;
      continue;
    }
    const attrName = asciiLower(tagInner.slice(nameStart, i));
    while (i < len && /\s/.test(tagInner[i])) {
      i += 1;
    }
    let val = "";
    if (tagInner[i] === "=") {
      i += 1;
      while (i < len && /\s/.test(tagInner[i])) {
        i += 1;
      }
      if (i < len && (tagInner[i] === '"' || tagInner[i] === "'")) {
        const quote = tagInner[i];
        i += 1;
        const valStart = i;
        while (i < len && tagInner[i] !== quote) {
          i += 1;
        }
        val = tagInner.slice(valStart, i);
        if (i < len && tagInner[i] === quote) {
          i += 1;
        }
      } else {
        const valStart = i;
        while (i < len && !/\s/.test(tagInner[i]) && tagInner[i] !== ">") {
          i += 1;
        }
        val = tagInner.slice(valStart, i);
        if (i === len && val.endsWith("/")) {
          val = val.slice(0, -1);
        }
      }
    }
    if (!attrs.has(attrName)) {
      attrs.set(attrName, val);
    }
  }
  return attrs;
}

const RUBY_WRAPPER_TAGS = new Set(["ruby", "rb", "rtc", "rt", "rp"]);

function stripTags(html: string, preserveMdash = false): string {
  const lower = asciiLower(html);
  const parts: string[] = [];
  let pos = 0;
  let lastCopied = 0;
  let noMoreGt = false;
  while (pos < lower.length) {
    const lt = lower.indexOf("<", pos);
    if (lt < 0) break;
    if (lower.startsWith("<!--", lt)) {
      parts.push(html.slice(lastCopied, lt));
      pos = skipHtmlCommentEnd(lower, lt);
      lastCopied = pos;
      continue;
    }
    const nextCh = lower[lt + 1];
    const isClosing = nextCh === "/";
    const nameStart = isClosing ? lt + 2 : lt + 1;
    const firstCode = lower.charCodeAt(nameStart);
    const isLetter = firstCode >= 97 && firstCode <= 122;
    const isMarkupDecl = !isClosing && (nextCh === "!" || nextCh === "?");
    if (!noMoreGt && (isLetter || isMarkupDecl)) {
      const nameEnd = isLetter ? readTagNameEnd(lower, nameStart) : nameStart;
      if (isMarkupDecl || isTagNameBoundary(lower[nameEnd])) {
        const end = findOpeningTagEnd(lower, isMarkupDecl ? lt + 2 : nameEnd);
        if (end < 0) {
          noMoreGt = true;
          pos = lt + 1;
          continue;
        }
        const tagName = isLetter ? lower.slice(nameStart, nameEnd) : "";
        const replacement =
          RUBY_WRAPPER_TAGS.has(tagName) || INLINE_JOIN_TAGS.has(tagName) ? "" : " ";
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
  return decodeHtmlEntities(stripped, { preserveMdash }).replace(/\s+/g, " ").trim();
}

function extractMetaContent(html: string, key: string, preserveMdash = false): string | null {
  const lower = asciiLower(html);
  const hasHeadClose = lower.includes("</head");
  const scanLimit = hasHeadClose ? lower.length : Math.min(lower.length, HEAD_SCAN_LIMIT);
  const targetKey = key.toLowerCase();

  let pos = 0;
  let noMoreGt = false;
  while (pos < scanLimit) {
    const lt = lower.indexOf("<", pos);
    if (lt < 0 || lt >= scanLimit) break;
    if (lower.startsWith("<!--", lt)) {
      pos = skipHtmlCommentEnd(lower, lt);
      continue;
    }
    const nextCh = lower[lt + 1];
    if (nextCh === "/") {
      const closeNameStart = lt + 2;
      const firstCode = lower.charCodeAt(closeNameStart);
      if (firstCode >= 97 && firstCode <= 122) {
        const closeNameEnd = readTagNameEnd(lower, closeNameStart);
        if (isTagNameBoundary(lower[closeNameEnd])) {
          const closeName = lower.slice(closeNameStart, closeNameEnd);
          if (closeName === "head") break;
        }
      }
      const closeGt = lower.indexOf(">", lt + 2);
      if (closeGt < 0) break;
      pos = closeGt + 1;
      continue;
    }
    if (nextCh === "!" || nextCh === "?") {
      if (noMoreGt) {
        pos = lt + 1;
        continue;
      }
      const end = findOpeningTagEnd(lower, lt + 2);
      if (end < 0) {
        noMoreGt = true;
        pos = lt + 1;
      } else {
        pos = end + 1;
      }
      continue;
    }
    const firstCode = lower.charCodeAt(lt + 1);
    if (firstCode >= 97 && firstCode <= 122) {
      const nameEnd = readTagNameEnd(lower, lt + 1);
      if (isTagNameBoundary(lower[nameEnd])) {
        if (noMoreGt) {
          pos = lt + 1;
          continue;
        }
        const openEnd = findOpeningTagEnd(html, nameEnd);
        if (openEnd < 0) {
          noMoreGt = true;
          pos = lt + 1;
          continue;
        }
        const tagName = lower.slice(lt + 1, nameEnd);
        const isSelfClosing =
          lower[openEnd - 1] === "/" &&
          (openEnd - 1 === nameEnd || /[\s"']/.test(lower[openEnd - 2]));
        if (tagName === "title" && !isSelfClosing) {
          const closeTitle = findClosingTag(lower, "title", openEnd + 1);
          if (!closeTitle) break;
          pos = closeTitle.end;
          continue;
        }
        if (tagName === "meta") {
          const attrs = parseHtmlTagAttributes(html.slice(nameEnd, openEnd));
          const propKey = (attrs.get("property") ?? "").trim().toLowerCase();
          const nameKey = (attrs.get("name") ?? "").trim().toLowerCase();
          if (propKey === targetKey || nameKey === targetKey) {
            const val = attrs.get("content");
            const trimmed = val ? decodeHtmlEntities(val, { preserveMdash }).trim() : "";
            if (trimmed) return trimmed;
          }
        }
        pos = openEnd + 1;
        continue;
      }
    }
    pos = lt + 1;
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
  // Once a closing tag is known to be absent after some position, it is absent for every
  // later position too, so remember misses to keep scanning linear on hostile markup.
  const missingRawCloseTags = new Set<string>();
  let titleCloseMissing = false;
  const unclosedNestedTags = new Set<string>();
  const parts: string[] = [];
  let pos = 0;
  let lastCopied = 0;
  let noMoreGt = false;
  let noMoreRubyInlineStop = false;

  while (pos < lower.length) {
    const lt = lower.indexOf("<", pos);
    if (lt < 0) break;
    if (lower.startsWith("<!--", lt)) {
      pos = skipHtmlCommentEnd(lower, lt);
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
      if (isInlineStrip) {
        if (noMoreRubyInlineStop) {
          pos = openEnd + 1;
          continue;
        }
        RUBY_INLINE_STOP_RE.lastIndex = openEnd + 1;
        let stopMatch = RUBY_INLINE_STOP_RE.exec(lower);
        while (stopMatch && stopMatch[0] === "<!--") {
          RUBY_INLINE_STOP_RE.lastIndex = skipHtmlCommentEnd(lower, stopMatch.index);
          stopMatch = RUBY_INLINE_STOP_RE.exec(lower);
        }
        if (!stopMatch) {
          noMoreRubyInlineStop = true;
          pos = openEnd + 1;
          continue;
        }
        const matchedToken = stopMatch[0];
        if (matchedToken === `</${tagName}`) {
          const closeGt = lower.indexOf(">", stopMatch.index + matchedToken.length);
          if (closeGt < 0) {
            noMoreRubyInlineStop = true;
            pos = openEnd + 1;
            continue;
          }
          parts.push(html.slice(lastCopied, lt), "");
          pos = closeGt + 1;
          lastCopied = pos;
        } else {
          parts.push(html.slice(lastCopied, lt), "");
          pos = stopMatch.index;
          lastCopied = pos;
        }
        continue;
      }
      if (missingCloseTags.has(tagName)) {
        pos = openEnd + 1;
        continue;
      }
      if (RAW_TEXT_STRIP_TAGS.has(tagName) || unclosedNestedTags.has(tagName)) {
        const closeTag = findClosingTag(lower, tagName, openEnd + 1);
        if (!closeTag) {
          missingCloseTags.add(tagName);
          pos = openEnd + 1;
        } else {
          parts.push(html.slice(lastCopied, lt), replacement);
          pos = closeTag.end;
          lastCopied = pos;
        }
        continue;
      }
      // Track nesting depth for structural non-content tags (aside, nav, header, footer, form, svg, template)
      let innerPos = openEnd + 1;
      let innerNoMoreGt = false;
      let depth = 1;
      let firstCloseEnd = -1;
      let matchedCloseEnd = -1;
      while (innerPos < lower.length) {
        const innerLt = lower.indexOf("<", innerPos);
        if (innerLt < 0) break;
        if (lower.startsWith("<!--", innerLt)) {
          innerPos = skipHtmlCommentEnd(lower, innerLt);
          continue;
        }
        const innerNext = lower[innerLt + 1];
        if (innerNext === "/") {
          const closeNameStart = innerLt + 2;
          const closeFirst = lower.charCodeAt(closeNameStart);
          const closeGt = lower.indexOf(">", innerLt + 2);
          if (closeFirst >= 97 && closeFirst <= 122) {
            const closeNameEnd = readTagNameEnd(lower, closeNameStart);
            if (
              isTagNameBoundary(lower[closeNameEnd]) &&
              lower.slice(closeNameStart, closeNameEnd) === tagName
            ) {
              const closeEnd = closeGt >= 0 ? closeGt + 1 : lower.length;
              if (firstCloseEnd < 0) firstCloseEnd = closeEnd;
              depth -= 1;
              if (depth === 0) {
                matchedCloseEnd = closeEnd;
                break;
              }
            }
          }
          if (closeGt < 0) break;
          innerPos = closeGt + 1;
          continue;
        }
        if (innerNext === "!" || innerNext === "?") {
          if (innerNoMoreGt) {
            innerPos = innerLt + 1;
            continue;
          }
          const end = findOpeningTagEnd(lower, innerLt + 2);
          if (end < 0) {
            innerNoMoreGt = true;
            innerPos = innerLt + 1;
          } else {
            innerPos = end + 1;
          }
          continue;
        }
        const innerFirst = lower.charCodeAt(innerLt + 1);
        if (innerFirst >= 97 && innerFirst <= 122) {
          const innerNameEnd = readTagNameEnd(lower, innerLt + 1);
          if (isTagNameBoundary(lower[innerNameEnd])) {
            if (innerNoMoreGt) {
              innerPos = innerLt + 1;
              continue;
            }
            const innerOpenEnd = findOpeningTagEnd(lower, innerNameEnd);
            if (innerOpenEnd < 0) {
              innerNoMoreGt = true;
              innerPos = innerLt + 1;
              continue;
            }
            const innerTag = lower.slice(innerLt + 1, innerNameEnd);
            const innerSelfClosing =
              lower[innerOpenEnd - 1] === "/" &&
              (innerOpenEnd - 1 === innerNameEnd || /[\s"']/.test(lower[innerOpenEnd - 2]));
            if (innerTag === tagName && !innerSelfClosing) {
              depth += 1;
            } else if (
              RAW_TEXT_STRIP_TAGS.has(innerTag) &&
              !innerSelfClosing &&
              !missingRawCloseTags.has(innerTag)
            ) {
              const rawClose = findClosingTag(lower, innerTag, innerOpenEnd + 1);
              if (rawClose) {
                innerPos = rawClose.end;
                continue;
              }
              missingRawCloseTags.add(innerTag);
            }
            innerPos = innerOpenEnd + 1;
            continue;
          }
        }
        innerPos = innerLt + 1;
      }
      if (matchedCloseEnd >= 0) {
        parts.push(html.slice(lastCopied, lt), replacement);
        pos = matchedCloseEnd;
        lastCopied = pos;
      } else if (firstCloseEnd >= 0) {
        unclosedNestedTags.add(tagName);
        parts.push(html.slice(lastCopied, lt), replacement);
        pos = firstCloseEnd;
        lastCopied = pos;
      } else {
        missingCloseTags.add(tagName);
        pos = openEnd + 1;
      }
    } else if (!noMoreGt) {
      const firstCode = lower.charCodeAt(lt + 1);
      if (firstCode >= 97 && firstCode <= 122) {
        const fullNameEnd = readTagNameEnd(lower, lt + 1);
        if (isTagNameBoundary(lower[fullNameEnd])) {
          const openEnd = findOpeningTagEnd(lower, fullNameEnd);
          if (openEnd < 0) {
            noMoreGt = true;
            pos = lt + 1;
          } else {
            const foundTag = lower.slice(lt + 1, fullNameEnd);
            const isSelfClosing =
              lower[openEnd - 1] === "/" &&
              (openEnd - 1 === fullNameEnd || /[\s"']/.test(lower[openEnd - 2]));
            if (foundTag === "title" && !isSelfClosing && !titleCloseMissing) {
              const closeTitle = findClosingTag(lower, "title", openEnd + 1);
              if (!closeTitle) titleCloseMissing = true;
              pos = closeTitle ? closeTitle.end : openEnd + 1;
            } else {
              pos = openEnd + 1;
            }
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
  let pos = 0;
  let noMoreGt = false;
  while (pos < lower.length) {
    const lt = lower.indexOf("<", pos);
    if (lt < 0) return null;
    if (lower.startsWith("<!--", lt)) {
      pos = skipHtmlCommentEnd(lower, lt);
      continue;
    }
    const nextCh = lower[lt + 1];
    if (nextCh === "/") {
      const closeGt = lower.indexOf(">", lt + 2);
      if (closeGt < 0) return null;
      pos = closeGt + 1;
      continue;
    }
    if (nextCh === "!" || nextCh === "?") {
      if (noMoreGt) {
        pos = lt + 1;
        continue;
      }
      const end = findOpeningTagEnd(lower, lt + 2);
      if (end < 0) {
        noMoreGt = true;
        pos = lt + 1;
      } else {
        pos = end + 1;
      }
      continue;
    }
    const firstCode = lower.charCodeAt(lt + 1);
    if (firstCode >= 97 && firstCode <= 122) {
      const nameEnd = readTagNameEnd(lower, lt + 1);
      if (isTagNameBoundary(lower[nameEnd])) {
        if (noMoreGt) {
          pos = lt + 1;
          continue;
        }
        const openEnd = findOpeningTagEnd(html, nameEnd);
        if (openEnd < 0) {
          noMoreGt = true;
          pos = lt + 1;
          continue;
        }
        const foundTag = lower.slice(lt + 1, nameEnd);
        const isSelfClosing =
          lower[openEnd - 1] === "/" &&
          (openEnd - 1 === nameEnd || /[\s"']/.test(lower[openEnd - 2]));
        if (foundTag !== tagName) {
          if (foundTag === "title" && !isSelfClosing) {
            const titleClose = findClosingTag(lower, "title", openEnd + 1);
            pos = titleClose ? titleClose.end : lower.length;
            continue;
          }
          pos = openEnd + 1;
          continue;
        }
        if (isSelfClosing) {
          pos = openEnd + 1;
          continue;
        }
        if (tagName === "title") {
          let closeSearch = openEnd + 1;
          while (closeSearch < lower.length) {
            const closeLt = lower.indexOf("</title", closeSearch);
            if (closeLt < 0) return null;
            if (isTagNameBoundary(lower[closeLt + 7])) {
              return html.slice(openEnd + 1, closeLt);
            }
            closeSearch = closeLt + 7;
          }
          return null;
        }
        let innerPos = openEnd + 1;
        let innerNoMoreGt = false;
        let depth = 1;
        let firstCloseLt = -1;
        while (innerPos < lower.length) {
          const innerLt = lower.indexOf("<", innerPos);
          if (innerLt < 0) break;
          if (lower.startsWith("<!--", innerLt)) {
            innerPos = skipHtmlCommentEnd(lower, innerLt);
            continue;
          }
          const innerNext = lower[innerLt + 1];
          if (innerNext === "/") {
            const closeNameStart = innerLt + 2;
            const closeFirst = lower.charCodeAt(closeNameStart);
            if (closeFirst >= 97 && closeFirst <= 122) {
              const closeNameEnd = readTagNameEnd(lower, closeNameStart);
              if (
                isTagNameBoundary(lower[closeNameEnd]) &&
                lower.slice(closeNameStart, closeNameEnd) === tagName
              ) {
                if (firstCloseLt < 0) firstCloseLt = innerLt;
                depth -= 1;
                if (depth === 0) {
                  return html.slice(openEnd + 1, innerLt);
                }
              }
            }
            const closeGt = lower.indexOf(">", innerLt + 2);
            if (closeGt < 0) break;
            innerPos = closeGt + 1;
            continue;
          }
          if (innerNext === "!" || innerNext === "?") {
            if (innerNoMoreGt) {
              innerPos = innerLt + 1;
              continue;
            }
            const end = findOpeningTagEnd(lower, innerLt + 2);
            if (end < 0) {
              innerNoMoreGt = true;
              innerPos = innerLt + 1;
            } else {
              innerPos = end + 1;
            }
            continue;
          }
          const innerFirst = lower.charCodeAt(innerLt + 1);
          if (innerFirst >= 97 && innerFirst <= 122) {
            const innerNameEnd = readTagNameEnd(lower, innerLt + 1);
            if (isTagNameBoundary(lower[innerNameEnd])) {
              if (innerNoMoreGt) {
                innerPos = innerLt + 1;
                continue;
              }
              const innerOpenEnd = findOpeningTagEnd(html, innerNameEnd);
              if (innerOpenEnd < 0) {
                innerNoMoreGt = true;
                innerPos = innerLt + 1;
                continue;
              }
              const innerTag = lower.slice(innerLt + 1, innerNameEnd);
              const innerSelfClosing =
                lower[innerOpenEnd - 1] === "/" &&
                (innerOpenEnd - 1 === innerNameEnd || /[\s"']/.test(lower[innerOpenEnd - 2]));
              if (innerTag === tagName && !innerSelfClosing) {
                depth += 1;
              }
              innerPos = innerOpenEnd + 1;
              continue;
            }
          }
          innerPos = innerLt + 1;
        }
        return firstCloseLt >= 0 ? html.slice(openEnd + 1, firstCloseLt) : null;
      }
    }
    pos = lt + 1;
  }
  return null;
}

const SECOND_LEVEL_CCTLD_PARTS = new Set([
  "co",
  "or",
  "ne",
  "ac",
  "go",
  "com",
  "org",
  "net",
  "gov",
  "edu",
]);
const GENERIC_SUBDOMAIN_RE = /^(?:www\d*|m|mobile|amp|news|blog|blogs|en|fr|ja|jp|pt|de|es)$/;
const TITLE_CJK_OR_KANA_RE = /[\u3040-\u30ff\u3400-\u9fff]/;

function normalizeSiteToken(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function cleanArticleTitle(raw: string, sourceHost = ""): string {
  const cleaned = raw.replace(/\s+/g, " ").trim();
  // Only strip a trailing site-name segment (" | Le Monde", " - lemonde.fr"), never real
  // headline text after a dash ("Réforme des retraites – ce qui change au 1er septembre").
  // Greedy prefix so only the last segment is treated as the site-name tail.
  const match = /^(.{12,})\s+([|\-\u2013\u2014])\s+([^|\u2013\u2014]{1,40})$/.exec(cleaned);
  if (!match) return cleaned;
  const [, prefix, separator, tail] = match;
  if (separator === "|") return prefix.trim();

  const tailToken = normalizeSiteToken(tail);
  if (!tailToken) return cleaned;

  // Strip the rightmost TLD (and common second-level part before a 2-letter ccTLD) so
  // TLDs like .info/.news and generic subdomains like www3/news never truncate headlines.
  const rawParts = sourceHost
    .toLowerCase()
    .split(".")
    .map((part) => part.trim())
    .filter(Boolean);
  const suffixParts: string[] = [];
  const tld = rawParts.length >= 2 ? rawParts.pop()! : "";
  if (tld) suffixParts.push(tld);
  if (
    tld.length === 2 &&
    rawParts.length >= 2 &&
    SECOND_LEVEL_CCTLD_PARTS.has(rawParts[rawParts.length - 1])
  ) {
    suffixParts.unshift(rawParts.pop()!);
  }
  const registrableLabel = normalizeSiteToken(rawParts[rawParts.length - 1] ?? "");
  const tldToken = normalizeSiteToken(suffixParts.join(""));
  const significantLabels = rawParts
    .filter((part, idx) => idx === rawParts.length - 1 || !GENERIC_SUBDOMAIN_RE.test(part))
    .map(normalizeSiteToken)
    .filter((label) => label.length >= 3);

  const hasCjk = TITLE_CJK_OR_KANA_RE.test(tail);
  const matchesSignificant =
    tailToken.length >= 3 &&
    significantLabels.some((label) =>
      hasCjk ? tailToken.includes(label) : label.includes(tailToken) || tailToken.includes(label)
    );
  const matchesShortDomain =
    !hasCjk &&
    registrableLabel.length >= 1 &&
    registrableLabel.length <= 2 &&
    (tailToken === registrableLabel ||
      (tldToken.length > 0 && tailToken === `${registrableLabel}${tldToken}`));

  return matchesSignificant || matchesShortDomain ? prefix.trim() : cleaned;
}

export function detectArticleLanguage(text: string): ExtractedArticleLanguage {
  const sample = text.slice(0, 3_000);
  const jpChars = (sample.match(/[\u3040-\u309f\u30a0-\u30ff]/g) ?? []).length;
  const cjkChars = (sample.match(/[\u4e00-\u9fff]/g) ?? []).length;
  if (jpChars >= 6 || (jpChars >= 2 && jpChars + cjkChars >= 12)) {
    return "JP";
  }

  const lower = sample.normalize("NFC").toLowerCase();
  // Strip French elision prefixes (c'est, qu'il, l'homme) so the stem hits the stopword lists
  const words = (lower.match(/[a-zà-ÿœç'’-]+/g) ?? []).map((w) =>
    w.replace(/^(?:l|d|qu|c|n|j|s|m|t)['’](?=\p{L})/u, "")
  );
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
    "et",
    "pas",
    "ne",
    "le",
    "du",
    "au",
    "je",
    "il",
    "elle",
  ]);
  // "que" and "mais" are as common in French, so "que" stays neutral
  const ptStop = new Set([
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
    "você",
    "voce",
    "ele",
    "ela",
    "eu",
    "um",
    "ao",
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
  if (
    /[èëîïùûœ]/.test(lower) ||
    /(?:^|[^\p{L}\p{M}\p{N}'’])(?:l|d|qu|c|n|j)['’][aeiouyhàâæéèêëîïôœùûüÿ]/u.test(lower)
  ) {
    frScore += 3;
  }

  const maxScore = Math.max(enScore, frScore, ptScore);
  if (maxScore < 2) return "OTHER";
  if (frScore === maxScore && frScore > enScore && frScore >= ptScore) return "FR";
  if (ptScore === maxScore && ptScore > enScore && ptScore > frScore) return "PT";
  if (enScore === maxScore) return "EN";
  return "OTHER";
}

const P_IMPLICIT_CLOSE_OPEN_TAGS = new Set([
  "address",
  "article",
  "aside",
  "blockquote",
  "details",
  "dialog",
  "div",
  "dl",
  "fieldset",
  "figcaption",
  "figure",
  "footer",
  "form",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "hgroup",
  "hr",
  "main",
  "menu",
  "nav",
  "ol",
  "p",
  "pre",
  "search",
  "section",
  "table",
  "ul",
]);

const P_IMPLICIT_CLOSE_END_TAGS = new Set([
  "article",
  "aside",
  "blockquote",
  "body",
  "dd",
  "details",
  "div",
  "dt",
  "figcaption",
  "figure",
  "footer",
  "header",
  "html",
  "li",
  "main",
  "section",
  "td",
  "th",
]);

function collectParagraphsFromHtml(fragment: string): string[] {
  const paragraphs: string[] = [];
  const seen = new Set<string>();
  const lower = asciiLower(fragment);
  let pos = 0;
  let totalChars = 0;
  let noMoreGt = false;

  while (pos < lower.length) {
    const lt = lower.indexOf("<", pos);
    if (lt < 0) break;
    if (lower.startsWith("<!--", lt)) {
      pos = skipHtmlCommentEnd(lower, lt);
      continue;
    }
    const nextCh = lower[lt + 1];
    if (nextCh === "/") {
      const closeGt = lower.indexOf(">", lt + 2);
      if (closeGt < 0) break;
      pos = closeGt + 1;
      continue;
    }
    if (nextCh === "!" || nextCh === "?") {
      if (noMoreGt) {
        pos = lt + 1;
        continue;
      }
      const end = findOpeningTagEnd(lower, lt + 2);
      if (end < 0) {
        noMoreGt = true;
        pos = lt + 1;
      } else {
        pos = end + 1;
      }
      continue;
    }
    const firstCode = lower.charCodeAt(lt + 1);
    if (firstCode < 97 || firstCode > 122) {
      pos = lt + 1;
      continue;
    }
    const nameEnd = readTagNameEnd(lower, lt + 1);
    if (!isTagNameBoundary(lower[nameEnd])) {
      pos = lt + 1;
      continue;
    }
    if (noMoreGt) {
      pos = lt + 1;
      continue;
    }
    const openEnd = findOpeningTagEnd(fragment, nameEnd);
    if (openEnd < 0) {
      noMoreGt = true;
      pos = lt + 1;
      continue;
    }
    const tagName = lower.slice(lt + 1, nameEnd);
    const isSelfClosing =
      lower[openEnd - 1] === "/" &&
      (openEnd - 1 === nameEnd || /[\s"']/.test(lower[openEnd - 2]));
    if (tagName !== "p") {
      if (tagName === "title" && !isSelfClosing) {
        const titleClose = findClosingTag(lower, "title", openEnd + 1);
        pos = titleClose ? titleClose.end : lower.length;
        continue;
      }
      pos = openEnd + 1;
      continue;
    }
    if (isSelfClosing) {
      pos = openEnd + 1;
      continue;
    }

    let innerPos = openEnd + 1;
    let innerNoMoreGt = false;
    let closeLt = -1;
    let nextPosAfterP = -1;
    while (innerPos < lower.length) {
      const innerLt = lower.indexOf("<", innerPos);
      if (innerLt < 0) break;
      if (lower.startsWith("<!--", innerLt)) {
        innerPos = skipHtmlCommentEnd(lower, innerLt);
        continue;
      }
      const innerNext = lower[innerLt + 1];
      if (innerNext === "/") {
        const closeNameStart = innerLt + 2;
        const closeFirst = lower.charCodeAt(closeNameStart);
        const closeGt = lower.indexOf(">", innerLt + 2);
        if (closeFirst >= 97 && closeFirst <= 122) {
          const closeNameEnd = readTagNameEnd(lower, closeNameStart);
          if (isTagNameBoundary(lower[closeNameEnd])) {
            const closeName = lower.slice(closeNameStart, closeNameEnd);
            if (closeName === "p" || P_IMPLICIT_CLOSE_END_TAGS.has(closeName)) {
              closeLt = innerLt;
              nextPosAfterP = closeGt >= 0 ? closeGt + 1 : lower.length;
              break;
            }
          }
        }
        if (closeGt < 0) break;
        innerPos = closeGt + 1;
        continue;
      }
      if (innerNext === "!" || innerNext === "?") {
        if (innerNoMoreGt) {
          innerPos = innerLt + 1;
          continue;
        }
        const end = findOpeningTagEnd(lower, innerLt + 2);
        if (end < 0) {
          innerNoMoreGt = true;
          innerPos = innerLt + 1;
        } else {
          innerPos = end + 1;
        }
        continue;
      }
      const innerFirst = lower.charCodeAt(innerLt + 1);
      if (innerFirst >= 97 && innerFirst <= 122) {
        const innerNameEnd = readTagNameEnd(lower, innerLt + 1);
        if (isTagNameBoundary(lower[innerNameEnd])) {
          const innerTag = lower.slice(innerLt + 1, innerNameEnd);
          if (P_IMPLICIT_CLOSE_OPEN_TAGS.has(innerTag)) {
            closeLt = innerLt;
            nextPosAfterP = innerLt;
            break;
          }
          if (innerNoMoreGt) {
            innerPos = innerLt + 1;
            continue;
          }
          const innerOpenEnd = findOpeningTagEnd(fragment, innerNameEnd);
          if (innerOpenEnd < 0) {
            innerNoMoreGt = true;
            innerPos = innerLt + 1;
          } else {
            innerPos = innerOpenEnd + 1;
          }
          continue;
        }
      }
      innerPos = innerLt + 1;
    }
    if (closeLt < 0) {
      closeLt = lower.length;
      nextPosAfterP = lower.length;
    }
    const rawInner = fragment.slice(openEnd + 1, closeLt);
    pos = nextPosAfterP;

    const text = replaceProseEmDashes(stripTags(rawInner));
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
  const h1Inner = extractFirstTagInnerHtml(withoutHidden, "h1");
  const titleInner = extractFirstTagInnerHtml(withoutHidden, "title");

  const titleCandidates = [
    extractMetaContent(withoutHidden, "og:title", true),
    extractMetaContent(withoutHidden, "twitter:title", true),
    h1Inner !== null
      ? stripTags(stripNonContentTags(h1Inner, NON_CONTENT_TAGS, true), true)
      : null,
    titleInner !== null
      ? decodeHtmlEntities(titleInner, { preserveMdash: true }).replace(/\s+/g, " ").trim()
      : null,
  ];

  let title = "";
  for (const candidate of titleCandidates) {
    if (!candidate) continue;
    const cleanedCandidate = replaceProseEmDashes(cleanArticleTitle(candidate, sourceHost))
      .replace(/\s+/g, " ")
      .trim();
    if (cleanedCandidate) {
      title = cleanedCandidate;
      break;
    }
  }
  if (!title) {
    title = cleanArticleTitle(sourceHost, sourceHost);
  }

  // Remove remaining non-content structural tags and ruby furigana in linear time
  const cleaned = stripNonContentTags(withoutHidden, NON_CONTENT_TAGS, true);
  let paragraphs = collectArticleParagraphs(cleaned);
  // Pages that wrap the whole body in one <form> (ASP.NET WebForms) lose every paragraph when
  // forms are stripped, so retry keeping form contents.
  if (paragraphs.length < 2 && /<form[\s>]/i.test(withoutHidden)) {
    const keptForms = collectArticleParagraphs(
      stripNonContentTags(withoutHidden, NON_CONTENT_TAGS_KEEP_FORM, true)
    );
    if (keptForms.length > paragraphs.length) {
      paragraphs = keptForms;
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

function collectArticleParagraphs(cleaned: string): string[] {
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
  return paragraphs;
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
    .map((p) => replaceProseEmDashes(p.replace(/\s+/g, " ").trim()))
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
