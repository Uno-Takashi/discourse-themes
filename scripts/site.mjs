/** What the preview site has to know: node scripts/site.mjs <folder> writes data.js there and prints the names of the pages. */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { themes } from "./build.mjs";

const pages = [
    ["latest", "Topics"],
    ["topic", "Topic"],
    ["composer", "Composer"],
    ["categories", "Categories"],
    ["user-menu", "User menu"],
    ["preferences", "Preferences"],
    ["login", "Login"],
    ["settings", "Admin settings"]
];

const [folder] = process.argv.slice(2);
const list = await Promise.all(
    themes().map(async name => {
        const { title, home } = (await import(`../themes/${name}/theme.mjs`)).default;
        return { name, title, home };
    })
);
writeFileSync(
    join(folder, "data.js"),
    `export const pages = ${JSON.stringify(pages)};\nexport const themes = ${JSON.stringify(list)};\n`
);
const version = process.env["DISCOURSE_VERSION"];
const page = join(folder, "index.html");
writeFileSync(
    page,
    readFileSync(page, "utf8").replace("<!-- version -->", version ? `Discourse ${version}` : "a test forum")
);
process.stdout.write(pages.map(([name]) => name).join(","));
