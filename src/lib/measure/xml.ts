// XML helpers. Uses @xmldom/xmldom because Web Workers have no DOMParser.
// Only DOM Level 2 APIs are used (getElementsByTagName, getAttribute, childNodes, parentNode).
import { DOMParser as XmlDomParser } from "@xmldom/xmldom";

const ELEMENT = 1;

/** Parse XML; returns null when the XML is not well-formed. */
export function parseXml(text: string): Document | null {
  try {
    let fatal = false;
    const doc = new XmlDomParser({
      onError: (level: string) => { if (level === "fatalError") fatal = true; },
    }).parseFromString(text, "application/xml");
    return fatal || !doc?.documentElement ? null : (doc as unknown as Document);
  } catch {
    return null;
  }
}

const list = (nl: { length: number; item(i: number): unknown }): Element[] => {
  const out: Element[] = [];
  for (let i = 0; i < nl.length; i++) out.push(nl.item(i) as Element);
  return out;
};

/** All descendants with a qualified name like "w:p". */
export const all = (root: Document | Element, qname: string): Element[] => list(root.getElementsByTagName(qname));

export const first = (root: Document | Element | null | undefined, qname: string): Element | null =>
  root ? (root.getElementsByTagName(qname).item(0) as Element | null) : null;

/** Direct child elements, optionally filtered by qualified name. */
export function children(el: Element, qname?: string): Element[] {
  const out: Element[] = [];
  const nodes = el.childNodes;
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes.item(i) as Element;
    if (n.nodeType === ELEMENT && (!qname || n.tagName === qname)) out.push(n);
  }
  return out;
}

/** Parent element (xmldom has no parentElement). */
export function parentOf(el: Element): Element | null {
  const p = el.parentNode as Element | null;
  return p && p.nodeType === ELEMENT ? p : null;
}

export function hasAncestor(el: Element, qname: string): boolean {
  for (let cur = parentOf(el); cur; cur = parentOf(cur)) if (cur.tagName === qname) return true;
  return false;
}

export const attr = (el: Element | null | undefined, name: string): string | null =>
  el && el.hasAttribute(name) ? el.getAttribute(name) : null;

export const num = (v: string | null | undefined): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/** twips → cm, rounded to 2 decimals. */
export const twipsToCm = (t: number) => Math.round((t / 567) * 100) / 100;
