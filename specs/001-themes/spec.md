# Feature Specification: Discourse themes from component libraries

**Feature Branch**: `001-themes`

**Created**: 2027-01-01

**Status**: Built, not released

**Input**: "Make themes for Discourse, one for each UI kit."

## Why

A community whose product is built with Bootstrap, daisyUI or shadcn's look has a forum that looks like something else. A
search for Discourse themes made with these libraries found none (GitHub, 2027-01-01).

## User Scenarios & Testing

### User Story 1 - An administrator gives the forum the look of a library (Priority: P1)

**Independent Test**: Import one theme into a Discourse and open the list of topics, a topic and the login page.

1. **Given** a Discourse, **When** the administrator installs a theme from the repository's address and the branch of a
   library, **Then** buttons, fields, messages, tags and the colours of the page are the library's.
2. **Given** an installed theme, **When** a new version is published, **Then** Discourse offers the update.
3. **Given** an installed theme, **When** it is removed, **Then** the forum looks as before.

### User Story 2 - A reader reads the forum their way (Priority: P1)

**Independent Test**: Open every page in both palettes and at 360 px, and check it with axe.

1. **Given** a system in dark mode, **When** a page is opened, **Then** it has the library's dark scheme, without a setting by
   the administrator.
2. **Given** any page, **When** its text is measured, **Then** the contrast is 4.5:1 or more (3:1 for large text).
3. **Given** a phone 360 px wide, **When** a page is opened, **Then** nothing needs sideways scrolling.

### User Story 3 - An administrator adapts a theme (Priority: P2)

1. **Given** a theme, **When** a colour of its palette is changed, **Then** Discourse's parts have it, and for the themes named
   in `docs/configuration.md` the library's parts, too.

### User Story 4 - A developer adds a library (Priority: P3)

1. **Given** a map from a library's classes to Discourse's elements, **When** the theme is built, **Then** a folder that
   Discourse imports comes out.
2. **Given** an entry of the map, or a variable, that the library does not have, **Then** the build fails and names it.

### Edge Cases

- A library and Discourse use the same name for a variable (`--primary`) with another meaning.
- Discourse compiles the themes' SCSS itself: the CSS of a library has to pass its compiler.
- Discourse's class `btn` is also on icons, rows of menus and links, which are no buttons to the eye.
- Labels lie inside of the fields of the login page.

## Requirements

- **FR-001**: There MUST be a theme for each of Basecoat, Beer CSS, Bootstrap, Bulma, daisyUI, Oat UI, Primer CSS and Tabler.
- **FR-002**: Each theme MUST be installable from a Git address, and as an archive.
- **FR-003**: A theme MUST have a light and a dark palette, used without further settings.
- **FR-004**: The rules MUST come from the stylesheet the library publishes. Only what a library lacks may be written by hand.
- **FR-005**: A theme MUST load nothing from another server.
- **FR-006**: The licence of every library MUST come with the theme.
- **FR-007**: Everything in the repository MUST be written in English.

## Success Criteria

- **SC-001**: The compared parts have the computed style of the library, except for the differences written down.
- **SC-002**: axe finds no text with too little contrast on the tested pages, in all themes and both palettes.
- **SC-003**: No tested page is wider than a phone of 360 px.

## Assumptions

- Discourse 2026.7 (the version with long support) or later. Its class names are no public interface.
- Out of scope: e-mails, the chat, the admin interface beyond its first page, JavaScript, and themes that look like another
  service.
