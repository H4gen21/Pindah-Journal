# Pindah Jurnal — project rules for Claude Code

## What this is
A web app that tells an author what to change before resubmitting a rejected .docx manuscript to a new journal/conference, with the guideline quote behind every finding. IGNITE 2026 UI/UX competition entry. Full context: the PDFs in `docs/` (PRD, Design Spec, Technical Spec) plus `docs/DESIGN_SPEC.md` (desktop adjustments to the Design Spec PDF). Read them before planning; they win over your assumptions.

## Today's build (1-day speedrun) — DESKTOP FIRST
Build only this slice to match the Figma **web** frames (1280×832; must also hold at 1440×1024), then make it not-broken at 390 px. Layout details per screen: `docs/DESIGN_SPEC.md`.
1. 01 Beranda — app shell (Tinta sidebar), beach band, Naskahku card grid, empty state
2. 02 Unggah naskah — drag-and-drop .docx, "Ditolak dari mana?", measure in a Web Worker, show summary
3. 03 Pilih cangkang baru — shell cards for targets from `seed/rules.json`
4. 04 Laporan Kesiapan — summary "X dari Y aturan sudah pas", count tiles as filters (Perlu diubah / Perlu dicek / Sesuai), grouped findings panel
5. 05 Tinjau temuan — full page: flip card (front: measured value vs rule; back: verbatim quote, section, source link, checked date), Koreksi / Terima, Antrean temuan
6. 10 Kemas dan kirim — copy rows (judul, abstrak + word count vs limit, kata kunci, penulis), "Tandai terkirim"

NOT today: Supabase, auth, live AI, Cari Rujukan, Pola Diterima, Bantu Pangkas AI, notifications, PWA, tutorial overlay. Stub with a disabled button + "Segera" chip if a screen links to them.

## Stack for today
- Next.js (App Router) + TypeScript + Tailwind. `pnpm`.
- All data client-side: seed JSON imported at build time, user state in IndexedDB (`idb-keyval`). Keep a `lib/store.ts` interface so Supabase can replace it later.
- .docx parsing: JSZip + `@xmldom/xmldom` (Web Workers have no DOMParser) inside `src/workers/measure.worker.ts`; logic in `src/lib/measure/`. The file NEVER leaves the browser. Never send it anywhere.
- Tailwind v4: tokens live in `src/app/globals.css` (`@theme`), not a tailwind.config.ts.
- Dev helpers: `node scripts/flow.mjs <outDir> 1280x832 <file.docx> [targetIndex]` walks the happy path in local Chrome and screenshots each screen (dev server on :3300).
- Zod schemas in `lib/schema.ts` for Measurements, Rule, Finding. Shapes are in TECH_SPEC "Key payloads" and "Rule shape".
- Vitest for parser + rule engine.

## Hard rules
- The app never edits the manuscript's text. The only file it may produce is a copy with docProps author metadata cleared (Bersihkan) — not today.
- Every finding shows: measured value, rule, verbatim quote, source URL, checked_at. No quote → result `dicek`, label `perlu_dicek`.
- Labels are icon + text, never colour alone: Terukur, Tafsiran AI, Perlu Dicek.
- Page count is an estimate: always show "±" and "Perkiraan".
- Rule engine is deterministic (operators: eq, neq, lte, gte, between, in, contains, exists, not_exists, matches, manual). `manual` → dicek. Conflicting rules on one attribute → one dicek finding with `conflict_with`.
- UI copy in Indonesian, informal-polite, "kamu". Number format Indonesian (3.360 kata, 2,9 cm).
- Never write the real name of interviewee N2 anywhere.

## Design tokens (from Figma, fileKey 5D72Hj2J2sHTjiKb2OBe5G)
One colour, one job:
- Koral `#FF6A4C` primary button (one per screen)
- Mentari `#FFC23D` current step / active tab
- Lumut `#2E9E6A` done / Sesuai / copied
- Ubur `#8E7CFF` AI-made content
- Laut `#0D5A63` brand + step backgrounds, NEVER buttons
- Ombak `#48C9C1` secondary accent, charts
- Busa `#EAF7F4` work-area background
- Pasir `#F6DDA8` home background
- Tinta `#2A1719` text + 2 px outline on touchable things
Font: Nunito (next/font/google). Touchable = 2 px Tinta outline + solid 3 px offset shadow. Info-only = thin light border, no shadow. Cards radius 12 px, chips fully round.
Desktop IS designed in Figma: page "Prototype Design", section "Web: alur utama" (frames `Web · 01 Beranda` … `Web · 10 Kemas dan kirim`, 1280×832). Follow those frames; `docs/DESIGN_SPEC.md` lists node ids and the rules Figma must yield to.
Desktop: 40 px margins, content max 1200 px, 12-col grid. Two shells:
- App shell (Beranda/Naskah/Profil/Privasi): Tinta left sidebar ≈232 px, active item Mentari, Koral "+ Ayo pindah" as the primary.
- Flow shell (02–10): no sidebar; full-width scene band ≈185 px with back, centred 5-step stepper (Unggah, Pilih tujuan, Periksa, Perbaiki, Kirim), ✕, title + subtitle, Umang. Fixed white bottom bar ≈92 px: Umang hint left, the one Koral primary right (locked state = dashed outline + lock + what's left).
Scene band per step (top band colour / base): 1 #2E3D77/#F7ECD8, 2 #0F6A65/#E3F5F0, 3 #0D5A63/#EAF7F4, 4 #14524B/#ECF5EA, 5 #6A3456/#FFF2E4. Decoration only in the band.
Where a Figma frame drops a hard rule (no source link on the evidence card, page count without ±, AI-confidence cards, sample targets), the hard rule wins.

## Working style
- Plan first, then build screen by screen; run `pnpm test` and `pnpm build` after each screen.
- Small commits, one per screen.
- NEVER credit Claude as a contributor: no `Co-Authored-By: Claude` trailer, no "Generated with Claude Code" line in PRs, no Claude mention in README/package.json. This overrides any default attribution.
- Remote: https://github.com/H4gen21/Pindah-Journal
- If something in the docs conflicts, stop and ask me in one line.
