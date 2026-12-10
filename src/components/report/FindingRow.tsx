import Link from "next/link";
import { ArrowRight, Check, ChevronRight, Scale } from "lucide-react";
import type { Finding } from "@/lib/schema";
import { attrLabel, measuredText, ruleText, DICEK_REASON } from "@/content/id";
import { SourceLabel } from "@/components/ui/bits";
import { TARGETS } from "@/lib/targets";

export const conflictRules = (f: Finding) =>
  [f.rule, ...(f.conflict_with ?? []).map((id) => TARGETS.flatMap((t) => t.rules).find((r) => r.id === id)).filter((r) => !!r)];

/** One finding in the report list; the whole card opens 05 Tinjau temuan. */
export function FindingRow({ f, href }: { f: Finding; href: string }) {
  const measured = f.measured[f.attribute];
  const conflict = f.reason === "conflict";
  const decided = f.decision !== "none";
  return (
    <Link href={href} className={`group flex items-center gap-4 rounded-[14px] p-4 ${
      f.result === "sesuai" ? "info-card" : "touchable bg-white"}`}>
      <span className={`grid size-11 shrink-0 place-items-center rounded-[10px] border border-tinta/15 ${
        conflict ? "bg-mentari-tint" : f.result === "sesuai" ? "bg-lumut-tint" : f.result === "ubah" ? "bg-koral-tint" : "bg-ubur-tint"}`}>
        {conflict ? <Scale aria-hidden size={20} /> : f.result === "sesuai" ? <Check aria-hidden size={20} className="text-lumut" strokeWidth={3} /> : <span className="text-lg font-extrabold">{f.result === "ubah" ? "!" : "?"}</span>}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          {conflict ? (
            <span className="rounded-full bg-mentari px-2.5 py-0.5 text-xs font-extrabold">Dua aturan beda</span>
          ) : <SourceLabel label={f.label} />}
          {decided && (
            <span className="rounded-full bg-lumut-tint px-2 py-0.5 text-xs font-bold text-[#1d6b47]">
              {f.decision === "accepted" ? "Diterima" : "Dikoreksi"}
            </span>
          )}
        </span>
        <span className="mt-1 block text-lg font-extrabold">{attrLabel(f.attribute)}</span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm">
          <span className={f.result === "sesuai" ? "" : "text-tinta-soft line-through decoration-koral/70"}>{measuredText(f.attribute, measured, f.rule.operator)}</span>
          {f.result !== "sesuai" && (
            <>
              <ArrowRight aria-hidden size={14} />
              <span className="rounded-full bg-lumut-tint px-2 py-0.5 font-bold text-[#1d6b47]">
                {conflict ? conflictRules(f).map((r) => ruleText(r)).join(" atau ") : ruleText(f.rule)}
              </span>
            </>
          )}
        </span>
        {f.result === "dicek" && f.reason && (
          <span className="mt-1 block text-sm text-tinta-soft">
            {DICEK_REASON[f.reason]}
            {f.reason === "no_quote" && f.would_pass !== null && (
              <> Menurut ukuran: <strong className="text-tinta">{f.would_pass ? "sudah sesuai" : "belum sesuai"}</strong>.</>
            )}
          </span>
        )}
      </span>
      <ChevronRight aria-hidden className="shrink-0 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
