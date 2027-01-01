# discourse-themes

Eight themes for [Discourse](https://www.discourse.org/), each made from the CSS of a real component library. Install one from
this repository's address; Discourse then finds the updates itself.

![The list of topics in all eight themes, light](docs/images/overview-light.webp)

![The list of topics in all eight themes, dark](docs/images/overview-dark.webp)

**[See every theme in the preview](https://uno-takashi.github.io/discourse-themes/)**: eight pages, light and dark, on a desktop
and on a phone.

| Theme                                             | Library version | Branch            |
| ------------------------------------------------- | --------------- | ----------------- |
| [Basecoat](https://basecoatui.com/) (shadcn/ui)   | 1.5.2           | `theme/basecoat`  |
| [Beer CSS](https://www.beercss.com/) (Material 3) | 5.0.4           | `theme/beercss`   |
| [Bootstrap](https://getbootstrap.com/)            | 5.3.9           | `theme/bootstrap` |
| [Bulma](https://bulma.io/)                        | 1.0.4           | `theme/bulma`     |
| [daisyUI](https://daisyui.com/)                   | 5.8.3           | `theme/daisyui`   |
| [Oat UI](https://oat.ink/)                        | 1.1.1           | `theme/oat`       |
| [Primer CSS](https://primer.style/) (GitHub)      | 22.3.5          | `theme/primer`    |
| [Tabler](https://tabler.io/)                      | 1.8.8           | `theme/tabler`    |

## 📚 Overview

- **The library's own rules.** The build takes the stylesheet a library publishes and rewrites its selectors to Discourse's
  elements: `.btn-primary` becomes Discourse's main button, with every state it has. A test compares the result with the
  library in a browser, property by property.
- **Light and dark**, by the reader's system, without a setting: both palettes come with the theme.
- **Readable**: 27 pages are checked with axe (the contrast of WCAG 2.2 AA) in both palettes, and fit a phone 360 px wide.
- **Styles only**: no JavaScript, no change to Discourse's pages, nothing loaded from other servers.

## 💾 Install

Needs Discourse 2026.7 or later; [docs/compatibility.md](docs/compatibility.md) lists what is tested.

> There is no release yet. The branches and the archives come with the first one; until then, build the themes yourself
> (see _Develop_ below) and upload them.

1. In the admin interface: _Appearance → Themes → Install → From a git repository_.
2. Enter `https://github.com/Uno-Takashi/discourse-themes`, and under _Show Advanced Options_ the branch of your theme, such as
   `theme/bootstrap`.
3. Open _Preview_. If you like it, make it the default theme.

Or take the archive `discourse-<theme>.tar.gz` from the
[releases](https://github.com/Uno-Takashi/discourse-themes/releases) and upload it in the same place; an archive gets no
updates.

## 🎮 Usage

Each theme brings a light and a dark palette, and Discourse uses them from the start. Change a colour in _Appearance → Color
palettes_; [docs/configuration.md](docs/configuration.md) says what follows it, and how to change the font or the corners.
[docs/limits.md](docs/limits.md) says what a theme does not do.

**If the search is missing after an installation**, restart Discourse, or save _Search experience_ among the theme's own site
settings. Discourse sometimes does not hand these settings to a new theme, whichever theme it is.

**If a page cannot be used any more**, open `/safe-mode` on your forum and turn the themes off.

| Theme      | Topic                                                   | Composer, dark                                                              |
| ---------- | ------------------------------------------------------- | --------------------------------------------------------------------------- |
| Basecoat   | ![Basecoat, a topic](docs/images/basecoat-topic.webp)   | ![Basecoat, the composer in the dark](docs/images/basecoat-composer.webp)   |
| Beer CSS   | ![Beer CSS, a topic](docs/images/beercss-topic.webp)    | ![Beer CSS, the composer in the dark](docs/images/beercss-composer.webp)    |
| Bootstrap  | ![Bootstrap, a topic](docs/images/bootstrap-topic.webp) | ![Bootstrap, the composer in the dark](docs/images/bootstrap-composer.webp) |
| Bulma      | ![Bulma, a topic](docs/images/bulma-topic.webp)         | ![Bulma, the composer in the dark](docs/images/bulma-composer.webp)         |
| daisyUI    | ![daisyUI, a topic](docs/images/daisyui-topic.webp)     | ![daisyUI, the composer in the dark](docs/images/daisyui-composer.webp)     |
| Oat UI     | ![Oat UI, a topic](docs/images/oat-topic.webp)          | ![Oat UI, the composer in the dark](docs/images/oat-composer.webp)          |
| Primer CSS | ![Primer CSS, a topic](docs/images/primer-topic.webp)   | ![Primer CSS, the composer in the dark](docs/images/primer-composer.webp)   |
| Tabler     | ![Tabler, a topic](docs/images/tabler-topic.webp)       | ![Tabler, the composer in the dark](docs/images/tabler-composer.webp)       |

## ⚒️ Develop

Needs Node.js 22.18 or later and pnpm; the browser tests also need Docker.

```bash
pnpm install
pnpm check             # types, lint, format, unit tests, build
pnpm discourse:up      # a forum with test data and all themes: http://localhost:18300
pnpm test:e2e          # every page in every theme, in three browsers
pnpm discourse:down
```

[docs/development.md](docs/development.md) explains the build and how to add a library.

## 📝 License

[MIT](LICENSE). The themes contain parts of the libraries, under their own licences:
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

This project is not affiliated with, endorsed by or supported by Civilized Discourse Construction Kit, GitHub or the projects
behind the libraries.
