// Deterministic rule engine (Technical Spec: "Evaluation order", "Result and label matrix").
// No AI today: anything that would need interpretation becomes dicek / perlu_dicek.
import type { Counts, Finding, Measurements, Rule } from "@/lib/schema";
import { compare } from "./operators";
import { findConflicts } from "./conflicts";
import { get } from "./get";
import { suggestionFor } from "@/content/id";

/** A quote counts only if it is real text and has a real source link. */
export function hasEvidence(rule: Rule): boolean {
  const q = rule.quote?.trim() ?? "";
  const url = rule.source_url?.trim() ?? "";
  if (!q || /^todo\b/i.test(q)) return false;
  return /^https?:\/\//i.test(url);
}

/** Measured view of a rule's attribute; derived attributes resolve here. */
function measure(m: Measurements, attribute: string): unknown {
  return get(m, attribute);
}

function conditionHolds(rule: Rule, m: Measurements): boolean {
  if (!rule.condition) return true;
  const { attribute, operator, value } = rule.condition;
  return compare(operator, measure(m, attribute), value) === true;
}

function base(rule: Rule, m: Measurements): Omit<Finding, "result" | "label" | "would_pass" | "reason" | "suggestion"> {
  return {
    id: `f_${rule.id}`,
    rule_id: rule.id,
    rule_version: rule.version,
    category: rule.category,
    attribute: rule.attribute,
    measured: { [rule.attribute]: measure(m, rule.attribute) ?? null },
    rule,
    decision: "none",
    correction_note: null,
  };
}

export function evaluate(rules: Rule[], m: Measurements): Finding[] {
  const active = rules.filter((r) => (r.status ?? "active") === "active" && conditionHolds(r, m));
  const conflicts = findConflicts(active);
  const inConflict = new Set([...conflicts.values()].flat().map((r) => r.id));
  const findings: Finding[] = [];

  // One dicek finding per conflicting attribute, anchored on the first rule.
  for (const [, group] of conflicts) {
    const [first, ...rest] = group;
    findings.push({
      ...base(first, m),
      result: "dicek",
      label: "perlu_dicek",
      would_pass: null,
      reason: "conflict",
      conflict_with: rest.map((r) => r.id),
      suggestion: null,
    });
  }

  for (const rule of active) {
    if (inConflict.has(rule.id)) continue;
    const measured = measure(m, rule.attribute);
    const outcome = compare(rule.operator, measured, rule.value);
    const dicek = (reason: Finding["reason"]): Finding => ({
      ...base(rule, m),
      result: "dicek",
      label: "perlu_dicek",
      would_pass: outcome,
      reason,
      suggestion: null,
    });

    if (rule.operator === "manual") { findings.push(dicek("manual")); continue; }
    if (rule.origin === "ai_extracted") { findings.push(dicek("needs_ai")); continue; }
    if (outcome === null) { findings.push(dicek("not_measured")); continue; }
    if (!hasEvidence(rule)) { findings.push(dicek("no_quote")); continue; }

    findings.push({
      ...base(rule, m),
      result: outcome ? "sesuai" : "ubah",
      label: "terukur",
      would_pass: outcome,
      reason: null,
      suggestion: outcome ? null : suggestionFor(rule, measured),
    });
  }

  const order = { ubah: 0, dicek: 1, sesuai: 2 } as const;
  return findings.sort((a, b) => order[a.result] - order[b.result]);
}

export function countFindings(findings: Finding[]): Counts {
  const c: Counts = { ubah: 0, dicek: 0, sesuai: 0 };
  for (const f of findings) c[f.result]++;
  return c;
}

/** True while any rule is unverified seed data ("Contoh data, belum diverifikasi"). */
export const hasUnverified = (rules: Rule[]) => rules.some((r) => r.verify === true);
