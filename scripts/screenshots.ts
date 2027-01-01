/** Pictures of pages: node scripts/screenshots.ts [theme ...] [--pages=latest,topic] [--scheme=dark] [--phone] [--size=1280x720]
 * [--clean] (without the notice of a preview) [--strict] (fails where a page does not open) */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { cases, open, stateOf } from "../tests/pages.ts";
import { themes } from "./build.mjs";
import { root } from "./library.mjs";

const options = Object.fromEntries(
    process.argv.filter(argument => argument.startsWith("--")).map(argument => argument.slice(2).split("="))
);
const named = process.argv.slice(2).filter(argument => !argument.startsWith("--"));
const wanted = options["pages"]?.split(",");
const schemes = options["scheme"] ? [options["scheme"] as "light" | "dark"] : (["light", "dark"] as const);
const isPhone = "phone" in options;
const [width = 1280, height = 800] = options["size"]?.split("x").map(Number) ?? [];
const to = join(root, "artifacts");
mkdirSync(to, { recursive: true });

const browser = await chromium.launch();
const states = {
    alice: await stateOf(browser, "alice"),
    carol: await stateOf(browser, "carol"),
    admin: await stateOf(browser, "admin")
};
const jobs = (named.length > 0 ? named : themes()).flatMap(theme =>
    schemes.flatMap(scheme =>
        cases.filter(({ name }) => !wanted || wanted.includes(name)).map(item => ({ theme, scheme, item }))
    )
);
await Promise.all(
    Array.from({ length: 6 }, async () => {
        for (let job = jobs.shift(); job; job = jobs.shift()) {
            const { theme, scheme, item } = job;
            const context = await browser.newContext({
                colorScheme: scheme,
                reducedMotion: "reduce",
                viewport: isPhone ? { width: 360, height: 740 } : { width, height },
                ...(item.as && { storageState: states[item.as] })
            });
            const page = await context.newPage();
            try {
                await open(page, theme, item);
            } catch (error) {
                if ("strict" in options) process.exitCode = 1;
                process.stderr.write(`${theme} ${scheme} ${item.name}: ${String(error).split("\n")[0]}\n`);
            }
            if ("clean" in options)
                await page.addStyleTag({
                    content: ".theme-preview, .alert:has(.exit-theme-preview) { display: none !important; }"
                });
            await page.screenshot({
                path: join(to, `${theme}-${item.name}-${scheme}${isPhone ? "-phone" : ""}.png`),
                animations: "disabled"
            });
            await context.close();
        }
    })
);
await browser.close();
