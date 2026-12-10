import type { Operator } from "@/lib/schema";

/** Numbers compare within this tolerance (cm and pt values come from twips/half-points). */
const EPS = 0.01;

const norm = (v: unknown) => (typeof v === "string" ? v.trim().toLowerCase() : v);

/** Arrays compare numerically by their length (e.g. "keywords between [3, 5]"). */
function asNumber(v: unknown): number | undefined {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (Array.isArray(v)) return v.length;
  if (typeof v === "string" && v.trim() !== "" && !Number.isNaN(Number(v))) return Number(v);
  return undefined;
}

function equals(a: unknown, b: unknown): boolean {
  const na = asNumber(a);
  const nb = asNumber(b);
  if (typeof b === "number" && na !== undefined && nb !== undefined) return Math.abs(na - nb) <= EPS;
  return JSON.stringify(norm(a)) === JSON.stringify(norm(b));
}

export function isPresent(v: unknown): boolean {
  if (v === null || v === undefined) return false;
  if (typeof v === "string") return v.trim() !== "";
  if (Array.isArray(v)) return v.length > 0;
  return true;
}

/**
 * Compare a measured value with a rule value.
 * Returns true/false, or null when the operator cannot decide (manual, or measured missing).
 */
export function compare(op: Operator, measured: unknown, expected: unknown): boolean | null {
  switch (op) {
    case "manual":
      return null;
    case "exists":
      return isPresent(measured);
    case "not_exists":
      return !isPresent(measured);
  }
  if (measured === undefined || measured === null) return null;

  switch (op) {
    case "eq":
      return equals(measured, expected);
    case "neq":
      return !equals(measured, expected);
    case "lte": {
      const m = asNumber(measured), e = asNumber(expected);
      return m === undefined || e === undefined ? null : m <= e + EPS;
    }
    case "gte": {
      const m = asNumber(measured), e = asNumber(expected);
      return m === undefined || e === undefined ? null : m >= e - EPS;
    }
    case "between": {
      if (!Array.isArray(expected) || expected.length !== 2) return null;
      const m = asNumber(measured), lo = asNumber(expected[0]), hi = asNumber(expected[1]);
      if (m === undefined || lo === undefined || hi === undefined) return null;
      return m >= lo - EPS && m <= hi + EPS;
    }
    case "in":
      return Array.isArray(expected) ? expected.some((e) => equals(measured, e)) : null;
    case "contains":
      if (Array.isArray(measured)) return measured.some((m) => equals(m, expected));
      if (typeof measured === "string" && typeof expected === "string")
        return measured.toLowerCase().includes(expected.toLowerCase());
      return null;
    case "matches":
      if (typeof measured !== "string" || typeof expected !== "string") return null;
      try {
        return new RegExp(expected, "i").test(measured);
      } catch {
        return null;
      }
  }
  return null;
}
