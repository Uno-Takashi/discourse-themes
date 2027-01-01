/** What axe does not see: text of a single letter, and parts that do not line up. */
import { expect } from "@playwright/test";
import { caseOf, open } from "../pages.ts";
import { schemes, test, themes } from "./support.ts";

for (const theme of themes) {
    test(`${theme} numbers of unread posts`, async ({ browser, session }) => {
        for (const colorScheme of schemes) {
            const context = await browser.newContext({
                colorScheme,
                reducedMotion: "reduce",
                storageState: await session("alice")
            });
            const page = await context.newPage();
            await open(page, theme, caseOf("latest"));
            const contrast = await page
                .locator(".topic-list .badge-notification:not(.new-topic)")
                .first()
                .evaluate(node => {
                    const canvas = new OffscreenCanvas(1, 1).getContext("2d");
                    if (!canvas) throw new Error("no canvas");
                    // One colour over the other, as they lie on the page.
                    const light = (color: string) => {
                        canvas.fillStyle = color;
                        canvas.fillRect(0, 0, 1, 1);
                        const [red = 0, green = 0, blue = 0] = [...canvas.getImageData(0, 0, 1, 1).data].map(
                            part =>
                                part / 255 <= 0.04045
                                    ? part / 255 / 12.92
                                    : ((part / 255 + 0.055) / 1.055) ** 2.4
                        );
                        return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
                    };
                    light(getComputedStyle(document.documentElement).backgroundColor);
                    const { backgroundColor, color } = getComputedStyle(node);
                    const [dark = 0, bright = 0] = [light(backgroundColor), light(color)].toSorted(
                        (one, other) => one - other
                    );
                    return (bright + 0.05) / (dark + 0.05);
                });
            expect.soft(contrast, colorScheme).toBeGreaterThanOrEqual(4.5);
            await context.close();
        }
    });

    for (const [name, field, other] of [
        ["login", "#login-account-name", ".login-page-cta .btn-primary"],
        // By code from 2027.1 on, with a password before.
        [
            "signup",
            ".signup-fullpage :is(.input-group input, .form-kit__control-input)",
            ".signup-fullpage :is(.signup-page-cta .btn-primary, .form-kit__container-content)"
        ]
    ] as const)
        test(`${theme} ${name} lines up`, async ({ page }) => {
            await open(page, theme, caseOf(name));
            const edges = async (selector: string) => {
                const box = await page.locator(selector).filter({ visible: true }).first().boundingBox();
                return box && [Math.round(box.x), Math.round(box.x + box.width)];
            };
            expect(await edges(field)).toEqual(await edges(other));
            // The label moves onto the frame of the field, and has to stay above it.
            const input = page.locator(field).filter({ visible: true }).first();
            await input.focus();
            const covered = () =>
                input.evaluate(node => {
                    const label = (node as HTMLInputElement).labels?.[0];
                    if (!label) return "no label";
                    label.style.pointerEvents = "auto";
                    const { bottom, left, width } = label.getBoundingClientRect();
                    const top = document.elementFromPoint(left + width / 2, bottom - 3);
                    return label.contains(top) ? "label" : top?.tagName;
                });
            await expect.poll(covered).toBe("label");
        });
}
