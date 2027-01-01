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
