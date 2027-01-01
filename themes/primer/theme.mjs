import * as dc from "../../scripts/elements.mjs";
import { readPackage } from "../../scripts/library.mjs";

export default {
    title: "Primer CSS",
    package: "@primer/css",
    home: "https://primer.style/",
    library: () => readPackage("@primer/css/dist/primer.css"),
    light: ['[data-color-mode="light"]', '[data-light-theme="light"]', '[data-light-theme*="light"]'],
    dark: ['[data-color-mode="dark"]', '[data-dark-theme="dark"]', '[data-dark-theme*="dark"]'],
    map: {
        ".btn": dc.button,
        ".btn-primary": dc.primary,
        ".btn-danger": dc.dangerButton,
        ".form-control": [dc.input, dc.textarea],
        ".form-select": dc.select
    },
    skip: /auto/,
    page: {
        light: 'data-color-mode="light" data-light-theme="light" data-dark-theme="dark"',
        dark: 'data-color-mode="dark" data-light-theme="light" data-dark-theme="dark"'
    },
    samples: {
        button: '<button class="btn btn-primary" type="button">Log in</button>',
        secondary: '<button class="btn" type="button">Use a key</button>',
        field: '<input class="form-control" type="text">'
    }
};
