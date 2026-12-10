// Dev helper: walk the happy path with a .docx and screenshot each screen.
// usage: node scripts/flow.mjs <outDir> <WxH> <file.docx> [targetIndex]
import { chromium } from "playwright-core";
const [outDir, size, docx, targetIdx = "0"] = process.argv.slice(2);
const [width, height] = size.split("x").map(Number);
const tag = `${width}`;
const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const ctx = await browser.newContext({ viewport: { width, height }, permissions: ["clipboard-read", "clipboard-write"] });
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("pageerror:", e.message));
page.on("console", (m) => m.type() === "error" && console.log("console:", m.text()));
const shot = async (n) => { await page.waitForTimeout(500); await page.screenshot({ path: `${outDir}/${tag}-${n}.png` }); console.log("shot", n, page.url()); };
const step = async (name, fn) => { try { await fn(); } catch (e) { console.log(`FAILED at ${name}:`, e.message.split("\n")[0]); await shot(`fail-${name}`); await browser.close(); process.exit(1); } };

await step("unggah", async () => {
  await page.goto("http://localhost:3300/unggah", { waitUntil: "networkidle" });
  await shot("02-unggah");
  await page.setInputFiles("#docx", docx);
  await page.getByText("Naskahmu sudah diukur").waitFor({ timeout: 15000 });
  await page.getByText("Tulis namanya").or(page.getByText("Lainnya")).first().click();
  await page.getByLabel("Nama jurnal atau konferensi").fill("Konferensi Contoh 2026");
  await shot("02-unggah-done");
  await page.getByRole("button", { name: /Pilih cangkang/ }).click();
  await page.waitForURL(/cangkang/, { timeout: 15000 });
});
await step("cangkang", async () => {
  await page.waitForLoadState("networkidle");
  await shot("03-cangkang");
  const cards = page.locator("[data-target-card]");
  if (await cards.count()) {
    await cards.nth(Number(targetIdx)).click();
    await shot("03-cangkang-picked");
    await page.getByRole("button", { name: /Coba cangkang ini/ }).click();
    await page.waitForURL(/laporan/, { timeout: 15000 });
  }
});
if (page.url().includes("laporan")) await step("laporan", async () => {
  await page.waitForLoadState("networkidle");
  await shot("04-laporan");
  for (const t of ["Perlu dicek", "Sesuai"]) {
    const tile = page.locator(`[data-count-tile]`, { hasText: t });
    if (await tile.count()) { await tile.first().click(); await shot(`04-laporan-${t.replace(/\W/g, "")}`); }
  }
  const start = page.getByRole("link", { name: /Mulai/ }).or(page.getByRole("button", { name: /Mulai/ }));
  if (await start.count()) { await start.first().click(); await page.waitForURL(/temuan/, { timeout: 15000 }); }
});
if (page.url().includes("temuan")) await step("temuan", async () => {
  await page.waitForLoadState("networkidle");
  await shot("05-temuan");
  const flip = page.getByRole("button", { name: /Lihat bukti aturan/ });
  if (await flip.count()) { await flip.click(); await shot("05-temuan-bukti"); await page.keyboard.press("Escape"); }
  for (let i = 0; i < 30; i++) {
    const terima = page.getByRole("button", { name: /^Terima/ });
    if (!(await terima.count()) || !(await terima.isEnabled())) break;
    await terima.click();
    await page.waitForTimeout(700);
  }
  await shot("05-temuan-semua");
  const go = page.getByRole("link", { name: /Kemas/ }).or(page.getByRole("button", { name: /Kemas/ }));
  if (await go.count()) { await go.first().click(); await page.waitForURL(/kirim/, { timeout: 15000 }); }
});
if (page.url().includes("kirim")) await step("kirim", async () => {
  await page.waitForLoadState("networkidle");
  await shot("10-kirim");
  await page.getByLabel("Nama penulis").fill("Penulis Satu, Penulis Dua");
  const salin = page.getByRole("button", { name: /^Salin/ });
  const n = await salin.count();
  for (let i = 0; i < n; i++) { const b = page.getByRole("button", { name: /^Salin/ }).first(); if (await b.count()) { await b.click(); await page.waitForTimeout(200); } }
  await shot("10-kirim-salin");
  const sentBtn = page.getByRole("button", { name: /Tandai terkirim/ });
  if (await sentBtn.count()) { await sentBtn.click(); await shot("10-terkirim"); }
});
await page.goto("http://localhost:3300/beranda", { waitUntil: "networkidle" });
await shot("01-beranda-after");
await browser.close();
