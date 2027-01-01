/** Goes through every choice of the preview site in artifacts/site: node tests/site.ts */
import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { extname, join } from "node:path";
import { AxeBuilder } from "@axe-core/playwright";
import { chromium, type Page } from "@playwright/test";

const folder = join(import.meta.dirname, "../artifacts/site");
const types: Record<string, string> = {
    ".html": "text/html",
    ".css": "text/css",
    ".js": "text/javascript",
    ".webp": "image/webp"
};
const server = createServer(({ url = "/" }, answer) => {
    const path = new URL(url, "http://localhost").pathname.replace(/\/$/, "/index.html");
    try {
        const body = readFileSync(join(folder, path));
        answer
            .writeHead(200, { "Content-Type": types[extname(path)] ?? "application/octet-stream" })
            .end(body);
    } catch {
        answer.writeHead(404).end();
    }
});
await new Promise<void>(done => void server.listen(0, done));
const address = `http://localhost:${(server.address() as AddressInfo).port}/`;
const browser = await chromium.launch();

const problems: string[] = [];
const watch = (page: Page) => {
    page.on("pageerror", error => problems.push(String(error)));
    page.on("response", answer => answer.ok() || problems.push(`${answer.status()} ${answer.url()}`));
};
const isLoaded = (page: Page) =>
    page.waitForFunction(() => {
        const picture = document.querySelector<HTMLImageElement>("#picture");
        return picture?.complete && picture.naturalWidth > 0;
    });

const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
watch(page);
await page.goto(address);
for (const name of ["screen", "scheme", "page", "theme"])
    for (const choice of await page.locator(`input[name=${name}]`).all()) {
        // Choosing what is chosen already changes nothing.
        if (await choice.isChecked()) continue;
        await choice.check();
        await isLoaded(page);
        assert.ok(page.url().includes(`${name}=${await choice.inputValue()}`), "the address has the choice");
    }
const last = await page.locator("#picture").getAttribute("src");
await page.reload();
assert.equal(await page.locator("#picture").getAttribute("src"), last, "the address brings the picture back");

// Every picture there can be, not only the ones on the way.
const valuesOf = (name: string) =>
    page
        .locator(`input[name=${name}]`)
        .evaluateAll(nodes => nodes.map(node => (node as HTMLInputElement).value));
const [names, parts, schemes] = await Promise.all(["theme", "page", "scheme"].map(valuesOf));
const pictures = (names ?? []).flatMap(name =>
    (parts ?? []).flatMap(part =>
        (schemes ?? []).flatMap(scheme =>
            ["", "-phone"].map(screen => `pictures/${name}-${part}-${scheme}${screen}.webp`)
        )
    )
);
for (const path of pictures) if (!existsSync(join(folder, path))) problems.push(`${path} is not there`);

for (const colorScheme of ["light", "dark"] as const) {
    const context = await browser.newContext({ viewport: { width: 360, height: 740 }, colorScheme });
    const phone = await context.newPage();
    watch(phone);
    await phone.goto(`${address}#theme=nothing`);
    await isLoaded(phone);
    const { violations } = await new AxeBuilder({ page: phone }).analyze();
    problems.push(...violations.map(({ id, nodes }) => `${colorScheme}: ${id} ${String(nodes[0]?.target)}`));
    const width = await phone.evaluate(() => document.documentElement.scrollWidth);
    assert.ok(width <= 360, `${width} px wide on a phone`);
    await phone.screenshot({ path: join(folder, `../site-phone-${colorScheme}.png`), fullPage: true });
}
await page.screenshot({ path: join(folder, "../site.png") });
await browser.close();
server.close();
assert.deepEqual(problems, []);
process.stdout.write(`${pictures.length} pictures, every choice works\n`);
