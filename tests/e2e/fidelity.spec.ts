/**
 * The real thing, not a likeness: a component written the way the library's own documentation has it, on an empty page with
 * the library's own stylesheet, and the same component in Discourse must come out with the same computed styles.
 */
import { join } from "node:path";
import { expect } from "@playwright/test";
import { caseOf, open } from "../pages.ts";
import { root, schemes, test, themes } from "./support.ts";

const properties = [
    "color",
    "background-color",
    "background-image",
    "border-top-width",
    "border-top-style",
    "border-top-color",
    "border-top-left-radius",
    "padding-top",
    "padding-left",
    "font-size",
    "font-weight",
    "line-height",
    "letter-spacing",
    "text-transform",
    "box-shadow",
    "height"
];

/** Where each component is found in Discourse (the style guide and the preferences). */
const normal = ":not(:disabled, .btn-small, .btn-large, .btn-hover, .no-text)";
const places: Record<string, { page: string; target: string }> = {
    button: { page: "buttons", target: `.styleguide-section .btn-primary${normal}` },
    secondary: { page: "buttons", target: `.styleguide-section .btn-default${normal}` },
    field: { page: "forms", target: '.styleguide-section input[name="username"]' }
};

/** Runs in the page. */
const styles = (node: Element, list: string[]) => {
    const style = getComputedStyle(node);
    const canvas = new OffscreenCanvas(1, 1).getContext("2d");
    // A palette has `rrggbb` where the library writes `oklch()`: the same colour counts, not the same words.
    const inBytes = (color: string) => {
        if (!canvas) return color;
        canvas.clearRect(0, 0, 1, 1);
        canvas.fillStyle = color;
        canvas.fillRect(0, 0, 1, 1);
        return `rgba(${canvas.getImageData(0, 0, 1, 1).data.join(", ")})`;
    };
    return Object.fromEntries(
        list.map(name => {
            const value = style.getPropertyValue(name);
            // Heights end in fractions of a pixel.
            if (name === "height") return [name, Math.round(Number.parseFloat(value))];
            return [name, value.replace(/\b(rgba?|oklch|oklab|color)\([^()]*\)/g, inBytes)];
        })
    );
};

for (const theme of themes) {
    const { default: definition } = await import(join(root, "themes", theme, "theme.mjs"));

    for (const scheme of schemes)
        test(`${theme} ${scheme}`, async ({ browser, session }) => {
            const context = await browser.newContext({
                colorScheme: scheme,
                reducedMotion: "reduce",
                storageState: await session("admin")
            });
            const names = Object.keys(definition.samples);
            const model = await context.newPage();
            const attributes = definition.page?.[scheme] ?? "";
            await model.setContent(
                `<!doctype html><html lang="en" ${attributes}><style>${await definition.library()}</style>` +
                    `<body ${attributes}>${names.map(name => `<div data-sample="${name}">${definition.samples[name]}</div>`).join("")}`
            );

            const page = await context.newPage();
            let opened = "";
            for (const name of names) {
                const place = places[name];
                if (!place) throw new Error(`"${name}" has no place`);
                if (opened !== place.page) await open(page, theme, caseOf(place.page));
                opened = place.page;
                await page.mouse.move(0, 0);
                const except = new Set([
                    ...(definition.differences?.[scheme]?.[name] ?? []),
                    ...(definition.differences?.both?.[name] ?? [])
                ]);
                const wanted = properties.filter(property => !except.has(property));
                // The innermost element of the sample.
                const sample = model.locator(`[data-sample="${name}"]`).locator(":not(:has(*))").first();
                expect
                    .soft(await page.locator(place.target).first().evaluate(styles, wanted), name)
                    .toEqual(await sample.evaluate(styles, wanted));
            }
            await context.close();
        });
}
