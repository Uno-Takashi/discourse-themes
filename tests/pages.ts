/** The pages a theme draws, and how to reach each of them in the test forum (tests/discourse). */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, type Browser, type Page } from "@playwright/test";

const port = process.env["E2E_PORT"] ?? "18300";
export const origin = `http://localhost:${port}`;
const password = "a long test password";
/** Written by scripts/discourse.sh load. */
const ids: Record<string, number> = JSON.parse(
    readFileSync(join(import.meta.dirname, `../artifacts/ids-${port}.json`), "utf8")
);

export type PageCase = {
    name: string;
    path: string;
    /** Carol reads Arabic, which is written from right to left. */
    as?: "alice" | "carol" | "admin";
    /** Something that is there once the page is drawn. */
    ready: string;
    /** Discourse's own page is wider than a phone. */
    isWide?: boolean;
    /** What has to be done to see it. */
    act?: (page: Page) => Promise<void>;
    isShown?: boolean;
};

const topic = "/t/welcome-to-the-test-forum";

export const cases: PageCase[] = [
    { name: "latest", path: "/latest", as: "alice", ready: ".topic-list-item", isShown: true },
    { name: "latest-rtl", path: "/latest", as: "carol", ready: "html.rtl .topic-list-item" },
    { name: "latest-anonymous", path: "/latest", ready: ".topic-list-item" },
    { name: "categories", path: "/categories", as: "alice", ready: ".category-list, .category-boxes" },
    { name: "category", path: "/c/support", as: "alice", ready: ".category-drop.has-selection" },
    { name: "topic", path: topic, as: "alice", ready: ".topic-post .cooked table", isShown: true },
    {
        name: "topic-end",
        path: topic,
        as: "alice",
        ready: ".topic-post .cooked table",
        act: async page => {
            await page.locator("#topic-footer-buttons").scrollIntoViewIfNeeded();
            await page.locator(".d-header .topic-header-extra .discourse-tag").first().waitFor();
        }
    },
    { name: "login", path: "/login", ready: "#login-account-name", isShown: true },
    { name: "signup", path: "/signup", ready: ".signup-fullpage" },
    {
        name: "composer",
        path: "/latest",
        as: "alice",
        ready: ".topic-list-item",
        isShown: true,
        act: async page => {
            await page.locator("#create-topic").click();
            await page.locator("#reply-title").waitFor();
            await page.locator("#reply-control .d-editor-button-bar button").first().waitFor();
        }
    },
    {
        name: "user-menu",
        path: "/latest",
        as: "alice",
        ready: ".topic-list-item",
        act: async page => {
            await page.locator("#toggle-current-user").click();
            await page.locator(".user-menu .quick-access-panel li").first().waitFor();
        }
    },
    {
        name: "search",
        path: "/search?q=forum",
        as: "alice",
        ready: ".fps-result"
    },
    {
        name: "search-menu",
        path: topic,
        as: "alice",
        ready: ".topic-post .cooked table",
        act: async page => {
            await page.locator("#search-button").click();
            await page.locator(".search-menu input").first().fill("forum");
            await page.locator(".search-menu .extra-hint").first().waitFor();
        }
    },
    { name: "users", path: "/u?period=all", as: "alice", ready: ".directory-table .username" },
    { name: "profile", path: "/u/alice/summary", as: "alice", ready: ".user-main .top-section" },
    {
        name: "preferences",
        path: "/u/alice/preferences/interface",
        as: "alice",
        ready: ".user-preferences .control-group"
    },
    {
        name: "dialog",
        path: topic,
        as: "alice",
        ready: ".topic-post .cooked table",
        act: async page => {
            await page.keyboard.press("?");
            await page.locator(".d-modal__container").waitFor();
        }
    },
    {
        name: "share",
        path: topic,
        as: "alice",
        ready: ".topic-post .cooked table",
        act: async page => {
            await page.locator("#topic-footer-buttons .share-and-invite").click();
            await page.locator(".d-modal input.invite-link").first().waitFor();
        }
    },
    {
        name: "sidebar-edit",
        path: "/latest",
        as: "alice",
        ready: ".topic-list-item",
        act: async page => {
            const section = page.locator('.sidebar-section[data-section-name="categories"]');
            if (!(await section.isVisible())) await page.locator("#toggle-hamburger-menu").click();
            await section.locator(".sidebar-section-header-wrapper").hover();
            await section.locator(".sidebar-section-header-button").click();
            await page.locator(".sidebar__edit-navigation-menu__filter-input-field").waitFor();
        }
    },
    {
        name: "account",
        path: "/u/alice/preferences/account",
        as: "alice",
        ready: ".user-preferences .emails"
    },
    {
        name: "notifications",
        path: "/u/alice/preferences/notifications",
        as: "alice",
        ready: ".user-preferences .control-group"
    },
    {
        name: "not-found",
        path: "/t/there-is-no-such-topic/99999",
        as: "alice",
        ready: ".page-not-found, .topic-error"
    },
    {
        name: "buttons",
        path: "/styleguide/atoms/buttons",
        as: "admin",
        ready: ".styleguide-section .btn-primary"
    },
    {
        name: "forms",
        path: "/styleguide/atoms/forms",
        as: "admin",
        ready: ".styleguide-section input",
        isWide: true
    },
    {
        name: "settings",
        path: "/admin/site_settings/category/required",
        as: "admin",
        ready: ".setting input[type=text]"
    },
    { name: "user", path: "/admin/users/list/active", as: "admin", ready: ".admin-users-list, .users-list" },
    { name: "admin", path: "/admin", as: "admin", ready: ".admin-contents, .admin-main-nav" }
];

export function caseOf(name: string): PageCase {
    const found = cases.find(item => item.name === name);
    if (!found) throw new Error(`There is no page "${name}" in tests/pages.ts`);
    return found;
}

const kept = (name: string) => join(import.meta.dirname, `../artifacts/session-${port}-${name}.json`);

/** Discourse changes the key of a session every ten minutes, and refuses the old one soon after. */
const lifetime = 8 * 60_000;

/** Discourse lets nobody sign in often, so a session is kept in a file for a while. */
export async function stateOf(browser: Browser, name: string): Promise<string> {
    const file = kept(name);
    if (existsSync(file) && Date.now() - statSync(file).mtimeMs < lifetime) {
        const old = await browser.newContext({ storageState: file });
        const answer = await old.request.get(`${origin}/session/current.json`);
        await old.close();
        if (answer.ok()) return file;
    }
    const context = await browser.newContext();
    const { csrf } = await (await context.request.get(`${origin}/session/csrf.json`)).json();
    const answer = await context.request.post(`${origin}/session.json`, {
        form: { login: name, password },
        headers: { "X-CSRF-Token": csrf, "X-Requested-With": "XMLHttpRequest" }
    });
    const body = await answer.json();
    if (!answer.ok() || body.error) throw new Error(`${name} cannot sign in: ${JSON.stringify(body)}`);
    mkdirSync(join(file, ".."), { recursive: true });
    writeFileSync(file, JSON.stringify(await context.storageState()));
    await context.close();
    return file;
}

/** Opens a page in a theme. `plain` is Discourse without one. */
export async function open(page: Page, theme: string, { path, ready, act }: PageCase): Promise<void> {
    const id = theme === "plain" ? -1 : ids[theme];
    if (id === undefined) throw new Error(`${theme} is not in the test forum: pnpm discourse:push`);
    const url = new URL(path, origin);
    url.searchParams.set("preview_theme_id", String(id));
    await page.goto(url.href);
    await expect(page.locator(ready).first()).toBeVisible({ timeout: 20_000 });
    await act?.(page);
    await page.mouse.move(0, 0);
    await page.evaluate(() => document.fonts.ready);
}
