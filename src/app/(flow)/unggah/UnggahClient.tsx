"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, CloudUpload, FileText, RotateCcw, ShieldCheck } from "lucide-react";
import { FlowShell } from "@/components/layout/FlowShell";
import { Button } from "@/components/ui/Button";
import { Perkiraan } from "@/components/ui/bits";
import { Umang } from "@/components/umang/Umang";
import { runMeasure, type MeasureFail } from "@/lib/measure/client";
import { store } from "@/lib/store";
import { useLoad } from "@/hooks/useLoad";
import type { Measurements, PackSource } from "@/lib/schema";
import { angka } from "@/lib/format";

const STAGES: [string, string][] = [
  ["buka", "Membuka berkas"],
  ["halaman", "Ukuran kertas dan margin"],
  ["huruf", "Huruf dan spasi"],
  ["teks", "Teks, abstrak, dan bagian"],
  ["isi", "Gambar, tabel, rujukan"],
  ["properti", "Properti berkas"],
];

type State =
  | { kind: "idle" }
  | { kind: "measuring"; file: File; stage: string }
  | { kind: "done"; file: File; m: Measurements; pack: PackSource; hash: string }
  | { kind: "error"; file?: File; fail: MeasureFail };

function Summary({ m, fileName }: { m: Measurements; fileName: string }) {
  const rows: [string, React.ReactNode][] = [
    ["Panjang", <span key="p" className="inline-flex items-center gap-2">±{angka(m.pages_estimate.value)} halaman <Perkiraan /></span>],
    ["Kata", `${angka(m.words.total)} kata`],
    ["Abstrak", m.abstract_count ? `${angka(m.words.abstract)} kata` : "tidak ketemu"],
    ["Rujukan", `${m.references} entri`],
    ["Kertas", `${m.page_size ?? "?"}, ${m.columns} kolom`],
    ["Huruf", `${m.body_font.family ?? "?"} ${m.body_font.size_pt ? angka(m.body_font.size_pt) + " pt" : ""}`],
    ["Margin (atas, bawah, kiri, kanan)", m.margins_cm ? `${angka(m.margins_cm.top)} · ${angka(m.margins_cm.bottom)} · ${angka(m.margins_cm.left)} · ${angka(m.margins_cm.right)} cm` : "?"],
    ["Kata kunci", m.keywords.length ? `${m.keywords.length} kata kunci` : "tidak ketemu"],
  ];
  return (
    <div className="flex h-full flex-col gap-4 p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <CheckCircle2 aria-hidden className="text-lumut" size={28} />
        <div className="min-w-0">
          <p className="text-xl font-extrabold">Naskahmu sudah diukur</p>
          <p className="flex items-center gap-1.5 truncate text-sm text-tinta-soft"><FileText aria-hidden size={15} /> {fileName}</p>
        </div>
      </div>
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <div key={k} className="info-card px-4 py-3">
            <dt className="text-sm font-bold text-tinta-soft">{k}</dt>
            <dd className="text-lg font-extrabold">{v}</dd>
          </div>
        ))}
      </dl>
      {m.warnings.length > 0 && (
        <ul className="text-sm text-tinta-soft">
          {m.warnings.map((w) => <li key={w} className="flex gap-2"><AlertCircle aria-hidden size={16} className="mt-0.5 shrink-0" />{w}</li>)}
        </ul>
      )}
    </div>
  );
}

export function UnggahClient() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<State>({ kind: "idle" });
  const [drag, setDrag] = useState(false);
  const [origin, setOrigin] = useState<string>("");
  const [other, setOther] = useState("");
  const [saving, setSaving] = useState(false);

  const { data: history } = useLoad(async () => {
    const ms = await store.listManuscripts();
    return [...new Set(ms.map((m) => m.rejected_from).filter((x): x is string => !!x))].slice(0, 3);
  });

  async function take(file: File | undefined) {
    if (!file) return;
    setState({ kind: "measuring", file, stage: "buka" });
    try {
      const r = await runMeasure(file, (stage) => setState({ kind: "measuring", file, stage }));
      setState({ kind: "done", file, m: r.measurements, pack: r.pack, hash: r.hash });
    } catch (e) {
      setState({ kind: "error", file, fail: e as MeasureFail });
    }
  }

  async function next() {
    if (state.kind !== "done") return;
    setSaving(true);
    const rejected_from = (origin === "__other" ? other : origin).trim() || null;
    const title = state.pack.title?.slice(0, 200) || state.file.name.replace(/\.docx$/i, "");
    const ms = await store.createManuscript({ title, rejected_from });
    await store.addVersion({
      manuscript_id: ms.id, file_name: state.file.name, file_hash: state.hash,
      measurements: state.m, pack_source: state.pack,
    });
    router.push(`/cangkang?naskah=${ms.id}`);
  }

  const options = history ?? [];
  const stageIdx = state.kind === "measuring" ? STAGES.findIndex(([k]) => k === state.stage) : -1;

  return (
    <FlowShell
      step={1}
      title="Naskah baru"
      subtitle="Unggah versi yang ditolak"
      pose={state.kind === "measuring" ? "ukur" : state.kind === "done" ? "halo" : "tidur"}
      back="/beranda"
      hint={state.kind === "done" ? "Sip, sudah diukur. Sekarang pilih cangkang barunya." : "Unggah naskahnya, Umang yang mengukur."}
      action={
        state.kind === "done" ? (
          <Button size="lg" onClick={next} disabled={saving}>Pilih cangkang <ArrowRight aria-hidden size={20} /></Button>
        ) : (
          <Button size="lg" variant="locked">Unggah naskah dulu</Button>
        )
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_400px]">
        {/* Drop zone */}
        <section
          aria-label="Berkas naskah"
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); take(e.dataTransfer.files[0]); }}
          className={`min-h-[420px] rounded-[20px] border-2 border-dashed border-tinta bg-white transition-colors ${drag ? "bg-ombak-tint" : ""}`}
        >
          <input ref={input} type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="sr-only" onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} id="docx" />

          {state.kind === "idle" && (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
              <span className="grid size-28 place-items-center rounded-full border-4 border-ombak bg-white">
                <span className="grid size-[88px] place-items-center rounded-full border-2 border-tinta bg-ombak"><CloudUpload aria-hidden size={36} /></span>
              </span>
              <p className="mt-3 text-2xl font-extrabold">Tarik berkas .docx ke sini</p>
              <p className="text-tinta-soft">Versi yang ditolak, apa adanya</p>
              <Button variant="band" className="mt-2" onClick={() => input.current?.click()} icon={<FileText aria-hidden size={18} />}>Pilih berkas</Button>
            </div>
          )}

          {state.kind === "measuring" && (
            <div className="flex h-full flex-col items-center justify-center gap-4 p-8" aria-live="polite">
              <Umang pose="ukur" size={140} className="animate-bounce [animation-duration:1.6s]" />
              <p className="text-xl font-extrabold">Umang sedang mengukur…</p>
              <ol className="w-full max-w-sm space-y-1.5">
                {STAGES.map(([k, label], i) => (
                  <li key={k} className={`flex items-center gap-2 text-sm font-bold ${i < stageIdx ? "text-lumut" : i === stageIdx ? "text-tinta" : "text-tinta-soft/60"}`}>
                    {i < stageIdx ? <CheckCircle2 aria-hidden size={16} /> : <span className={`size-4 rounded-full border-2 ${i === stageIdx ? "border-mentari bg-mentari" : "border-current"}`} />}
                    {label}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {state.kind === "done" && (
            <div className="flex h-full flex-col">
              <Summary m={state.m} fileName={state.file.name} />
              <div className="mt-auto px-6 pb-6 sm:px-8">
                <Button variant="secondary" size="sm" icon={<RotateCcw aria-hidden size={15} />} onClick={() => input.current?.click()}>Ganti berkas</Button>
              </div>
            </div>
          )}

          {state.kind === "error" && (
            <div role="alert" className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
              <Umang pose="bingung" size={130} />
              <p className="text-xl font-extrabold">Berkas belum bisa diukur</p>
              <p className="max-w-md text-tinta-soft">{state.fail.message}</p>
              <Button variant="band" onClick={() => input.current?.click()} icon={<FileText aria-hidden size={18} />}>Pilih berkas lain</Button>
            </div>
          )}
        </section>

        <div className="flex flex-col gap-5">
          <fieldset className="touchable rounded-[16px] bg-white p-5">
            <legend className="float-left mb-3 w-full text-lg font-extrabold">Ditolak dari mana?</legend>
            <div className="clear-both flex flex-col gap-2.5">
              {[...options, "__other"].map((o) => {
                const checked = origin === o;
                return (
                  <label key={o} className={`flex h-12 cursor-pointer items-center gap-3 rounded-[12px] border-2 px-4 font-bold ${
                    checked ? "border-tinta bg-[#e9e8fb]" : "border-garis"}`}>
                    <input type="radio" name="origin" value={o} checked={checked} onChange={() => setOrigin(o)} className="size-4 accent-tinta" />
                    {o === "__other" ? (options.length ? "Lainnya" : "Tulis namanya") : o}
                  </label>
                );
              })}
              {origin === "__other" && (
                <input autoFocus value={other} onChange={(e) => setOther(e.target.value)} placeholder="Nama jurnal atau konferensi"
                  className="h-12 rounded-[12px] border-2 border-tinta px-4 font-bold" aria-label="Nama jurnal atau konferensi" />
              )}
              <p className="text-sm text-tinta-soft">Boleh dikosongkan.</p>
            </div>
          </fieldset>

          <div className="relative overflow-hidden rounded-[16px] border-2 border-tinta bg-[#2e3d77] p-5 text-white">
            <p className="flex items-center gap-2 text-lg font-extrabold"><ShieldCheck aria-hidden size={20} className="text-mentari" /> Diukur di perangkat ini</p>
            <p className="mt-1 max-w-[220px] text-white/85">Isi naskah tidak dikirim ke server. Yang disimpan hanya hasil ukurnya.</p>
            <Umang pose="aman" size={110} className="absolute -bottom-2 right-2" />
          </div>
        </div>
      </div>
    </FlowShell>
  );
}
