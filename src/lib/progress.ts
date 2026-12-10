import type { Manuscript, Preparation } from "@/lib/store";

export type Progress =
  | { kind: "rejected"; next: string }
  | { kind: "in_progress"; stage: number; of: number; pct: number; next: string; label: string }
  | { kind: "sent"; next: string; label: string };

/** Where a manuscript stands, for Beranda's status face and "continue" link. */
export function progressOf(m: Manuscript, prep: Preparation | undefined, targetName?: string): Progress {
  if (!prep) return { kind: "rejected", next: `/cangkang?naskah=${m.id}` };
  const base = `/naskah/${m.id}/persiapan/${prep.id}`;
  if (prep.status === "sent") return { kind: "sent", next: `${base}/kirim`, label: `Terkirim ke ${targetName ?? "tujuan baru"}` };
  const open = prep.findings.filter((f) => f.result !== "sesuai" && f.decision === "none").length;
  const stage = open === 0 ? 5 : 3;
  return {
    kind: "in_progress",
    stage,
    of: 5,
    pct: Math.round(((stage - 1) / 5) * 100 + (open === 0 ? 10 : 0)),
    next: open === 0 ? `${base}/kirim` : `${base}/laporan`,
    label: `Langkah ${stage} dari 5, menuju ${targetName ?? "tujuan baru"}`,
  };
}
