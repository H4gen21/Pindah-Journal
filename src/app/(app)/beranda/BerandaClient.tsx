"use client";
import Link from "next/link";
import { ArrowRight, Bell, Check, Shell } from "lucide-react";
import { store, type Manuscript, type Preparation } from "@/lib/store";
import { useLoad } from "@/hooks/useLoad";
import { getTarget, shortName } from "@/lib/targets";
import { progressOf, type Progress } from "@/lib/progress";
import { Umang, type Pose } from "@/components/umang/Umang";
import { ButtonLink } from "@/components/ui/Button";
import { Segera } from "@/components/ui/bits";

function greeting(d = new Date()) {
  const h = d.getHours();
  return h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 18 ? "Selamat sore" : "Selamat malam";
}

const FACE: Record<Progress["kind"], { pose: Pose; tile: string }> = {
  in_progress: { pose: "ukur", tile: "bg-ombak-tint" },
  rejected: { pose: "cemas", tile: "bg-koral-tint" },
  sent: { pose: "rayakan", tile: "bg-lumut-tint" },
};

function ManuscriptCard({ m, prep }: { m: Manuscript; prep?: Preparation }) {
  const target = prep ? getTarget(prep.target_id) : null;
  const p = progressOf(m, prep, target ? shortName(target) : undefined);
  const face = FACE[p.kind];
  return (
    <Link href={p.next} className="touchable group flex flex-col rounded-[16px] bg-white p-3 hover:-translate-y-0.5">
      <div className={`grid aspect-[4/3] place-items-center rounded-[12px] ${face.tile}`}>
        <Umang pose={face.pose} size={150} />
      </div>
      <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
        <h3 className="line-clamp-2 text-lg font-extrabold leading-snug">{m.title}</h3>
        {p.kind === "in_progress" && (
          <>
            <p className="mt-1 text-sm font-bold text-laut">{p.label}</p>
            <div className="mt-auto flex items-center gap-3 pt-3">
              <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-tinta/15 bg-busa" role="progressbar"
                aria-valuenow={p.pct} aria-valuemin={0} aria-valuemax={100} aria-label="Kemajuan">
                <div className="h-full rounded-full bg-lumut" style={{ width: `${p.pct}%` }} />
              </div>
              <span className="text-sm font-extrabold">{p.pct}%</span>
            </div>
          </>
        )}
        {p.kind === "rejected" && (
          <>
            <p className="mt-1 text-sm font-bold text-koral-ink">
              {m.rejected_from ? `Ditolak ${m.rejected_from}, belum pindah` : "Ditolak, belum pindah"}
            </p>
            <span className="mt-auto flex items-center gap-1 pt-3 font-extrabold text-koral-ink">
              Mulai pindah <ArrowRight aria-hidden size={18} />
            </span>
          </>
        )}
        {p.kind === "sent" && (
          <>
            <p className="mt-1 text-sm font-bold text-lumut">{p.label}</p>
            <span className="mt-auto flex items-center gap-1.5 pt-3 font-extrabold text-lumut">
              <Check aria-hidden size={18} strokeWidth={3} /> Terkirim
            </span>
          </>
        )}
      </div>
    </Link>
  );
}

export function BerandaClient() {
  const { data, loading } = useLoad(async () => {
    const [ms, preps] = await Promise.all([store.listManuscripts(), store.listPreparations()]);
    return { ms, preps };
  });

  return (
    <div className="min-h-dvh bg-pasir">
      {/* Beach scene band (Figma "Web · 01 Beranda") */}
      <section className="relative overflow-hidden bg-[#cdeeea]">
        <div className="relative z-10 mx-auto max-w-[1200px] px-5 pb-28 pt-6 sm:px-10 sm:pt-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-bold text-laut">{greeting()}</p>
              <h1 className="mt-0.5 text-[28px] font-extrabold leading-tight sm:text-[34px]">Halo!</h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="relative">
                <button type="button" disabled aria-label="Notifikasi (segera)" title="Notifikasi segera hadir"
                  className="touchable grid size-11 cursor-not-allowed place-items-center rounded-[12px] bg-white">
                  <Bell aria-hidden size={20} />
                </button>
              </span>
            </div>
          </div>
          <div className="touchable mt-6 flex max-w-[560px] flex-wrap items-center gap-4 rounded-[16px] bg-white p-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-koral-tint"><Shell aria-hidden size={24} /></span>
            <div className="min-w-0 flex-1">
              <p className="text-lg font-extrabold">Naskah ditolak?</p>
              <p className="text-tinta-soft">Carikan cangkang baru</p>
            </div>
            <ButtonLink href="/unggah" variant="secondary" className="w-full sm:w-auto">Ayo pindah <ArrowRight aria-hidden size={18} /></ButtonLink>
          </div>
        </div>
        <Umang pose="halo" size={230} className="absolute bottom-10 right-[6%] z-10 hidden md:block" />
        {/* sun, sea, sand */}
        <div aria-hidden className="absolute right-[18%] top-16 size-36 rounded-full bg-mentari/60" />
        <svg aria-hidden className="absolute inset-x-0 bottom-0 h-[110px] w-full" viewBox="0 0 1200 110" preserveAspectRatio="none">
          <rect y="20" width="1200" height="60" fill="#48c9c1" />
          <path d="M0 20 h1200" stroke="#2a1719" strokeWidth="2" />
          <path d="M60 40 h50 M300 52 h40 M520 38 h60 M800 50 h40" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          <path d="M0 78 q30 -14 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V110 H0z" fill="#fff" />
          <path d="M0 86 q30 -12 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V110 H0z" fill="#f6dda8" />
          <path d="M760 110 q160 -100 440 -95 V110z" fill="#f6dda8" stroke="#2a1719" strokeWidth="2" />
        </svg>
      </section>

      <section className="dotted mx-auto max-w-[1200px] px-5 pb-12 pt-6 sm:px-10" aria-labelledby="naskahku">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 id="naskahku" className="text-xl font-extrabold">Naskahku</h2>
          <span className="flex items-center gap-2 text-sm font-bold text-laut">
            <Umang pose="ngintip" size={22} /> Wajah Umang = statusnya
          </span>
        </div>

        {loading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy>
            {[0, 1, 2].map((i) => <div key={i} className="h-[320px] animate-pulse rounded-[16px] bg-white/70" />)}
          </div>
        )}

        {!loading && data && data.ms.length === 0 && (
          <div className="info-card flex flex-col items-center gap-3 px-6 py-10 text-center">
            <Umang pose="halo" size={150} />
            <p className="max-w-sm text-lg font-bold">Belum ada naskah. Unggah naskah yang ditolak untuk mulai.</p>
            <ButtonLink href="/unggah" variant="secondary">Unggah naskah <ArrowRight aria-hidden size={18} /></ButtonLink>
          </div>
        )}

        {!loading && data && data.ms.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.ms.map((m) => (
              <ManuscriptCard key={m.id} m={m} prep={data.preps.find((p) => p.manuscript_id === m.id)} />
            ))}
          </div>
        )}

        <p className="mt-8 flex items-center gap-2 text-sm text-tinta-soft">
          Naskahmu diukur dan disimpan di perangkat ini saja. Profil, notifikasi, dan privasi <Segera />
        </p>
      </section>
    </div>
  );
}
