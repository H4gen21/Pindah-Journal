"use client";
// IndexedDB store (idb-keyval). Everything stays in this browser.
import { createStore, del, get, set } from "idb-keyval";
import type { Manuscript, Preparation, Store, Version } from "./index";

const db = typeof indexedDB !== "undefined" ? createStore("pindah-jurnal", "data") : undefined;
const K = { m: "manuscripts", v: "versions", p: "preparations" } as const;

async function load<T>(key: string): Promise<T[]> {
  if (!db) return [];
  return ((await get(key, db)) as T[] | undefined) ?? [];
}
async function save<T>(key: string, rows: T[]) {
  if (db) await set(key, rows, db);
}

const uid = (p: string) => `${p}_${crypto.randomUUID().slice(0, 8)}`;
const now = () => new Date().toISOString();

export const localStore: Store = {
  async listManuscripts() {
    return (await load<Manuscript>(K.m)).sort((a, b) => b.created_at.localeCompare(a.created_at));
  },
  async getManuscript(id) {
    return (await load<Manuscript>(K.m)).find((m) => m.id === id) ?? null;
  },
  async createManuscript(m) {
    const rows = await load<Manuscript>(K.m);
    const row: Manuscript = { ...m, id: uid("ms"), created_at: now() };
    await save(K.m, [...rows, row]);
    return row;
  },
  async latestVersion(manuscriptId) {
    const vs = (await load<Version>(K.v)).filter((v) => v.manuscript_id === manuscriptId);
    return vs.sort((a, b) => b.n - a.n)[0] ?? null;
  },
  async getVersion(id) {
    return (await load<Version>(K.v)).find((v) => v.id === id) ?? null;
  },
  async addVersion(v) {
    const rows = await load<Version>(K.v);
    const n = rows.filter((r) => r.manuscript_id === v.manuscript_id).length + 1;
    const row: Version = { ...v, id: uid("ver"), n, uploaded_at: now() };
    await save(K.v, [...rows, row]);
    return row;
  },
  async listPreparations(manuscriptId) {
    const rows = await load<Preparation>(K.p);
    return (manuscriptId ? rows.filter((p) => p.manuscript_id === manuscriptId) : rows).sort((a, b) =>
      b.started_at.localeCompare(a.started_at),
    );
  },
  async getPreparation(id) {
    return (await load<Preparation>(K.p)).find((p) => p.id === id) ?? null;
  },
  async createPreparation(p) {
    const rows = await load<Preparation>(K.p);
    const row: Preparation = { ...p, id: uid("prep"), status: "ready", pack: { copied: {}, authors: "" }, started_at: now(), sent_at: null };
    await save(K.p, [...rows, row]);
    return row;
  },
  async updatePreparation(id, patch) {
    const rows = await load<Preparation>(K.p);
    const i = rows.findIndex((p) => p.id === id);
    if (i < 0) throw new Error("not_found");
    rows[i] = { ...rows[i], ...patch };
    await save(K.p, rows);
    return rows[i];
  },
  async deleteAll() {
    if (!db) return;
    await Promise.all([del(K.m, db), del(K.v, db), del(K.p, db)]);
  },
};
