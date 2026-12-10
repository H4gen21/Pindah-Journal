"use client";
// Starts the measure worker for one file. The file is read locally and only the
// resulting measurements are kept.
import type { WorkerOut } from "@/workers/measure.worker";
import type { Measurements, PackSource } from "@/lib/schema";

export const MAX_BYTES = 20 * 1024 * 1024;

export type MeasureFail = { code: "wrong_type" | "too_large" | "not_docx" | "corrupt" | "empty"; message: string };

export const FAIL_TEXT: Record<MeasureFail["code"], string> = {
  wrong_type: "Pilih berkas .docx. Kalau naskahmu .doc atau PDF, simpan ulang sebagai .docx di Word.",
  too_large: "Berkas lebih dari 20 MB. Coba kompres gambarnya dulu.",
  not_docx: "Berkas ini bukan .docx yang bisa dibaca. Coba simpan ulang dari Word.",
  corrupt: "Isi berkas rusak. Coba buka dan simpan ulang di Word.",
  empty: "Berkas ini tidak berisi teks.",
};

export function checkFile(file: File): MeasureFail | null {
  if (!/\.docx$/i.test(file.name)) return { code: "wrong_type", message: FAIL_TEXT.wrong_type };
  if (file.size > MAX_BYTES) return { code: "too_large", message: FAIL_TEXT.too_large };
  return null;
}

export function runMeasure(
  file: File,
  onStage: (stage: string) => void,
): Promise<{ measurements: Measurements; pack: PackSource; hash: string }> {
  return new Promise(async (resolve, reject) => {
    const bad = checkFile(file);
    if (bad) return reject(bad);
    const worker = new Worker(new URL("../../workers/measure.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (e: MessageEvent<WorkerOut>) => {
      const m = e.data;
      if (m.type === "stage") onStage(m.stage);
      else {
        worker.terminate();
        if (m.type === "done") resolve({ ...m.result, hash: m.hash });
        else {
          console.error("measure failed:", m.code, m.message);
          reject({ code: m.code, message: FAIL_TEXT[m.code as MeasureFail["code"]] ?? m.message } as MeasureFail);
        }
      }
    };
    worker.onerror = (ev) => {
      console.error("measure worker crashed:", ev.message);
      worker.terminate();
      reject({ code: "corrupt", message: FAIL_TEXT.corrupt } as MeasureFail);
    };
    const buffer = await file.arrayBuffer();
    worker.postMessage({ buffer }, [buffer]);
  });
}
