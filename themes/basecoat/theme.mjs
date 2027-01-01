import * as dc from "../../scripts/elements.mjs";
import { readPackage } from "../../scripts/library.mjs";

export default {
    title: "Basecoat",
    package: "basecoat-css",
    home: "https://basecoatui.com/",
    library: () => readPackage("basecoat-css/dist/basecoat.cdn.css"),
    light: ["html"],
    dark: [".dark"],
    map: {
        "*": dc.all,
        button: dc.button,
        input: [dc.input, ...dc.checkInput],
        textarea: dc.textarea,
        select: dc.select,
        ".btn": dc.button,
        "[data-variant]": [dc.secondary, dc.dangerButton, dc.badge, dc.tag, ...dc.danger],
        "[data-variant=primary]": [dc.primary, dc.badge],
        "[data-variant=outline]": [dc.secondary, dc.tag],
        "[data-variant=destructive]": [dc.dangerButton, ...dc.danger],
        ".input": [dc.input, ...dc.checkInput],
        ".textarea": dc.textarea,
        ".select": dc.select,
        ".label": dc.label,
        ".alert": dc.alert,
        ".badge": [dc.badge, dc.tag]
    },
    follow: {
        "--lib-background": "secondary",
        "--lib-foreground": "primary",
        "--lib-primary": "tertiary",
        "--lib-accent": "hover",
        "--lib-destructive": "danger"
    },
    page: { light: "", dark: 'class="dark"' },
    samples: {
        button: '<button class="btn">Log in</button>',
        secondary: '<button class="btn" data-variant="outline">Use a key</button>',
        field: '<input class="input" type="text">'
    }
};
