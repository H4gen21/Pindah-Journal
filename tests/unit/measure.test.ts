import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { measureDocx, MeasureError } from "@/lib/measure";
import { Measurements } from "@/lib/schema";
import { buildDocx, lorem, loremId } from "./docx-builder";

const IEEE = {
  paras: [
    { text: "Deteksi Banjir Berbasis IoT-LoRa untuk Bantaran Sungai", style: "Title" },
    { text: `Abstract—${lorem(180)}` },
    { text: "Index Terms—IoT, LoRa; banjir, peringatan dini." },
    { text: "I. Introduction", style: "Heading1" },
    { text: lorem(400) },
    { text: "Fig. 1. Arsitektur sistem." },
    { text: "II. Method", style: "Heading1" },
    { text: lorem(300), size: 10 },
    { text: "References", style: "Heading1" },
    { text: "[1] A. Author, “Paper one,” IEEE Access, vol. 1, 2019." },
    { text: "[2] B. Author, “Paper two,” Sensors, vol. 2, 2023." },
  ],
  creator: "Rina W.",
  lastModifiedBy: "Rina W.",
  tables: 1,
  drawings: 1,
};

describe("measureDocx (synthetic IEEE paper)", async () => {
  const buf = await buildDocx(IEEE);
  const { measurements: m, pack } = await measureDocx(buf);

  it("matches the Measurements schema", () => {
    expect(() => Measurements.parse(m)).not.toThrow();
  });
  it("reads page size, margins (twips ÷ 567) and columns", () => {
    expect(m.page_size).toBe("A4");
    expect(m.margins_cm).toEqual({ top: 2.5, bottom: 2.9, left: 2.5, right: 2 });
    expect(m.columns).toBe(2);
  });
  it("reads body font, size and line spacing from Normal", () => {
    expect(m.body_font).toEqual({ family: "Times New Roman", size_pt: 10 });
    expect(m.line_spacing).toBe(1);
  });
  it("reads abstract, keywords, title", () => {
    expect(m.words.abstract).toBe(180);
    expect(m.abstract_count).toBe(1);
    expect(m.keywords).toEqual(["IoT", "LoRa", "banjir", "peringatan dini"]);
    expect(pack.title).toBe("Deteksi Banjir Berbasis IoT-LoRa untuk Bantaran Sungai");
    expect(pack.abstract?.startsWith("sistem the data")).toBe(true);
  });
  it("builds sections and excludes references and captions from word counts", () => {
    expect(m.sections.map((s) => s.heading)).toEqual(["I. Introduction", "II. Method"]);
    expect(m.sections[0].words).toBe(400);
    expect(m.references).toBe(2);
    expect(m.reference_years).toEqual([2019, 2023]);
  });
  it("counts figures by caption and tables", () => {
    expect(m.figures).toBe(1);
    expect(m.tables).toBe(1);
  });
  it("reads author metadata for the blind-review check", () => {
    expect(m.metadata_authors).toEqual(["Rina W."]);
  });
  it("estimates pages when app.xml has none", () => {
    expect(m.pages_estimate.source).toBe("estimate");
    expect(m.pages_estimate.confidence).toBe("low");
    expect(m.pages_estimate.value).toBeGreaterThanOrEqual(1);
  });
});

describe("measureDocx edge cases", () => {
  it("prefers app.xml Pages when present", async () => {
    const { measurements } = await measureDocx(await buildDocx({ ...IEEE, appPages: 7 }));
    expect(measurements.pages_estimate).toEqual({ value: 7, confidence: "medium", source: "app_xml" });
  });
  it("detects an Indonesian abstract heading followed by text, and a second abstract", async () => {
    const { measurements } = await measureDocx(await buildDocx({
      paras: [
        { text: "Judul" },
        { text: "Abstrak", style: "Heading1" },
        { text: loremId(64) },
        { text: "Abstract", style: "Heading1" },
        { text: lorem(50) },
        { text: "Kata kunci: sensor, banjir" },
        { text: "Pendahuluan", style: "Heading1" },
        { text: loremId(30) },
      ],
    }));
    expect(measurements.abstract_count).toBe(2);
    expect(measurements.words.abstract).toBe(64);
    expect(measurements.keywords).toEqual(["sensor", "banjir"]);
    expect(measurements.language).toBe("id");
  });
  it("names non-standard page sizes in cm", async () => {
    const { measurements } = await measureDocx(await buildDocx({ ...IEEE, pgSz: { w: 12240, h: 15840 } }));
    expect(measurements.page_size).toBe("Letter");
  });
  it("rejects files that are not a zip", async () => {
    await expect(measureDocx(new TextEncoder().encode("not a docx"))).rejects.toBeInstanceOf(MeasureError);
  });
});

// Real manuscripts: drop .docx files in test-docs/ and their hand-checked values in
// tests/fixtures/expected.json ({ "<file>.docx": { "page_size": "A4", ... } }). Values "TODO" are skipped.
describe("test-docs/ golden files", () => {
  const dir = join(__dirname, "../../test-docs");
  const expPath = join(__dirname, "../fixtures/expected.json");
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".docx")) : [];
  const expected: Record<string, Record<string, unknown>> = existsSync(expPath) ? JSON.parse(readFileSync(expPath, "utf8")) : {};
  if (files.length === 0) it.skip("no files in test-docs/ yet", () => {});
  for (const f of files) {
    it(f, async () => {
      const { measurements } = await measureDocx(readFileSync(join(dir, f)));
      const exp = expected[f] ?? {};
      for (const [path, want] of Object.entries(exp)) {
        if (path.startsWith("_")) continue;
        if (want === "TODO") continue;
        const got = path.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], measurements);
        if (path === "pages_estimate.value") expect(Math.abs((got as number) - (want as number))).toBeLessThanOrEqual(1);
        else expect(got, path).toEqual(want);
      }
    });
  }
});
