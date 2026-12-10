// Reads a .docx (ZIP of XML) into Measurements. No AI, no network.
import JSZip from "jszip";
import type { Measurements, PackSource } from "@/lib/schema";
import { all, first, num, parseXml } from "./xml";
import { readSection } from "./section";
import { readStyles } from "./styles";
import { readParagraphs, readText } from "./text";
import { estimatePages } from "./pages";

export type MeasureStage = "buka" | "halaman" | "huruf" | "teks" | "isi" | "properti";

export class MeasureError extends Error {
  constructor(public code: "not_docx" | "corrupt" | "empty", message: string) {
    super(message);
  }
}

const top = <K,>(m: Map<K, number>): K | null => {
  let best: K | null = null, n = -1;
  for (const [k, v] of m) if (v > n) { best = k; n = v; }
  return best;
};

export async function measureDocx(
  data: ArrayBuffer | Uint8Array,
  onStage: (s: MeasureStage) => void = () => {},
): Promise<{ measurements: Measurements; pack: PackSource }> {
  onStage("buka");
  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(data);
  } catch {
    throw new MeasureError("not_docx", "Berkas ini bukan .docx yang bisa dibaca.");
  }
  const read = async (path: string) => {
    const f = zip.file(path);
    return f ? parseXml(await f.async("string")) : null;
  };
  const doc = await read("word/document.xml");
  if (!doc || first(doc, "parsererror")) throw new MeasureError("corrupt", "Isi berkas rusak atau bukan dokumen Word.");

  onStage("halaman");
  const section = readSection(doc);

  onStage("huruf");
  const styles = readStyles(await read("word/styles.xml"), await read("word/theme/theme1.xml"));
  const paras = readParagraphs(doc, styles);
  if (!paras.some((p) => p.text)) throw new MeasureError("empty", "Berkas ini tidak berisi teks.");

  onStage("teks");
  const text = readText(paras, styles);
  const body = text.body_paras.filter((p) => !p.headingLevel && !p.inTable);
  const fontChars = new Map<string, number>();
  const sizeChars = new Map<number, number>();
  const lineChars = new Map<number, number>();
  for (const p of body) {
    for (const [f, n] of p.fonts) fontChars.set(f, (fontChars.get(f) ?? 0) + n);
    for (const [s, n] of p.sizes) sizeChars.set(s, (sizeChars.get(s) ?? 0) + n);
    if (p.line !== null) lineChars.set(p.line, (lineChars.get(p.line) ?? 0) + p.text.length);
  }
  const family = top(fontChars) ?? styles.docFont;
  const size = top(sizeChars) ?? styles.docSize;
  const line = top(lineChars) ?? styles.docLine ?? 1;

  onStage("isi");
  const drawings = all(doc, "w:drawing").length + all(doc, "w:pict").length;
  const tablesXml = all(doc, "w:tbl").filter((t) => !t.parentElement || t.parentElement.tagName === "w:body").length;
  const figures = text.figure_captions || drawings;
  const tables = Math.max(text.table_captions, tablesXml);
  const warnings: string[] = [];
  if (all(doc, "w:txbxContent").length) warnings.push("Ada kotak teks; isinya tidak ikut dihitung.");
  if (all(doc, "m:oMath").length) warnings.push("Ada persamaan; tiap persamaan dihitung sebagai teks biasa.");
  if (section.section_count > 1) warnings.push(`Naskah punya ${section.section_count} section; format dibaca dari section terakhir.`);

  onStage("properti");
  const core = await read("docProps/core.xml");
  const app = await read("docProps/app.xml");
  const authors = [first(core, "dc:creator")?.textContent, first(core, "cp:lastModifiedBy")?.textContent]
    .map((s) => s?.trim())
    .filter((s): s is string => !!s);
  const appPages = num(first(app, "Pages")?.textContent);

  const pages_estimate = estimatePages({
    appPages, section, paras: text.body_paras, fontSizePt: size ?? 11, lineSpacing: line, figures, tables,
  });

  const measurements: Measurements = {
    page_size: section.page_size,
    margins_cm: section.margins_cm,
    body_font: { family: family ?? null, size_pt: size ?? null },
    line_spacing: line,
    columns: section.columns,
    pages_estimate,
    words: { total: text.words_total, abstract: text.abstract_words },
    sections: text.sections,
    figures,
    tables,
    references: text.references,
    reference_years: text.reference_years,
    keywords: text.keywords,
    metadata_authors: [...new Set(authors)],
    language: text.language,
    abstract_count: text.abstract_count,
    warnings,
  };
  return { measurements, pack: { title: text.title, abstract: text.abstract, keywords: text.keywords } };
}

/** SHA-256 of the file bytes, to recognise re-uploads. */
export async function fileHash(data: ArrayBuffer): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", data);
  return "sha256:" + Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
