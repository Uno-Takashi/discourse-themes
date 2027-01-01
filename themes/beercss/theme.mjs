import * as dc from "../../scripts/elements.mjs";
import { readPackage } from "../../scripts/library.mjs";

export default {
    title: "Beer CSS",
    package: "beercss",
    home: "https://www.beercss.com/",
    library: () => readPackage("beercss/dist/cdn/beer.css"),
    light: ["body", ".light"],
    dark: [".dark"],
    map: {
        // Beer CSS draws fields only inside of its `.field`, which Discourse does not have.
        "*": [dc.button, ...dc.alert, dc.tag],
        button: dc.button,
        ".button": dc.button,
        ".border": [dc.secondary, dc.tag],
        ".chip": dc.tag,
        ".primary-container": dc.success,
        ".secondary-container": dc.info,
        ".tertiary-container": dc.warning,
        ".error-container": dc.danger,
        ".error": dc.dangerButton
    },
    skip: /^body$/,
    page: { light: 'class="light"', dark: 'class="dark"' },
    samples: {
        button: "<button>Log in</button>",
        secondary: '<button class="border">Use a key</button>'
    }
};
