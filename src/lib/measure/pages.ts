// Page count. Word stores no final layout, so this is always shown as "±" + "Perkiraan".
import type { SectionInfo } from "./section";
import type { Para } from "./text";

const PT_TO_CM = 0.03528;

export interface PageEstimate {
  value: number;
  confidence: "low" | "medium" | "high";
  source: "app_xml" | "estimate";
}

export function estimatePages(opts: {
  appPages: number | null;
  section: SectionInfo;
  paras: Para[];
  fontSizePt: number;
  lineSpacing: number;
  figures: number;
  tables: number;
}): PageEstimate {
  const { appPages, section, paras, fontSizePt, lineSpacing, figures, tables } = opts;
  if (appPages && appPages > 0) return { value: appPages, confidence: "medium", source: "app_xml" };

  const page = section.page_cm ?? { w: 21, h: 29.7 };
  const m = section.margins_cm ?? { top: 2.54, bottom: 2.54, left: 2.54, right: 2.54 };
  const cols = Math.max(1, section.columns);
  const textW = page.w - m.left - m.right;
  const textH = page.h - m.top - m.bottom;
  const colW = (textW - (cols - 1) * section.column_gap_cm) / cols;

  const charW = fontSizePt * 0.47 * PT_TO_CM; // average glyph width, serif body text
  const lineH = fontSizePt * 1.15 * Math.max(1, lineSpacing) * PT_TO_CM;
  const charsPerLine = Math.max(10, Math.floor(colW / charW));
  const linesPerCol = Math.max(1, Math.floor(textH / lineH));

  let lines = 0;
  for (const p of paras) {
    if (!p.text) { lines += 0.5; continue; }
    lines += Math.ceil(p.text.length / charsPerLine) + (p.headingLevel ? 1 : 0.3);
  }
  // A figure ≈ 6 cm of column height, a table ≈ 4 cm.
  lines += figures * (6 / lineH) + tables * (4 / lineH);

  const value = Math.max(1, Math.ceil(lines / (linesPerCol * cols)));
  return { value, confidence: "low", source: "estimate" };
}
