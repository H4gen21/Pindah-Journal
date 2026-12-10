// Small helpers over DOMParser output (works in a Web Worker and in jsdom).

export function parseXml(text: string): Document {
  return new DOMParser().parseFromString(text, "application/xml");
}

/** All descendants with a qualified name like "w:p". */
export const all = (root: Document | Element, qname: string): Element[] =>
  Array.from(root.getElementsByTagName(qname));

export const first = (root: Document | Element | null | undefined, qname: string): Element | null =>
  root ? root.getElementsByTagName(qname)[0] ?? null : null;

/** Direct children with a qualified name. */
export const children = (el: Element, qname: string): Element[] =>
  Array.from(el.children).filter((c) => c.tagName === qname);

export const attr = (el: Element | null | undefined, name: string): string | null =>
  el ? el.getAttribute(name) : null;

export const num = (v: string | null | undefined): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/** twips → cm, rounded to 2 decimals. */
export const twipsToCm = (t: number) => Math.round((t / 567) * 100) / 100;
