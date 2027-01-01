/** Every page in every theme: what axe finds that Discourse alone does not have, and nothing wider than a phone. */
import { AxeBuilder } from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";
import { cases, open } from "../pages.ts";
import { schemes, test, themes } from "./support.ts";

/** Words that cannot be read: one line for each element. */
async function faint(page: Page): Promise<string[]> {
    const { violations } = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
    return violations.flatMap(({ nodes }) =>
        nodes.map(({ target, any }) => {
            const { fgColor, bgColor, contrastRatio } = any[0]?.data ?? {};
            return `${String(target)} ${fgColor} on ${bgColor}: ${contrastRatio}`;
        })
    );
}

for (const theme of themes)
    for (const item of cases)
        test(`${theme} ${item.name}`, async ({ browser, session }) => {
            const context = await browser.newContext({
                reducedMotion: "reduce",
                viewport: { width: 1280, height: 900 },
                ...(item.as && { storageState: await session(item.as) })
            });
            const page = await context.newPage();
            await open(page, theme, item);

            // Discourse has both palettes in the page, and the system chooses.
            for (const colorScheme of schemes) {
                await page.emulateMedia({ colorScheme });
                // Colours change by transitions. They begin with the next frame, and one may start the next.
                await page.evaluate(
                    () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
                );
                await expect
                    .poll(() =>
                        page.evaluate(
                            () =>
                                document
                                    .getAnimations()
                                    .filter(
                                        ({ playState, effect }) =>
                                            playState === "running" &&
                                            effect?.getTiming().iterations !== Infinity
                                    ).length
                        )
                    )
                    .toBe(0);
                expect.soft(await faint(page), `contrast, ${colorScheme}`).toEqual([]);
            }

            if (!item.isWide) {
                await page.setViewportSize({ width: 360, height: 740 });
                // Discourse moves its sidebar away a moment after the change.
                await expect
                    .configure({ soft: true })
                    .poll(() => page.evaluate(() => document.documentElement.scrollWidth), {
                        message: "width on a phone"
                    })
                    .toBeLessThanOrEqual(360);
            }
            await context.close();
        });
