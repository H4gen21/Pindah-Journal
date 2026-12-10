# Pindah Jurnal — Design Spec (adjusted to Figma web frames)

Dec 10, 2026. Replaces the "Desktop (proposed)" parts of `Pindah Jurnal — Design Spec (1).pdf`. Everything in the PDF that this file does not change still applies (tokens, type scale, states table, micro-interactions, content and accessibility rules).

**Source of truth for layout:** Figma file `5D72Hj2J2sHTjiKb2OBe5G`, page *Prototype Design*, sections **Web: alur utama**, **Web: kasus khusus**, **Web: layar pendukung**, **Web: ekstensi browser**. Desktop frames are 1280 × 832. Mobile frames (402 × 874) stay in **Alur utama**, **Kasus khusus**, **Layar pendukung**.

**Order of authority when they disagree:** (1) the hard rules in `CLAUDE.md` and the "Rules Figma must yield to" section below, (2) the Figma web frames, (3) the PDF spec.

Pixel values marked ≈ were read off 1280-wide screenshots (the frames don't expose layers through the API). Use `get_design_context` on the frame when exact values matter.

## Breakpoints and grids

| Breakpoint | Width | Layout | Figma |
|---|---|---|---|
| Mobile | 360–767 px | 4 col, 16 px gutter, 20 px margins. Bottom tab bar on Beranda/Naskah/Profil; flow screens hide it | 402 × 874 (designed) |
| Tablet | 768–1023 px | Mobile layout, content max 680 px | not designed |
| Desktop | 1024 px and up | 12 col, 24 px gutter, **40 px** side margins, content max 1200 px centred. Scene band and bottom bar run full-bleed | **1280 × 832 (designed)** |

Build and check desktop at 1280 × 832 first, then confirm it holds at 1440 × 1024 (content centres, band and bar stretch).

Spacing scale: 4, 8, 12, 16, 24, 32, 48 px.

## Two desktop shells

### Shell A — app shell (Beranda, Naskah, Profil, Privasi)
Frame: `Web · 01 Beranda` (182:427786).
- **Left sidebar ≈232 px, Tinta background.** Logo + "Pindah Jurnal" at the top; nav Beranda / Naskah / Profil. The active item is a Mentari pill. Below the nav sits a full-width Koral **"+ Ayo pindah"** button, the screen's one primary. **Privasi** is pinned to the bottom.
- **Top right:** notification bell with a count badge, and an avatar (initials, Ombak).
- **Beach scene band** behind the greeting: sky, sea, then the sand (Pasir) the content sits on. Greeting "Selamat pagi / Halo, {nama}", nearest-deadline chip (Mentari, clock icon), and a "Naskah ditolak? Carikan cangkang baru" card with an "Ayo pindah" button. Umang is waving on the right.
- **Naskahku:** 3-column grid of manuscript cards, with a legend "Wajah Umang = statusnya". Each card shows an Umang face on a tinted tile (Ombak tint = in progress, Koral tint = rejected, Lumut tint = published), the title, a status line, and either a progress bar with %, "Mulai pindah →", or "✓ Terbit".

### Shell B — flow shell (02 to 10, E1, E2)
Frames: `Web · 02` to `Web · 10`.
- **No sidebar.** Full-width **scene band ≈185 px** in the step's colour (table below). Inside the band:
  - top-left back button (white square, Tinta outline + shadow)
  - top-right close ✕ (same style)
  - **centred 5-step stepper**: done steps get a Ombak circle with a tick, the current step is a Mentari circle on a darker pill, upcoming steps are outlined numbers. Steps are joined by a solid line when done and a dashed line when upcoming.
  - title (ExtraBold, white, 28 px) and subtitle on the left
  - Umang pose on the right
  - decoration only in the band
- **Work area** on the step's base colour, 40 px margins, usually a 2-column layout: main column plus a ≈360–400 px side column.
- **Bottom action bar ≈92 px**, white, fixed, full-bleed, with a thin top border:
  - left: Umang avatar (40 px circle) plus a one-line hint in Umang's voice
  - right: **the primary button (Koral)**. When the step isn't finished yet, it shows as a **locked state**: dashed Tinta outline, light fill, lock icon, and a label that says what is left ("Unggah naskah dulu", "Tinjau 5 temuan lagi", "Kemas 5 lagi").
  - This replaces the PDF's "primary action top right of content area".

**Step names (stepper):** 1 Unggah · 2 Pilih tujuan · 3 Periksa · 4 Perbaiki · 5 Kirim.

## Scene per step (unchanged colours)

| Step | Stepper label | Scene | Band / base | Screens |
|---|---|---|---|---|
| 1 | Unggah | Pantai subuh | #2E3D77 / #F7ECD8 | 02 |
| 2 | Pilih tujuan | Kolam pasang | #0F6A65 / #E3F5F0 | 03, E2 |
| 3 | Periksa | Terumbu | #0D5A63 / #EAF7F4 | 04, 05, 06, E1 |
| 4 | Perbaiki | Hutan kelp | #14524B / #ECF5EA | 07, 08, 09 |
| 5 | Kirim | Dermaga senja | #6A3456 / #FFF2E4 | 10 |

## Screens in today's slice (desktop = Figma web frame)

| No | Screen | Figma web frame(s) | Desktop layout |
|---|---|---|---|
| 01 | Beranda | 182:427786; notifications 182:427866 | Shell A. Beach band + Naskahku card grid. Empty state: Umang "halo" + "Belum ada naskah. Unggah naskah yang ditolak untuk mulai." + Ayo pindah |
| 02 | Unggah naskah — "Naskah baru / Unggah versi yang ditolak" | 182:428157, states 182:428227–182:428923 | Left (≈8 col): dashed **drop zone**, Ombak upload icon in a ring, "Tarik berkas .docx ke sini", "Versi yang ditolak, apa adanya", button "Pilih berkas" (step-band navy, secondary). Right (≈400 px): **"Ditolak dari mana?"** radio list (selected = tinted fill + Tinta outline; options from history + "Lainnya"), then the **"Diukur di perangkat ini"** card ("Isi naskah tidak dikirim ke server", Umang with padlock). After a file: two measuring animations, then the measured summary. Bar: locked "Unggah naskah dulu", then Koral "Lanjut" |
| 03 | Pilih cangkang baru — "Cangkang baru / Untuk {judul}" | 182:428988, 182:429081, 182:429174 | Header row: "N cangkang cocok" + legend "Ukuran cangkang = batas halaman", search field on the right. **3-column shell cards**: fit tag ("Pangkas 1 hlm" Koral tint / "Langsung muat" Lumut tint), shell illustration scaled by page limit, name, type (Konferensi IEEE / Jurnal OJS, Sinta 2), deadline with calendar icon, two info tiles (halaman maks., similarity). Selected card: Koral-tint fill + heavier shadow. Bar hint: fit note + "Pedoman dicek {tanggal}". Primary "Coba cangkang ini →" |
| 04 | Laporan Kesiapan — "Hampir muat / Untuk {target}" | 182:429267; 182:429432 (2 perlu dicek); 182:429547 (14 sesuai) | Left column ≈380 px: summary card (shell icon, **"14 dari 21 aturan sudah pas"**, segmented bar, one segment per rule, coloured by result) plus three **count tiles as filters**: Perlu diubah (Koral dot), Perlu dicek (Ubur dot), Sesuai (Lumut dot). The selected tile is tinted with a chevron. Under them, the info-only card "Pedoman {target}, Dibaca dari situs resmi, dicek {tanggal}". Right panel: findings of the selected group. *Perlu diubah* = "Ini yang bikin naskahmu sempit": page strip (pages as sheets, a "batas N" marker, overflow pages in Koral with "+1"), abstract bar (Ombak fill to the limit marker, Koral overflow), then small admin cards (Pernyataan AI, Gaya sitasi, Identitas penulis, each showing "now → needed" chips). *Perlu dicek* = "Umang ragu, kamu yang putuskan": cards with a label chip, and conflicts as "Dua aturan beda" cards with a balance icon. Primary "Mulai perbaiki →" |
| 05 | Tinjau temuan — "Tinjau temuan / Temuan 1 dari N" | 182:429685; evidence 182:429785; all reviewed 182:430673; accept/correct animations 182:430818… | **Full page, not a side panel.** Left: stacked finding card. Front: category chip, "Naskahmu" big Koral value (e.g. "7 halaman"), ↓, "{target} minta" Laut value, Umang hint bubble, link "Lihat bukti aturan". Back (flip), on a **Laut card**: "Bukti dari pedoman", Mentari quote mark, verbatim quote, source line "{pedoman}, bagian {section} · Dicek {tanggal}", button "Balik ke temuan". Under the card: **Koreksi** (white, pencil) and **Terima** (Lumut fill, tick). Right column ≈360 px: **"Antrean temuan"**, "0 dari N beres", numbered rows with status (Sedang ditinjau / Menunggu / Diterima / Dikoreksi). Terima or Koreksi slides the card out with "Sip!" or "Dicatat!". Bar: locked "Tinjau N temuan lagi", then Koral to Kirim |
| 10 | Kemas dan kirim — "Kemas dan kirim / Salin ke formulir {target}" | 182:439896 | Left ≈380 px: "Kirim ke" card (target, deadline with days left, stamp-style target icon, line "Pengirim **disembunyikan**, sesuai aturan anonim" for anonymous targets); "Paket dikemas 0/5" card with progress; (extension button: not today); footnote "Umang tidak pernah mengirim sendiri". Right: "Isi paket, urut seperti formulir", "0 dari N", numbered rows (field label, value, **Salin** chip in Mentari; it turns Lumut "Tersalin" once copied). Bar: locked "Kemas N lagi", then Koral "Tandai terkirim", then full-screen "Naskahmu sudah pindah!" |

Other web frames (P1, 06–09, E1, E2, P2–P4, X1, X2) exist in Figma. They are out of today's slice; link to them with a disabled button and a "Segera" chip.

## Rules Figma must yield to (keep these even where a frame omits them)

1. **Evidence shows everything.** The Figma evidence card shows the quote, section and date, but no link. Add a **source link** ("Buka pedoman ↗" to `source_url`) on the card back. Every finding still shows measured value, rule, verbatim quote, source URL and `checked_at`. No quote means result `dicek`, label Perlu Dicek.
2. **Page count is an estimate.** Wherever Figma shows "7 halaman" or "7 dari maks. 6 halaman", render **"±7 halaman"** with a "Perkiraan" tag.
3. **Labels are icon + text:** Terukur, Tafsiran AI, Perlu Dicek. Count-tile dots always sit next to their text label.
4. **No live AI today.** Items Figma draws as *Tafsiran AI* (topic fit with a confidence bar, AI statement draft) become **Perlu Dicek / manual**: no confidence bar, and no Umang-written text in the Kemas rows. Ubur stays reserved for AI content.
5. **Seed data, not Figma sample data.** Targets come from `seed/rules.json` (ComTech, SST UAI). Figma's NusaTech / SmartSys / Jurnal Teknologi Nusantara are illustration only. While any rule has `verify: true`, show the banner **"Contoh data, belum diverifikasi"**.
6. **Kemas rows for today:** Judul, Abstrak (word count vs limit, e.g. "148 dari 150 kata"), Kata kunci, Penulis. Show *Pernyataan AI* and *Naskah PDF anonim* as disabled rows with "Segera". When the target is anonymous, the Penulis row reminds the author to fill authors only in the portal's metadata form.
7. **One primary per screen**, in Koral, in the bottom action bar (flow) or the sidebar (app shell). Terima (Lumut) and Salin (Mentari) are secondary actions in their meaning colours. Laut is never a button fill. The Laut evidence card is a card, not a button.
8. **Keyboard:** Esc flips the evidence card back, then closes overlays; ← / → move through the Antrean; the stepper and the back and ✕ buttons are focusable with visible focus rings.
9. Indonesian copy and number format, "kamu", never promise acceptance, and never write interviewee N2's real name.

## Touchable vs info, type, components
Unchanged from the PDF:
- Touchable: 2 px Tinta outline + solid 3 px offset shadow.
- Info-only: thin light border, no shadow.
- Card radius 12 px, chips fully round, 32 px tall.
- Type (desktop): title 28, section 20, body 16, label 14, minimum 12. Nunito.
- Primary button 44 px desktop. In Figma the bar button is ≈56 px tall and ≈320 px wide; follow Figma.

Changed from the PDF:
- **Side panel (400 px, Esc closes): not used in today's slice.** Finding detail is the flip card on 05. Keep the component for later screens.
- **Bottom sheet (mobile):** on 390 px, the 05 Antrean becomes a collapsible list under the card, and the 04 right panel stacks under the count tiles.

## Mobile at 390 px (today: "not broken")
- Shell A: the sidebar becomes a bottom tab bar (Beranda, Naskah, Profil), and the "Ayo pindah" card stays in the band.
- Shell B: the band shrinks to the mobile frame (stepper on top, title, Umang smaller); columns stack (main first, side column second); the bottom bar keeps hint + primary (hint may truncate to one line).
- Use the mobile Figma frames (`01 Beranda` 173:9748, `02` 173:11372, `03` 173:13919, `04` 173:15009, `05` 173:15865, `10` 173:34160) as the reference.
