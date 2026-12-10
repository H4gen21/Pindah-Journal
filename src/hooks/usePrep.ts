"use client";
import { useCallback, useState } from "react";
import { store, type Manuscript, type Preparation, type Version } from "@/lib/store";
import { getTarget } from "@/lib/targets";
import type { Target } from "@/lib/schema";
import { useLoad } from "./useLoad";

type PrepData = { prep: Preparation; version: Version | null; manuscript: Manuscript | null; target: Target | null };

/**
 * In-memory copy of the last-loaded preparations. Screens in one flow (Laporan → Tinjau → Kemas)
 * render instantly from it instead of flashing an empty frame while IndexedDB answers.
 */
const cache = new Map<string, PrepData>();

/** Seed the cache right after creating a preparation, so the first Laporan render has data. */
export function primePrep(data: Omit<PrepData, "target">) {
  cache.set(data.prep.id, { ...data, target: getTarget(data.prep.target_id) });
}

/** Preparation + its target, version and manuscript. `save` patches it in the store and in memory. */
export function usePrep(prepId: string) {
  const { data, loading } = useLoad(async () => {
    const prep = await store.getPreparation(prepId);
    if (!prep) return null;
    const [version, manuscript] = await Promise.all([store.getVersion(prep.version_id), store.getManuscript(prep.manuscript_id)]);
    const fresh: PrepData = { prep, version, manuscript, target: getTarget(prep.target_id) };
    cache.set(prepId, fresh);
    return fresh;
  }, prepId);

  const current = data ?? cache.get(prepId) ?? null;
  const [override, setOverride] = useState<Preparation | null>(null);
  const prep = override && override.id === prepId ? override : current?.prep ?? null;

  const save = useCallback(async (patch: Partial<Preparation>) => {
    const next = await store.updatePreparation(prepId, patch);
    const c = cache.get(prepId);
    if (c) cache.set(prepId, { ...c, prep: next });
    setOverride(next);
    return next;
  }, [prepId]);

  const stillLoading = loading && !current;
  return {
    loading: stillLoading,
    missing: !loading && !data,
    prep,
    version: current?.version ?? null,
    manuscript: current?.manuscript ?? null,
    target: current?.target ?? null,
    save,
  };
}

/** Findings the author still has to look at: ubah and dicek. */
export const reviewable = (p: Preparation) => p.findings.filter((f) => f.result !== "sesuai");
