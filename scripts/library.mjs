/** Reading the component libraries out of node_modules. */
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const root = join(import.meta.dirname, "..");
const modules = join(root, "node_modules");

/** The text of a file in a package, without the pointer to its source map. */
export const readPackage = path =>
    readFileSync(join(modules, path), "utf8").replace(/\/\*# sourceMappingURL=.*?\*\//g, "");

export const versionOf = name => JSON.parse(readPackage(`${name}/package.json`)).version;

/** Compiles CSS with Tailwind; `classes` are the ones to make, because no template mentions them. */
export async function tailwind(css, classes) {
    const { compile } = await import("@tailwindcss/node");
    const compiler = await compile(css, { base: root, onDependency() {} });
    return compiler.build(classes);
}
