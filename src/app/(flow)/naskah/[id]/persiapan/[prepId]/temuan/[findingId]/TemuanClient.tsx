"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowRight, BookOpen, Check, ExternalLink, Pencil, Quote } from "lucide-react";
import { FlowShell } from "@/components/layout/FlowShell";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Perkiraan, SourceLabel, UnverifiedBanner } from "@/components/ui/bits";
import { conflictRules } from "@/components/report/FindingRow";
import { Umang, UmangAvatar } from "@/components/umang/Umang";
import { usePrep, reviewable } from "@/hooks/usePrep";
import { hasEvidence, hasUnverified } from "@/lib/engine/evaluate";
import { TARGETS, shortName } from "@/lib/targets";
import { attrLabel, measuredText, ruleText, DICEK_REASON } from "@/content/id";
import { tanggal } from "@/lib/format";
import { isPlaceholder } from "@/lib/targets";
import type { Finding, Rule } from "@/lib/schema";

const STATUS = (f: Finding, current: boolean) =>
  current ? "Sedang ditinjau" : f.decision === "accepted" ? "Diterima" : f.decision === "corrected" ? "Dikoreksi" : "Menunggu";

function Evidence({ rule, targetName }: { rule: Rule; targetName: string }) {
  const ok = hasEvidence(rule);
  return (
    <div className="border-t border-white/15 pt-4 first:border-0 first:pt-0">
      {ok ? (
        <blockquote className="text-xl font-extrabold leading-snug sm:text-2xl">“{rule.quote}”</blockquote>
      ) : (
        <p className="text-lg font-bold text-white/90">
          Kutipan pedoman belum diisi untuk aturan ini ({ruleText(rule)}). Tanpa kutipan, Umang tidak memutuskan. Cek sendiri di pedoman.
        </p>
      )}
      <p className="mt-3 text-sm font-bold text-white/75">
        Pedoman {targetName}{!isPlaceholder(rule.section) && `, bagian ${rule.section}`} · {isPlaceholder(rule.checked_at) ? "belum dicek" : `Dicek ${tanggal(rule.checked_at)}`}
      </p>
      {/^https?:\/\//.test(rule.source_url) ? (
        <a href={rule.source_url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm font-extrabold text-mentari underline">
          Buka pedoman <ExternalLink aria-hidden size={14} />
        </a>
      ) : (
        <p className="mt-1 text-sm font-bold text-mentari">Tautan sumber belum diisi</p>
      )}
    </div>
  );
}

export function TemuanClient({ manuscriptId, prepId, findingId }: { manuscriptId: string; prepId: string; findingId: string }) {
  const { prep, target, loading, missing, save } = usePrep(prepId);
  const [flipped, setFlipped] = useState(false);
  const [correcting, setCorrecting] = useState(false);
  const [note, setNote] = useState("");
  const [reaction, setReaction] = useState<"Sip!" | "Dicatat!" | null>(null);
  const [leaving, setLeaving] = useState(false);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const base = `/naskah/${manuscriptId}/persiapan/${prepId}`;
  const [currentId, setCurrentId] = useState(findingId);
  const go = (id: string) => {
    setCurrentId(id);
    setFlipped(false);
    setCorrecting(false);
    window.history.replaceState(null, "", `${base}/temuan/${id}`);
  };

  const queue = useMemo(() => (prep ? reviewable(prep) : []), [prep]);
  const idx = Math.max(0, queue.findIndex((f) => f.id === currentId));
  const f = queue[idx];
  const done = queue.filter((q) => q.decision !== "none").length;
  const left = queue.length - done;

  // Keyboard: Esc flips back / closes the note; ← → move through the queue.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "TEXTAREA") {
        if (e.key === "Escape") setCorrecting(false);
        return;
      }
      if (e.key === "Escape") { setFlipped(false); setCorrecting(false); }
      if (e.key === "ArrowRight" && queue[idx + 1]) go(queue[idx + 1].id);
      if (e.key === "ArrowLeft" && queue[idx - 1]) go(queue[idx - 1].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, queue]);

  if (loading) return <div className="min-h-dvh bg-busa" aria-busy />;
  if (missing || !prep || !target || !f) {
    return (
      <FlowShell step={3} title="Tinjau temuan" pose="bingung" back={`${base}/laporan`} hint="Temuan ini tidak ketemu."
        action={<ButtonLink href={`${base}/laporan`} size="lg">Ke laporan</ButtonLink>}>
        <div className="info-card grid place-items-center p-10"><Umang pose="bingung" size={140} /></div>
      </FlowShell>
    );
  }

  const name = shortName(target);
  const conflict = f.reason === "conflict";
  const rules = conflict ? conflictRules(f) : [f.rule];
  const measured = f.measured[f.attribute];
  const umangSays = f.suggestion ?? (f.reason ? DICEK_REASON[f.reason] : "");

  async function decide(decision: "accepted" | "corrected") {
    if (!prep) return;
    const findings = prep.findings.map((x) =>
      x.id === f.id ? { ...x, decision, correction_note: decision === "corrected" ? note.trim() || null : null } : x);
    await save({ findings });
    setReaction(decision === "accepted" ? "Sip!" : "Dicatat!");
    setLeaving(true);
    setCorrecting(false);
    setNote("");
    const nextOpen = queue.slice(idx + 1).concat(queue.slice(0, idx)).find((q) => q.id !== f.id && q.decision === "none");
    window.setTimeout(() => {
      setLeaving(false);
      setFlipped(false);
      setReaction(null);
      if (nextOpen) go(nextOpen.id);
    }, 650);
  }

  const allDone = left === 0 || (left === 1 && f.decision === "none" && leaving);

  return (
    <FlowShell
      step={3}
      title="Tinjau temuan"
      subtitle={`Temuan ${idx + 1} dari ${queue.length}`}
      pose={reaction === "Sip!" ? "rayakan" : "cemas"}
      back={`${base}/laporan`}
      banner={hasUnverified(TARGETS.flatMap((t) => t.rules)) ? <UnverifiedBanner /> : undefined}
      hint={left === 0 ? "Semua temuan sudah kamu tinjau. Saatnya mengemas." : "Terima saran Umang, atau koreksi kalau kurang pas. Keputusan tetap di tanganmu."}
      action={left === 0 ? (
        <ButtonLink href={`${base}/kirim`} size="lg">Kemas dan kirim <ArrowRight aria-hidden size={20} /></ButtonLink>
      ) : <Button size="lg" variant="locked">Tinjau {left} temuan lagi</Button>}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col items-center">
          {/* Stacked card */}
          <div className="relative w-full max-w-[640px]">
            <div aria-hidden className="absolute inset-0 translate-x-2 translate-y-3 rotate-1 rounded-[22px] border border-garis bg-ombak-tint" />
            <div aria-hidden className="absolute inset-0 -translate-x-1 translate-y-2 -rotate-1 rounded-[22px] border border-garis bg-[#f7ecd8]" />
            <article key={f.id} aria-live="polite"
              className={`card-in relative min-h-[320px] rounded-[22px] border-2 border-tinta p-6 transition-all duration-500 sm:p-7 ${
                leaving ? (reaction === "Sip!" ? "translate-x-[60%] rotate-6 opacity-0" : "-translate-x-[60%] -rotate-6 opacity-0") : ""
              } ${flipped ? "bg-laut text-white" : "bg-white"}`}>
              {!flipped ? (
                <div className="flex h-full flex-col">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-tinta/20 bg-koral-tint px-3 py-1 text-sm font-extrabold">{attrLabel(f.attribute)}</span>
                    {conflict ? <span className="rounded-full bg-mentari px-2.5 py-0.5 text-xs font-extrabold">Dua aturan beda</span> : <SourceLabel label={f.label} />}
                  </div>
                  <div className="mt-5 grid items-end gap-4 sm:grid-cols-[1fr_auto]">
                    <div>
                      <p className="text-sm font-bold text-tinta-soft">Naskahmu</p>
                      <p className="flex flex-wrap items-center gap-2 text-4xl font-extrabold text-koral-ink sm:text-5xl">
                        {measuredText(f.attribute, measured, f.rule.operator)}
                        {f.attribute === "pages_estimate.value" && <Perkiraan />}
                      </p>
                      <ArrowDown aria-hidden className="my-3 rounded-full border-2 border-tinta" size={26} />
                      <p className="text-sm font-bold text-tinta-soft">{name} minta</p>
                      <p className="text-3xl font-extrabold text-laut">{rules.map((r) => ruleText(r)).join(" atau ")}</p>
                    </div>
                  </div>
                  {umangSays && (
                    <div className="mt-5 flex items-start gap-3">
                      <UmangAvatar pose="ngintip" />
                      <p className="rounded-[14px] border border-ombak/40 bg-busa px-4 py-2.5 font-bold">{umangSays}</p>
                    </div>
                  )}
                  <button type="button" onClick={() => setFlipped(true)} className="mt-6 inline-flex items-center gap-2 self-start font-extrabold text-laut underline-offset-4 hover:underline">
                    <BookOpen aria-hidden size={18} /> Lihat bukti aturan
                  </button>
                </div>
              ) : (
                <div className="flex h-full flex-col gap-4">
                  <p className="text-sm font-bold text-ombak">Bukti dari pedoman</p>
                  <Quote aria-hidden className="text-mentari" size={32} fill="currentColor" />
                  {rules.map((r) => <Evidence key={r.id} rule={r} targetName={name} />)}
                  <Button variant="secondary" size="sm" className="mt-auto self-end" onClick={() => setFlipped(false)}>Balik ke temuan</Button>
                </div>
              )}
            </article>
            {reaction && (
              <span role="status" className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full border-2 border-tinta bg-mentari px-4 py-1 text-lg font-extrabold">
                {reaction}
              </span>
            )}
          </div>

          {correcting ? (
            <div className="mt-6 w-full max-w-[640px] rounded-[16px] border-2 border-tinta bg-white p-4">
              <label htmlFor="note" className="font-extrabold">Apa yang kurang pas?</label>
              <textarea id="note" ref={noteRef} autoFocus value={note} onChange={(e) => setNote(e.target.value)} rows={3}
                placeholder="Misal: margin bawah di template resmi memang 2,5 cm."
                className="mt-2 w-full rounded-[10px] border-2 border-garis p-3 outline-none focus:border-tinta" />
              <div className="mt-3 flex justify-end gap-3">
                <Button variant="secondary" size="sm" onClick={() => setCorrecting(false)}>Batal</Button>
                <Button variant="secondary" size="sm" icon={<Pencil aria-hidden size={15} />} onClick={() => decide("corrected")}>Simpan koreksi</Button>
              </div>
            </div>
          ) : (
            <div className="mt-7 flex gap-4">
              <Button variant="secondary" size="lg" className="!min-w-[160px]" icon={<Pencil aria-hidden size={18} />} onClick={() => setCorrecting(true)} disabled={leaving}>
                Koreksi
              </Button>
              <Button variant="success" size="lg" className="!min-w-[160px]" icon={<Check aria-hidden size={20} strokeWidth={3} />} onClick={() => decide("accepted")} disabled={leaving}>
                {f.result === "dicek" ? "Terima, sudah kucek" : "Terima"}
              </Button>
            </div>
          )}
          {f.decision !== "none" && !leaving && (
            <p className="mt-3 text-sm font-bold text-[#1d6b47]">
              Sudah {f.decision === "accepted" ? "diterima" : "dikoreksi"}{f.correction_note ? `: “${f.correction_note}”` : ""}. Kamu bisa mengubahnya.
            </p>
          )}
        </div>

        <aside className="info-card self-start rounded-[20px] p-5" aria-label="Antrean temuan">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="text-lg font-extrabold">Antrean temuan</h2>
            <span className="text-sm font-bold text-laut">{done} dari {queue.length} beres</span>
          </div>
          <ol className="flex flex-col gap-2.5">
            {queue.map((q, i) => {
              const cur = q.id === f.id;
              const st = STATUS(q, cur);
              return (
                <li key={q.id}>
                  <button type="button" onClick={() => go(q.id)} aria-current={cur ? "true" : undefined}
                    className={`flex w-full items-center gap-3 rounded-[12px] border-2 px-3 py-2.5 text-left ${
                      cur ? "border-tinta bg-busa" : "border-garis bg-[#faf7f4]"}`}>
                    <span className={`grid size-7 shrink-0 place-items-center rounded-full border-2 text-sm font-extrabold ${
                      q.decision !== "none" ? "border-lumut bg-lumut text-white" : "border-tinta"}`}>
                      {q.decision !== "none" ? <Check aria-hidden size={14} strokeWidth={3.5} /> : i + 1}
                    </span>
                    <span className={`min-w-0 flex-1 truncate font-bold ${cur ? "" : "text-tinta-soft"}`}>{attrLabel(q.attribute)}</span>
                    <span className={`text-xs font-bold ${cur ? "text-laut" : q.decision !== "none" ? "text-[#1d6b47]" : "text-tinta-soft"}`}>{st}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          {allDone && <p className="mt-4 flex items-center gap-2 font-extrabold text-[#1d6b47]"><Umang pose="rayakan" size={36} /> Semua beres!</p>}
        </aside>
      </div>
    </FlowShell>
  );
}
