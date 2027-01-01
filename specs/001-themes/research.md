# Research

Read in the source of Discourse 2026.12 and tried on 2027.1.0-latest, 2027-01-01.

## One repository, a branch for each theme

- **Decision**: sources on `main`; each built theme on `theme/<name>`.
- **Rationale**: Discourse reads `about.json` from the top folder of a repository, but takes a branch
  (`lib/theme_store/git_importer.rb`). Eight repositories would mean eight times the same build.

## Where the variables go

- **Decision**: all variables, and the rules of the dark scheme, in `common/color_definitions.scss`.
- **Rationale**: Discourse compiles that file once per palette and asks the system which one counts; `schemeType()` tells the
  scheme. `common.scss` exists once and knows nothing of it.
- It is read **before** Discourse's own `:root` rules. Discourse's variables therefore need more weight; `:root:root` does not
  help, because Sass makes one of it, and `:root:not(._)` does.
- The modifier `only_theme_color_schemes` makes Discourse assign the light and the dark palette at the import.

## Names

- **Decision**: every variable and animation of a library gets the prefix `lib-`.
- **Rationale**: Basecoat, Oat, Beer CSS and Discourse all have `--primary`.

## Discourse's palette

- **Decision**: made from the library's variables in a browser, kept in `themes/<name>/palette.json`.
- **Rationale**: the palette takes only `rrggbb`, and the libraries write `oklch()`, `color-mix()` and `light-dark()`.
- Discourse mixes `--primary-medium`, the colour of less important text, itself: 3.2:1 on white. The themes set it to the
  library's own muted colour.

- Its tints are the same story: in a dark scheme with a little blue in it, frames and unread rows got very blue. The themes mix
  them from the library's text, link and page colours (`src/tokens.css`).

## What Discourse insists on

- The fields of its forms have `!important` on padding and border. The build answers for these elements only (`firm` in
  `scripts/elements.mjs`).

## The test forum

- The image `discourse/discourse` has neither PostgreSQL nor Redis, and the database needs pgvector.
- Its nginx answers many pages at once with 429, and Discourse limits how often one signs in; the tests turn off the first and
  keep their sessions.
- A stylesheet asked for while it is being written is kept empty by nginx: `tests/discourse/load.rb` has them written first.
