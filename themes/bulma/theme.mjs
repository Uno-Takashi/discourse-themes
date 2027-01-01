import * as dc from "../../scripts/elements.mjs";
import { readPackage } from "../../scripts/library.mjs";

export default {
    title: "Bulma",
    package: "bulma",
    home: "https://bulma.io/",
    library: () => readPackage("bulma/css/bulma.css"),
    light: ["[data-theme=light]", ".theme-light"],
    dark: ["[data-theme=dark]", ".theme-dark"],
    map: {
        ".button": dc.button,
        ".is-primary": [dc.primary, dc.badge],
        ".input": dc.input,
        ".textarea": dc.textarea,
        ".label": dc.label,
        ".tag": [dc.tag, dc.badge],
        ".notification": dc.alert,
        ".is-info": dc.info,
        ".is-success": dc.success,
        ".is-warning": dc.warning,
        ".is-danger": [...dc.danger, dc.dangerButton]
    },
    // The gap between blocks is Discourse's.
    skip: /:not\(:last-child\)|\.field|\.buttons|\.control\.|\.tags/,
    page: { light: 'data-theme="light"', dark: 'data-theme="dark" style="color-scheme: dark"' },
    samples: {
        button: '<button class="button is-primary">Log in</button>',
        secondary: '<button class="button">Use a key</button>',
        field: '<input class="input" type="text">'
    }
};
