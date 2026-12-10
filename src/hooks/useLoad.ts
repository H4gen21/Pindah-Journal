"use client";
import { useEffect, useRef, useState } from "react";

/** Load async data when `key` changes; `reload()` re-runs it. */
export function useLoad<T>(fn: () => Promise<T>, key = "") {
  const [tick, setTick] = useState(0);
  const [state, setState] = useState<{ data: T | null; error: unknown; loadedFor: string | null }>({
    data: null, error: null, loadedFor: null,
  });
  const fnRef = useRef(fn);
  useEffect(() => { fnRef.current = fn; });

  const token = `${key}#${tick}`;
  useEffect(() => {
    let live = true;
    fnRef.current().then(
      (data) => live && setState({ data, error: null, loadedFor: token }),
      (error) => live && setState({ data: null, error, loadedFor: token }),
    );
    return () => { live = false; };
  }, [token]);

  return {
    data: state.data,
    error: state.error,
    loading: state.loadedFor !== token && state.data === null,
    reload: () => setTick((t) => t + 1),
  };
}
