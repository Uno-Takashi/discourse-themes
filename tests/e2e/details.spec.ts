/** What axe does not see: text of a single letter, and parts that do not line up. */
import { expect, type Page } from "@playwright/test";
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

/** The left and right edge of each, measured at once: a dialog still grows while it opens. */
const edgesOf = (page: Page, selectors: string[]) =>
    page.evaluate(
        all =>
            all.map(selector => {
                const node = [...document.querySelectorAll(selector)].find(
                    each => each.getBoundingClientRect().width > 0
                );
                if (!node) throw new Error(`${selector} is not there`);
                const { left, right } = node.getBoundingClientRect();
                return { left, right };
            }),
        selectors
    );

/** What is drawn at a point, which no property of a single element says. */
const colorAt = async (page: Page, x: number, y: number) => {
    const picture = await page.screenshot({ clip: { x, y, width: 1, height: 1 } });
    return page.evaluate(async data => {
        const image = new Image();
        image.src = `data:image/png;base64,${data}`;
        await image.decode();
        const canvas = new OffscreenCanvas(1, 1).getContext("2d");
        canvas?.drawImage(image, 0, 0);
        const [red, green, blue] = canvas?.getImageData(0, 0, 1, 1).data ?? [];
        return `rgb(${red}, ${green}, ${blue})`;
    }, picture.toString("base64"));
};

/** What a library says about the place of its parts would break pages that are laid out for Discourse's. */
for (const theme of themes)
    test(`${theme} leaves the layout to Discourse`, async ({ browser, session }) => {
        const shown = async (name: string, viewport = { width: 1280, height: 900 }) => {
            const item = caseOf(name);
            const context = await browser.newContext({
                reducedMotion: "reduce",
                viewport,
                storageState: await session(item.as ?? "alice")
            });
            const page = await context.newPage();
            await open(page, theme, item);
            return page;
        };
        await test.step("a field leaves room for the button beside it", async () => {
            const page = await shown("share");
            const [field, button, dialog] = await edgesOf(page, [
                ".d-modal input.invite-link",
                ".d-modal .copy-button",
                ".d-modal__container"
            ]);
            expect.soft(field?.right).toBeLessThanOrEqual(button?.left ?? 0);
            expect.soft(button?.right).toBeLessThan(dialog?.right ?? 0);
            await page.context().close();
        });

        await test.step("the icon in a field does not lie on its text", async () => {
            const page = await shown("sidebar-edit");
            const room = await page
                .locator(".sidebar__edit-navigation-menu__filter-input-field")
                .evaluate(node => {
                    const icon = document.querySelector(".d-modal .d-icon-magnifying-glass");
                    if (!icon) throw new Error("no icon");
                    const text =
                        node.getBoundingClientRect().left + parseFloat(getComputedStyle(node).paddingLeft);
                    return text - icon.getBoundingClientRect().right;
                });
            expect.soft(room).toBeGreaterThanOrEqual(0);
            await page.context().close();
        });

        await test.step("a field is high enough for its text", async () => {
            const page = await shown("settings");
            // Discourse 2026.7 has no selects here, and other names for its fields.
            const rooms = await page
                .locator(".setting :is(input[type=text], select)")
                .filter({ visible: true })
                .evaluateAll(nodes =>
                    nodes.map(node => {
                        const style = getComputedStyle(node);
                        const inner =
                            node.clientHeight -
                            parseFloat(style.paddingTop) -
                            parseFloat(style.paddingBottom);
                        return {
                            name: `${node.tagName} ${node.className}`,
                            lines: inner / parseFloat(style.fontSize),
                            height: node.clientHeight
                        };
                    })
                );
            expect(rooms.length).toBeGreaterThan(2);
            expect.soft(rooms.filter(({ lines, height }) => lines < 1.1 || height < 26)).toEqual([]);
            await page.context().close();
        });

        await test.step("buttons, and a check mark and its text, are apart", async () => {
            const users = await shown("user");
            const [invite, rest] = await edgesOf(users, [
                ".admin-users__header-send-invites",
                ".admin-users__header-export-users"
            ]);
            expect.soft((rest?.left ?? 0) - (invite?.right ?? 0)).toBeGreaterThanOrEqual(4);
            await users.context().close();

            const page = await shown("notifications");
            const gap = await page
                .locator(".user-preferences input[type=checkbox]")
                .first()
                .evaluate(node => {
                    const range = document.createRange();
                    range.selectNodeContents(node.closest("label") ?? node);
                    range.setStartAfter(node);
                    const words = [...range.getClientRects()].find(({ width }) => width > 8);
                    return (words?.left ?? 0) - node.getBoundingClientRect().right;
                });
            expect.soft(gap).toBeGreaterThanOrEqual(2);
            await page.context().close();
        });

        await test.step("a chosen category has a frame", async () => {
            const page = await shown("category");
            const [frame, behind] = await page
                .locator(".category-drop.has-selection .select-kit-header")
                .evaluate(node => [
                    getComputedStyle(node).borderTopColor,
                    getComputedStyle(document.documentElement).backgroundColor
                ]);
            expect.soft(frame).not.toBe(behind);
            await page.context().close();
        });

        for (const name of ["latest", "latest-rtl"])
            await test.step(`the sidebar has its colour to the edge, and the page its own: ${name}`, async () => {
                const page = await shown(name);
                const isTurned = name === "latest-rtl";
                const { edge, beside, sidebar, behind } = await page.evaluate(() => {
                    const wrapper = document.querySelector(".sidebar-wrapper");
                    if (!wrapper) throw new Error("no sidebar");
                    const { left, right } = wrapper.getBoundingClientRect();
                    const canvas = new OffscreenCanvas(1, 1).getContext("2d");
                    const drawn = (node: Element) => {
                        if (canvas) canvas.fillStyle = getComputedStyle(node).backgroundColor;
                        canvas?.fillRect(0, 0, 1, 1);
                        const [red, green, blue] = canvas?.getImageData(0, 0, 1, 1).data ?? [];
                        return `rgb(${red}, ${green}, ${blue})`;
                    };
                    return {
                        edge: [left - 3, right + 3],
                        beside: [right + 6, left - 6],
                        sidebar: drawn(wrapper),
                        behind: drawn(document.documentElement)
                    };
                });
                const side = Number(isTurned);
                expect.soft(await colorAt(page, edge[side] ?? 0, 500), "at the edge").toBe(sidebar);
                expect.soft(await colorAt(page, beside[side] ?? 0, 500), "beside it").toBe(behind);
                await page.context().close();
            });

        await test.step("the menu on a phone has one colour", async () => {
            const page = await shown("latest", { width: 390, height: 740 });
            await page.locator("#toggle-hamburger-menu").click();
            const footer = page.locator(".menu-panel .sidebar-footer-wrapper");
            await footer.waitFor();
            const [below, panel] = await footer.evaluate(node => [
                getComputedStyle(node).backgroundColor,
                getComputedStyle(node.closest(".menu-panel") ?? node).backgroundColor
            ]);
            expect.soft(below).toBe(panel);
            await page.context().close();
        });
    });
