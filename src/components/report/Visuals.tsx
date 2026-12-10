import { angka } from "@/lib/format";
import { Perkiraan } from "@/components/ui/bits";

/** Pages as sheets with a "batas N" marker; overflow pages in Koral. Page count is an estimate. */
export function PageStrip({ pages, limit }: { pages: number; limit: number }) {
  const shown = Math.min(Math.max(pages, limit) + (pages > limit ? 0 : 0), 16);
  const over = Math.max(0, pages - limit);
  return (
    <figure>
      <figcaption className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-extrabold">Panjang naskah <Perkiraan /></span>
        <span className={`text-sm font-bold ${over ? "text-koral-ink" : "text-[#1d6b47]"}`}>
          ±{angka(pages)} dari maks. {angka(limit)} halaman
        </span>
      </figcaption>
      <div className="flex items-end gap-2 overflow-x-auto pb-2 pt-8" role="img"
        aria-label={`Naskah sekitar ${pages} halaman, batasnya ${limit} halaman`}>
        {Array.from({ length: shown }, (_, i) => {
          const n = i + 1;
          const isOver = n > limit;
          return (
            <div key={n} className="relative flex items-end">
              {n === limit + 1 && (
                <span className="absolute -left-2 bottom-0 top-[-34px] flex flex-col items-center">
                  <span className="whitespace-nowrap rounded-full bg-tinta px-2.5 py-0.5 text-xs font-extrabold text-white">batas {limit}</span>
                  <span className="w-1 flex-1 rounded bg-tinta" />
                </span>
              )}
              <span className={`flex h-[78px] w-[54px] flex-col justify-between rounded-[8px] border-2 p-1.5 ${
                isOver ? "ml-3 rotate-6 border-tinta bg-koral" : "border-garis bg-white"}`}>
                <span className="space-y-1">
                  {[0, 1, 2].map((l) => <span key={l} className={`block h-1 rounded ${isOver ? "bg-white/80" : "bg-ombak-tint"}`} style={{ width: `${90 - l * 18}%` }} />)}
                </span>
                <span className={`text-center text-xs font-extrabold ${isOver ? "text-tinta" : "text-tinta-soft"}`}>{n}</span>
              </span>
            </div>
          );
        })}
        {over > 0 && <span className="ml-1 font-extrabold text-koral-ink">+{over}</span>}
      </div>
    </figure>
  );
}

/** Word count against a limit: Ombak up to the limit marker, Koral overflow. */
export function LimitBar({ label, value, limit, unit = "kata" }: { label: string; value: number; limit: number; unit?: string }) {
  const max = Math.max(value, limit) * 1.08;
  const over = value > limit;
  return (
    <figure>
      <figcaption className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="font-extrabold">{label}</span>
        <span className={`text-sm font-bold ${over ? "text-koral-ink" : "text-[#1d6b47]"}`}>
          {angka(value)} dari maks. {angka(limit)} {unit}
        </span>
      </figcaption>
      <div className="relative h-4 overflow-hidden rounded-full border border-garis bg-white" role="img"
        aria-label={`${label}: ${value} dari maksimal ${limit} ${unit}`}>
        <div className="absolute inset-y-0 left-0 bg-ombak/50" style={{ width: `${(Math.min(value, limit) / max) * 100}%` }} />
        {over && <div className="absolute inset-y-0 bg-koral" style={{ left: `${(limit / max) * 100}%`, width: `${((value - limit) / max) * 100}%` }} />}
        <div className="absolute -top-1 bottom-[-4px] w-1 rounded bg-tinta" style={{ left: `${(limit / max) * 100}%` }} />
      </div>
    </figure>
  );
}
