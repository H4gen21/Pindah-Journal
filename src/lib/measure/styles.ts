// Fonts, sizes and line spacing: Normal style + docDefaults, overridden per run/paragraph.
import { all, attr, children, first, num } from "./xml";

export interface StyleDef {
  id: string;
  name: string;
  basedOn: string | null;
  font: string | null;
  size_pt: number | null;
  line: number | null; // multiple of single spacing
  outlineLvl: number | null;
}

export interface Styles {
  byId: Map<string, StyleDef>;
  defaultParaId: string | null;
  docFont: string | null;
  docSize: number | null;
  docLine: number | null;
  themeMinor: string | null;
  themeMajor: string | null;
}

function fontOf(rPr: Element | null, theme: { minor: string | null; major: string | null }): string | null {
  const rf = first(rPr, "w:rFonts");
  if (!rf) return null;
  const direct = attr(rf, "w:ascii") ?? attr(rf, "w:hAnsi");
  if (direct) return direct;
  const t = attr(rf, "w:asciiTheme") ?? attr(rf, "w:hAnsiTheme");
  if (t) return t.startsWith("major") ? theme.major : theme.minor;
  return null;
}

const sizeOf = (rPr: Element | null) => {
  const v = num(attr(first(rPr, "w:sz"), "w:val"));
  return v === null ? null : v / 2;
};

/** w:spacing line/lineRule → multiple of single spacing. "exact"/"atLeast" are in twips; approximate. */
export function lineOf(pPr: Element | null, sizePt: number | null): number | null {
  const sp = pPr ? children(pPr, "w:spacing")[0] ?? null : null;
  const line = num(attr(sp, "w:line"));
  if (line === null) return null;
  const rule = attr(sp, "w:lineRule") ?? "auto";
  if (rule === "auto") return Math.round((line / 240) * 100) / 100;
  const pts = line / 20;
  const base = (sizePt ?? 12) * 1.15;
  return Math.round((pts / base) * 100) / 100;
}

export function readTheme(themeXml: Document | null) {
  const latin = (q: string) => attr(first(first(themeXml, q), "a:latin"), "typeface");
  return { minor: latin("a:minorFont"), major: latin("a:majorFont") };
}

export function readStyles(styles: Document | null, themeXml: Document | null): Styles {
  const theme = readTheme(themeXml);
  const byId = new Map<string, StyleDef>();
  const defaults = first(styles, "w:docDefaults");
  const dR = first(first(defaults, "w:rPrDefault"), "w:rPr");
  const dP = first(first(defaults, "w:pPrDefault"), "w:pPr");
  const docSize = sizeOf(dR) ?? 10; // Word's fallback is 10 pt when unset
  let defaultParaId: string | null = null;

  for (const s of styles ? all(styles, "w:style") : []) {
    const id = attr(s, "w:styleId");
    if (!id) continue;
    if (attr(s, "w:type") === "paragraph" && (attr(s, "w:default") === "1" || attr(s, "w:default") === "true")) defaultParaId = id;
    const rPr = children(s, "w:rPr")[0] ?? null;
    const pPr = children(s, "w:pPr")[0] ?? null;
    const size = sizeOf(rPr);
    byId.set(id, {
      id,
      name: attr(children(s, "w:name")[0], "w:val") ?? id,
      basedOn: attr(children(s, "w:basedOn")[0], "w:val"),
      font: fontOf(rPr, theme),
      size_pt: size,
      line: lineOf(pPr, size),
      outlineLvl: num(attr(first(pPr, "w:outlineLvl"), "w:val")),
    });
  }

  return {
    byId,
    defaultParaId: defaultParaId ?? (byId.has("Normal") ? "Normal" : null),
    docFont: fontOf(dR, theme) ?? theme.minor,
    docSize,
    docLine: lineOf(dP, docSize),
    themeMinor: theme.minor,
    themeMajor: theme.major,
  };
}

/** Resolve a property up the basedOn chain, then the default paragraph style, then docDefaults. */
export function resolve<K extends "font" | "size_pt" | "line">(st: Styles, styleId: string | null, key: K): StyleDef[K] | null {
  const seen = new Set<string>();
  let id = styleId ?? st.defaultParaId;
  while (id && !seen.has(id)) {
    seen.add(id);
    const s = st.byId.get(id);
    if (!s) break;
    if (s[key] !== null) return s[key];
    id = s.basedOn;
  }
  if (styleId && styleId !== st.defaultParaId) return resolve(st, null, key);
  if (key === "font") return st.docFont as StyleDef[K];
  if (key === "size_pt") return st.docSize as StyleDef[K];
  return (st.docLine ?? 1) as StyleDef[K];
}

export const runFont = (rPr: Element | null, st: Styles) =>
  fontOf(rPr, { minor: st.themeMinor, major: st.themeMajor });
export const runSize = sizeOf;
