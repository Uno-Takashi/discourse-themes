/**
 * Builds the themes: node scripts/build.mjs [theme ...]
 *
 * dist/<theme>/ is a theme as Discourse imports it. Its stylesheets are made of, in this order: the theme's words for
 * itself handed to Discourse (src/tokens.css), the rules of the library on Discourse's elements, and what is added by hand
 * (src/reset.css, src/finish.css, themes/<name>/theme.css).
 */
import {
    copyFileSync,
    existsSync,
    mkdirSync,
    readdirSync,
    readFileSync,
    rmSync,
    writeFileSync
} from "node:fs";
import { dirname, join } from "node:path";
import { firm, input, outer, select } from "./elements.mjs";
import { divide, graft, own, prune } from "./graft.mjs";
import { root, versionOf } from "./library.mjs";

const repository = "https://github.com/Uno-Takashi/discourse-themes";
const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const read = path => readFileSync(join(root, path), "utf8");
/** The oldest Discourse the tests run with. */
const minimum = "2026.7.0";

/** Discourse gives some fields a height that fits its own padding. Where the padding is the library's, it has to go. */
const heights = map => {
    const taken = new Set(Object.values(map).flat());
    return [
        [input, ".form-kit__control-input"],
        [select, "select"]
    ]
        .filter(([field]) => taken.has(field))
        .map(([, selector]) => `${selector} { height: auto; }`)
        .join("\n");
};

/** The stylesheets of a theme. `palette` is left out where it is to be made (scripts/palettes.ts). */
export async function stylesheets(name) {
    const { default: theme } = await import(`../themes/${name}/theme.mjs`);
    const { css, unused } = graft(await theme.library(), { ...theme, firm, outer });
    if (unused.length > 0) throw new Error(`${name}: the library has no rule for ${unused.join(", ")}`);

    const whole = prune(
        [
            own(read("src/tokens.css")),
            own(read("src/reset.css") + heights(theme.map), { weightless: true }),
            css,
            own(read("src/finish.css")),
            own(read(`themes/${name}/theme.css`))
        ].join("\n")
    );
    const outside = whole.match(/url\((?!["']?(data:|#|%23))[^)]*\)|@import[^;]*/);
    if (outside) throw new Error(`${name}: the stylesheet asks for another file: ${outside[0]}`);

    // CSS says nothing about a variable that is not there; the colour is simply black.
    const set = new Set([...whole.matchAll(/(--lib-[\w-]+)\s*:/g)].map(([, variable]) => variable));
    const missing = [...read(`themes/${name}/theme.css`).matchAll(/var\((--lib-[\w-]+)\)/g)]
        .map(([, variable]) => variable)
        .concat(Object.keys(theme.follow ?? {}))
        .filter(variable => !set.has(variable));
    if (missing.length > 0)
        throw new Error(`${name}: the library has no ${[...new Set(missing)].join(", ")}`);

    return { theme, ...divide(whole) };
}

/** A change an administrator makes to the palette reaches the library's variables, too. */
const follow = theme =>
    Object.entries(theme.follow ?? {})
        .map(([variable, color]) => `  ${variable}: #{$${color}};`)
        .join("\n");

const picture = (name, scheme) => `docs/images/${name}-${scheme}.webp`;

export async function build(name) {
    const { theme, variables, dark, rules } = await stylesheets(name);
    const note = `// ${theme.title} ${versionOf(theme.package)} for Discourse, ${version}. Made by a build: ${repository}\n`;
    const palette = JSON.parse(read(`themes/${name}/palette.json`));
    // Discourse shows these where one chooses a theme.
    const pictures = ["light", "dark"].filter(scheme => existsSync(join(root, picture(name, scheme))));
    const files = {
        "about.json": `${JSON.stringify(
            {
                name: theme.title,
                component: false,
                authors: "Uno Takashi",
                about_url: repository,
                license_url: `${repository}/blob/main/LICENSE`,
                theme_version: version,
                minimum_discourse_version: minimum,
                screenshots: pictures.map(scheme => `screenshots/${scheme}.webp`),
                modifiers: { only_theme_color_schemes: true },
                color_schemes: {
                    [`${theme.title} Light`]: palette.light,
                    [`${theme.title} Dark`]: palette.dark
                }
            },
            null,
            4
        )}\n`,
        "common/color_definitions.scss": `${note}${variables}\n@if schemeType() == "dark" {\n${dark}\n}\n:root {\n${follow(theme)}\n}\n`,
        "common/common.scss": `${note}${rules}\n`
    };
    const to = join(root, "dist", name);
    rmSync(to, { recursive: true, force: true });
    for (const [path, text] of Object.entries(files)) {
        mkdirSync(dirname(join(to, path)), { recursive: true });
        writeFileSync(join(to, path), text);
    }
    for (const file of ["LICENSE", "THIRD_PARTY_NOTICES.md"])
        if (existsSync(join(root, file))) copyFileSync(join(root, file), join(to, file));
    for (const scheme of pictures) {
        mkdirSync(join(to, "screenshots"), { recursive: true });
        copyFileSync(join(root, picture(name, scheme)), join(to, `screenshots/${scheme}.webp`));
    }
    return Object.values(files).reduce((sum, text) => sum + text.length, 0);
}

export const themes = () =>
    readdirSync(join(root, "themes"), { withFileTypes: true })
        .filter(entry => entry.isDirectory())
        .map(entry => entry.name)
        .toSorted();

if (process.argv[1] === import.meta.filename) {
    const results = await Promise.allSettled(
        (process.argv.length > 2 ? process.argv.slice(2) : themes()).map(async name => {
            process.stdout.write(`dist/${name} ${((await build(name)) / 1024).toFixed(1)} kB\n`);
        })
    );
    for (const { reason } of results) {
        if (reason === undefined) continue;
        process.stderr.write(`${reason.stack}\n`);
        process.exitCode = 1;
    }
}
