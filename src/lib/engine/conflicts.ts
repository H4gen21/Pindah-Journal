import type { Rule } from "@/lib/schema";

/**
 * Same-attribute disagreement: two or more active rules on one attribute whose
 * operator or value differ. Returns groups keyed by attribute (E1 Aturan bertentangan).
 */
export function findConflicts(rules: Rule[]): Map<string, Rule[]> {
  const byAttr = new Map<string, Rule[]>();
  for (const r of rules) {
    if (r.operator === "manual") continue;
    const list = byAttr.get(r.attribute) ?? [];
    list.push(r);
    byAttr.set(r.attribute, list);
  }
  const conflicts = new Map<string, Rule[]>();
  for (const [attr, list] of byAttr) {
    if (list.length < 2) continue;
    const key = (r: Rule) => `${r.operator}:${JSON.stringify(r.value)}`;
    if (new Set(list.map(key)).size > 1) conflicts.set(attr, list);
  }
  return conflicts;
}
