import { describe, expect, it } from "vitest";
import { angka, cm, halamanPerkiraan, hariLagi, kata, nilai, tanggal } from "@/lib/format";

describe("format (Indonesian)", () => {
  it("groups thousands with dots", () => {
    expect(angka(3360)).toBe("3.360");
    expect(angka(1234567)).toBe("1.234.567");
    expect(kata(3360)).toBe("3.360 kata");
  });
  it("uses a comma for decimals and drops trailing zeros", () => {
    expect(cm(2.9)).toBe("2,9 cm");
    expect(cm(2.5)).toBe("2,5 cm");
    expect(cm(3)).toBe("3 cm");
    expect(angka(1.15)).toBe("1,15");
  });
  it("marks page counts as estimates", () => {
    expect(halamanPerkiraan(7)).toBe("±7 halaman");
  });
  it("formats dates and placeholder dates", () => {
    expect(tanggal("2026-12-02")).toBe("2 Des 2026");
    expect(tanggal("TODO")).toBe("belum dicek");
    expect(tanggal(undefined)).toBe("belum dicek");
  });
  it("counts days left", () => {
    expect(hariLagi("2026-12-19", new Date(2026, 11, 6))).toBe(13);
  });
  it("renders values", () => {
    expect(nilai([3, 4])).toBe("3–4");
    expect(nilai(["IoT", "LoRa"])).toBe("IoT, LoRa");
    expect(nilai(undefined)).toBe("tidak ada");
  });
});
