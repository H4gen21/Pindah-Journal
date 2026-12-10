# Prompt 1 — paste this first (plan only)

Read CLAUDE.md, then the three PDFs in docs/ and docs/DESIGN_SPEC.md, then seed/rules.json, then look at every file in design/ and test-docs/.

We are building today's 1-day slice described in CLAUDE.md, desktop first, matching the Figma web frames (1280×832, must also hold at 1440×1024).

Before writing any code, give me:
1. The folder structure you will create.
2. The Zod schemas for Measurements, Rule, Finding (from TECH_SPEC).
3. The order you will build in, as a numbered checklist of at most 10 steps, each ending in something I can open in the browser or a passing test.
4. Anything in the docs that conflicts or is unclear, in one line each.

Do not write code yet. Wait for me to say "go".

---

# Prompt 2 — after you approve the plan

go. Build step 1 to the end without stopping, unless a step fails twice. After each step: run `pnpm test` and `pnpm build`, fix errors, commit with a short message, then tick the step off in a TODO.md at the repo root. Use the files in test-docs/ to test the parser; write the hand-checked expected values into `tests/fixtures/expected.json` as `TODO` where you can't read them from the file, and tell me which ones I must fill in.

---

# Prompt 3 — when the slice works

Run the app, walk the happy path Beranda → Unggah → Cangkang → Laporan Kesiapan → Tinjau temuan → Kemas dan kirim with test-docs/ files against both targets, and list every bug or visual mismatch against CLAUDE.md design tokens. Then fix them. Then make every screen usable at 390 px wide (stack the side columns under the main column, see docs/DESIGN_SPEC.md "Mobile at 390 px"). Then deploy to Vercel with `vercel --prod`.

---

# Rescue prompts

- Stuck in a loop: "Stop. Explain in 3 lines what is failing and what you tried. Propose one different approach."
- Off-design: "Compare this screen with its Figma web frame (node id in docs/DESIGN_SPEC.md) and CLAUDE.md tokens. List the differences, then fix them."
- Scope creep: "That's not in today's slice in CLAUDE.md. Revert it."
