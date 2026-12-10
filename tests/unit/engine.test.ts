import { describe, expect, it } from "vitest";
import { compare } from "@/lib/engine/operators";
import { countFindings, evaluate, hasEvidence } from "@/lib/engine/evaluate";
import { findConflicts } from "@/lib/engine/conflicts";
import { get } from "@/lib/engine/get";
import { SeedFile, type Measurements, type Rule } from "@/lib/schema";
import seed from "../../seed/rules.json";

const M: Measurements = {
  page_size: "A4",
  margins_cm: { top: 2.5, bottom: 2.9, left: 2.5, right: 2 },
  body_font: { family: "Times New Roman", size_pt: 10 },
  line_spacing: 1,
  columns: 2,
  pages_estimate: { value: 7, confidence: "medium", source: "estimate" },
  words: { total: 3360, abstract: 225 },
  sections: [{ heading: "I. Introduction", level: 1, words: 620 }],
  figures: 4, tables: 2, references: 18, reference_years: [2020, 2023],
  keywords: ["IoT", "LoRa", "banjir", "peringatan dini"],
  metadata_authors: ["Rina W."],
  language: "id",
  abstract_count: 1,
  warnings: [],
};

const rule = (over: Partial<Rule>): Rule => ({
  id: "r1", category: "format", attribute: "page_size", operator: "eq", value: "A4",
  quote: "Paper size: A4.", source_url: "https://example.org/guide", section: "Format",
  checked_at: "2026-12-02", version: 1, origin: "curated", status: "active", ...over,
});

describe("get", () => {
  it("reads dotted paths", () => {
    expect(get(M, "margins_cm.bottom")).toBe(2.9);
    expect(get(M, "nope.deep")).toBeUndefined();
  });
});

describe("operators (table-driven)", () => {
  const cases: [Parameters<typeof compare>[0], unknown, unknown, boolean | null][] = [
    ["eq", "A4", "a4", true],
    ["eq", 2.9, 2.9, true],
    ["eq", 2.905, 2.9, true],
    ["eq", 10, 12, false],
    ["neq", 10, 12, true],
    ["lte", 7, 6, false],
    ["lte", 6, 6, true],
    ["gte", 18, 20, false],
    ["gte", 25, 20, true],
    ["between", 2.9, [3, 4], false],
    ["between", 3.5, [3, 4], true],
    ["between", ["a", "b", "c", "d"], [3, 5], true], // arrays compare by length
    ["between", ["a", "b"], [3, 5], false],
    ["in", "A4", ["A4", "Letter"], true],
    ["in", "B5", ["A4", "Letter"], false],
    ["contains", ["IoT", "LoRa"], "lora", true],
    ["contains", "Index Terms", "terms", true],
    ["exists", ["Rina"], undefined, true],
    ["exists", [], undefined, false],
    ["not_exists", [], undefined, true],
    ["not_exists", ["Rina"], undefined, false],
    ["matches", "I. Introduction", "^I\\.", true],
    ["matches", "Pendahuluan", "^I\\.", false],
    ["manual", 1, "<= 20%", null],
    ["eq", undefined, "A4", null],
  ];
  it.each(cases)("%s(%j, %j) → %s", (op, m, e, want) => {
    expect(compare(op, m, e)).toBe(want);
  });
});

describe("evaluate", () => {
  it("decides measurable rules with evidence: terukur", () => {
    const [f] = evaluate([rule({ attribute: "columns", value: 1 })], M);
    expect(f).toMatchObject({ result: "ubah", label: "terukur", would_pass: false });
    expect(f.suggestion).toBeTruthy();
    const [g] = evaluate([rule({})], M);
    expect(g).toMatchObject({ result: "sesuai", label: "terukur" });
  });

  it("no quote → dicek / perlu_dicek, but keeps what the numbers say", () => {
    const [f] = evaluate([rule({ attribute: "columns", value: 1, quote: "TODO: exact sentence" })], M);
    expect(f).toMatchObject({ result: "dicek", label: "perlu_dicek", reason: "no_quote", would_pass: false });
    const [g] = evaluate([rule({ source_url: "TODO" })], M);
    expect(g).toMatchObject({ result: "dicek", reason: "no_quote" });
  });

  it("manual → dicek", () => {
    const [f] = evaluate([rule({ attribute: "similarity", operator: "manual", value: "<= 20%" })], M);
    expect(f).toMatchObject({ result: "dicek", label: "perlu_dicek", reason: "manual" });
  });

  it("ai_extracted rules need AI → dicek today", () => {
    const [f] = evaluate([rule({ origin: "ai_extracted" })], M);
    expect(f).toMatchObject({ result: "dicek", reason: "needs_ai" });
  });

  it("unmeasured attribute → dicek", () => {
    const [f] = evaluate([rule({ attribute: "something_else" })], M);
    expect(f).toMatchObject({ result: "dicek", reason: "not_measured" });
  });

  it("skips rules whose condition is false", () => {
    const r = rule({ attribute: "abstract_count", value: 2, condition: { attribute: "language", operator: "eq", value: "en" } });
    expect(evaluate([r], M)).toHaveLength(0);
    expect(evaluate([{ ...r, condition: { attribute: "language", operator: "eq", value: "id" } }], M)).toHaveLength(1);
  });

  it("conflicting rules on one attribute → one dicek finding with conflict_with", () => {
    const a = rule({ id: "a", attribute: "margins_cm.bottom", operator: "between", value: [3, 4] });
    const b = rule({ id: "b", attribute: "margins_cm.bottom", operator: "eq", value: 2.5 });
    const findings = evaluate([a, b], M);
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({ result: "dicek", label: "perlu_dicek", reason: "conflict", conflict_with: ["b"] });
  });

  it("identical rules on one attribute are not a conflict", () => {
    const a = rule({ id: "a" }), b = rule({ id: "b" });
    expect(findConflicts([a, b]).size).toBe(0);
  });

  it("sorts ubah, dicek, sesuai and counts them", () => {
    const fs = evaluate([
      rule({ id: "s" }),
      rule({ id: "u", attribute: "columns", value: 1 }),
      rule({ id: "d", attribute: "similarity", operator: "manual" }),
    ], M);
    expect(fs.map((f) => f.result)).toEqual(["ubah", "dicek", "sesuai"]);
    expect(countFindings(fs)).toEqual({ ubah: 1, dicek: 1, sesuai: 1 });
  });

  it("evidence needs real text and an http link", () => {
    expect(hasEvidence(rule({}))).toBe(true);
    expect(hasEvidence(rule({ quote: "" }))).toBe(false);
    expect(hasEvidence(rule({ source_url: "TODO" }))).toBe(false);
  });
});

describe("seed/rules.json", () => {
  it("parses with the Rule schema", () => {
    const parsed = SeedFile.parse(seed);
    expect(parsed.targets.length).toBeGreaterThanOrEqual(2);
  });
  it("every seed rule has a verbatim quote and an http source", () => {
    for (const t of SeedFile.parse(seed).targets)
      for (const r of t.rules) expect(hasEvidence(r), r.id).toBe(true);
  });
  it("seed targets have no conflicting rules", () => {
    for (const t of SeedFile.parse(seed).targets) expect(findConflicts(t.rules).size, t.id).toBe(0);
  });
});
