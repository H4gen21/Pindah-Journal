// Paragraph model: text, headings, sections, abstract, keywords, references, captions.
import { all, attr, children, first } from "./xml";
import { resolve, runFont, runSize, lineOf, type Styles } from "./styles";

export interface Para {
  text: string;
  styleId: string | null;
  styleName: string;
  headingLevel: number | null;
  isCaption: boolean;
  inTable: boolean;
  /** chars per resolved font family / size, for "most frequent by character count" */
  fonts: Map<string, number>;
  sizes: Map<number, number>;
  line: number | null;
}

const ROMAN = /^(?:[IVX]{1,4})\.\s+\S/;
const NUMBERED = /^\d{1,2}(?:\.\d{1,2})*\.?\s+[A-ZÀ-ɏ]/;
const KNOWN_HEADINGS = /^(?:(?:[IVX]{1,4}|\d{1,2})\.?\s+)?(abstract|abstrak|introduction|pendahuluan|references|daftar pustaka|referensi|bibliography|conclusions?|kesimpulan|penutup|methods?|metode(?: penelitian)?|results?(?: and discussion)?|hasil(?: dan pembahasan)?|discussion|pembahasan|acknowledg(?:e)?ments?|ucapan terima kasih|related work|tinjauan pustaka|kajian pustaka)$/i;
export const REFERENCES_HEADING = /^(?:(?:[IVX]{1,4}|\d{1,2})\.?\s+)?(references|daftar pustaka|referensi|bibliography|pustaka acuan|daftar rujukan)\s*$/i;
const CAPTION = /^(fig\.?|figure|gambar|table|tabel)\s*\d+/i;
const KEYWORDS = /^(keywords|key words|index terms|kata kunci|kata-kata kunci)\s*[—–:\-.]*\s*/i;
const ABSTRACT = /^(abstract|abstrak)\b\s*[—–:\-.]*\s*/i;

export const wordCount = (s: string) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu) ?? []).length;

function headingLevelOf(st: Styles, styleId: string | null, text: string): number | null {
  if (styleId) {
    const s = st.byId.get(styleId);
    const name = (s?.name ?? styleId).toLowerCase();
    const m = /^(?:heading|judul)\s*(\d)$/.exec(name) ?? /^heading(\d)$/i.exec(styleId);
    if (m) return Number(m[1]);
    if (s?.outlineLvl !== null && s?.outlineLvl !== undefined && s.outlineLvl < 9) return s.outlineLvl + 1;
    if (name === "title") return null;
  }
  const t = text.trim();
  if (t.length === 0 || t.length > 90) return null;
  if (KNOWN_HEADINGS.test(t)) return 1;
  if (ROMAN.test(t) && t.length < 70 && !/[.:]$/.test(t)) return 1;
  if (NUMBERED.test(t) && t.length < 70 && !/[.:;,]$/.test(t) && wordCount(t) <= 10) return /^\d+\.\d/.test(t) ? 2 : 1;
  return null;
}

export function readParagraphs(doc: Document, st: Styles): Para[] {
  const body = first(doc, "w:body");
  if (!body) return [];
  const out: Para[] = [];
  for (const p of all(body, "w:p")) {
    const pPr = children(p, "w:pPr")[0] ?? null;
    const styleId = attr(first(pPr, "w:pStyle"), "w:val");
    const fonts = new Map<string, number>();
    const sizes = new Map<number, number>();
    let text = "";
    const pFont = resolve(st, styleId, "font");
    const pSize = resolve(st, styleId, "size_pt");
    for (const r of all(p, "w:r")) {
      // Skip text inside text boxes; counted as a warning instead.
      if (hasAncestor(r, "w:txbxContent")) continue;
      const rPr = children(r, "w:rPr")[0] ?? null;
      let t = "";
      for (const node of Array.from(r.children)) {
        if (node.tagName === "w:t") t += node.textContent ?? "";
        else if (node.tagName === "w:tab") t += " ";
        else if (node.tagName === "w:br" || node.tagName === "w:cr") t += " ";
      }
      if (!t) continue;
      text += t;
      const chars = t.replace(/\s/g, "").length;
      const f = runFont(rPr, st) ?? pFont;
      const s = runSize(rPr) ?? pSize;
      if (f) fonts.set(f, (fonts.get(f) ?? 0) + chars);
      if (s) sizes.set(s, (sizes.get(s) ?? 0) + chars);
    }
    const clean = text.replace(/\s+/g, " ").trim();
    const styleName = (styleId && st.byId.get(styleId)?.name) || styleId || "Normal";
    out.push({
      text: clean,
      styleId,
      styleName,
      headingLevel: headingLevelOf(st, styleId, clean),
      isCaption: /caption|keterangan/i.test(styleName) || CAPTION.test(clean),
      inTable: hasAncestor(p, "w:tbl"),
      fonts,
      sizes,
      line: lineOf(pPr, pSize) ?? resolve(st, styleId, "line"),
    });
  }
  return out;
}

function hasAncestor(el: Element, qname: string): boolean {
  let cur = el.parentElement;
  while (cur) {
    if (cur.tagName === qname) return true;
    cur = cur.parentElement;
  }
  return false;
}

export interface TextInfo {
  title: string | null;
  abstract: string | null;
  abstract_words: number;
  abstract_count: number;
  keywords: string[];
  sections: { heading: string; level: number; words: number }[];
  words_total: number;
  references: number;
  reference_years: number[];
  figure_captions: number;
  table_captions: number;
  language: "id" | "en";
  body_paras: Para[];
}

const ID_WORDS = /\b(yang|dan|dengan|untuk|dari|pada|dalam|ini|adalah|tidak|akan|oleh|sebagai|karena|juga|dapat)\b/gi;
const EN_WORDS = /\b(the|and|of|with|for|from|on|in|this|is|are|not|will|by|as|because|also|can|that)\b/gi;

export function readText(paras: Para[], st: Styles): TextInfo {
  const nonEmpty = paras.filter((p) => p.text);
  const titlePara =
    nonEmpty.find((p) => (st.byId.get(p.styleId ?? "")?.name ?? "").toLowerCase() === "title") ??
    nonEmpty.find((p) => p.text.length < 300 && !ABSTRACT.test(p.text));
  const title = titlePara?.text ?? null;

  // Abstracts: inline ("Abstract—...") or a heading followed by paragraphs.
  const abstracts: string[] = [];
  let keywords: string[] = [];
  let refStart = -1;
  for (let i = 0; i < nonEmpty.length; i++) {
    const p = nonEmpty[i];
    const kw = KEYWORDS.exec(p.text);
    if (kw && keywords.length === 0) {
      keywords = p.text.slice(kw[0].length).split(/[;,]/).map((k) => k.trim().replace(/\.$/, "")).filter(Boolean);
      continue;
    }
    const ab = ABSTRACT.exec(p.text);
    if (ab) {
      const rest = p.text.slice(ab[0].length).trim();
      if (wordCount(rest) > 15) abstracts.push(rest);
      else {
        const parts: string[] = [];
        for (let j = i + 1; j < nonEmpty.length; j++) {
          const q = nonEmpty[j];
          if (q.headingLevel || KEYWORDS.test(q.text) || ABSTRACT.test(q.text)) break;
          parts.push(q.text);
        }
        if (parts.length) abstracts.push(parts.join(" "));
      }
    }
    if (refStart < 0 && REFERENCES_HEADING.test(p.text)) refStart = i;
  }

  const refParas = refStart >= 0 ? nonEmpty.slice(refStart + 1).filter((p) => !p.headingLevel && wordCount(p.text) >= 3) : [];
  const reference_years = refParas
    .map((p) => [...p.text.matchAll(/\b(19[5-9]\d|20[0-4]\d)\b/g)].map((m) => Number(m[1])).pop())
    .filter((y): y is number => typeof y === "number");

  const bodyParas = (refStart >= 0 ? nonEmpty.slice(0, refStart) : nonEmpty).filter((p) => !p.isCaption);

  // Sections: words from each heading to the next.
  const sections: TextInfo["sections"] = [];
  let cur: TextInfo["sections"][number] | null = null;
  for (const p of bodyParas) {
    if (p.headingLevel) {
      cur = { heading: p.text, level: p.headingLevel, words: 0 };
      sections.push(cur);
    } else if (cur) cur.words += wordCount(p.text);
  }

  const allText = bodyParas.map((p) => p.text).join(" ");
  const idHits = allText.match(ID_WORDS)?.length ?? 0;
  const enHits = allText.match(EN_WORDS)?.length ?? 0;

  const abstract = abstracts[0] ?? null;
  return {
    title,
    abstract,
    abstract_words: abstract ? wordCount(abstract) : 0,
    abstract_count: abstracts.length,
    keywords,
    sections,
    words_total: bodyParas.filter((p) => !p.headingLevel).reduce((n, p) => n + wordCount(p.text), 0),
    references: refParas.length,
    reference_years,
    figure_captions: paras.filter((p) => /^(fig\.?|figure|gambar)\s*\d+/i.test(p.text)).length,
    table_captions: paras.filter((p) => /^(table|tabel)\s*\d+/i.test(p.text)).length,
    language: idHits > enHits ? "id" : "en",
    body_paras: bodyParas,
  };
}
