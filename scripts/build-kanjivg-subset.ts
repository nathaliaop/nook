/**
 * Fetch official KanjiVG SVG stroke data (CC BY-SA 3.0, Ulrich Apel — https://kanjivg.tagaini.net)
 * for all Basic Kanji Book Vol. 1 (L1–L17) + Minna no Nihongo frontier kanji and compile
 * into a compact normalized JSON subset (`src/data/kanjivg-subset.json`).
 *
 * Run via: pnpm exec tsx scripts/build-kanjivg-subset.ts
 */
import fs from "node:fs";
import path from "node:path";

interface Point {
  x: number;
  y: number;
}

interface CompiledStroke {
  points: Point[];
  guideLabel: string;
}

interface CompiledKanji {
  kanji: string;
  strokes: CompiledStroke[];
}

// Complete BKB Vol. 1 L1–L17 kanji + MNN II active frontier kanji
const TARGET_KANJI_LIST = Array.from(
  new Set(
    [
      // Base 46 Hiragana (あ–ん)
      "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん",
      // Base 46 Katakana (ア–ン)
      "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン",
      // BKB L1
      "日月木山川田人口車門",
      // BKB L2
      "一二三四五六七八九十百千万円",
      // BKB L3
      "上下中大小本半分今年",
      // BKB L4
      "火水金土雨雪電天気空花",
      // BKB L5
      "目耳手足力男女子供学生先",
      // BKB L6
      "見聞話言語食飲思知会",
      // BKB L7
      "行来出入立休止歩走起",
      // BKB L8
      "東西南北外内間右左前後",
      // BKB L9
      "新古長短高安多少広明暗",
      // BKB L10
      "買売読書帰勉強教習働",
      // BKB L11
      "朝昼夜晩夕方午前毎週",
      // BKB L12
      "市町村駅社店病院銀館",
      // BKB L13
      "春夏秋冬暑寒暖涼白黒赤",
      // BKB L14
      "近遠速遅道青晴静持歌",
      // BKB L15
      "友父母兄姉弟妹夫妻主奥",
      // BKB L16
      "元気有名親切便利若早忙",
      // BKB L17 (exact #182–#193)
      "出入乗降着渡通走歩止動働",
      // BKB L18 (exact #194–#205)
      "右左東西北南外内部駅社院",
      // BKB L19 (exact #206–#217)
      "地鉄工場図館公園住所番号",
      // BKB L20 (exact #218–#227)
      "市町村区都府県島京様",
      // BKB L21 (exact #228–#239)
      "練習勉強研究留質問題答宿",
      // BKB L22 (exact #240–#251)
      "政治経済歴史育化理科数医",
      // Exact verified BKB Vol. 1 L1–L16 additions (#1–#181)
      "好林森畑岩竹米貝石糸文字牛馬鳥低曜作泳油待計飯客室家英雲疲痛屋国回困開閉寺荷不押引送",
      // MNN II L26–L34 & personal notes high-frequency kanji
      "伝守使禁営注合試水道遅約東心配信配届予定宿泊隅角置考決要袋海音窓切符旅残忘洗壊規願見舞伺話題",
      "私彼誰何時物事所場度族校宅急便貸借返登写撮図書猫犬魚肉茶酒薬医体頭顔声色紙切手葉書写真映画音楽料理旅",
    ]
      .join("")
      .split("")
      .filter((ch) => /[\u3041-\u3096\u30a1-\u30f6\u4e00-\u9faf]/.test(ch))
  )
);

/**
 * Sample an SVG path `d` attribute (KanjiVG uses M/m, C/c, S/s, L/l, H/h, V/v)
 * into a polyline of canvas coordinates (0..109), then resample to `numSamples` normalized 0..1 points.
 */
function sampleSvgPath(d: string, numSamples = 8): Point[] {
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g);
  if (!tokens) return [];

  let i = 0;
  let cx = 0;
  let cy = 0;
  let lastCtrlX = 0;
  let lastCtrlY = 0;
  let cmd = "";
  const rawPts: Point[] = [];

  const nextNum = () => parseFloat(tokens[i++]);
  const isCmd = (t: string | undefined) => Boolean(t && /^[a-zA-Z]$/.test(t));

  const sampleCubic = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x3: number,
    y3: number,
    steps = 8
  ) => {
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const mt = 1 - t;
      const x =
        mt * mt * mt * x0 +
        3 * mt * mt * t * x1 +
        3 * mt * t * t * x2 +
        t * t * t * x3;
      const y =
        mt * mt * mt * y0 +
        3 * mt * mt * t * y1 +
        3 * mt * t * t * y2 +
        t * t * t * y3;
      rawPts.push({ x, y });
    }
  };

  while (i < tokens.length) {
    if (isCmd(tokens[i])) {
      cmd = tokens[i++];
    }
    if (cmd === "M" || cmd === "m") {
      const x = nextNum();
      const y = nextNum();
      cx = cmd === "m" ? cx + x : x;
      cy = cmd === "m" ? cy + y : y;
      rawPts.push({ x: cx, y: cy });
      lastCtrlX = cx;
      lastCtrlY = cy;
      cmd = cmd === "m" ? "l" : "L";
    } else if (cmd === "L" || cmd === "l") {
      const x = nextNum();
      const y = nextNum();
      const nx = cmd === "l" ? cx + x : x;
      const ny = cmd === "l" ? cy + y : y;
      rawPts.push({ x: nx, y: ny });
      cx = nx;
      cy = ny;
      lastCtrlX = cx;
      lastCtrlY = cy;
    } else if (cmd === "H" || cmd === "h") {
      const x = nextNum();
      cx = cmd === "h" ? cx + x : x;
      rawPts.push({ x: cx, y: cy });
      lastCtrlX = cx;
      lastCtrlY = cy;
    } else if (cmd === "V" || cmd === "v") {
      const y = nextNum();
      cy = cmd === "v" ? cy + y : y;
      rawPts.push({ x: cx, y: cy });
      lastCtrlX = cx;
      lastCtrlY = cy;
    } else if (cmd === "C" || cmd === "c") {
      const dx1 = nextNum();
      const dy1 = nextNum();
      const dx2 = nextNum();
      const dy2 = nextNum();
      const dx = nextNum();
      const dy = nextNum();
      const x1 = cmd === "c" ? cx + dx1 : dx1;
      const y1 = cmd === "c" ? cy + dy1 : dy1;
      const x2 = cmd === "c" ? cx + dx2 : dx2;
      const y2 = cmd === "c" ? cy + dy2 : dy2;
      const x3 = cmd === "c" ? cx + dx : dx;
      const y3 = cmd === "c" ? cy + dy : dy;
      sampleCubic(cx, cy, x1, y1, x2, y2, x3, y3);
      lastCtrlX = x2;
      lastCtrlY = y2;
      cx = x3;
      cy = y3;
    } else if (cmd === "S" || cmd === "s") {
      const dx2 = nextNum();
      const dy2 = nextNum();
      const dx = nextNum();
      const dy = nextNum();
      const x1 = 2 * cx - lastCtrlX;
      const y1 = 2 * cy - lastCtrlY;
      const x2 = cmd === "s" ? cx + dx2 : dx2;
      const y2 = cmd === "s" ? cy + dy2 : dy2;
      const x3 = cmd === "s" ? cx + dx : dx;
      const y3 = cmd === "s" ? cy + dy : dy;
      sampleCubic(cx, cy, x1, y1, x2, y2, x3, y3);
      lastCtrlX = x2;
      lastCtrlY = y2;
      cx = x3;
      cy = y3;
    } else {
      break;
    }
  }

  if (rawPts.length < 2) return [];

  // Resample by arc length to compact normalized 0..1 coordinates (rounded to 3 decimals)
  const cumLen = [0];
  for (let k = 1; k < rawPts.length; k++) {
    cumLen.push(
      cumLen[k - 1] + Math.hypot(rawPts[k].x - rawPts[k - 1].x, rawPts[k].y - rawPts[k - 1].y)
    );
  }
  const total = cumLen[cumLen.length - 1];
  if (total < 1e-3) return [];

  const sampled: Point[] = [];
  for (let s = 0; s < numSamples; s++) {
    const target = (s / (numSamples - 1)) * total;
    let idx = 1;
    while (idx < cumLen.length - 1 && cumLen[idx] < target) idx++;
    const segLen = cumLen[idx] - cumLen[idx - 1];
    const ratio = segLen > 1e-6 ? (target - cumLen[idx - 1]) / segLen : 0;
    const x = rawPts[idx - 1].x + (rawPts[idx].x - rawPts[idx - 1].x) * ratio;
    const y = rawPts[idx - 1].y + (rawPts[idx].y - rawPts[idx - 1].y) * ratio;
    sampled.push({
      x: Math.round((x / 109) * 1000) / 1000,
      y: Math.round((y / 109) * 1000) / 1000,
    });
  }
  return sampled;
}

function directionArrow(pts: Point[]): string {
  if (pts.length < 2) return "·";
  const dx = pts[pts.length - 1].x - pts[0].x;
  const dy = pts[pts.length - 1].y - pts[0].y;
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (angle >= -25 && angle <= 25) return "→";
  if (angle > 25 && angle < 65) return "↘";
  if (angle >= 65 && angle <= 115) return "↓";
  if (angle > 115 && angle < 155) return "↙";
  if (angle >= 155 || angle <= -155) return "←";
  if (angle > -65 && angle < -25) return "↗";
  return "↓";
}

async function fetchKanji(kanji: string): Promise<CompiledKanji | null> {
  const hex = kanji.codePointAt(0)!.toString(16).padStart(5, "0");
  const url = `https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${hex}.svg`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const svg = await res.text();

  const pathRegex = /<path[^>]*\sd="([^"]+)"[^>]*\/?>/g;
  const strokes: CompiledStroke[] = [];
  let match: RegExpExecArray | null;
  while ((match = pathRegex.exec(svg)) !== null) {
    const pts = sampleSvgPath(match[1], 7);
    if (pts.length >= 2) {
      strokes.push({
        points: pts,
        guideLabel: `${strokes.length + 1}${directionArrow(pts)}`,
      });
    }
  }
  if (strokes.length === 0) return null;
  return { kanji, strokes };
}

async function main() {
  console.log(`Fetching official KanjiVG strokes for ${TARGET_KANJI_LIST.length} kanji...`);
  const compiled: Record<string, CompiledKanji> = {};
  const batchSize = 20;

  for (let i = 0; i < TARGET_KANJI_LIST.length; i += batchSize) {
    const batch = TARGET_KANJI_LIST.slice(i, i + batchSize);
    const results = await Promise.all(batch.map((k) => fetchKanji(k)));
    for (const item of results) {
      if (item) compiled[item.kanji] = item;
    }
  }

  const outPath = path.join(process.cwd(), "src/data/kanjivg-subset.json");
  fs.writeFileSync(outPath, JSON.stringify(compiled), "utf8");
  const kb = Math.round(fs.statSync(outPath).size / 1024);
  console.log(`Wrote ${Object.keys(compiled).length} kanji geometries to ${outPath} (${kb} KB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
