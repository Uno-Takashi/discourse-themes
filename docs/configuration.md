# Configuration

## Colours

_Appearance → Color palettes_ has a light and a dark palette for each theme. Discourse's own parts (text, links, the header,
the sidebar, notices) follow every colour there.

The library's parts (buttons, fields) keep the library's colours, except where the theme ties them to the palette:

| Theme     | Follows the palette                                  |
| --------- | ---------------------------------------------------- |
| Basecoat  | background, text, main colour, hover, danger         |
| Oat       | background, text, main colour, danger, success       |
| daisyUI   | background, text                                     |
| all other | nothing; use the library's variables, as shown below |

## The library's variables

Every variable of a library is there with the prefix `lib-`. Set them in a theme component of your own (_Appearance →
Components → Install → Create new_), under _CSS_. Discourse loads it after the theme, so a plain `:root` is enough:

```css
/* Bootstrap: rounder corners */
:root {
    --lib-bs-border-radius: 1rem;
}
```

## Font, corners and the rest

What a theme tells Discourse about itself has the prefix `dt-`:

```css
:root {
    --dt-font: "Noto Sans JP", sans-serif;
    --dt-radius: 0;
}
```

[src/tokens.css](../src/tokens.css) lists them all, and which of Discourse's variables each one sets.
