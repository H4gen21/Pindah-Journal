"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, CalendarDays, Search } from "lucide-react";
import { FlowShell } from "@/components/layout/FlowShell";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Segera, UnverifiedBanner } from "@/components/ui/bits";
import { ShellArt } from "@/components/targets/ShellArt";
import { Umang } from "@/components/umang/Umang";
import { useLoad } from "@/hooks/useLoad";
import { primePrep } from "@/hooks/usePrep";
import { store } from "@/lib/store";
import { evaluate, hasUnverified } from "@/lib/engine/evaluate";
import { TARGETS, isPlaceholder, pageLimit, shortName, similarityLimit, typeText, wordLimit } from "@/lib/targets";
import { angka, hariLagi, tanggal } from "@/lib/format";
import type { Target } from "@/lib/schema";

function fit(pages: number | undefined, limit: number | null) {
  if (limit === null || pages === undefined) return { tag: "Batas belum ada", cls: "bg-busa text-tinta", over: 0 };
  const over = pages - limit;
  return over > 0
    ? { tag: `Pangkas ${over} hlm`, cls: "bg-koral-tint text-koral-ink", over }
    : { tag: "Langsung muat", cls: "bg-lumut-tint text-[#1d6b47]", over: 0 };
}

function ShellCard({ t, i, pages, maxLimit, selected, onPick }: {
  t: Target; i: number; pages?: number; maxLimit: number; selected: boolean; onPick: () => void;
}) {
  const limit = pageLimit(t);
  const sim = similarityLimit(t);
  const words = limit ? null : wordLimit(t);
  const f = words ? { tag: "Batas pakai kata", cls: "bg-busa text-tinta", over: 0 } : fit(pages, limit);
  return (
    <button type="button" data-target-card onClick={onPick} aria-pressed={selected}
      className={`touchable flex flex-col rounded-[18px] p-4 text-left ${selected ? "bg-koral-tint !shadow-[5px_6px_0_0_#2a1719]" : "bg-white"}`}>
      <span className={`self-start rounded-[8px] border border-tinta/20 px-2.5 py-1 text-sm font-extrabold ${f.cls} -rotate-2`}>{f.tag}</span>
      <ShellArt index={i} scale={limit ? 0.6 + (limit / maxLimit) * 0.55 : 0.8} />
      <span className="mt-2 text-xl font-extrabold leading-tight">{shortName(t)}</span>
      <span className="mt-1 text-sm font-bold text-tinta-soft">{typeText(t)}</span>
      <span className="mt-1 flex items-center gap-1.5 text-sm font-bold text-tinta-soft">
        <CalendarDays aria-hidden size={15} />
        {t.deadline ? `Tenggat ${tanggal(t.deadline)}` : t.type === "journal" ? "Terbuka sepanjang tahun" : "Tenggat belum diisi"}
      </span>
      <span className="mt-4 grid grid-cols-2 gap-2">
        <span className="info-card px-2 py-2 text-center">
          <span className="block text-xl font-extrabold">{limit ?? (words ? angka(words[1]) : "?")}</span>
          <span className="block text-xs font-bold text-tinta-soft">{words ? "kata maks." : "halaman maks."}</span>
        </span>
        <span className="info-card px-2 py-2 text-center">
          <span className="block text-xl font-extrabold">{sim ?? "?"}</span>
          <span className="block text-xs font-bold text-tinta-soft">similarity</span>
        </span>
      </span>
    </button>
  );
}

export function CangkangClient({ manuscriptId }: { manuscriptId: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { data, loading } = useLoad(async () => {
    const [m, v] = await Promise.all([store.getManuscript(manuscriptId), store.latestVersion(manuscriptId)]);
    return { m, v };
  }, manuscriptId);

  const shown = useMemo(() => TARGETS.filter((t) => t.name.toLowerCase().includes(q.trim().toLowerCase())), [q]);
  const maxLimit = Math.max(...TARGETS.map((t) => pageLimit(t) ?? 0), 1);
  const pages = data?.v?.measurements.pages_estimate.value;
  const target = TARGETS.find((t) => t.id === picked) ?? null;

  async function start() {
    if (!target || !data?.v) return;
    setBusy(true);
    const findings = evaluate(target.rules, data.v.measurements);
    const prep = await store.createPreparation({
      manuscript_id: manuscriptId, version_id: data.v.id, target_id: target.id, findings,
    });
    primePrep({ prep, version: data.v, manuscript: data.m });
    router.push(`/naskah/${manuscriptId}/persiapan/${prep.id}/laporan`);
  }

  if (!loading && !data?.m) {
    return (
      <FlowShell step={2} title="Cangkang baru" pose="bingung" back="/beranda" hint="Naskahnya tidak ketemu di perangkat ini."
        action={<ButtonLink href="/unggah" size="lg">Unggah naskah</ButtonLink>}>
        <div className="info-card grid place-items-center gap-3 p-10 text-center">
          <Umang pose="bingung" size={140} />
          <p className="text-lg font-bold">Naskah ini tidak ada. Unggah ulang, ya.</p>
        </div>
      </FlowShell>
    );
  }

  const f = target ? fit(pages, pageLimit(target)) : null;
  const tw = target && !pageLimit(target) ? wordLimit(target) : null;
  const hint = target
    ? `${tw ? `Batasnya ${angka(tw[0])}–${angka(tw[1])} kata, bukan halaman.` : f!.over > 0 ? `Pas setelah dipangkas ${f!.over} halaman.` : f!.tag === "Langsung muat" ? "Naskahmu langsung muat." : "Batas halaman belum diketahui."} ${isPlaceholder(target.checked_at) ? "Pedoman belum dicek." : `Pedoman dicek ${tanggal(target.checked_at)}.`}`
    : "Pilih satu cangkang. Ukuran cangkang menunjukkan batas halamannya.";

  return (
    <FlowShell
      step={2}
      title="Cangkang baru"
      subtitle={data?.m ? `Untuk ${data.m.title}` : undefined}
      pose="cari"
      back="/unggah"
      hint={hint}
      banner={hasUnverified(TARGETS.flatMap((t) => t.rules)) ? <UnverifiedBanner /> : undefined}
      action={target ? (
        <Button size="lg" onClick={start} disabled={busy}>Coba cangkang ini <ArrowRight aria-hidden size={20} /></Button>
      ) : <Button size="lg" variant="locked">Pilih cangkang dulu</Button>}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex flex-wrap items-baseline gap-x-3 text-2xl font-extrabold">
          {shown.length} cangkang cocok
          <span className="text-sm font-bold text-laut">Ukuran cangkang = batas halaman</span>
        </h2>
        <label className="touchable flex h-12 w-full items-center gap-2 rounded-[12px] bg-white px-4 sm:w-[300px]">
          <Search aria-hidden size={18} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari jurnal atau konferensi lain"
            className="w-full bg-transparent font-bold outline-none placeholder:text-tinta-soft" aria-label="Cari jurnal atau konferensi" />
        </label>
      </div>

      {pages !== undefined && (
        <p className="mb-4 text-sm font-bold text-tinta-soft">
          Naskahmu ±{angka(pages)} halaman (perkiraan).
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((t) => (
          <ShellCard key={t.id} t={t} i={TARGETS.indexOf(t)} pages={pages} maxLimit={maxLimit}
            selected={picked === t.id} onPick={() => setPicked(t.id)} />
        ))}
        <div className="info-card flex flex-col items-center justify-center gap-2 border-dashed p-6 text-center">
          <p className="font-extrabold">Tujuanmu belum ada?</p>
          <p className="text-sm text-tinta-soft">Tempel tautan pedoman atau unggah PDF-nya.</p>
          <Segera />
        </div>
      </div>
      {target?.deadline && (
        <p className="mt-4 text-sm font-bold">{hariLagi(target.deadline)} hari lagi sampai tenggat.</p>
      )}
    </FlowShell>
  );
}
