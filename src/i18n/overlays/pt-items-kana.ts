import { KANA_STUDY_ITEMS } from "@/data/seed-kana";
import type { KanjiPayload } from "@/types/nook";
import type { StudyItemPtOverlay } from "../types";

export const PT_KANA_ITEM_OVERLAYS: Record<string, StudyItemPtOverlay> = Object.fromEntries(
  KANA_STUDY_ITEMS.map((item) => {
    const p = item.payload as KanjiPayload;
    const isKatakana = item.unitId.startsWith("kana-k");
    const label = isKatakana ? "Katakana-alvo" : "Hiragana-alvo";
    const strokeWord = p.strokeCount === 1 ? "traço" : "traços";
    return [
      item.id,
      {
        askHint: `${label}: ${p.targetKanji} (referência: ${p.promptKana}, ${p.strokeCount} ${strokeWord}).`,
      },
    ];
  })
);
