/** Writes themes/<name>/palette.json: node scripts/palettes.ts [theme ...] */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, type Browser } from "@playwright/test";
import { palette } from "../src/palette.mjs";
import { stylesheets, themes } from "./build.mjs";
import { root } from "./library.mjs";

export async function palettesOf(browser: Browser, name: string) {
    const { variables, dark } = await stylesheets(name);
    const page = await browser.newPage();
    const result: Record<string, Record<string, string>> = {};
    for (const scheme of ["light", "dark"]) {
        await page.setContent(
            `<!doctype html><html style="color-scheme: ${scheme}"><style>${variables}${scheme === "dark" ? dark : ""}</style><body>`
        );
        result[scheme] = await page.evaluate(wanted => {
            const canvas = new OffscreenCanvas(1, 1).getContext("2d");
            const probe = document.body.appendChild(document.createElement("i"));
            const behind = document.body.appendChild(document.createElement("i"));
            behind.style.color = "var(--dt-page)";
            return Object.fromEntries(
                Object.entries(wanted).map(([color, variable]) => {
                    probe.style.color = "";
                    probe.style.color = `var(${variable})`;
                    if (!getComputedStyle(document.documentElement).getPropertyValue(variable) || !canvas)
                        throw new Error(`${variable} is not set`);
                    // A colour one can look through is mixed with the page: a palette has only solid ones.
                    for (const layer of [behind, probe]) {
                        canvas.fillStyle = getComputedStyle(layer).color;
                        canvas.fillRect(0, 0, 1, 1);
                    }
                    const [red = 0, green = 0, blue = 0] = canvas.getImageData(0, 0, 1, 1).data;
                    return [
                        color,
                        [red, green, blue].map(part => part.toString(16).padStart(2, "0")).join("")
                    ];
                })
            );
        }, palette);
    }
    await page.close();
    return result;
}

if (process.argv[1] === import.meta.filename) {
    const browser = await chromium.launch();
    for (const name of process.argv.length > 2 ? process.argv.slice(2) : themes())
        writeFileSync(
            join(root, "themes", name, "palette.json"),
            `${JSON.stringify(await palettesOf(browser, name), null, 4)}\n`
        );
    await browser.close();
}
