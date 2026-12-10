// UI strings in Indonesian ("kamu", informal-polite). Evidence wording stays neutral.
import type { DicekReason, Rule } from "@/lib/schema";
import { angka, nilai } from "@/lib/format";

export const ATTRIBUTE_LABEL: Record<string, string> = {
  page_size: "Ukuran kertas",
  "margins_cm.top": "Margin atas",
  "margins_cm.bottom": "Margin bawah",
  "margins_cm.left": "Margin kiri",
  "margins_cm.right": "Margin kanan",
  "body_font.family": "Jenis huruf",
  "body_font.size_pt": "Ukuran huruf",
  line_spacing: "Spasi baris",
  columns: "Jumlah kolom",
  "pages_estimate.value": "Panjang naskah",
  "words.total": "Jumlah kata",
  "words.abstract": "Abstrak",
  keywords: "Kata kunci",
  references: "Daftar pustaka",
  figures: "Gambar",
  tables: "Tabel",
  abstract_count: "Jumlah abstrak",
  metadata_authors: "Identitas penulis",
  similarity: "Similarity",
  ai_statement: "Pernyataan AI",
  language: "Bahasa naskah",
  citation_style: "Gaya sitasi",
  reference_mix: "Sumber rujukan",
  title_words: "Panjang judul",
};

export const UNIT: Record<string, string> = {
  "margins_cm.top": "cm",
  "margins_cm.bottom": "cm",
  "margins_cm.left": "cm",
  "margins_cm.right": "cm",
  "body_font.size_pt": "pt",
  "pages_estimate.value": "halaman",
  "words.total": "kata",
  "words.abstract": "kata",
  keywords: "kata kunci",
  references: "rujukan",
  columns: "kolom",
};

export const CATEGORY_LABEL: Record<string, string> = {
  format: "Format",
  panjang: "Panjang",
  struktur: "Struktur",
  administrasi: "Administrasi",
};

export const attrLabel = (a: string) => ATTRIBUTE_LABEL[a] ?? a;

const LANGUAGE: Record<string, string> = { en: "Inggris", id: "Indonesia" };

const withUnit = (attr: string, v: unknown) => {
  const u = UNIT[attr];
  const s = nilai(v);
  if (attr === "line_spacing" && typeof v === "number") return `${angka(v)} spasi`;
  if (attr === "language" && typeof v === "string") return LANGUAGE[v] ?? v;
  return u ? `${s} ${u}` : s;
};

/** Measured value as shown to the author. Page counts always carry "±". */
export function measuredText(attr: string, v: unknown, operator?: string): string {
  if (operator === "manual") return "Tidak terukur";
  if (attr === "pages_estimate.value" && typeof v === "number") return `±${angka(v, 0)} halaman`;
  if (Array.isArray(v) && UNIT[attr]) return `${v.length} ${UNIT[attr]}`;
  if (attr === "metadata_authors") return Array.isArray(v) && v.length ? `Ada nama (${v.length})` : "Tidak ada nama";
  return withUnit(attr, v);
}

/** The rule's requirement in plain words: "maks. 6 halaman", "3–4 cm", "A4". */
export function ruleText(rule: Pick<Rule, "attribute" | "operator" | "value">): string {
  const { attribute: a, operator: op, value: v } = rule;
  switch (op) {
    case "eq": return withUnit(a, v);
    case "neq": return `bukan ${withUnit(a, v)}`;
    case "lte": return `maks. ${withUnit(a, v)}`;
    case "gte": return `min. ${withUnit(a, v)}`;
    case "between": return withUnit(a, v);
    case "in": return `salah satu: ${nilai(v)}`;
    case "contains": return `memuat "${nilai(v)}"`;
    case "exists": return "wajib ada";
    case "not_exists": return a === "metadata_authors" ? "anonim (tanpa nama)" : "tidak boleh ada";
    case "matches": return `sesuai pola ${nilai(v)}`;
    case "manual":
      return typeof v === "string"
        ? v.replace(/^\s*<=\s*/, "maks. ").replace(/^\s*>=\s*/, "min. ").replace(/^required$/i, "wajib ada")
        : "dicek manual";
  }
}

export function suggestionFor(rule: Rule, measured: unknown): string {
  const label = attrLabel(rule.attribute).toLowerCase();
  if (rule.attribute === "metadata_authors")
    return "Hapus nama penulis dari properti berkas (File › Info › Properties) sebelum dikirim.";
  if (rule.attribute === "pages_estimate.value" && typeof measured === "number" && typeof rule.value === "number")
    return `Pangkas sekitar ${measured - rule.value} halaman.`;
  if (rule.attribute === "words.abstract" && typeof measured === "number" && typeof rule.value === "number")
    return `Pangkas abstrak sekitar ${angka(measured - rule.value, 0)} kata.`;
  return `Ubah ${label} menjadi ${ruleText(rule)}.`;
}

export const DICEK_REASON: Record<DicekReason, string> = {
  no_quote: "Kutipan pedoman belum ada, jadi hasil ini belum bisa dipastikan. Cek sendiri di pedoman.",
  manual: "Tidak bisa diukur dari berkas. Cek sendiri lewat tautan pedoman.",
  conflict: "Dua aturan untuk hal yang sama tidak cocok. Pilih yang berlaku.",
  not_measured: "Nilai ini tidak terbaca dari berkasmu.",
  needs_ai: "Aturan ini perlu ditafsirkan. Tafsiran AI belum tersedia, jadi cek sendiri.",
};

export const LABEL_TEXT = {
  terukur: "Terukur",
  tafsiran_ai: "Tafsiran AI",
  perlu_dicek: "Perlu Dicek",
} as const;

export const RESULT_TEXT = {
  ubah: "Perlu diubah",
  dicek: "Perlu dicek",
  sesuai: "Sesuai",
} as const;

export const STEPS = ["Unggah", "Pilih tujuan", "Periksa", "Perbaiki", "Kirim"] as const;

export const COPY = {
  contohData: "Contoh data, belum diverifikasi",
  contohDataDetail: "Aturan di sini masih contoh. Kutipan dan tautan pedoman belum diisi, jadi semua temuan ditandai Perlu dicek.",
  noGuarantee: "Pindah Jurnal tidak menjamin naskah lolos pemeriksaan portal.",
  segera: "Segera",
};
