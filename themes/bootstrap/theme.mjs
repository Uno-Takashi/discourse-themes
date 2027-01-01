import { readPackage } from "../../scripts/library.mjs";
import { map, samples, skip } from "./map.mjs";

export default {
    title: "Bootstrap",
    package: "bootstrap",
    home: "https://getbootstrap.com/",
    library: () => readPackage("bootstrap/dist/css/bootstrap.css"),
    light: ["[data-bs-theme=light]"],
    dark: ["[data-bs-theme=dark]"],
    map,
    skip,
    page: { light: 'data-bs-theme="light"', dark: 'data-bs-theme="dark"' },
    samples,
    /** Said in theme.css, with the reason. */
    differences: { dark: { secondary: ["color"] } }
};
