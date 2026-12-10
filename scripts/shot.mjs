// Dev helper: screenshot pages with the locally installed Chrome.
// usage: node scripts/shot.mjs <outDir> <WxH> <path>[=name] ...   (server on :3300)
import { chromium } from "playwright-core";
const [outDir, size, ...paths] = process.argv.slice(2);
const [width, height] = size.split("x").map(Number);
const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const page = await browser.newPage({ viewport: { width, height } });
page.on("console", (m) => m.type() === "error" && console.log("console:", m.text()));
page.on("pageerror", (e) => console.log("pageerror:", e.message));
for (const p of paths) {
  const [path, name = path.replace(/\W+/g, "_")] = p.split("=");
  await page.goto(`http://localhost:3300/${path.replace(/^\/+/, "")}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${outDir}/${name}.png` });
  console.log("shot", name);
}
await browser.close();
