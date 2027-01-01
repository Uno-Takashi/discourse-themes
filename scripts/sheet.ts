/** One picture of many: node scripts/sheet.ts out.png columns width picture.png ... */
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { chromium } from "@playwright/test";

const [out = "sheet.png", columns = "4", width = "480", ...files] = process.argv.slice(2);
const cells = files.map(
    file =>
        `<figure><figcaption>${basename(file, ".png").replace(/-latest-(light|dark)$/, "")}</figcaption><img src="data:image/png;base64,${readFileSync(file).toString("base64")}"></figure>`
);
const browser = await chromium.launch();
const page = await browser.newPage({
    viewport: { width: Number(columns) * (Number(width) + 8) + 8, height: 600 }
});
await page.setContent(
    `<style>body{margin:8px;display:grid;gap:8px;grid-template-columns:repeat(${columns},${width}px);align-items:start;background:#888;font:12px sans-serif}figure{margin:0}img{width:100%;display:block}</style>${cells.join("")}`
);
await page.screenshot({ path: out, fullPage: true, type: "png" });
await browser.close();
