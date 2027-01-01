import { describe, expect, it } from "vitest";
import { divide, graft, own, prune } from "../../scripts/graft.mjs";

const flat = (css: string) => css.replace(/\s+/g, " ").trim();
const map = {
    ".btn": ".d-btn",
    ".btn-primary": ".d-btn.d-main",
    ".field": [".d-field", "textarea"],
    button: ".d-btn"
};
const run = (css: string, options = {}) => flat(graft(css, { map, ...options }).css);

describe("graft", () => {
    it("moves a rule to Discourse's element and leaves its declarations alone", () => {
        expect(run(".btn { padding: 1px 2px }")).toBe(":not(#_).d-btn { padding: 1px 2px; }");
    });

    it("answers an !important of Discourse for the elements that have one, and only there", () => {
        const firm = { elements: ["textarea"], properties: /^padding/ };
        expect(run("button, .field { padding: 1px; color: red }", { firm })).toBe(
            ":not(#_):where(.d-btn):not(_), :not(#_):where(.d-field, textarea):not(._) { color: red; padding: 1px; } " +
                ":not(#_):where(.d-field, textarea):not(._) { padding: 1px !important; }"
        );
    });

    it("leaves to Discourse where a part lies, but not what the library draws in it", () => {
        const outer = [{ properties: /^margin/ }, { elements: ["textarea"], properties: /^width$/ }];
        expect(run(".btn, .field { width: 1px; margin: 2px; color: red }", { outer })).toBe(
            ":not(#_).d-btn, :not(#_):where(.d-field, textarea):not(._) { color: red; } " +
                ":not(#_).d-btn { width: 1px; }"
        );
        const fields = { map: { input: ["textarea", 'input[type="checkbox"]'] }, outer };
        expect(run("input { width: 1px }", fields)).toContain(
            ':where([type="checkbox"], [type="radio"]) { width: 1px }'
        );
        expect(run(".btn { margin: 2px } .btn::before { margin: 3px }", { outer })).toBe(
            ":not(#_).d-btn:before { margin: 3px; }"
        );
    });

    it("keeps states, pseudo-elements and combinators", () => {
        expect(run(".btn:hover:not(:disabled)::before { color: red }")).toContain(
            ":not(#_).d-btn:hover:not(:disabled):before"
        );
        expect(run(".btn > .field { color: red }")).toContain(
            ":not(#_).d-btn > :where(.d-field, textarea):not(._)"
        );
    });

    it("gives a class of the library the weight of one class, whatever it becomes", () => {
        expect(run(".btn-primary { color: red }")).toContain(":not(#_):where(.d-btn).d-main");
        expect(run("button { color: red }")).toContain(":where(.d-btn):not(_)");
    });

    it("drops what Discourse has no element for", () => {
        expect(run(".navbar { color: red } .btn .icon { color: red } .btn, .navbar { color: blue }")).toBe(
            ":not(#_).d-btn { color: #00f; }"
        );
    });

    it("drops a selector that only holds inside something unknown, and keeps one that only excludes it", () => {
        expect(run(".btn:is(.navbar) { color: red }")).toBe("");
        // It is always true, and keeps the weight it has in the library.
        expect(run(".btn:not(.navbar) { color: red }")).toContain(":not(#_).d-btn:not(._) {");
        expect(run(".btn:not(table) { color: red }")).toContain(":not(#_).d-btn:not(_) {");
    });

    it("marks what belongs to the dark scheme", () => {
        const css = run("[data-t=dark] { --x: 1 } [data-t=dark] .btn { color: red }", {
            dark: ["[data-t=dark]"]
        });
        expect(css).toContain("html:not(._) { --lib-x: 1; }");
        expect(css).toContain("html:not(._) :not(#_).d-btn");
        expect(run(".btn:is(html.dark *):hover { top: 0 }", { dark: [".dark"], light: ["html"] })).toContain(
            "html:not(._) :not(#_).d-btn:hover"
        );
    });

    it("gives variables and animations names of their own, and leaves classes alone", () => {
        const css = run(
            ".btn { --primary: 1px; color: var(--primary); animation: 1s spin } @keyframes spin { to { top: 0 } }"
        );
        expect(css).toContain("--lib-primary: 1px; color: var(--lib-primary); animation: 1s lib-spin;");
        expect(css).toContain("@keyframes lib-spin");
    });

    it("takes the light scheme for the normal one", () => {
        expect(run(":where(:root), [data-t=light] { --x: 1 }", { light: ["[data-t=light]"] })).toBe(
            ":root { --lib-x: 1; }"
        );
        expect(run("[data-t=light] .btn { color: red }", { light: ["[data-t=light]"] })).toContain(
            ":not(#_).d-btn {"
        );
    });

    it("never lets a rule without an element out into all of Discourse", () => {
        const css =
            "*, ::before, :disabled, [type=submit] { margin: 0 } :is(button, [type=submit]) { top: 0 }";
        expect(run(css)).toBe(":not(#_):is(:where(.d-btn):not(_)) { top: 0; }");
        expect(run(css, { map: { ...map, "*": [".a", ".b"] } })).toContain(
            ":not(#_):where(.a, .b), :not(#_):where(.a, .b):before, :not(#_):where(.a, .b):disabled"
        );
        expect(run(":not(.navbar) + .btn, .btn > * { top: 0 }")).toBe(
            ":not(#_):not(._) + .d-btn, :not(#_).d-btn > * { top: 0; }"
        );
    });

    it("dissolves layers into their order", () => {
        const css = run(
            "@layer a, b; .btn { order: 3 } @layer b { .btn { order: 2 } } @layer a { .btn { order: 1 } }"
        );
        expect(css).not.toContain("@layer");
        expect([...css.matchAll(/order: (\d)/g)].map(found => found[1])).toEqual(["1", "2", "3"]);
    });

    it("tells which entries of the map found nothing", () => {
        expect(graft(".btn { color: red }", { map }).unused).toEqual([".btn-primary", ".field", "button"]);
    });
});

describe("prune", () => {
    it("drops variables and animations nobody uses, in a chain, but none of Discourse's", () => {
        const css = flat(
            prune(
                ":root { --lib-a: 1; --lib-b: var(--lib-a); --lib-c: 2; --d-x: 3 } p { order: var(--lib-c); animation: spin 1s } @keyframes spin {} @keyframes spin { to { rotate: 1turn } } @keyframes other { to { top: 0 } }"
            )
        );
        expect(css).not.toMatch(/--lib-a:|--lib-b|other/);
        expect(css).toMatch(/--lib-c: 2; --d-x: 3/);
        expect(css).toContain("@keyframes spin { to");
    });
});

describe("own", () => {
    it("takes the weight out of the blank sheet", () => {
        expect(flat(own(".a .b, .c::after { top: 0 }", { weightless: true }))).toBe(
            ":not(#_):where(.a .b), :not(#_):where(.c)::after { top: 0 }"
        );
    });

    it("repeats the variables for the dark scheme", () => {
        const css = flat(own(":root { --x: 1 } @dark { @tokens; .a { top: 0 } }"));
        expect(css).toContain("html:not(._) { --x: 1 }");
        expect(css).toContain("html:not(._) :not(#_):not(#_).a");
    });
});

describe("divide", () => {
    const parts = divide(
        ":root { --lib-a: 1; --d-b: 2; line-height: 2 } html:not(._) { --lib-a: 3 } .a, html:not(._) .b { top: 0 }"
    );

    it("keeps the variables apart, Discourse's with more weight", () => {
        expect(flat(parts.variables)).toBe(":root { --lib-a: 1 } :root:not(._) { --d-b: 2 }");
    });

    it("keeps the dark scheme apart, and out of the rules", () => {
        expect(flat(parts.dark)).toBe(":root { --lib-a: 3 } html:not(._) .b { top: 0 }");
        expect(flat(parts.rules)).toBe(".a { top: 0 }");
    });
});
