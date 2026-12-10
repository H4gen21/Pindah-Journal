"use client";
import { useCallback, useState } from "react";
import { store, type Preparation } from "@/lib/store";
import { getTarget } from "@/lib/targets";
import { useLoad } from "./useLoad";

/** Preparation + its target, version and manuscript. `save` patches it in the store and in memory. */
export function usePrep(prepId: string) {
  const { data, loading } = useLoad(async () => {
    const prep = await store.getPreparation(prepId);
    if (!prep) return null;
    const [version, manuscript] = await Promise.all([store.getVersion(prep.version_id), store.getManuscript(prep.manuscript_id)]);
    return { prep, version, manuscript, target: getTarget(prep.target_id) };
  }, prepId);

  const [override, setOverride] = useState<Preparation | null>(null);
  const prep = override && override.id === prepId ? override : data?.prep ?? null;

  const save = useCallback(async (patch: Partial<Preparation>) => {
    const next = await store.updatePreparation(prepId, patch);
    setOverride(next);
    return next;
  }, [prepId]);

  return { loading, missing: !loading && !data, prep, version: data?.version ?? null, manuscript: data?.manuscript ?? null, target: data?.target ?? null, save };
}

/** Findings the author still has to look at: ubah and dicek. */
export const reviewable = (p: Preparation) => p.findings.filter((f) => f.result !== "sesuai");
