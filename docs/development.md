# Development

## How a theme is built

`pnpm build` (`scripts/build.mjs`) writes `dist/<name>/`, a folder that Discourse imports:

1. `library()` of `themes/<name>/theme.mjs` gives the CSS the library publishes.
2. `scripts/graft.mjs` keeps the rules whose classes are in `map`, writes Discourse's elements (`scripts/elements.mjs`) in
   their place, and gives variables and animations the prefix `lib-`. The declarations stay as they are. Each selector gets
   the weight it has in the library plus one id (`:not(#_)`), so that it wins over Discourse and keeps its order.
3. Variables and the rules of the dark scheme go to `common/color_definitions.scss`, which Discourse compiles for each
   palette; everything else goes to `common/common.scss`.
4. `src/tokens.css` hands what the theme says about itself (`--dt-*` in `theme.css`) to Discourse's variables;
   `src/finish.css` has layout that all themes share.

The build stops if an entry of the map or a variable does not exist in the library, or if a stylesheet loads something.

Discourse's variables are set on `:root:not(._)`: its own `:root` rules come later in the page.

## The palette

A palette takes only `rrggbb`, so the colours are read in a browser: run `pnpm palettes <name>` after changing a colour in
`theme.css`. A test fails if the file is out of date.

## The test forum

`pnpm discourse:up` starts one on port 18300 with users `admin`, `alice`, `bob`, `carol` and `dave`; the password is in
`tests/discourse/setup.rb`. Look at a theme with `?preview_theme_id=<id>`; `artifacts/ids-18300.json` has the ids. `pnpm discourse:push`
builds and brings in the themes again. The style guide with all parts of Discourse is at `/styleguide`, for admins.

`scripts/measure.sh` runs the tests in Chromium and sums up what they found; `THEMES=oat scripts/measure.sh -g topic` for
less, `BROWSER=firefox` for another browser. `scripts/in-container.sh` does the same with Playwright's image, for WebKit where
its libraries are missing. `E2E_PORT=18326 DISCOURSE_VERSION=2026.7.8 scripts/discourse.sh up` starts a second forum with
another version. `pnpm screenshots oat --pages=topic` takes pictures; `scripts/pictures.sh` makes those of the README, which are also shown where Discourse lists its themes.

## The preview site

`site/` has the page, and `scripts/site.sh` puts it into `artifacts/site` with pictures from the test forum (needs `cwebp`).
`node tests/site.ts` goes through every choice. `.github/workflows/pages.yml` does both and publishes the result when `main`
changes.

## Adding a library

1. Add it as a development dependency with an exact version.
2. Write `themes/<name>/theme.mjs`: where the CSS is, how it says light and dark, the map, and samples for the comparison.
3. Write `themes/<name>/theme.css` with the `--dt-*` variables, then run `pnpm palettes <name>`.
4. Add the name to `scripts/notices.mjs` and the README.

## Release

Set the version in `package.json` and give it a section in `CHANGELOG.md`, then push the tag `v<version>`.
`.github/workflows/publish.yml` runs all tests and then commits each built theme to its branch `theme/<name>`: Discourse
reads a theme from the top folder of a branch. `scripts/branches.sh` does the same here, without pushing.
