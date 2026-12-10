"use client";
import { useEffect, useRef, useState } from "react";
import { CalendarDays, Check, Copy, Download, EyeOff, Lock, Puzzle, Send } from "lucide-react";
import { FlowShell } from "@/components/layout/FlowShell";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Segera, UnverifiedBanner } from "@/components/ui/bits";
import { ShellArt } from "@/components/targets/ShellArt";
import { Umang } from "@/components/umang/Umang";
import { usePrep } from "@/hooks/usePrep";
import { copyText } from "@/lib/copy";
import { hasUnverified } from "@/lib/engine/evaluate";
import { TARGETS, isAnonymous, shortName } from "@/lib/targets";
import { angka, hariLagi, tanggal } from "@/lib/format";
import { wordCount } from "@/lib/measure/text";
import { COPY } from "@/content/id";

type Field = { key: string; label: string; value: string; display: React.ReactNode; empty?: string };

function Toast({ text }: { text: string | null }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-28 z-40 flex justify-center">
      {text && <span className="rounded-full border-2 border-tinta bg-tinta px-4 py-2 font-bold text-white shadow-lg">{text}</span>}
    </div>
  );
}

export function KirimClient({ manuscriptId, prepId }: { manuscriptId: string; prepId: string }) {
  const { prep, target, version, manuscript, loading, missing, save } = usePrep(prepId);
  const [toast, setToast] = useState<string | null>(null);
  const [fallback, setFallback] = useState<Field | null>(null);
  const [authors, setAuthors] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (loading) return <div className="min-h-dvh bg-[#fff2e4]" aria-busy />;
  if (missing || !prep || !target || !version) {
    return (
      <FlowShell step={5} title="Kemas dan kirim" pose="bingung" back="/beranda" hint="Paket ini tidak ketemu."
        action={<ButtonLink href="/beranda" size="lg">Ke Beranda</ButtonLink>}>
        <div className="info-card grid place-items-center p-10"><Umang pose="bingung" size={140} /></div>
      </FlowShell>
    );
  }

  const name = shortName(target);
  const src = version.pack_source;
  const absLimit = target.rules.find((r) => r.attribute === "words.abstract" && r.operator === "lte")?.value;
  const absWords = src.abstract ? wordCount(src.abstract) : 0;
  const authorText = authors ?? prep.pack.authors;
  const anon = isAnonymous(target);

  const fields: Field[] = [
    { key: "judul", label: "Judul", value: src.title ?? manuscript?.title ?? "", display: src.title ?? manuscript?.title, empty: "Judul tidak terbaca" },
    {
      key: "abstrak", label: "Abstrak", value: src.abstract ?? "", empty: "Abstrak tidak ketemu di berkas",
      display: src.abstract ? (
        <span className={typeof absLimit === "number" && absWords > absLimit ? "text-koral-ink" : ""}>
          {angka(absWords)}{typeof absLimit === "number" ? ` dari ${angka(absLimit)}` : ""} kata
        </span>
      ) : null,
    },
    { key: "kata_kunci", label: "Kata kunci", value: src.keywords.join(", "), display: src.keywords.join(", ") || null, empty: "Kata kunci tidak ketemu" },
    { key: "penulis", label: "Penulis", value: authorText, display: null },
  ];
  const copied = prep.pack.copied;
  const total = fields.length;
  const doneN = fields.filter((f) => copied[f.key]).length;
  const sent = prep.status === "sent";

  function flash(t: string) {
    setToast(t);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 3000);
  }

  async function doCopy(f: Field) {
    if (!f.value.trim()) return;
    const ok = await copyText(f.value);
    if (!ok) { setFallback(f); return; }
    await save({ pack: { ...prep!.pack, authors: authorText, copied: { ...copied, [f.key]: true } } });
    flash(`${f.label} tersalin`);
  }

  async function markSent() {
    await save({ status: "sent", sent_at: new Date().toISOString() });
  }

  return (
    <FlowShell
      step={5}
      title="Kemas dan kirim"
      subtitle={`Salin ke formulir ${name}`}
      pose={sent ? "rayakan" : "halo"}
      back={`/naskah/${manuscriptId}/persiapan/${prepId}/laporan`}
      banner={hasUnverified(TARGETS.flatMap((t) => t.rules)) ? <UnverifiedBanner /> : undefined}
      hint={doneN < total ? `Klik tiap baris untuk menyalin, urut seperti formulir ${name}.` : "Semua sudah tersalin. Tandai terkirim kalau sudah kamu kirim di portal."}
      action={doneN < total ? (
        <Button size="lg" variant="locked">Kemas {total - doneN} lagi</Button>
      ) : (
        <Button size="lg" onClick={markSent} icon={<Send aria-hidden size={20} />}>Tandai terkirim</Button>
      )}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
        <div className="flex flex-col gap-4">
          <div className="info-card rounded-[16px] p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-tinta-soft">Kirim ke</p>
                <p className="text-2xl font-extrabold">{name}</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold">
                  <CalendarDays aria-hidden size={15} />
                  {target.deadline ? `Tenggat ${tanggal(target.deadline)}, ${hariLagi(target.deadline)} hari lagi` : "Tenggat belum diisi"}
                </p>
              </div>
              <span className="grid size-16 shrink-0 rotate-3 place-items-center rounded-[6px] border-2 border-dashed border-tinta bg-koral-tint">
                <ShellArt index={TARGETS.indexOf(target)} scale={0.9} className="h-12 w-14" />
              </span>
            </div>
            {anon && (
              <p className="mt-4 flex items-center gap-2 border-t border-garis pt-3 text-sm">
                <EyeOff aria-hidden size={16} /> Pengirim <strong>disembunyikan</strong>, sesuai aturan anonim
              </p>
            )}
          </div>

          <div className="info-card flex flex-col gap-3 rounded-[16px] p-5">
            <p className="font-extrabold">Paket dikemas</p>
            <p className="text-5xl font-extrabold text-[#6a3456]">{doneN}<span className="text-2xl text-tinta-soft">/{total}</span></p>
            <div className="h-3 overflow-hidden rounded-full border border-garis bg-[#fff2e4]" role="progressbar" aria-valuenow={doneN} aria-valuemax={total} aria-label="Paket dikemas">
              <div className="h-full bg-lumut transition-all" style={{ width: `${(doneN / total) * 100}%` }} />
            </div>
            <button type="button" disabled className="flex h-12 cursor-not-allowed items-center gap-2 rounded-[12px] border-2 border-garis bg-busa px-4 font-bold text-tinta-soft">
              <Puzzle aria-hidden size={18} /> Isi formulir lewat ekstensi <Segera className="ml-auto" />
            </button>
            <p className="mt-2 flex items-center gap-2 text-sm text-tinta-soft"><Lock aria-hidden size={15} /> Umang tidak pernah mengirim sendiri</p>
          </div>
        </div>

        <section aria-label="Isi paket">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-lg font-extrabold">Isi paket, urut seperti formulir</h2>
            <span className="text-sm font-bold">{doneN} dari {total}</span>
          </div>
          <ol className="flex flex-col gap-3">
            {fields.map((f, i) => {
              const isCopied = !!copied[f.key];
              const canCopy = !!f.value.trim();
              return (
                <li key={f.key} className="touchable flex items-center gap-4 rounded-[14px] bg-white p-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-tinta/15 bg-[#fff2e4] font-extrabold">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-tinta-soft">{f.label}</p>
                    {f.key === "penulis" ? (
                      <>
                        <label htmlFor="authors" className="sr-only">Nama penulis</label>
                        <input id="authors" value={authorText} onChange={(e) => setAuthors(e.target.value)}
                          onBlur={() => save({ pack: { ...prep.pack, authors: authorText } })}
                          placeholder="Nama penulis, pisahkan dengan koma"
                          className="w-full border-b-2 border-dashed border-garis bg-transparent py-1 text-lg font-extrabold outline-none focus:border-tinta" />
                        {anon && <p className="mt-1 text-xs text-tinta-soft">Isi nama hanya di formulir metadata portal, bukan di berkas naskah.</p>}
                      </>
                    ) : (
                      <p className="truncate text-lg font-extrabold">{f.display ?? <span className="text-tinta-soft">{f.empty}</span>}</p>
                    )}
                  </div>
                  <button type="button" onClick={() => doCopy(f)} disabled={!canCopy} aria-label={isCopied ? `${f.label} tersalin, salin lagi` : `Salin ${f.label}`}
                    className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border-2 border-tinta px-3.5 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-50 ${
                      isCopied ? "bg-lumut text-white" : "bg-mentari"}`}>
                    {isCopied ? <><Check aria-hidden size={15} strokeWidth={3} /> Tersalin</> : <><Copy aria-hidden size={15} /> Salin</>}
                  </button>
                </li>
              );
            })}
            {[["Pernyataan AI", "Draf dari Umang, cek dulu"], ["Naskah PDF anonim", "Unduh PDF tanpa nama penulis"]].map(([label, desc], i) => (
              <li key={label} className="flex items-center gap-4 rounded-[14px] border-2 border-dashed border-garis bg-white/60 p-4 text-tinta-soft">
                <span className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-tinta/10 font-extrabold">{fields.length + i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">{label}</p>
                  <p className="text-lg font-extrabold">{desc}</p>
                </div>
                {i === 0 ? <Copy aria-hidden size={18} /> : <Download aria-hidden size={18} />}
                <Segera />
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm text-tinta-soft">{COPY.noGuarantee}</p>
        </section>
      </div>

      <Toast text={toast} />

      {fallback && (
        <div role="dialog" aria-modal aria-label={`Salin ${fallback.label}`} className="fixed inset-0 z-50 grid place-items-center bg-tinta/60 p-5"
          onKeyDown={(e) => e.key === "Escape" && setFallback(null)}>
          <div className="w-full max-w-lg rounded-[16px] border-2 border-tinta bg-white p-5">
            <p className="font-extrabold">Salin manual: {fallback.label}</p>
            <p className="text-sm text-tinta-soft">Browser menolak menyalin otomatis. Teks sudah terpilih, tekan Ctrl+C.</p>
            <textarea readOnly autoFocus onFocus={(e) => e.currentTarget.select()} value={fallback.value} rows={6}
              className="mt-3 w-full rounded-[10px] border-2 border-garis p-3" />
            <div className="mt-3 flex justify-end">
              <Button variant="secondary" size="sm" onClick={async () => {
                await save({ pack: { ...prep.pack, copied: { ...copied, [fallback.key]: true } } });
                setFallback(null);
              }}>Sudah kusalin</Button>
            </div>
          </div>
        </div>
      )}

      {sent && (
        <div role="dialog" aria-modal aria-label="Naskahmu sudah pindah" className="fixed inset-0 z-50 grid place-items-center bg-[#6a3456] p-6 text-center text-white">
          <div className="flex flex-col items-center gap-4">
            <Umang pose="rayakan" size={220} />
            <p className="text-4xl font-extrabold">Naskahmu sudah pindah!</p>
            <p className="max-w-md text-white/85">Ditandai terkirim ke {name}. Semoga lolos. {COPY.noGuarantee}</p>
            <ButtonLink href="/beranda" size="lg">Kembali ke Beranda</ButtonLink>
          </div>
        </div>
      )}
    </FlowShell>
  );
}
