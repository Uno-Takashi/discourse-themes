/** Signs in once, before the workers start. */
import { chromium } from "@playwright/test";
import { stateOf } from "../pages.ts";

export default async function setup() {
    const browser = await chromium.launch();
    for (const name of ["alice", "admin"]) await stateOf(browser, name);
    await browser.close();
}
