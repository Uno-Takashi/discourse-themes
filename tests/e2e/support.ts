import { readdirSync } from "node:fs";
import { join } from "node:path";
import { test as base } from "@playwright/test";
import { stateOf } from "../pages.ts";

export const root = join(import.meta.dirname, "../..");
/** THEMES=bootstrap,oat runs the tests for those only. */
export const themes =
    process.env["THEMES"]?.split(",") ??
    readdirSync(join(root, "themes"), { withFileTypes: true })
        .filter(entry => entry.isDirectory())
        .map(entry => entry.name)
        .toSorted();
export const schemes = ["light", "dark"] as const;

/** `session(name)` is the file with a browser state in which that person is signed in. */
export const test = base.extend<object, { session: (name: string) => Promise<string> }>({
    session: [
        async ({ browser }, use) => {
            const known = new Map<string, Promise<string>>();
            await use(name => {
                const state = known.get(name) ?? stateOf(browser, name);
                known.set(name, state);
                return state;
            });
        },
        { scope: "worker" }
    ]
});
