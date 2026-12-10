# Folder structure (target)

★ = needed for today's slice. Everything else comes later. Changes from the original draft:
- `docs/` holds the three spec PDFs + `DESIGN_SPEC.md` (desktop adjustments from the Figma web frames), not PRD.md/TECH_SPEC.md.
- 05 Tinjau temuan is a full page on desktop too (Figma web frame), not a side panel.
- Desktop e2e runs at 1280×832 (Figma) and 1440×1024.

```
pindah-jurnal/
├── CLAUDE.md ★                       # rules for Claude Code
├── PROMPT.md ★                       # starter prompts
├── TODO.md ★                         # checklist Claude Code ticks off
├── README.md ★
├── package.json ★
├── pnpm-lock.yaml ★
├── tsconfig.json ★
├── next.config.ts ★
├── tailwind.config.ts ★              # Koral, Mentari, Lumut… tokens
├── postcss.config.mjs ★
├── vitest.config.ts ★
├── playwright.config.ts
├── .env.example                      # SUPABASE_URL, SUPABASE_ANON_KEY, SERVICE_ROLE_KEY, LLM_API_KEY, SENTRY_DSN
├── .env.local                        # never commit
├── .gitignore ★
├── .github/
│   └── workflows/
│       └── ci.yml                    # lint, test, build, supabase migrate
│
├── docs/ ★                           # PRD, Design Spec, Technical Spec (PDF) + DESIGN_SPEC.md + STRUCTURE.md
├── design/ ★                         # Figma PNG exports (P1, 01–10, E1, E2, P2–P4)
├── test-docs/ ★                      # real .docx files for the parser
│
├── seed/
│   ├── rules.json ★                  # ComTech + SST UAI rules
│   └── patterns.json                 # Pola Diterima demo data
│
├── public/
│   ├── manifest.webmanifest          # PWA
│   ├── icons/                        # 192, 512, maskable
│   ├── umang/ ★                      # 11 poses: halo, baca, ukur, cemas, pangkas, cari, rayakan, tidur, bingung, aman, ngintip
│   └── scenes/ ★                     # 5 step bands: pantai, kolam, terumbu, kelp, dermaga
│
├── src/
│   ├── app/
│   │   ├── layout.tsx ★              # Nunito, html lang="id"
│   │   ├── globals.css ★
│   │   ├── not-found.tsx
│   │   │
│   │   ├── (auth)/
│   │   │   ├── masuk/page.tsx                    # P1 Masuk
│   │   │   └── auth/callback/route.ts            # magic link + Google
│   │   │
│   │   ├── (app)/
│   │   │   ├── layout.tsx ★                      # sidebar (desktop) / tab bar (mobile)
│   │   │   ├── beranda/page.tsx ★                # 01 Beranda
│   │   │   ├── naskah/
│   │   │   │   ├── page.tsx                      # P2 collection (Terbit/Pindah/Ditolak)
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx                  # P3 Peta perjalanan
│   │   │   │       └── persiapan/[prepId]/
│   │   │   │           ├── layout.tsx ★          # 5-step header + scene band + bottom action bar
│   │   │   │           ├── laporan/page.tsx ★    # 04 Laporan Kesiapan
│   │   │   │           ├── temuan/[findingId]/page.tsx ★  # 05 Tinjau temuan (full page: flip card + Antrean)
│   │   │   │           ├── konflik/[findingId]/page.tsx   # E1 Aturan bertentangan
│   │   │   │           ├── pola/page.tsx         # 06 Pola diterima
│   │   │   │           ├── rujukan/page.tsx      # 07 Cari rujukan
│   │   │   │           ├── pangkas/page.tsx      # 08 Bantu Pangkas
│   │   │   │           ├── cek-ulang/page.tsx    # 09 Cek ulang
│   │   │   │           └── kirim/page.tsx ★      # 10 Kemas dan kirim
│   │   │   ├── unggah/page.tsx ★                 # 02 Unggah naskah (creates manuscript + version)
│   │   │   ├── cangkang/page.tsx ★               # 03 Pilih cangkang baru
│   │   │   ├── cangkang/baru/page.tsx            # E2 Tujuan belum ada
│   │   │   ├── profil/page.tsx                   # P2 Profil
│   │   │   ├── privasi/page.tsx                  # P4 Privasi
│   │   │   └── notifikasi/page.tsx
│   │   │
│   │   └── api/v1/
│   │       ├── me/route.ts                       # GET, PATCH
│   │       ├── manuscripts/
│   │       │   ├── route.ts                      # GET, POST
│   │       │   └── [id]/
│   │       │       ├── route.ts                  # GET, DELETE
│   │       │       ├── versions/route.ts         # POST
│   │       │       └── coauthors/route.ts        # POST
│   │       ├── targets/
│   │       │   ├── route.ts                      # GET ?q=
│   │       │   ├── extract/route.ts              # POST (202)
│   │       │   └── [id]/
│   │       │       ├── route.ts                  # GET
│   │       │       └── patterns/route.ts         # GET
│   │       ├── rules/[id]/
│   │       │   ├── route.ts                      # PATCH
│   │       │   └── reports/route.ts              # POST
│   │       ├── preparations/
│   │       │   ├── route.ts                      # POST (202)
│   │       │   └── [id]/
│   │       │       ├── route.ts                  # GET
│   │       │       ├── recheck/route.ts          # POST (202)
│   │       │       ├── trim/route.ts             # POST
│   │       │       ├── references/route.ts       # POST
│   │       │       ├── pack/route.ts             # GET, PATCH
│   │       │       ├── ai-statement/route.ts     # POST
│   │       │       └── send/route.ts             # POST
│   │       ├── findings/[id]/route.ts            # PATCH
│   │       ├── references/search/route.ts        # POST
│   │       ├── notifications/route.ts            # GET
│   │       ├── events/route.ts                   # POST
│   │       └── cron/recheck-guidelines/route.ts  # weekly guideline diff
│   │
│   ├── components/
│   │   ├── ui/ ★                     # Button, Chip, Card, Toast, Tabs, Toggle, Input, Dialog
│   │   ├── layout/ ★                 # Sidebar, TabBar, StepHeader, SceneBand, ActionBar, SidePanel, BottomSheet
│   │   ├── umang/ ★                  # Umang (pose prop), SpeechBubble, StatusFace
│   │   ├── upload/ ★                 # DropZone, MeasureProgress, MeasureSummary
│   │   ├── targets/ ★                # ShellCard, RequirementSummary, TargetSearch
│   │   ├── report/ ★                 # CountTiles, FindingCard, FindingDetail, SourceLabel, EvidenceQuote, FilterChips
│   │   ├── conflict/                 # BalanceScale, EditorQuestion (E1)
│   │   ├── patterns/                 # PatternChart, PaperList
│   │   ├── references/               # ParagraphPicker, SourceCard, CitationCopy
│   │   ├── trim/                     # SectionBar, KeepToggle, OverflowStrip
│   │   ├── recheck/                  # VersionCompare, MetadataClean
│   │   ├── pack/ ★                   # CopyField, Checklist, SentCelebration
│   │   ├── journey/                  # JourneyMap, StageCard (P3)
│   │   └── tutorial/                 # CoachOverlay, Spotlight
│   │
│   ├── lib/
│   │   ├── schema.ts ★               # Zod: Measurements, Rule, Finding, Target, Pack
│   │   ├── engine/ ★
│   │   │   ├── evaluate.ts           # rule → result + label
│   │   │   ├── operators.ts          # eq, neq, lte, gte, between, in, contains, exists, not_exists, matches, manual
│   │   │   ├── conflicts.ts          # same-attribute disagreement → E1
│   │   │   └── get.ts                # read "margins_cm.bottom" from measurements
│   │   ├── measure/ ★
│   │   │   ├── index.ts              # runs the worker, returns Measurements
│   │   │   ├── section.ts            # pgSz, pgMar, cols
│   │   │   ├── styles.ts             # Normal + docDefaults font/size/spacing
│   │   │   ├── text.ts               # words, headings, sections, abstract, keywords
│   │   │   ├── counts.ts             # figures, tables, references
│   │   │   ├── metadata.ts           # docProps core/app
│   │   │   ├── pages.ts              # page estimate + confidence
│   │   │   └── clean.ts              # Bersihkan: rewrite docProps in a copy
│   │   ├── store/
│   │   │   ├── index.ts ★            # Store interface
│   │   │   ├── local.ts ★            # IndexedDB (idb-keyval), today
│   │   │   └── supabase.ts           # swap in later
│   │   ├── supabase/
│   │   │   ├── client.ts             # browser client
│   │   │   ├── server.ts             # server client (cookies)
│   │   │   └── admin.ts              # service role, server only
│   │   ├── ai/
│   │   │   ├── client.ts             # LLM call, JSON mode, temp 0–0.2
│   │   │   ├── quote-check.ts        # verbatim check
│   │   │   ├── run.ts                # writes ai_runs
│   │   │   └── prompts/              # extract_rules, interpret_rule, detect_conflicts, suggest_trim, rank_references, draft_ai_statement, structure_patterns (each v1.ts)
│   │   ├── scholar/                  # semantic-scholar.ts, openalex.ts, crossref.ts, unpaywall.ts
│   │   ├── citation.ts               # IEEE, APA formatter
│   │   ├── format.ts ★               # Indonesian numbers (3.360 kata, 2,9 cm)
│   │   ├── copy.ts ★                 # clipboard + fallback
│   │   ├── analytics.ts              # batched /events
│   │   ├── rate-limit.ts             # 30 AI calls/user/hour
│   │   └── errors.ts                 # error codes → responses
│   │
│   ├── workers/
│   │   └── measure.worker.ts ★       # JSZip + DOMParser, file never leaves device
│   │
│   ├── hooks/                        # usePreparation (Realtime), useTutorial, useMediaQuery ★
│   ├── content/
│   │   └── id.ts ★                   # all UI strings in Indonesian
│   └── middleware.ts                 # auth guard for (app)
│
├── supabase/
│   ├── config.toml
│   ├── migrations/
│   │   ├── 0001_tables.sql           # 13 tables
│   │   ├── 0002_rls.sql              # row-level security
│   │   └── 0003_indexes.sql
│   └── seed.sql                      # loads seed/rules.json
│
└── tests/
    ├── fixtures/
    │   └── expected.json ★           # your hand-checked Word values per test doc
    ├── unit/
    │   ├── measure.test.ts ★         # each test-docs file vs expected.json
    │   ├── engine.test.ts ★          # table-driven, every operator + conflict
    │   ├── format.test.ts ★
    │   └── quote-check.test.ts
    ├── api/                          # supertest + seeded Supabase, RLS checks
    └── e2e/
        ├── happy-path.desktop.spec.ts   # 1280×832 + 1440×1024
        ├── happy-path.mobile.spec.ts    # 390×844
        └── a11y.spec.ts                 # axe-core on every screen
```
