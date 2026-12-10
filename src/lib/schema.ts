// Shared Zod schemas (Technical Spec: "Key payloads", "Rule shape").
import { z } from "zod";

// ---------- Measurements (what the worker reads from the .docx) ----------

export const Margins = z.object({
  top: z.number(),
  bottom: z.number(),
  left: z.number(),
  right: z.number(),
});

export const Measurements = z.object({
  page_size: z.string().nullable(), // "A4", "Letter", or "21 × 29,7 cm"
  margins_cm: Margins.nullable(),
  body_font: z.object({ family: z.string().nullable(), size_pt: z.number().nullable() }),
  line_spacing: z.number().nullable(), // 1.0 = single
  columns: z.number().int(),
  pages_estimate: z.object({
    value: z.number(),
    confidence: z.enum(["low", "medium", "high"]),
    source: z.enum(["app_xml", "estimate"]),
  }),
  words: z.object({ total: z.number().int(), abstract: z.number().int() }),
  sections: z.array(z.object({ heading: z.string(), level: z.number().int(), words: z.number().int() })),
  figures: z.number().int(),
  tables: z.number().int(),
  references: z.number().int(),
  reference_years: z.array(z.number().int()),
  keywords: z.array(z.string()),
  metadata_authors: z.array(z.string()),
  language: z.enum(["id", "en"]),
  abstract_count: z.number().int(),
  warnings: z.array(z.string()),
});
export type Measurements = z.infer<typeof Measurements>;

/** Text the author copies on 10 Kemas dan kirim. Stays on the device; never sent anywhere. */
export const PackSource = z.object({
  title: z.string().nullable(),
  abstract: z.string().nullable(),
  keywords: z.array(z.string()),
});
export type PackSource = z.infer<typeof PackSource>;

// ---------- Rules and targets ----------

export const Operator = z.enum([
  "eq", "neq", "lte", "gte", "between", "in", "contains", "exists", "not_exists", "matches", "manual",
]);
export type Operator = z.infer<typeof Operator>;

export const Condition = z.object({
  attribute: z.string(),
  operator: Operator,
  value: z.unknown().optional(),
});

export const Rule = z.object({
  id: z.string(),
  category: z.string(),
  attribute: z.string(),
  operator: Operator,
  value: z.unknown().optional(),
  condition: Condition.nullable().optional(),
  quote: z.string(),
  source_url: z.string(),
  section: z.string(),
  checked_at: z.string(),
  version: z.number().int(),
  origin: z.enum(["curated", "ai_extracted", "accepted"]),
  status: z.enum(["active", "superseded"]).default("active"),
  verify: z.boolean().optional(),
});
export type Rule = z.infer<typeof Rule>;

export const Target = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(["journal", "proceedings", "conference"]),
  portal: z.enum(["edas", "ojs", "other"]),
  guideline_url: z.string(),
  sinta_rank: z.string().optional(),
  checked_at: z.string(),
  deadline: z.string().optional(),
  anonymous_review: z.boolean().optional(),
  rules: z.array(Rule),
});
export type Target = z.infer<typeof Target>;

export const SeedFile = z.object({
  _README: z.string().optional(),
  targets: z.array(Target),
});

// ---------- Findings ----------

export const Result = z.enum(["ubah", "dicek", "sesuai"]);
export type Result = z.infer<typeof Result>;
export const Label = z.enum(["terukur", "tafsiran_ai", "perlu_dicek"]);
export type Label = z.infer<typeof Label>;

/** Why a finding is `dicek` instead of decided. */
export const DicekReason = z.enum(["no_quote", "manual", "conflict", "not_measured", "needs_ai"]);
export type DicekReason = z.infer<typeof DicekReason>;

export const Finding = z.object({
  id: z.string(),
  rule_id: z.string(),
  rule_version: z.number().int(),
  category: z.string(),
  attribute: z.string(),
  result: Result,
  label: Label,
  measured: z.record(z.string(), z.unknown()),
  rule: Rule,
  /** What the numbers say even when the finding can't be decided (e.g. quote missing). */
  would_pass: z.boolean().nullable(),
  reason: DicekReason.nullable(),
  conflict_with: z.array(z.string()).optional(),
  suggestion: z.string().nullable(),
  decision: z.enum(["none", "accepted", "corrected"]),
  correction_note: z.string().nullable(),
});
export type Finding = z.infer<typeof Finding>;

export const Counts = z.object({ ubah: z.number(), dicek: z.number(), sesuai: z.number() });
export type Counts = z.infer<typeof Counts>;
