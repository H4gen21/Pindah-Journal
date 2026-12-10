"use client";
import { useState } from "react";
import { ArrowRight, BookOpen, ChevronRight } from "lucide-react";
import { FlowShell } from "@/components/layout/FlowShell";
import { ButtonLink } from "@/components/ui/Button";
import { UnverifiedBanner } from "@/components/ui/bits";
import { FindingRow } from "@/components/report/FindingRow";
import { LimitBar, PageStrip } from "@/components/report/Visuals";
import { ShellArt } from "@/components/targets/ShellArt";
import { Umang } from "@/components/umang/Umang";
import { usePrep, reviewable } from "@/hooks/usePrep";
import { countFindings, hasUnverified } from "@/lib/engine/evaluate";
import { TARGETS, isPlaceholder, shortName } from "@/lib/targets";
import { RESULT_TEXT } from "@/content/id";
import { tanggal } from "@/lib/format";
import type { Finding, Result } from "@/lib/schema";

const TILE: Record<Result, { dot: string; sel: string }> = {
  ubah: { dot: "bg-koral", sel: "bg-koral-tint" },
  dicek: { dot: "bg-ubur", sel: "bg-ubur-tint" },
  sesuai: { dot: "bg-lumut", sel: "bg-lumut-tint" },
};

const PANEL_TITLE: Record<Result, string> = {
  ubah: "Ini yang bikin naskahmu sempit",
  dicek: "Umang ragu, kamu yang putuskan",
  sesuai: "Ini sudah pas",
};

const EMPTY: Record<Result, string> = {
  ubah: "Tidak ada yang wajib diubah menurut aturan yang sudah terverifikasi.",
  dicek: "Tidak ada yang perlu dicek.",
  sesuai: "Belum ada aturan yang dipastikan sesuai.",
};

export function LaporanClient({ manuscriptId, prepId }: { manuscriptId: string; prepId: string }) {
  const { prep, target, version, loading, missing } = usePrep(prepId);
  const [tab, setTab] = useState<Result | null>(null);

  if (loading) return <div className="min-h-dvh bg-busa" aria-busy />;
  if (missing || !prep || !target) {
    return (
      <FlowShell step={3} title="Laporan tidak ketemu" pose="bingung" back="/beranda" hint="Laporan ini tidak ada di perangkat ini."
        action={<ButtonLink href="/beranda" size="lg">Ke Beranda</ButtonLink>}>
        <div className="info-card grid place-items-center p-10"><Umang pose="bingung" size={140} /></div>
      </FlowShell>
    );
  }

  const counts = countFindings(prep.findings);
  const total = prep.findings.length;
  const active: Result = tab ?? (counts.ubah ? "ubah" : counts.dicek ? "dicek" : "sesuai");
  const group = prep.findings.filter((f) => f.result === active);
  const base = `/naskah/${manuscriptId}/persiapan/${prepId}`;
  const queue = reviewable(prep);
  const nextFinding = queue.find((f) => f.decision === "none") ?? queue[0];
  const m = version?.measurements;

  const pagesF = prep.findings.find((f) => f.attribute === "pages_estimate.value");
  const abstractF = prep.findings.find((f) => f.attribute === "words.abstract");
  const showVisuals = (f: Finding | undefined) => f && f.result === active && typeof f.rule.value === "number";
  const listed = group.filter((f) => !(showVisuals(f) && (f === pagesF || f === abstractF)));

  const title = counts.ubah ? "Hampir muat" : counts.dicek ? "Tinggal dicek" : "Sudah muat!";
  const pose = counts.ubah ? "cemas" : counts.dicek ? "bingung" : "rayakan";

  return (
    <FlowShell
      step={3}
      title={title}
      subtitle={`Untuk ${shortName(target)}`}
      pose={pose}
      back={`/cangkang?naskah=${manuscriptId}`}
      banner={hasUnverified(TARGETS.flatMap((t) => t.rules)) ? <UnverifiedBanner /> : undefined}
      hint={counts.ubah ? "Mulai dari yang perlu diubah. Umang tunjukkan satu per satu." : queue.length ? "Cek satu per satu. Keputusan tetap di tanganmu." : "Semua aturan sudah pas. Langsung kemas, yuk."}
      action={queue.length && nextFinding ? (
        <ButtonLink href={`${base}/temuan/${nextFinding.id}`} size="lg">Mulai perbaiki <ArrowRight aria-hidden size={20} /></ButtonLink>
      ) : (
        <ButtonLink href={`${base}/kirim`} size="lg">Kemas dan kirim <ArrowRight aria-hidden size={20} /></ButtonLink>
      )}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
        <div className="flex flex-col gap-4">
          <div className="info-card flex items-center gap-4 rounded-[16px] p-4">
            <ShellArt index={TARGETS.indexOf(target)} scale={0.9} className="h-14 w-16 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-lg"><strong className="text-2xl font-extrabold">{counts.sesuai}</strong> <span className="font-bold">dari {total} aturan sudah pas</span></p>
              <div className="mt-2 flex gap-[3px] rounded-full border border-garis bg-busa p-1" aria-hidden>
                {prep.findings.map((f) => (
                  <span key={f.id} className={`h-2.5 flex-1 rounded-sm ${TILE[f.result].dot} ${f.result === "sesuai" ? "opacity-60" : ""}`} />
                ))}
              </div>
            </div>
          </div>

          <div role="tablist" aria-label="Kelompok temuan" className="flex flex-col gap-3">
            {(["ubah", "dicek", "sesuai"] as Result[]).map((r) => {
              const sel = r === active;
              return (
                <button key={r} role="tab" aria-selected={sel} data-count-tile onClick={() => setTab(r)}
                  className={`touchable flex h-[60px] items-center gap-4 rounded-[14px] px-5 text-left ${sel ? TILE[r].sel : "bg-white"}`}>
                  <span aria-hidden className={`size-3.5 rounded-full border border-tinta/30 ${TILE[r].dot}`} />
                  <span className="w-8 text-xl font-extrabold">{counts[r]}</span>
                  <span className="font-bold">{RESULT_TEXT[r]}</span>
                  {sel && <ChevronRight aria-hidden className="ml-auto" />}
                </button>
              );
            })}
          </div>

          <div className="rounded-[16px] border border-ombak/40 bg-ombak-tint/60 p-5">
            <span className="grid size-10 place-items-center rounded-[10px] bg-white"><BookOpen aria-hidden size={20} /></span>
            <p className="mt-3 text-lg font-extrabold">Pedoman {shortName(target)}</p>
            <p className="text-sm font-bold text-laut">
              {isPlaceholder(target.guideline_url) ? "Tautan pedoman belum diisi" : "Dibaca dari situs resmi"},{" "}
              {isPlaceholder(target.checked_at) ? "belum dicek" : `dicek ${tanggal(target.checked_at)}`}
            </p>
            {!isPlaceholder(target.guideline_url) && (
              <a href={target.guideline_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-extrabold text-laut underline">Buka pedoman ↗</a>
            )}
          </div>
        </div>

        <section role="tabpanel" aria-label={RESULT_TEXT[active]} className="info-card rounded-[20px] p-5 sm:p-6">
          <h2 className={`mb-5 flex items-center gap-2 text-lg font-extrabold ${active === "ubah" ? "text-koral-ink" : active === "dicek" ? "text-ubur-ink" : "text-[#1d6b47]"}`}>
            <Umang pose={active === "sesuai" ? "rayakan" : active === "dicek" ? "bingung" : "cemas"} size={34} />
            {PANEL_TITLE[active]}
          </h2>

          <div className="flex flex-col gap-6">
            {showVisuals(pagesF) && m && (
              <PageStrip pages={m.pages_estimate.value} limit={pagesF!.rule.value as number} />
            )}
            {showVisuals(abstractF) && m && (
              <LimitBar label="Abstrak" value={m.words.abstract} limit={abstractF!.rule.value as number} />
            )}
            <div className="flex flex-col gap-3">
              {listed.map((f) => <FindingRow key={f.id} f={f} href={`${base}/temuan/${f.id}`} />)}
            </div>
            {group.length === 0 && <p className="text-tinta-soft">{EMPTY[active]}</p>}
          </div>
        </section>
      </div>
    </FlowShell>
  );
}
