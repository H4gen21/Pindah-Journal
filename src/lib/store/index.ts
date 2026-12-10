// Store interface. Today: IndexedDB on the device (local.ts). Later: Supabase (supabase.ts).
import type { Finding, Measurements, PackSource } from "@/lib/schema";

export interface Manuscript {
  id: string;
  title: string;
  rejected_from: string | null;
  created_at: string;
}

export interface Version {
  id: string;
  manuscript_id: string;
  n: number;
  file_name: string;
  file_hash: string;
  measurements: Measurements;
  /** Title/abstract/keywords for copying on Kemas. Stays on this device. */
  pack_source: PackSource;
  uploaded_at: string;
}

export interface Pack {
  copied: Record<string, boolean>;
  authors: string;
}

export interface Preparation {
  id: string;
  manuscript_id: string;
  version_id: string;
  target_id: string;
  status: "draft" | "checking" | "ready" | "sent";
  findings: Finding[];
  pack: Pack;
  started_at: string;
  sent_at: string | null;
}

export interface Store {
  listManuscripts(): Promise<Manuscript[]>;
  getManuscript(id: string): Promise<Manuscript | null>;
  createManuscript(m: Omit<Manuscript, "id" | "created_at">): Promise<Manuscript>;
  latestVersion(manuscriptId: string): Promise<Version | null>;
  getVersion(id: string): Promise<Version | null>;
  addVersion(v: Omit<Version, "id" | "n" | "uploaded_at">): Promise<Version>;
  listPreparations(manuscriptId?: string): Promise<Preparation[]>;
  getPreparation(id: string): Promise<Preparation | null>;
  createPreparation(p: Omit<Preparation, "id" | "started_at" | "sent_at" | "status" | "pack">): Promise<Preparation>;
  updatePreparation(id: string, patch: Partial<Omit<Preparation, "id">>): Promise<Preparation>;
  deleteAll(): Promise<void>;
}

export { localStore as store } from "./local";
