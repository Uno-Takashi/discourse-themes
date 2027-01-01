/** The palettes in themes/ belong to the colours in theme.css: node scripts/palettes.ts writes them. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, type Browser } from "@playwright/test";
import { afterAll, beforeAll, expect, it } from "vitest";
import { themes } from "../../scripts/build.mjs";
import { palettesOf } from "../../scripts/palettes.ts";

let browser: Browser;
beforeAll(async () => {
    browser = await chromium.launch();
});
afterAll(() => browser.close());

it.each(themes())("%s", async name => {
    const file = join(import.meta.dirname, "../../themes", name, "palette.json");
    expect(JSON.parse(readFileSync(file, "utf8"))).toEqual(await palettesOf(browser, name));
});

const luminance = (color: string) => {
    const [red = 0, green = 0, blue = 0] = [0, 2, 4]
        .map(at => parseInt(color.slice(at, at + 2), 16) / 255)
        .map(part => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};
/** The contrast of two colours (WCAG 2.2). */
const contrast = (one: string, other: string) => {
    const [dark = 0, light = 0] = [luminance(one), luminance(other)].toSorted((a, b) => a - b);
    return (light + 0.05) / (dark + 0.05);
};

it.each(themes())("%s: text in every colour can be read on the page", name => {
    const file = join(import.meta.dirname, "../../themes", name, "palette.json");
    const palettes: Record<string, Record<string, string>> = JSON.parse(readFileSync(file, "utf8"));
    const faint = Object.entries(palettes).flatMap(([scheme, palette]) =>
        ["primary", "tertiary", "danger", "success", "love"]
            .filter(color => contrast(palette[color] ?? "", palette["secondary"] ?? "") < 4.495)
            .map(color => `${scheme}: ${color}`)
    );
    expect(faint).toEqual([]);
});
