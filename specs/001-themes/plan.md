# Implementation Plan: Discourse themes from component libraries

**Date**: 2027-01-01 | **Spec**: [spec.md](./spec.md) | **Research**: [research.md](./research.md)

## Summary

A build takes the CSS a library publishes, rewrites its selectors with a map from the library's classes to Discourse's elements
(`scripts/graft.mjs`, as in authentik-themes), and writes a folder Discourse imports. Tests run in a real Discourse.

## Technical Context

JavaScript (build) and TypeScript 7 (tests) on Node.js 22.18 or later; Lightning CSS, PostCSS, Tailwind CSS 4; Vitest,
Playwright and axe; Discourse 2026.7 and later in Docker.

## Structure

```text
src/tokens.css       what a theme says about itself (--dt-*), handed to Discourse's variables
src/palette.mjs      which of these make Discourse's palette
src/finish.css       layout that all themes share
scripts/             build, palettes, branches, pictures, the test forum
themes/<name>/       theme.mjs (library, map), theme.css (--dt-*), palette.json
tests/discourse/     the test forum and its data
```

## Constitution Check

No violations.
