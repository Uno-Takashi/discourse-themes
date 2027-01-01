import * as dc from "../../scripts/elements.mjs";
import { tailwind } from "../../scripts/library.mjs";

const classes = (
    "btn btn-primary btn-outline btn-error input textarea select checkbox checkbox-primary radio radio-primary " +
    "alert alert-info alert-success alert-warning alert-error badge badge-primary badge-outline"
).split(" ");

export default {
    title: "daisyUI",
    package: "daisyui",
    home: "https://daisyui.com/",
    library: () =>
        tailwind(
            '@import "tailwindcss" source(none); @plugin "daisyui" { themes: light --default, dark --prefersdark; logs: false; }',
            classes
        ),
    light: ["html", "[data-theme=light]", "[data-theme]"],
    dark: ["[data-theme=dark]"],
    map: {
        "*": dc.all,
        button: dc.button,
        input: [dc.input, ...dc.checkInput],
        textarea: dc.textarea,
        select: dc.select,
        ".btn": dc.button,
        ".btn-primary": dc.primary,
        ".btn-error": dc.dangerButton,
        ".input": dc.input,
        ".textarea": dc.textarea,
        ".select": dc.select,
        ".checkbox": dc.checkbox,
        ".checkbox-primary": dc.checkbox,
        ".radio": dc.radio,
        ".radio-primary": dc.radio,
        ".alert": dc.alert,
        ".alert-info": dc.info,
        ".alert-success": dc.success,
        ".alert-warning": dc.warning,
        ".alert-error": dc.danger,
        ".badge": [dc.badge, dc.tag],
        ".badge-primary": dc.badge,
        ".badge-outline": dc.tag
    },
    follow: {
        "--lib-color-base-100": "secondary",
        "--lib-color-base-content": "primary",
        "--lib-color-success": "success"
    },
    page: { light: 'data-theme="light"', dark: 'data-theme="dark"' },
    samples: {
        button: '<button class="btn btn-primary">Log in</button>',
        secondary: '<button class="btn">Use a key</button>',
        field: '<input class="input" type="text">'
    },
    /** Said in theme.css, with the reason. */
    differences: {
        dark: { button: ["color"] },
        // daisyUI leaves it to the page, and that is Discourse's.
        both: { button: ["line-height"], secondary: ["line-height"], field: ["line-height"] }
    }
};
