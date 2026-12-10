/// <reference lib="webworker" />
// Runs in the browser only. The file never leaves the device: no fetch, no upload.
import { MeasureError, fileHash, measureDocx } from "@/lib/measure";

export type WorkerIn = { buffer: ArrayBuffer };
export type WorkerOut =
  | { type: "stage"; stage: string }
  | { type: "done"; result: Awaited<ReturnType<typeof measureDocx>>; hash: string }
  | { type: "error"; code: string; message: string };

const post = (m: WorkerOut) => (self as unknown as DedicatedWorkerGlobalScope).postMessage(m);

self.onmessage = async (e: MessageEvent<WorkerIn>) => {
  try {
    const { buffer } = e.data;
    const hash = await fileHash(buffer);
    const result = await measureDocx(buffer, (stage) => post({ type: "stage", stage }));
    post({ type: "done", result, hash });
  } catch (err) {
    if (err instanceof MeasureError) post({ type: "error", code: err.code, message: err.message });
    else {
      console.error("measure worker:", err);
      post({ type: "error", code: "corrupt", message: String((err as Error)?.message ?? err) });
    }
  }
};
