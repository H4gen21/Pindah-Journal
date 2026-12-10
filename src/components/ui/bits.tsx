import { AlertTriangle, CircleHelp, Ruler, Sparkles, type LucideIcon } from "lucide-react";
import type { Label } from "@/lib/schema";
import { COPY, LABEL_TEXT } from "@/content/id";

/** "Segera" chip for features that aren't built today. */
export function Segera({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full bg-mentari-tint px-2 py-0.5 text-xs font-bold text-tinta ${className}`}>
      {COPY.segera}
    </span>
  );
}

const LABEL_STYLE: Record<Label, { icon: LucideIcon; cls: string }> = {
  terukur: { icon: Ruler, cls: "bg-ombak-tint text-laut" },
  tafsiran_ai: { icon: Sparkles, cls: "bg-ubur-tint text-ubur-ink" },
  perlu_dicek: { icon: CircleHelp, cls: "bg-mentari-tint text-tinta" },
};

/** Source label: icon + text, never colour alone. */
export function SourceLabel({ label, className = "" }: { label: Label; className?: string }) {
  const { icon: Icon, cls } = LABEL_STYLE[label];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${cls} ${className}`}>
      <Icon aria-hidden size={13} strokeWidth={2.5} />
      {LABEL_TEXT[label]}
    </span>
  );
}

/** Page counts are estimates. */
export function Perkiraan() {
  return (
    <span className="inline-flex items-center rounded-full border border-tinta/20 px-2 py-0.5 text-xs font-bold text-tinta-soft">
      Perkiraan
    </span>
  );
}

export function UnverifiedBanner() {
  return (
    <div role="note" className="flex items-start gap-2 rounded-[12px] border-2 border-dashed border-mentari bg-mentari-tint px-4 py-2.5 text-sm">
      <AlertTriangle aria-hidden size={18} className="mt-0.5 shrink-0" />
      <p>
        <strong className="font-extrabold">{COPY.contohData}.</strong> {COPY.contohDataDetail}
      </p>
    </div>
  );
}
