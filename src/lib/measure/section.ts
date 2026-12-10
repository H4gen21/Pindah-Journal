// Page size, margins, columns from the last w:sectPr (Technical Spec: pipeline table).
import { all, attr, children, first, num, twipsToCm } from "./xml";

export interface SectionInfo {
  page_size: string | null;
  page_cm: { w: number; h: number } | null;
  margins_cm: { top: number; bottom: number; left: number; right: number } | null;
  columns: number;
  column_gap_cm: number;
  section_count: number;
}

function pageName(w: number, h: number): string {
  const [a, b] = [Math.min(w, h), Math.max(w, h)];
  const near = (x: number, y: number) => Math.abs(x - y) <= 0.2;
  if (near(a, 21) && near(b, 29.7)) return "A4";
  if (near(a, 21.59) && near(b, 27.94)) return "Letter";
  if (near(a, 14.8) && near(b, 21)) return "A5";
  if (near(a, 17.6) && near(b, 25)) return "B5";
  const f = (x: number) => String(Math.round(x * 10) / 10).replace(".", ",");
  return `${f(w)} × ${f(h)} cm`;
}

export function readSection(doc: Document): SectionInfo {
  const body = first(doc, "w:body");
  const sects = all(doc, "w:sectPr");
  // The body-level sectPr is the last section's properties.
  const last = (body && children(body, "w:sectPr")[0]) ?? sects[sects.length - 1] ?? null;

  const pgSz = first(last, "w:pgSz");
  const pgMar = first(last, "w:pgMar");
  const cols = first(last, "w:cols");

  const w = num(attr(pgSz, "w:w"));
  const h = num(attr(pgSz, "w:h"));
  const page_cm = w && h ? { w: twipsToCm(w), h: twipsToCm(h) } : null;

  const m = (k: string) => Math.abs(num(attr(pgMar, `w:${k}`)) ?? 0);
  const margins_cm = pgMar
    ? { top: twipsToCm(m("top")), bottom: twipsToCm(m("bottom")), left: twipsToCm(m("left")), right: twipsToCm(m("right")) }
    : null;

  return {
    page_size: page_cm ? pageName(page_cm.w, page_cm.h) : null,
    page_cm,
    margins_cm,
    columns: Math.max(1, num(attr(cols, "w:num")) ?? 1),
    column_gap_cm: twipsToCm(num(attr(cols, "w:space")) ?? 720),
    section_count: Math.max(1, sects.length),
  };
}
