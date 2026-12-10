// Targets from the seed rule base (imported at build time).
import seed from "../../seed/rules.json";
import { SeedFile, type Target } from "@/lib/schema";

export const TARGETS: Target[] = SeedFile.parse(seed).targets;

export const getTarget = (id: string) => TARGETS.find((t) => t.id === id) ?? null;

/** Short name for headers: text before ":" or "(". */
export const shortName = (t: Pick<Target, "name">) => t.name.split(/[:(]/)[0].trim();

export const pageLimit = (t: Target): number | null => {
  const r = t.rules.find((r) => r.attribute === "pages_estimate.value" && r.operator === "lte");
  return typeof r?.value === "number" ? r.value : null;
};

/** Word-count range on the whole article, for targets that limit words instead of pages. */
export const wordLimit = (t: Target): [number, number] | null => {
  const r = t.rules.find((r) => r.attribute === "words.total" && r.operator === "between");
  return Array.isArray(r?.value) && r.value.length === 2 ? (r.value as [number, number]) : null;
};

export const similarityLimit = (t: Target): string | null => {
  const r = t.rules.find((r) => r.attribute === "similarity");
  if (typeof r?.value !== "string") return null;
  const n = r.value.match(/(\d+)\s*%/)?.[1];
  if (!n) return null;
  // "<= 15%" is a stated maximum; anything else (e.g. an ambiguous sentence) gets a "?".
  return /^\s*<=/.test(r.value) ? `≤${n}%` : `${n}%?`;
};

export const isAnonymous = (t: Target) =>
  t.anonymous_review ?? t.rules.some((r) => r.attribute === "metadata_authors" && r.operator === "not_exists");

export const isPlaceholder = (v: string | undefined | null) => !v || /^todo\b/i.test(v.trim());

export const typeText = (t: Target) =>
  [t.type === "journal" ? "Jurnal" : "Konferensi", t.portal === "ojs" ? "OJS" : t.portal === "edas" ? "EDAS" : null,
   !isPlaceholder(t.sinta_rank) ? `Sinta ${t.sinta_rank}` : null].filter(Boolean).join(" · ");
