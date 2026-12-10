// Indonesian number and date formatting: 3.360 kata, 2,9 cm, 2 Des 2026.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** 3360 → "3.360", 2.9 → "2,9". Up to `maxFrac` decimals, trailing zeros dropped. */
export function angka(n: number, maxFrac = 2): string {
  if (!Number.isFinite(n)) return "–";
  const neg = n < 0;
  const fixed = Math.abs(n).toFixed(maxFrac);
  let [int, frac = ""] = fixed.split(".");
  frac = frac.replace(/0+$/, "");
  int = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return (neg ? "-" : "") + (frac ? `${int},${frac}` : int);
}

export const kata = (n: number) => `${angka(n, 0)} kata`;
export const cm = (n: number) => `${angka(n, 2)} cm`;
export const pt = (n: number) => `${angka(n, 1)} pt`;

/** Page estimate: always "±". */
export const halamanPerkiraan = (n: number) => `±${angka(n, 0)} halaman`;

/** "2026-12-02" → "2 Des 2026". Unknown/placeholder → "belum dicek". */
export function tanggal(iso: string | undefined | null): string {
  if (!iso) return "belum dicek";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return "belum dicek";
  const month = MONTHS[Number(m[2]) - 1];
  if (!month) return "belum dicek";
  return `${Number(m[3])} ${month} ${m[1]}`;
}

/** Whole days from `from` until `iso` (negative if past). */
export function hariLagi(iso: string, from: Date = new Date()): number {
  const target = new Date(`${iso.slice(0, 10)}T00:00:00`);
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.round((target.getTime() - start.getTime()) / 86_400_000);
}

/** Render any measured/rule value for display. */
export function nilai(v: unknown): string {
  if (v === null || v === undefined) return "tidak ada";
  if (typeof v === "number") return angka(v);
  if (typeof v === "boolean") return v ? "ada" : "tidak ada";
  if (Array.isArray(v)) {
    if (v.length === 2 && v.every((x) => typeof x === "number")) return `${angka(v[0])}–${angka(v[1])}`;
    return v.map(nilai).join(", ");
  }
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}
