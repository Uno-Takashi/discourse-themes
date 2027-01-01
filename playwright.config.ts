import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
    testDir: "tests/e2e",
    globalSetup: "./tests/e2e/setup.ts",
    outputDir: "artifacts/tests",
    fullyParallel: true,
    forbidOnly: Boolean(process.env["CI"]),
    retries: process.env["CI"] ? 1 : 0,
    // One Discourse answers all of them (UNICORN_WORKERS in tests/discourse/compose.yml).
    workers: process.env["CI"] ? 2 : 8,
    timeout: 45_000,
    reporter: process.env["CI"] ? [["github"], ["list"]] : [["dot"]],
    use: { locale: "en-US", trace: process.env["CI"] ? "retain-on-failure" : "off" },
    projects: [
        { name: "chromium", use: { ...devices["Desktop Chrome"] } },
        // What a rule means is compared with the library once; here the pages count.
        { name: "firefox", use: { ...devices["Desktop Firefox"] }, testMatch: "pages.spec.ts" },
        { name: "webkit", use: { ...devices["Desktop Safari"] }, testMatch: "pages.spec.ts" }
    ]
});
