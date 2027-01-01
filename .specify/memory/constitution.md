# discourse-themes Constitution

## Core Principles

### I. The Library's Own Rules

A theme is made from the stylesheet its library publishes. The build moves the rules to Discourse's elements; nobody copies
values by hand. Where a library has no part for something, its variables are used.

### II. Styles Only

A theme has stylesheets and a palette: no JavaScript, no change to Discourse's markup, nothing loaded from another server.
Removing it gives Discourse back as it was.

### III. Proven, Not Claimed

A version of Discourse, a page or a browser is called supported only while a test runs against it, in a real Discourse. A
difference from the library made on purpose is written down, with the reason.

### IV. Usable by Everyone

Text has the contrast of WCAG 2.2 AA in both schemes, focus can be seen, and pages fit a phone. Where a library falls short of
that, the theme departs from it, as little as needed.

### V. The Administrator Decides

Colours can be changed where Discourse has them, in the palette; the library's variables with a plain `:root`.

### VI. Nothing Shared Is Written Twice

What all themes need is in `src/` and `scripts/`. A theme's folder holds only what is particular to its library.

## Technology Constraints

- Node.js and pnpm; Lightning CSS and PostCSS for the build, Tailwind CSS where a library is made with it.
- Lint with oxlint, format with oxfmt; Vitest and Playwright with axe.
- The libraries are development dependencies with exact versions.

## Development Workflow

- Specifications live in `specs/` (Spec Kit). GitHub Flow with small pull requests; pictures of a visual change are attached.
- Gates before a change is done: `pnpm check`, and for changes to a stylesheet or a map `pnpm test:e2e`.
- Every pull request adds its entry under `## Unreleased` in `CHANGELOG.md`.

## Governance

This constitution takes precedence over other conventions in the repository. Amendments are made in this file with a version
bump (major: a principle is removed or redefined; minor: one is added; patch: wording).

**Version**: 1.0.0 | **Ratified**: 2027-01-01 | **Last Amended**: 2027-01-01
