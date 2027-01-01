import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import { root } from "../../scripts/library.mjs";

const documents = ["README.md", ...readdirSync(join(root, "docs")).map(name => `docs/${name}`)];

it.each(documents.filter(name => name.endsWith(".md")))("%s links to files that exist", name => {
    const links = readFileSync(join(root, name), "utf8").matchAll(/\]\(([^)#\s]+)[^)]*\)/g);
    const missing = [...links]
        .map(([, target = ""]) => target)
        .filter(target => !/^[a-z]+:/.test(target) && !existsSync(join(root, dirname(name), target)));
    expect(missing).toEqual([]);
});
