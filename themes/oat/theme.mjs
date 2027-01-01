import * as dc from "../../scripts/elements.mjs";
import { readPackage } from "../../scripts/library.mjs";

export default {
    title: "Oat UI",
    package: "@knadh/oat",
    home: "https://oat.ink/",
    library: () => readPackage("@knadh/oat/oat.min.css"),
    // Oat has `light-dark()` in its variables; Discourse sets the scheme they ask for.
    map: {
        "*": dc.all,
        button: dc.button,
        ".outline": [dc.secondary, dc.tag],
        input: [dc.input, ...dc.checkInput],
        textarea: dc.textarea,
        select: dc.select,
        label: dc.label,
        '[role="alert"]': dc.alert,
        "[data-variant]": [...dc.danger, ...dc.warning, ...dc.success],
        '[data-variant="danger"]': [...dc.danger, dc.dangerButton],
        '[data-variant="warning"]': dc.warning,
        '[data-variant="success"]': dc.success,
        ".badge": [dc.badge, dc.tag]
    },
    skip: /file-selector-button[:.[]/,
    follow: {
        "--lib-background": "secondary",
        "--lib-foreground": "primary",
        "--lib-primary": "tertiary",
        "--lib-danger": "danger",
        "--lib-success": "success"
    },
    page: { light: 'style="color-scheme: light"', dark: 'style="color-scheme: dark"' },
    samples: {
        button: "<button>Log in</button>",
        secondary: '<button class="outline">Use a key</button>',
        field: '<input type="text">'
    }
};
